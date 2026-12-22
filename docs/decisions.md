# Registro de Decisiones de Sprint 0 (D-01 a D-08)

Este documento registra las decisiones operativas y técnicas confirmadas para Sprint 0 (habilitación de desarrollo paralelo sobre S1–S4), complementando las decisiones arquitectónicas estructurales `DA-001`–`DA-009` vigentes en [`docs/architecture/DECISIONS.md`](architecture/DECISIONS.md).

> **Fuente:** `docs/Sprint-0/Sprint-0_ PLAN ANALÍTICO Y TÉCNICO_v2.md` (§2.3).
> **Rama de formalización:** `chore/sprint-0-parallel-foundation` (WP-0.0).

---

## Tabla resumen

| ID | Tema | Decisión confirmada | Estado |
|---|---|---|---|
| **D-01** | Aritmética decimal | `decimal.js`, precisión 40, `ROUND_HALF_UP` | Confirmada |
| **D-02** | Validación en capa de entrada | `zod` en Server Actions (dominio mantiene validaciones manuales) | Confirmada |
| **D-03** | Núcleo compartido puro | Crear `src/shared/` (sin Prisma, Next.js ni imports de módulos) | Confirmada |
| **D-04** | Idioma de identificadores y estados | Código/BD en inglés; literales de estado de negocio en español según spec v1.0 | Confirmada |
| **D-05** | Propiedad de `ConcentrateLot` y almacén | `operations` (S2) es dueño; libro *append-only*; S4 escribe vía `ConcentrateLotCommandService` | Confirmada |
| **D-06** | Parámetros operativos y zona horaria | Versionados e inmutables (`revision`, `effectiveFrom`); `plantTimeZone = "America/Caracas"` | Confirmada |
| **D-07** | Selección de adaptadores seeded | Solo dev/test vía `MES_ADAPTER_<MODULO>`; error fatal si `NODE_ENV=production` usa `seeded` | Confirmada |
| **D-08** | Guardián de archivos compartidos | `freddy` | Confirmada |

---

## Detalle de decisiones

### D-01 — Aritmética decimal exacta

- **Decisión:** Utilizar `decimal.js` (versión exacta fijada en `package.json`) encapsulado en `src/shared/decimal/decimal.ts` mediante un contexto aislado (`Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP })`).
- **Reglas asociadas:**
  - Prohibido usar `Number()` o `parseFloat()` sobre cantidades físicas, leyes, porcentajes, desviaciones estándar o importes monetarios.
  - El redondeo se aplica únicamente al persistir o mostrar según la escala lógica del campo (`docs/conventions.md`).
  - Toda cantidad que cruza fronteras entre módulos o Server Actions viaja como `DecimalString`.

### D-02 — Validación de entrada con Zod

- **Decisión:** Incorporar `zod` (versión exacta fijada en `package.json`) para validar entradas en la capa de entrada (Server Actions).
- **Reglas asociadas:**
  - Los módulos de `domain/` mantienen sus validaciones manuales sin depender de `zod` (defensa en profundidad e independencia tecnológica, `DA-005`).

### D-03 — Paquete compartido puro `src/shared/`

- **Decisión:** Crear `src/shared/` como espacio de utilidades puras reutilizables entre módulos (`decimal/`, `time/`, `json/`, y posteriormente `codes/` y `demo-scenario/`).
- **Reglas asociadas:**
  - Prohibido importar `@prisma/client`, `next`, `react`, `src/app/` o `src/modules/` desde `src/shared/`.
  - Propiedad y revisión: guardián (`D-08`).

### D-04 — Convención de idioma

- **Decisión:**
  - Identificadores técnicos (archivos, carpetas, tipos, interfaces, funciones, campos, modelos Prisma, tablas y columnas SQL) en **inglés**.
  - **Literales de estado y enumeraciones de negocio** en **español**, exactamente como figuran en `docs/Sprint-0/02_Especificacion_Software_MES_V1.md` (`PENDIENTE_LAB`, `CERTIFICADO`, `APILADO`, `RECHAZADO`, `FLOTACION`, `LIXIVIACION`, `LIBERADO_PARA_VENTA`, etc.).
- **Referencia:** Mapeo oficial en [`docs/glossary.md`](glossary.md).

### D-05 — Propiedad de `ConcentrateLot` y saldo de almacén

- **Decisión:** `operations` (S2) es el único dueño de la entidad `ConcentrateLot` y del libro de movimientos *append-only* del almacén de concentrado (`ENTRADA` de RF-024, `SALIDA` de RF-035, `AJUSTE` de RF-032). El saldo vigente se obtiene como la suma de movimientos del libro.
- **Reglas asociadas:**
  - `commercial` (S4) no muta tablas de `operations`; actualiza estado comercial, recálculo de TMS y descuentos de despacho exclusivamente mediante el contrato `ConcentrateLotCommandService` dentro de la transacción del llamador.
  - `commercial` conserva únicamente sus propias entidades en el esquema `commercial` (certificado comercial, contratos *Smelter Terms*, reservas, órdenes/despachos y valorizaciones).

### D-06 — Parámetros operativos versionados y zona horaria de planta

- **Decisión:** Los parámetros operativos (RF-006, ámbito `ACT-07`) se modelan como conjuntos versionados e inmutables identificados por `revision` y `effectiveFrom` (una modificación crea una nueva fila; nunca `UPDATE`).
- **Zona horaria oficial de planta:** `plantTimeZone = "America/Caracas"` (IANA).
- **No retroactividad:** Las consultas operativas resuelven la revisión vigente según `asOf`; los cierres y *snapshots* (RF-026) congelan los parámetros aplicados.

### D-07 — Adaptadores *seeded* restringidos a dev/test

- **Decisión:** La composición de cada módulo selecciona el adaptador mediante la variable de entorno `MES_ADAPTER_<MODULO>=seeded|prisma` (valor por defecto `seeded` en desarrollo mientras no exista el adaptador real).
- **Salvaguarda obligatoria:** La composición debe lanzar un **error fatal al arrancar** si `NODE_ENV=production` intenta utilizar cualquier adaptador `seeded`.

### D-08 — Guardián del repositorio

- **Decisión:** `freddy` es el responsable (guardián) de los archivos compartidos (`src/shared/`, `src/modules/audit/`, `permissions.ts`, `src/app/_shared/`, `src/app/_server/`, `navigation.ts`, `prisma/schema/base.prisma`, `master-data.prisma`, `configuration.prisma`, `prisma/migrations/`, `prisma/seed.ts`, `docker/`, `.github/`, `scripts/`, `package.json`) y de la revisión de contratos y migraciones oficiales antes de su fusión a `main`.
