/**
 * Verificador estático de arquitectura hexagonal y aislamiento de esquemas Prisma (WP-0.7a).
 *
 * Reglas verificadas:
 * - R1 (fronteras de imports en `src/`):
 *   - R1_CROSS_MODULE_IMPORT: ningún archivo en `src/modules/<A>/` puede importar
 *     `domain`, `application`, `adapters` ni `ports/outbound` de otro módulo `<B>` (`B !== A`),
 *     salvo excepciones explícitas aprobadas en lista blanca.
 *   - R1_SHARED_IMPORT: ningún archivo en `src/shared/` puede importar desde `@/modules/`,
 *     `@/app/`, `@/infrastructure/`, `@/components/`, `@prisma/client` o `next`.
 *   - R1_DOMAIN_INTERNAL: `src/modules/<modulo>/domain/` solo puede importar el propio
 *     `domain/` de su módulo (no `application/`, `adapters/` ni `ports/`).
 *   - R1_DOMAIN_IMPORT: ningún archivo en `src/modules/<modulo>/domain/` puede importar
 *     `@prisma/client` o `next`.
 * - R2 (aislamiento de esquemas Prisma):
 *   - Modo archivo único (`prisma/schema.prisma`): todo `model` y `enum` declara `@@schema("...")`.
 *   - Modo multi-archivo (`prisma/schema/*.prisma`, excluyendo `base.prisma`):
 *     - cada `model` y `enum` declara el `@@schema("<esquema>")` correspondiente a su archivo
 *       (p. ej. `master-data.prisma` -> `master_data`, `identity.prisma` -> `identity`);
 *     - `base.prisma` no declara `model` ni `enum`;
 *     - ningún `@relation` (ni campo de relación) apunta a un modelo definido en otro archivo `.prisma`.
 *
 * Ejecución: `node --experimental-strip-types scripts/check-architecture.ts`
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

export type ArchitectureRuleId =
  | "R1_CROSS_MODULE_IMPORT"
  | "R1_SHARED_IMPORT"
  | "R1_DOMAIN_IMPORT"
  | "R1_DOMAIN_INTERNAL"
  | "R2_PRISMA_SCHEMA"
  | "R2_PRISMA_RELATION";

export interface ArchitectureViolation {
  readonly rule: ArchitectureRuleId;
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

interface CrossModuleWhitelistEntry {
  readonly sourceModule: string;
  /** Ruta relativa a `src/modules/<sourceModule>/` sin extensión (opcional: si se omite, aplica a todo el módulo origen). */
  readonly sourceSubpath?: string;
  /** Ruta relativa a `src/` sin extensión (p. ej. `modules/identity/domain/lockout-policy`). */
  readonly targetSrcPath: string;
  readonly reason: string;
}

/**
 * Lista blanca cerrada de excepciones inter-módulo heredadas de M 0.1.
 */
const CROSS_MODULE_IMPORT_WHITELIST: ReadonlyArray<CrossModuleWhitelistEntry> = Object.freeze([
  {
    sourceModule: "configuration",
    targetSrcPath: "modules/identity/domain/lockout-policy",
    reason: "Excepción aprobada en M 0.1 (P1): reutilización de LockoutPolicyConfig.",
  },
  {
    sourceModule: "configuration",
    sourceSubpath: "adapters/outbound/configuration-security-policy-reader-adapter",
    targetSrcPath: "modules/identity/ports/outbound/security-policy-reader",
    reason: "Excepción heredada de M 0.1 (E3.6): adaptador de Configuration para SecurityPolicyReader.",
  },
]);

const SOURCE_FILE_EXTENSIONS = new Set([".ts", ".tsx", ".mts", ".cts"]);
const FORBIDDEN_CROSS_MODULE_SEGMENTS = new Set(["domain", "application", "adapters"]);
const SHARED_FORBIDDEN_INTERNAL_ROOTS = new Set([
  "modules",
  "app",
  "infrastructure",
  "components",
]);

function toPosixPath(filePath: string): string {
  return filePath.split(path.sep).join("/");
}

function stripTsExtension(posixPath: string): string {
  if (posixPath.endsWith(".d.ts")) {
    return posixPath.slice(0, -5);
  }
  return posixPath.replace(/\.(tsx|ts|mts|cts|jsx|js|mjs|cjs)$/, "");
}

