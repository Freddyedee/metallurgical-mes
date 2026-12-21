/**
 * Resolución centralizada del modo de adaptador por módulo y guardia de producción (D-07).
 *
 * Lee `MES_ADAPTER_<MODULO>` (`seeded` | `prisma`), aplicando el modo por defecto
 * declarado por el composition root del módulo.
 *
 * Reglas de seguridad:
 * - Si `NODE_ENV === "production"` y el modo resuelto es `"seeded"`, lanza error fatal.
 * - Si el valor de `MES_ADAPTER_<MODULO>` no es `"seeded"` ni `"prisma"`, lanza error.
 * - Si el módulo aún no soporta el modo solicitado (`supportsPrisma` / `supportsSeeded`),
 *   lanza un error explícito.
 */
export type AdapterMode = "seeded" | "prisma";

export interface ResolveAdapterModeOptions {
  readonly moduleName: string;
  readonly defaultMode: AdapterMode;
  readonly supportsPrisma: boolean;
  readonly supportsSeeded: boolean;
  readonly env?: Readonly<Record<string, string | undefined>>;
}

export function getAdapterEnvVarName(moduleName: string): string {
  return `MES_ADAPTER_${moduleName.replace(/-/g, "_").toUpperCase()}`;
}

export function resolveAdapterMode(options: ResolveAdapterModeOptions): AdapterMode {
  const env = options.env ?? process.env;
  const envVarName = getAdapterEnvVarName(options.moduleName);
  const rawValue = env[envVarName];

  let mode: AdapterMode;
  if (rawValue === undefined || rawValue.trim().length === 0) {
    mode = options.defaultMode;
  } else {
    const normalized = rawValue.trim().toLowerCase();
    if (normalized !== "seeded" && normalized !== "prisma") {
      throw new Error(
        `Valor inválido para ${envVarName}: "${rawValue}". Valores permitidos: "seeded" | "prisma".`,
      );
    }
    mode = normalized;
  }

  if (env.NODE_ENV === "production" && mode === "seeded") {
    throw new Error(
      `SEGURIDAD (D-07): Está prohibido resolver el módulo "${options.moduleName}" con adaptador "seeded" cuando NODE_ENV=production. Configura ${envVarName}=prisma con una implementación real.`,
    );
  }

  if (mode === "prisma" && !options.supportsPrisma) {
    throw new Error(
      `El módulo "${options.moduleName}" aún no dispone de un adaptador "prisma" implementado (${envVarName}=prisma).`,
    );
  }

  if (mode === "seeded" && !options.supportsSeeded) {
    throw new Error(
      `El módulo "${options.moduleName}" no soporta el adaptador "seeded" (${envVarName}=seeded); solo opera con "prisma".`,
    );
  }

  return mode;
}
