# Convenciones de Ingeniería y Arquitectura (MES v1.0)

Este documento consolida las convenciones heredadas de M 0.1 y las reglas arquitectónicas aplicables a partir de Sprint 0 para habilitar el desarrollo paralelo de S1–S4.

---

## 1. Convenciones heredadas de M 0.1

- **Nomenclatura:**
  - Archivos y carpetas en `kebab-case` (en inglés).
  - Clases, interfaces, tipos y componentes en `PascalCase`.
  - Constantes exportadas en `UPPER_SNAKE_CASE`.
  - Literales de estado de negocio en español según [`docs/guides/glossary.md`](glossary.md) (`D-04`).
- **Imports y exports:**
  - **Sin *barrel exports* (`index.ts`)**: importar siempre desde el archivo concreto.
  - Usar el alias `@/*` (mapeado a `./src/*`) para imports entre carpetas o capas distantes.
- **Capas hexagonales por módulo (`src/modules/<modulo>/`):**
  - `domain/`: entidades, políticas, cálculos puros e invariantes. Sin dependencias de Next.js, React, Prisma ni `zod`.
  - `ports/inbound/`: contratos públicos hacia otros módulos y capa web (incluidos `*-command-service.ts`).
  - `ports/outbound/` (y `repositories/`): contratos de persistencia, reloj e integraciones propias del módulo.
  - `application/` (`dto/`, `errors/`, `use-cases/`, `context/`): orquestación de casos de uso.
  - `adapters/outbound/`: adaptadores Prisma, seeded o externos.
- **Capa web y composición:**
  - Rutas autenticadas en `src/app/(authenticated)/<ruta>/` con Server Components (lectura) y Server Actions en `_actions/` (mutaciones validadas con `zod`, `D-02`).
  - Un archivo de composición por módulo en `src/infrastructure/composition/<modulo>.ts`, exponiendo dependencias congeladas (`Object.freeze`).
- **Pruebas:**
  - `tests/unit/`, `tests/integration/` y `tests/e2e/`.
  - Suites contractuales reutilizables en `tests/unit/<modulo>/contracts/<puerto>.contract.ts` con patrón `run<Puerto>ContractSuite(factory)`.

---

## 2. Tipos lógicos decimales en Prisma

Prisma no admite alias de tipos reutilizables en el esquema, por lo que el tipo exacto debe repetirse en cada columna numérica decimal. Toda columna de cantidad, ley, porcentaje, dinero o desviación estándar debe seguir esta tabla:

| Tipo lógico | Tipo Prisma | Uso |
|---|---|---|
| `MASS_T` | `Decimal @db.Decimal(16,4)` | TMH, TMS, toneladas de metal fino |
| `WEIGH_T` | `Decimal @db.Decimal(12,2)` | Peso bruto y tara en báscula (2 decimales según RF-009) |
| `GRADE` | `Decimal @db.Decimal(14,6)` | Leyes en la unidad base del elemento (`%`, `g/t`, `ppm`) |
| `PERCENT` | `Decimal @db.Decimal(9,4)` | Humedad, `%` sólidos, tolerancias, umbrales |
| `MONEY_USD` | `Decimal @db.Decimal(18,4)` | Importes comerciales en USD |
| `SIGMA` | `Decimal @db.Decimal(14,8)` | Desviaciones estándar instrumentales ($\sigma_j$) |

---

## 3. Reglas arquitectónicas (P1–P5)

- **P1 — Fronteras de módulo:**
  Un módulo `A` nunca importa `domain/`, `application/`, `adapters/` ni `ports/outbound/` de otro módulo `B` (`B !== A`). Solo puede importar `ports/inbound/`.
  - *Única excepción aprobada en M 0.1:* `configuration` → `identity/domain/lockout-policy.ts`.
  - `src/shared/**` no importa `src/modules/`, `src/app/`, `@prisma/client`, `next` ni `react`.
  - `domain/` no importa `@prisma/client`, `next` ni `zod`.

- **P2 — Referencias por ID escalar (sin `@relation` cruzadas):**
  Entre módulos solo se almacenan columnas escalares (p. ej. `String @db.Uuid` o el tipo de ID vigente), sin `@relation` ni claves foráneas cruzando archivos `prisma/schema/*.prisma`. La integridad referencial entre módulos se valida en los casos de uso mediante los puertos de entrada correspondientes.

- **P3 — Cantidades como `DecimalString`:**
  En puertos, DTOs, `ActionResult.data`, `previousValue`/`newValue` de auditoría y cargas de eventos críticos, toda cantidad física o monetaria viaja como `DecimalString` (definido en `src/shared/decimal/decimal.ts`).
  - Los objetos `Decimal` no son serializables entre Server Actions y Client Components.
  - Prohibido usar `Number()` o `parseFloat()` sobre cantidades decimales; operar siempre con los helpers de `src/shared/decimal/decimal.ts` (`precision: 40`, `ROUND_HALF_UP`).

- **P4 — Query services son hojas:**
  Un *query service* depende únicamente de los repositorios de su propio módulo (más `master-data` y `configuration`), nunca de *query services* de otros módulos. Esto garantiza un grafo de composición acíclico.

- **P5 — Escrituras cruzadas solo mediante `*-command-service.ts`:**
  Las mutaciones entre módulos se realizan exclusivamente a través de puertos inbound con sufijo `*-command-service.ts`, ejecutados dentro de la transacción activa del llamador (`AsyncLocalStorage` de `PrismaTransactionRunner`).

---

## 4. Plantilla SQL de tabla inmutable (*append-only*)