function collectFilesRecursively(dirPath: string, extensionFilter: (ext: string) => boolean): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const collected: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collected.push(...collectFilesRecursively(fullPath, extensionFilter));
    } else if (entry.isFile() && extensionFilter(path.extname(entry.name))) {
      collected.push(fullPath);
    }
  }

  return collected;
}

interface ExtractedModuleReference {
  readonly specifier: string;
  readonly line: number;
}

function getScriptKind(filePath: string): ts.ScriptKind {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".tsx") {
    return ts.ScriptKind.TSX;
  }
  return ts.ScriptKind.TS;
}

function extractStringLiteralText(node: ts.Expression | ts.LiteralTypeNode["literal"]): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return null;
}

/**
 * Extrae todos los especificadores de `import ... from`, `import type ... from`,
 * `export ... from`, `import(...)` dinámicos e `import("...").Tipo` usando el AST de TypeScript.
 */
function extractModuleReferences(filePath: string, content: string): ExtractedModuleReference[] {
  const sourceFile = ts.createSourceFile(
    filePath,
    content,
    ts.ScriptTarget.Latest,
    true,
    getScriptKind(filePath),
  );

  const references: ExtractedModuleReference[] = [];

  function recordSpecifier(node: ts.Node, specifier: string): void {
    const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    references.push({
      specifier,
      line: line + 1,
    });
  }

  function visit(node: ts.Node): void {
    if (ts.isImportDeclaration(node) && node.moduleSpecifier) {
      if (ts.isStringLiteralLike(node.moduleSpecifier)) {
        recordSpecifier(node.moduleSpecifier, node.moduleSpecifier.text);
      }
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      if (ts.isStringLiteralLike(node.moduleSpecifier)) {
        recordSpecifier(node.moduleSpecifier, node.moduleSpecifier.text);
      }
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length >= 1
    ) {
      const firstArg = node.arguments[0];
      const text = extractStringLiteralText(firstArg);
      if (text !== null) {
        recordSpecifier(firstArg, text);
      }
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      const text = extractStringLiteralText(node.argument.literal);
      if (text !== null) {
        recordSpecifier(node.argument, text);
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return references;
}

function isPrismaOrNextPackage(specifier: string): boolean {
  return (
    specifier === "@prisma/client" ||
    specifier.startsWith("@prisma/client/") ||
    specifier === "next" ||
    specifier.startsWith("next/")
  );
}

/**
 * Resuelve un especificador (`@/...` o ruta relativa `./` / `../`) a una ruta normalizada
 * relativa a `src/` sin extensión (p. ej. `modules/identity/domain/lockout-policy`),
 * o `null` si apunta a un paquete externo o fuera de `src/`.
 */
function resolveInternalSrcPath(
  srcDir: string,
  currentFilePath: string,
  specifier: string,
): string | null {
  if (specifier.startsWith("@/")) {
    const normalized = path.posix.normalize(specifier.slice(2));
    if (normalized.startsWith("..")) {
      return null;
    }
    return stripTsExtension(normalized);
  }

  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    const resolvedAbs = path.resolve(path.dirname(currentFilePath), specifier);
    const relToSrc = toPosixPath(path.relative(srcDir, resolvedAbs));
    if (relToSrc.startsWith("..") || path.isAbsolute(relToSrc)) {
      return null;
    }
    return stripTsExtension(relToSrc);
  }

  return null;
}

function isWhitelistedCrossModuleImport(
  sourceModule: string,
  sourceModuleSubpath: string,
  targetSrcPath: string,
): boolean {
  return CROSS_MODULE_IMPORT_WHITELIST.some((entry) => {
    if (entry.sourceModule !== sourceModule) {
      return false;
    }
    if (entry.sourceSubpath !== undefined && entry.sourceSubpath !== sourceModuleSubpath) {
      return false;
    }
    return entry.targetSrcPath === targetSrcPath;
  });
}

function isForbiddenCrossModuleTarget(targetModuleRest: string[]): boolean {
  if (targetModuleRest.length === 0) {
    return true;
  }

  const firstSegment = targetModuleRest[0];
  if (FORBIDDEN_CROSS_MODULE_SEGMENTS.has(firstSegment)) {
    return true;
  }

  if (firstSegment === "ports") {
    return targetModuleRest[1] === "outbound" || targetModuleRest[1] !== "inbound";
  }

  return true;
}

function checkR1SourceImports(rootDir: string): ArchitectureViolation[] {
  const srcDir = path.join(rootDir, "src");
  const files = collectFilesRecursively(srcDir, (ext) => SOURCE_FILE_EXTENSIONS.has(ext));
  const violations: ArchitectureViolation[] = [];

  for (const absFilePath of files) {
    const relToRoot = toPosixPath(path.relative(rootDir, absFilePath));
    const relToSrc = stripTsExtension(toPosixPath(path.relative(srcDir, absFilePath)));
    const srcSegments = relToSrc.split("/");

    const content = fs.readFileSync(absFilePath, "utf8");
    const references = extractModuleReferences(absFilePath, content);

    const isSharedFile = srcSegments[0] === "shared";
    const isModuleFile = srcSegments[0] === "modules" && srcSegments.length >= 3;
    const sourceModule = isModuleFile ? srcSegments[1] : null;
    const sourceModuleSubpath = isModuleFile ? srcSegments.slice(2).join("/") : null;
    const isDomainFile = isModuleFile && srcSegments[2] === "domain";

    for (const ref of references) {
      const targetSrcPath = resolveInternalSrcPath(srcDir, absFilePath, ref.specifier);

      // R1.2: src/shared/**
      if (isSharedFile) {
        if (isPrismaOrNextPackage(ref.specifier)) {
          violations.push({
            rule: "R1_SHARED_IMPORT",
            file: relToRoot,
            line: ref.line,
            message: `src/shared/ no puede importar el paquete "${ref.specifier}" (D-03 / P1).`,
          });
          continue;
        }

        if (targetSrcPath !== null) {
          const targetRoot = targetSrcPath.split("/")[0];
          if (SHARED_FORBIDDEN_INTERNAL_ROOTS.has(targetRoot)) {
            violations.push({
              rule: "R1_SHARED_IMPORT",
              file: relToRoot,
              line: ref.line,
              message: `src/shared/ no puede importar desde "src/${targetRoot}/" ("${ref.specifier}").`,
            });
            continue;
          }
        }
      }

      // R1.3: src/modules/*/domain/**
      if (isDomainFile && isPrismaOrNextPackage(ref.specifier)) {
        violations.push({
          rule: "R1_DOMAIN_IMPORT",
          file: relToRoot,
          line: ref.line,
          message: `La capa domain/ del módulo "${sourceModule}" no puede importar "${ref.specifier}" (DA-005 / P1).`,
        });
      }

      // R1.4: el dominio de un módulo solo importa su propio domain/ (D2-4, incremento 2)
      if (isDomainFile && sourceModule !== null && targetSrcPath !== null) {
        const [root, targetModule, targetLayer] = targetSrcPath.split("/");
        if (root === "modules" && targetModule === sourceModule && targetLayer !== "domain") {
          violations.push({
            rule: "R1_DOMAIN_INTERNAL",
            file: relToRoot,
            line: ref.line,
            message: `La capa domain/ del módulo "${sourceModule}" no puede importar "${ref.specifier}" de su capa "${targetLayer}" (D2-4).`,
          });
        }
      }

      // R1.1: fronteras entre módulos src/modules/<A>/** -> src/modules/<B>/**
      if (
        isModuleFile &&
        sourceModule !== null &&
        sourceModuleSubpath !== null &&
        targetSrcPath !== null
      ) {
        const targetSegments = targetSrcPath.split("/");
        if (targetSegments[0] === "modules" && targetSegments.length >= 2) {
          const targetModule = targetSegments[1];
          const targetModuleRest = targetSegments.slice(2);

          if (
            targetModule !== sourceModule &&
            isForbiddenCrossModuleTarget(targetModuleRest) &&
            !isWhitelistedCrossModuleImport(sourceModule, sourceModuleSubpath, targetSrcPath)
          ) {
            violations.push({
              rule: "R1_CROSS_MODULE_IMPORT",
              file: relToRoot,
              line: ref.line,
              message: `El módulo "${sourceModule}" no puede importar "${ref.specifier}" del módulo "${targetModule}"; solo se permite ports/inbound/ (P1).`,
            });
          }
        }
      }
    }
  }

  return violations;
}

// ---------------------------------------------------------------------------
// R2 — Aislamiento de esquemas Prisma
// ---------------------------------------------------------------------------

interface PrismaFieldDeclaration {
  readonly name: string;
  readonly baseType: string;
  readonly hasRelationAttribute: boolean;
  readonly line: number;
}

interface PrismaBlockDeclaration {
  readonly kind: "model" | "enum";
  readonly name: string;
  readonly fileRelPath: string;
  readonly fileBaseName: string;
  readonly startLine: number;
  readonly schemaAttribute: { readonly value: string; readonly line: number } | null;
  readonly fields: ReadonlyArray<PrismaFieldDeclaration>;
}

/**
 * Reemplaza comentarios `//...` y `/*...*\/` por espacios conservando saltos de línea
 * y literales entre comillas para mantener numeración exacta de líneas.
 */
function stripPrismaCommentsPreservingLines(raw: string): string {
  const chars = Array.from(raw);
  let i = 0;
  let inString = false;

  while (i < chars.length) {
    const ch = chars[i];
    const next = i + 1 < chars.length ? chars[i + 1] : "";

    if (inString) {
      if (ch === "\\" && i + 1 < chars.length) {
        i += 2;
        continue;
      }
      if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }

    if (ch === '"') {
      inString = true;
      i += 1;
      continue;
    }

    // Comentario de línea //...
    if (ch === "/" && next === "/") {
      while (i < chars.length && chars[i] !== "\n") {
        if (chars[i] !== "\r") {
          chars[i] = " ";
        }
        i += 1;
      }
      continue;
    }

    // Comentario de bloque /* ... */
    if (ch === "/" && next === "*") {
      chars[i] = " ";
      chars[i + 1] = " ";
      i += 2;
      while (i < chars.length) {
        if (chars[i] === "*" && i + 1 < chars.length && chars[i + 1] === "/") {
          chars[i] = " ";
          chars[i + 1] = " ";
          i += 2;
          break;
        }
        if (chars[i] !== "\n" && chars[i] !== "\r") {
          chars[i] = " ";
        }
        i += 1;
      }
      continue;
    }

    i += 1;
  }

  return chars.join("");
}

function countParenthesesDelta(line: string): number {
  let delta = 0;
  let inString = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inString) {
      if (ch === "\\" && i + 1 < line.length) {
        i += 1;
        continue;
      }
      if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "(") {
      delta += 1;
    } else if (ch === ")") {
      delta -= 1;
    }
  }

  return delta;
}

