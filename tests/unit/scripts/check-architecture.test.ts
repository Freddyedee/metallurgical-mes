import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  checkArchitecture,
  formatArchitectureViolation,
} from "../../../scripts/check-architecture";

const tempDirs: string[] = [];

function createFixtureWorkspace(files: Readonly<Record<string, string>>): string {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "mes-check-arch-"));
  tempDirs.push(rootDir);

  for (const [relativePath, content] of Object.entries(files)) {
    const fullPath = path.join(rootDir, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, "utf8");
  }

  return rootDir;
}

const VALID_SINGLE_PRISMA_SCHEMA = `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["identity"]
}

enum UserStatus {
  ACTIVE
  INACTIVE

  @@schema("identity")
}

model User {
  id     String     @id
  status UserStatus

  @@schema("identity")
}
`;

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("scripts/check-architecture — repositorio vigente (M 0.1)", () => {
  it("pasa sin violaciones sobre el estado real del repositorio", () => {
    const violations = checkArchitecture(process.cwd());
    expect(violations).toEqual([]);
  });
});

describe("scripts/check-architecture — Regla R1 (fronteras de imports en src/)", () => {
  it("permite imports entre módulos hacia ports/inbound/ y la excepción aprobada configuration -> identity/domain/lockout-policy", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/identity/domain/lockout-policy.ts": `
        export interface LockoutPolicyConfig {
          readonly maxFailedAttempts: number;
        }
      `,
      "src/modules/identity/ports/inbound/authorization-service.ts": `
        export interface AuthorizationService {
          authorize(): Promise<void>;
        }
      `,
      "src/modules/configuration/application/use-case.ts": `
        import type { LockoutPolicyConfig } from "@/modules/identity/domain/lockout-policy";
        import type { AuthorizationService } from "@/modules/identity/ports/inbound/authorization-service";
        export type Deps = { policy: LockoutPolicyConfig; auth: AuthorizationService };
      `,
      "src/modules/reception/application/register-lot.ts": `
        import type { AuthorizationService } from "../../identity/ports/inbound/authorization-service";
        export type ReceptionAuth = AuthorizationService;
      `,
      "src/shared/decimal/calc.ts": `
        export const ZERO = "0";
      `,
    });

    expect(checkArchitecture(rootDir)).toEqual([]);
  });

  it("detecta imports ilegales inter-módulo (import, import type, export from, import() dinámico y rutas relativas)", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/identity/domain/user.ts": `export class User {}`,
      "src/modules/identity/application/login.ts": `export class Login {}`,
      "src/modules/identity/adapters/outbound/prisma-user-repo.ts": `export class PrismaUserRepo {}`,
      "src/modules/identity/ports/outbound/clock.ts": `export interface Clock { now(): Date }`,
      "src/modules/reception/application/illegal-imports.ts": [
        `import { User } from "@/modules/identity/domain/user";`,
        `import type { Clock } from "@/modules/identity/ports/outbound/clock";`,
        `export { Login } from "../../identity/application/login";`,
        `export async function loadAdapter() {`,
        `  return import("@/modules/identity/adapters/outbound/prisma-user-repo");`,
        `}`,
      ].join("\n"),
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(4);
    expect(violations.map((v) => ({ rule: v.rule, file: v.file, line: v.line }))).toEqual([
      {
        rule: "R1_CROSS_MODULE_IMPORT",
        file: "src/modules/reception/application/illegal-imports.ts",
        line: 1,
      },
      {
        rule: "R1_CROSS_MODULE_IMPORT",
        file: "src/modules/reception/application/illegal-imports.ts",
        line: 2,
      },
      {
        rule: "R1_CROSS_MODULE_IMPORT",
        file: "src/modules/reception/application/illegal-imports.ts",
        line: 3,
      },
      {
        rule: "R1_CROSS_MODULE_IMPORT",
        file: "src/modules/reception/application/illegal-imports.ts",
        line: 5,
      },
    ]);
    expect(formatArchitectureViolation(violations[0])).toContain(
      "[R1_CROSS_MODULE_IMPORT] src/modules/reception/application/illegal-imports.ts:1",
    );
  });

  it("rechaza que otro módulo distinto de configuration use identity/domain/lockout-policy", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/identity/domain/lockout-policy.ts": `export interface LockoutPolicyConfig {}`,
      "src/modules/commercial/application/check-lockout.ts": `import type { LockoutPolicyConfig } from "@/modules/identity/domain/lockout-policy";\nexport type X = LockoutPolicyConfig;`,
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.rule).toBe("R1_CROSS_MODULE_IMPORT");
    expect(violations[0]?.line).toBe(1);
  });

  it("rechaza que audit/adapters/outbound/prisma-audit-writer importe identity/ports/outbound/audit-writer tras WP-0.2", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/identity/ports/outbound/audit-writer.ts": `export interface AuditWriter {}`,
      "src/modules/audit/adapters/outbound/prisma-audit-writer.ts": `import type { AuditWriter } from "@/modules/identity/ports/outbound/audit-writer";\nexport type X = AuditWriter;`,
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(1);
    expect(violations[0]?.rule).toBe("R1_CROSS_MODULE_IMPORT");
    expect(violations[0]?.file).toBe("src/modules/audit/adapters/outbound/prisma-audit-writer.ts");
    expect(violations[0]?.line).toBe(1);
  });

  it("detecta imports prohibidos dentro de src/shared/ (modules, app, infrastructure, components, @prisma/client y next)", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/identity/domain/role.ts": `export type Role = string;`,
      "src/app/_shared/action-result.ts": `export type ActionResult = { ok: boolean };`,
      "src/infrastructure/database/prisma-client.ts": `export const db = null;`,
      "src/components/ui/button.tsx": `export const Button = () => null;`,
      "src/shared/bad-shared.ts": [
        `import type { Role } from "@/modules/identity/domain/role";`,
        `import type { ActionResult } from "../app/_shared/action-result";`,
        `import { db } from "@/infrastructure/database/prisma-client";`,
        `export { Button } from "@/components/ui/button";`,
        `import { PrismaClient } from "@prisma/client";`,
        `import { redirect } from "next/navigation";`,
        `export type Used = [Role, ActionResult, typeof db, typeof PrismaClient, typeof redirect];`,
      ].join("\n"),
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(6);
    expect(violations.every((v) => v.rule === "R1_SHARED_IMPORT")).toBe(true);
    expect(violations.map((v) => v.line)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("detecta imports de @prisma/client o next dentro de src/modules/*/domain/", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/balance/domain/metallurgical-balance.ts": [
        `import type { Prisma } from "@prisma/client";`,
        `import { headers } from "next/headers";`,
        `export type Leak = [Prisma.Decimal, typeof headers];`,
      ].join("\n"),
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(2);
    expect(violations.map((v) => ({ rule: v.rule, line: v.line }))).toEqual([
      { rule: "R1_DOMAIN_IMPORT", line: 1 },
      { rule: "R1_DOMAIN_IMPORT", line: 2 },
    ]);
  });
});

describe("scripts/check-architecture — Regla R2 (aislamiento de esquemas Prisma)", () => {
  it("en modo archivo único exige @@schema(...) en todo model y enum", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": [
        `datasource db {`,
        `  provider = "postgresql"`,
        `  url      = env("DATABASE_URL")`,
        `  schemas  = ["identity"]`,
        `}`,
        `enum MissingSchemaEnum {`,
        `  ACTIVO`,
        `}`,
        `model MissingSchemaModel {`,
        `  id String @id`,
        `}`,
      ].join("\n"),
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(2);
    expect(violations.map((v) => ({ rule: v.rule, line: v.line }))).toEqual([
      { rule: "R2_PRISMA_SCHEMA", line: 6 },
      { rule: "R2_PRISMA_SCHEMA", line: 9 },
    ]);
  });

  it("en modo multi-archivo acepta relaciones internas del mismo archivo y mapeo kebab-case -> snake_case (excluyendo base.prisma)", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema/base.prisma": [
        `generator client {`,
        `  provider = "prisma-client-js"`,
        `}`,
        `datasource db {`,
        `  provider = "postgresql"`,
        `  url      = env("DATABASE_URL")`,
        `  schemas  = ["master_data", "reception"]`,
        `}`,
      ].join("\n"),
      "prisma/schema/master-data.prisma": [
        `enum RecordStatus {`,
        `  ACTIVO`,
        `  INACTIVO`,
        `  @@schema("master_data")`,
        `}`,
        `model Mine {`,
        `  id      String       @id`,
        `  status  RecordStatus`,
        `  drivers Driver[]`,
        `  @@schema("master_data")`,
        `}`,
        `model Driver {`,
        `  id     String @id`,
        `  mineId String`,
        `  mine   Mine   @relation(fields: [mineId], references: [id])`,
        `  @@schema("master_data")`,
        `}`,
      ].join("\n"),
      "prisma/schema/reception.prisma": [
        `model OreReceptionLot {`,
        `  id     String @id`,
        `  mineId String @db.VarChar(128)`,
        `  @@schema("reception")`,
        `}`,
      ].join("\n"),
    });

    expect(checkArchitecture(rootDir)).toEqual([]);
  });

  it("en modo multi-archivo detecta @relation cruzada entre archivos y @@schema faltante o incorrecto", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema/base.prisma": [
        `datasource db {`,
        `  provider = "postgresql"`,
        `  url      = env("DATABASE_URL")`,
        `  schemas  = ["master_data", "reception"]`,
        `}`,
      ].join("\n"),
      "prisma/schema/master-data.prisma": [
        `model Mine {`,
        `  id String @id`,
        `  @@schema("master_data")`,
        `}`,
        `enum WrongSchemaEnum {`,
        `  ACTIVO`,
        `  @@schema("configuration")`,
        `}`,
      ].join("\n"),
      "prisma/schema/reception.prisma": [
        `model ReceptionLot {`,
        `  id     String @id`,
        `  mineId String`,
        `  mine   Mine   @relation(`,
        `    fields: [mineId],`,
        `    references: [id]`,
        `  )`,
        `}`,
      ].join("\n"),
    });

    const violations = checkArchitecture(rootDir);
    expect(violations).toHaveLength(3);
    expect(
      violations.map((v) => ({
        rule: v.rule,
        file: v.file,
        line: v.line,
      })),
    ).toEqual([
      {
        rule: "R2_PRISMA_SCHEMA",
        file: "prisma/schema/master-data.prisma",
        line: 7,
      },
      {
        rule: "R2_PRISMA_SCHEMA",
        file: "prisma/schema/reception.prisma",
        line: 1,
      },
      {
        rule: "R2_PRISMA_RELATION",
        file: "prisma/schema/reception.prisma",
        line: 4,
      },
    ]);
  });
});

describe("scripts/check-architecture — Regla R1.4 (R1_DOMAIN_INTERNAL, D2-4)", () => {
  const domainRule = (violations: ReturnType<typeof checkArchitecture>) =>
    violations.filter((v) => v.rule === "R1_DOMAIN_INTERNAL");

  it("detecta que domain/ importe application/, adapters/ o ports/ de su propio módulo", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/balance/application/use-case.ts": `export class UseCase {}`,
      "src/modules/balance/adapters/outbound/repo.ts": `export class Repo {}`,
      "src/modules/balance/ports/inbound/query.ts": `export interface Query {}`,
      "src/modules/balance/domain/bad.ts": [
        `import { UseCase } from "@/modules/balance/application/use-case";`,
        `import { Repo } from "../adapters/outbound/repo";`,
        `import type { Query } from "@/modules/balance/ports/inbound/query";`,
      ].join("\n"),
    });

    const violations = domainRule(checkArchitecture(rootDir));
    expect(violations.map((v) => [v.file, v.line])).toEqual([
      ["src/modules/balance/domain/bad.ts", 1],
      ["src/modules/balance/domain/bad.ts", 2],
      ["src/modules/balance/domain/bad.ts", 3],
    ]);
    expect(formatArchitectureViolation(violations[0])).toContain("[R1_DOMAIN_INTERNAL]");
  });

  it("permite que domain/ importe src/shared/ y su propio domain/", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/balance/domain/holdup/a.ts": `export const A = 1;`,
      "src/modules/balance/domain/b.ts": [
        `import { dec } from "@/shared/decimal/decimal";`,
        `import { A } from "./holdup/a";`,
        `export const B = [dec, A];`,
      ].join("\n"),
      "src/shared/decimal/decimal.ts": `export const dec = 1;`,
    });

    expect(domainRule(checkArchitecture(rootDir))).toEqual([]);
  });

  it("no aplica a capas que no son domain/", () => {
    const rootDir = createFixtureWorkspace({
      "prisma/schema.prisma": VALID_SINGLE_PRISMA_SCHEMA,
      "src/modules/balance/domain/entity.ts": `export class Entity {}`,
      "src/modules/balance/application/use-case.ts": `import { Entity } from "@/modules/balance/domain/entity";`,
    });

    expect(domainRule(checkArchitecture(rootDir))).toEqual([]);
  });
});