Toda tabla inmutable nueva (parámetros operativos versionados, certificados analíticos, *snapshots* de pre-cierre, actas de balance, valorizaciones emitidas, libro de movimientos de almacén) debe protegerse en PostgreSQL con un trigger genérico y privilegios mínimos.

> **Importante:** No modificar ni eliminar `audit.prevent_audit_log_mutation()` ni `audit_log_immutable_trigger` (usados por M 0.1 y `tests/e2e/helpers/e2e-db.ts`).

### 4.1 Función genérica (definida una sola vez en migración)

```sql
CREATE OR REPLACE FUNCTION "configuration"."prevent_immutable_row_mutation"()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'La tabla %.% es inmutable (append-only): operación % prohibida',
        TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP;
END;
$$ LANGUAGE plpgsql;
```

### 4.2 Aplicación por tabla inmutable

Reemplazar `<schema>` y `<table>` por el esquema y nombre reales de la tabla:

```sql
CREATE TRIGGER "<table>_immutable_trigger"
BEFORE UPDATE OR DELETE ON "<schema>"."<table>"
FOR EACH ROW
EXECUTE FUNCTION "configuration"."prevent_immutable_row_mutation"();

REVOKE UPDATE, DELETE ON TABLE "<schema>"."<table>" FROM "mes_app";
GRANT SELECT, INSERT ON TABLE "<schema>"."<table>" TO "mes_app";
```

### 4.3 Regla de *seeding* sobre tablas inmutables

En `prisma/seed.ts` y `prisma/seeds/*.seed.ts`, **no usar `upsert`** sobre tablas inmutables (PostgreSQL valida permisos y triggers incluso si la fila ya existe). Usar siempre búsqueda previa + inserción condicional:

```ts
const existing = await prisma.operationalParameterSet.findUnique({
  where: { revision: 1 },
});
if (!existing) {
  await prisma.operationalParameterSet.create({ data: { /* ... */ } });
}
```

---

## 5. Gobierno de CI y señal de revisión de esquema para el Guardián

El pipeline de integración continua (`.github/workflows/ci.yml`) aplica automáticamente las reglas arquitectónicas y la gobernanza de migraciones definida en `D-08` y §8.2 del plan de Sprint 0.

### 5.1 Por qué el CI separa `static-and-unit` y `database-and-integration` en paralelo

- **`static-and-unit` (sin PostgreSQL):** ejecuta validación de esquema Prisma, generación de tipos (`prisma generate` y `next typegen`), `tsc --noEmit`, ESLint, `npm run check:architecture`, pruebas unitarias y `next build`. Corre de forma independiente para entregar *feedback* inmediato sobre compilación, fronteras hexagonales y dominio puro, sin quedar bloqueado por el estado de las migraciones SQL.
- **`database-and-integration` (en paralelo, con PostgreSQL 17):** aprovisiona los roles `mes_migrator` y `mes_app` mediante `docker/postgres/init/01-init-roles-and-schemas.sh`, despliega `prisma/migrations/`, ejecuta las pruebas de integración y verifica la sincronización entre `prisma/migrations/` y el esquema Prisma vigente usando una base *shadow* dedicada.
- **`e2e` (selectivo):** corre únicamente en `push` a `main` o cuando un PR lleva la etiqueta `run-e2e`, evitando penalizar el tiempo de ciclo de cada *push* intermedio.

### 5.2 Cómo interpretar un fallo en `migrate diff` dentro de un PR de *feature*

Conforme a la regla de oro de migraciones, **los desarrolladores usan `prisma db push` en su entorno local y no suben archivos dentro de `prisma/migrations/` en sus ramas de *feature*** (para evitar colisiones de historial y omisiones de triggers o privilegios).

Por lo tanto, cuando un PR modifica `prisma/schema`:

1. El job `static-and-unit` debe quedar **en verde**, confirmando que el código, la arquitectura (`R1` y `R2`), las pruebas unitarias y el *build* son válidos.
2. En `database-and-integration`, el paso `Verify Prisma migrations are in sync (Guardian signal)` detectará la diferencia con `prisma migrate diff`, emitirá la anotación explícita `::warning title=Revisión requerida del Guardián (Freddy)::` y finalizará con código de error (`exit 1`).
3. **Ese rojo controlado no indica un error del desarrollador por omitir la migración:** funciona como **señal formal para el Guardián (`freddy`)** e impide accidentalmente fusionar a `main` un cambio de esquema que aún no cuenta con su migración oficial revisada.

### 5.3 Flujo de cierre en 4 pasos del Guardián antes del *merge*

Cuando un PR con cambios en `prisma/schema` tiene `static-and-unit` en verde y queda listo para revisión final de base de datos, el Guardián (`freddy`) cierra el ciclo en 4 pasos:

1. **Sincronizar la rama con `main`:** descargar la rama del PR localmente y actualizarla mediante `git merge origin/main` para incorporar cualquier migración fusionada previamente.
2. **Generar la migración oficial y completar el SQL manual:** ejecutar `npx prisma migrate dev --create-only --name <descripcion>` y añadir en el `migration.sql` resultante las reglas que Prisma no genera por sí solo (triggers de inmutabilidad `prevent_immutable_row_mutation`, `REVOKE UPDATE, DELETE` / `GRANT` para `mes_app` y restricciones `CHECK` del dominio).
3. **Validar localmente:** aplicar y verificar la migración limpia junto con `npm run check:architecture`, `npm run typecheck`, pruebas unitarias y pruebas de integración contra la base `*_test`.
4. **Publicar el commit de cierre en el PR:** subir ese último commit con la carpeta `prisma/migrations/<timestamp>_<nombre>/` a la rama del PR; con ello `migrate diff` pasa a `0` diferencias, ambos jobs de CI quedan en verde y el PR puede fusionarse a `main`.