function parsePrismaBlocks(
  rootDir: string,
  absFilePath: string,
): PrismaBlockDeclaration[] {
  const raw = fs.readFileSync(absFilePath, "utf8");
  const cleaned = stripPrismaCommentsPreservingLines(raw);
  const lines = cleaned.split(/\r?\n/);

  const fileRelPath = toPosixPath(path.relative(rootDir, absFilePath));
  const fileBaseName = path.basename(absFilePath);
  const blocks: PrismaBlockDeclaration[] = [];

  let lineIdx = 0;
  while (lineIdx < lines.length) {
    const headerMatch = /^\s*(model|enum)\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{(.*)$/.exec(
      lines[lineIdx],
    );
    if (!headerMatch) {
      lineIdx += 1;
      continue;
    }

    const kind = headerMatch[1] as "model" | "enum";
    const name = headerMatch[2];
    const startLine = lineIdx + 1;

    let braceDepth = 1;
    const bodyLines: Array<{ readonly lineNumber: number; readonly text: string }> = [];

    const trailingOnHeader = headerMatch[3];
    if (trailingOnHeader.trim().length > 0) {
      let innerText = "";
      for (const ch of trailingOnHeader) {
        if (ch === "{") {
          braceDepth += 1;
        } else if (ch === "}") {
          braceDepth -= 1;
          if (braceDepth === 0) {
            break;
          }
        }
        if (braceDepth > 0) {
          innerText += ch;
        }
      }
      if (innerText.trim().length > 0) {
        bodyLines.push({ lineNumber: startLine, text: innerText });
      }
    }

    lineIdx += 1;
    while (lineIdx < lines.length && braceDepth > 0) {
      const currentLine = lines[lineIdx];
      let innerText = "";
      for (const ch of currentLine) {
        if (ch === "{") {
          braceDepth += 1;
        } else if (ch === "}") {
          braceDepth -= 1;
          if (braceDepth === 0) {
            break;
          }
        }
        if (braceDepth > 0) {
          innerText += ch;
        }
      }
      bodyLines.push({ lineNumber: lineIdx + 1, text: innerText });
      lineIdx += 1;
    }

    // Agrupar sentencias multilínea (p. ej. @relation(...) repartido en varias líneas).
    const statements: Array<{ readonly lineNumber: number; readonly text: string }> = [];
    let pendingLines: string[] = [];
    let pendingStartLine = startLine;
    let parenDepth = 0;

    for (const entry of bodyLines) {
      const trimmed = entry.text.trim();
      if (trimmed.length === 0 && parenDepth <= 0) {
        continue;
      }

      if (pendingLines.length === 0) {
        pendingStartLine = entry.lineNumber;
      }
      pendingLines.push(trimmed);
      parenDepth += countParenthesesDelta(trimmed);

      if (parenDepth <= 0) {
        statements.push({
          lineNumber: pendingStartLine,
          text: pendingLines.join(" "),
        });
        pendingLines = [];
        parenDepth = 0;
      }
    }

    if (pendingLines.length > 0) {
      statements.push({
        lineNumber: pendingStartLine,
        text: pendingLines.join(" "),
      });
    }

    let schemaAttribute: { readonly value: string; readonly line: number } | null = null;
    const fields: PrismaFieldDeclaration[] = [];

    for (const stmt of statements) {
      const schemaMatch = /^@@schema\s*\(\s*"([^"]*)"\s*\)/.exec(stmt.text);
      if (schemaMatch) {
        schemaAttribute = {
          value: schemaMatch[1],
          line: stmt.lineNumber,
        };
        continue;
      }

      if (stmt.text.startsWith("@@")) {
        continue;
      }

      if (kind === "model") {
        const fieldMatch =
          /^([A-Za-z_][A-Za-z0-9_]*)\s+([A-Za-z_][A-Za-z0-9_]*)(\[\]|\?)?(?:\s+([\s\S]*))?$/.exec(
            stmt.text,
          );
        if (fieldMatch) {
          const attributes = fieldMatch[4] ?? "";
          fields.push({
            name: fieldMatch[1],
            baseType: fieldMatch[2],
            hasRelationAttribute: /(?:^|\s)@relation\b/.test(attributes),
            line: stmt.lineNumber,
          });
        }
      }
    }

    blocks.push({
      kind,
      name,
      fileRelPath,
      fileBaseName,
      startLine,
      schemaAttribute,
      fields,
    });
  }

  return blocks;
}

function expectedSchemaForPrismaFile(fileBaseName: string): string {
  const stem = path.basename(fileBaseName, ".prisma");
  return stem.replace(/-/g, "_");
}

function checkR2PrismaSchemas(rootDir: string): ArchitectureViolation[] {
  const singleSchemaPath = path.join(rootDir, "prisma", "schema.prisma");
  const multiSchemaDir = path.join(rootDir, "prisma", "schema");

  const hasSingleSchema = fs.existsSync(singleSchemaPath) && fs.statSync(singleSchemaPath).isFile();
  const multiSchemaFiles = collectFilesRecursively(multiSchemaDir, (ext) => ext === ".prisma");
  const hasMultiSchema = multiSchemaFiles.length > 0;

  if (hasSingleSchema && hasMultiSchema) {
    return [
      {
        rule: "R2_PRISMA_SCHEMA",
        file: "prisma/schema.prisma",
        line: 1,
        message:
          "Configuración Prisma ambigua: no deben coexistir prisma/schema.prisma y prisma/schema/*.prisma.",
      },
    ];
  }

  if (!hasSingleSchema && !hasMultiSchema) {
    return [
      {
        rule: "R2_PRISMA_SCHEMA",
        file: "prisma",
        line: 1,
        message:
          "No se encontró esquema Prisma en prisma/schema.prisma ni en prisma/schema/*.prisma.",
      },
    ];
  }

  const violations: ArchitectureViolation[] = [];

  // Modo archivo único actual (M 0.1)
  if (hasSingleSchema) {
    const blocks = parsePrismaBlocks(rootDir, singleSchemaPath);
    for (const block of blocks) {
      if (block.schemaAttribute === null || block.schemaAttribute.value.trim().length === 0) {
        violations.push({
          rule: "R2_PRISMA_SCHEMA",
          file: block.fileRelPath,
          line: block.startLine,
          message: `El ${block.kind} "${block.name}" debe declarar explícitamente @@schema("...").`,
        });
      }
    }
    return violations;
  }

  // Modo multi-archivo (WP-0.1+: prisma/schema/*.prisma)
  const allBlocks: PrismaBlockDeclaration[] = [];
  for (const filePath of multiSchemaFiles) {
    allBlocks.push(...parsePrismaBlocks(rootDir, filePath));
  }

  const modelIndex = new Map<string, PrismaBlockDeclaration>();
  for (const block of allBlocks) {
    if (block.kind === "model") {
      modelIndex.set(block.name, block);
    }
  }

  for (const block of allBlocks) {
    if (block.fileBaseName === "base.prisma") {
      violations.push({
        rule: "R2_PRISMA_SCHEMA",
        file: block.fileRelPath,
        line: block.startLine,
        message: `base.prisma solo puede contener datasource y generator; el ${block.kind} "${block.name}" debe ubicarse en el archivo de su esquema.`,
      });
      continue;
    }

    const expectedSchema = expectedSchemaForPrismaFile(block.fileBaseName);
    if (block.schemaAttribute === null || block.schemaAttribute.value.trim().length === 0) {
      violations.push({
        rule: "R2_PRISMA_SCHEMA",
        file: block.fileRelPath,
        line: block.startLine,
        message: `El ${block.kind} "${block.name}" en ${block.fileBaseName} debe declarar @@schema("${expectedSchema}").`,
      });
    } else if (block.schemaAttribute.value !== expectedSchema) {
      violations.push({
        rule: "R2_PRISMA_SCHEMA",
        file: block.fileRelPath,
        line: block.schemaAttribute.line,
        message: `El ${block.kind} "${block.name}" en ${block.fileBaseName} declara @@schema("${block.schemaAttribute.value}"), pero le corresponde @@schema("${expectedSchema}").`,
      });
    }

    if (block.kind === "model") {
      for (const field of block.fields) {
        const targetModel = modelIndex.get(field.baseType);

        if (targetModel !== undefined && targetModel.fileRelPath !== block.fileRelPath) {
          violations.push({
            rule: "R2_PRISMA_RELATION",
            file: block.fileRelPath,
            line: field.line,
            message: `El campo "${block.name}.${field.name}" referencia mediante relación Prisma al modelo "${targetModel.name}" definido en ${targetModel.fileRelPath}; entre módulos solo se permiten referencias por ID escalar (P2).`,
          });
        } else if (field.hasRelationAttribute && targetModel === undefined) {
          violations.push({
            rule: "R2_PRISMA_RELATION",
            file: block.fileRelPath,
            line: field.line,
            message: `El campo "${block.name}.${field.name}" declara @relation hacia "${field.baseType}", que no está definido como model en ${block.fileBaseName} (P2).`,
          });
        }
      }
    }
  }

  return violations;
}

export function checkArchitecture(rootDir: string = process.cwd()): ArchitectureViolation[] {
  const r1Violations = checkR1SourceImports(rootDir);
  const r2Violations = checkR2PrismaSchemas(rootDir);
  return [...r1Violations, ...r2Violations];
}

export function formatArchitectureViolation(violation: ArchitectureViolation): string {
  return `[${violation.rule}] ${violation.file}:${violation.line} — ${violation.message}`;
}

function runCli(): void {
  const violations = checkArchitecture(process.cwd());

  if (violations.length === 0) {
    console.log("Verificación de arquitectura completada sin violaciones (R1 imports + R2 Prisma).");
    process.exitCode = 0;
    return;
  }

  console.error(
    `Se detectaron ${violations.length} violación(es) arquitectónica(s):`,
  );
  for (const violation of violations) {
    console.error(`  - ${formatArchitectureViolation(violation)}`);
  }
  process.exitCode = 1;
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  runCli();
}
