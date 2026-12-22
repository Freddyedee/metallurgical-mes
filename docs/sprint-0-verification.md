# Verificaciones Previas de Sprint 0 (V1–V6)

> **Rama:** `chore/sprint-0-parallel-foundation`
> **Alcance:** Auditoría estática previa a WP-0.1–WP-0.5 (paquete WP-0.0).
> **Fuentes:**
> - `docs/Sprint-0/Sprint-0_ PLAN ANALÍTICO Y TÉCNICO_v2.md` (§4)
> - `docs/Sprint-0/02_Especificacion_Software_MES_V1.md`
> - Estado real del repositorio tras el cierre formal de M 0.1 (`f0120d7`).

---

## Resumen de hallazgos (V1–V6)

### V1 — Usos de `ActionErrorCode` en `src/` y `tests/`

- **Definición actual:** `src/app/_shared/action-result.ts` declara 14 códigos legados:
  - `INVALID_INPUT`
  - `INVALID_CREDENTIALS`
  - `UNAUTHENTICATED`
  - `FORBIDDEN`
  - `DUPLICATE_IDENTIFIER`
  - `DUPLICATE_EMAIL`
  - `USER_NOT_FOUND`
  - `LAST_ACTIVE_ADMIN`
  - `SELF_DEACTIVATION`
  - `SELF_SESSION_REVOCATION`
  - `INVALID_SECURITY_POLICY`
  - `CONFLICT`
  - `DEPENDENCY_UNAVAILABLE`
  - `INDETERMINATE`
- **Consumidores identificados:**
  - `src/app/_server/action-error-mapper.ts` (`mapActionError` para `IdentityApplicationError` y `ConfigurationApplicationError`).
  - Server Actions en `src/app/login/_actions/login.ts` y `src/app/(authenticated)/admin/**/_actions/*` (incluyendo `update-security-policy.ts`, `create-user.ts`, `update-user.ts`, etc.).
  - UI cliente: `src/app/(authenticated)/admin/security/_components/security-policy-form.tsx` evalúa explícitamente `state.code === "INDETERMINATE"`.
  - Pruebas: `tests/unit/web/action-error-mapper.test.ts` verifica `INVALID_CREDENTIALS`, `DUPLICATE_IDENTIFIER`, `DUPLICATE_EMAIL`, `CONFLICT`, `INDETERMINATE` y `DEPENDENCY_UNAVAILABLE`.
- **Impacto:** No es seguro eliminar ni renombrar códigos legados en M 0.1.

### V2 — Privilegios por defecto en `docker/postgres/init/01-init-roles-and-schemas.sh`

- **Estado actual:**
  - Crea los roles `${APP_MIGRATOR_USER}` (`mes_migrator`) y `${APP_RUNTIME_USER}` (`mes_app`) con `NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE`.
  - Crea 3 esquemas (`identity`, `configuration`, `audit`) con `AUTHORIZATION ${APP_MIGRATOR_USER}`.
  - Otorga `USAGE, CREATE` a `${APP_MIGRATOR_USER}` en `public`, `identity`, `configuration` y `audit`, y `USAGE` (sin `CREATE`) a `${APP_RUNTIME_USER}` en los 3 esquemas propios.
  - **No existe `ALTER DEFAULT PRIVILEGES`** en el script.
  - Todos los `GRANT` sobre tablas de M 0.1 fueron declarados explícitamente en `prisma/migrations/20261218180000_init_identity_configuration_audit/migration.sql`.
- **Impacto:** Sin `ALTER DEFAULT PRIVILEGES` en los 6 esquemas nuevos, cada tabla o secuencia futura requeriría otorgar permisos manualmente. Al actualizar el script en WP-0.1b, el equipo deberá recrear el volumen local (`docker compose down -v`).

### V3 — Importadores de `src/modules/identity/ports/outbound/audit-writer.ts`

- **Total identificado:** **22 archivos** importan `identity/ports/outbound/audit-writer.ts`:
  - Composición (1): `src/infrastructure/composition/audit.ts`
  - Adaptadores (2): `src/modules/audit/adapters/outbound/prisma-audit-writer.ts`, `src/modules/identity/adapters/outbound/bootstrap-system-admin.ts`
  - Aplicación `identity` (12): `authenticated-actor-context.ts`, `authorize.ts`, `change-user-role.ts`, `create-user.ts`, `deactivate-user.ts`, `get-user.ts`, `list-users.ts`, `login.ts`, `logout.ts`, `revoke-user-sessions.ts`, `unlock-user.ts`, `update-user.ts` (`get-own-profile.ts` no lo importa)
  - Pruebas (7): `tests/integration/identity-persistence.integration.test.ts`, `tests/unit/identity/application/authentication-e3-3.test.ts`, `lockout-e3-4.test.ts`, `session-authorization-e3-5.test.ts`, `user-management-e3-1.test.ts`, `user-management-e3-2.test.ts`, `tests/unit/identity/fakes/in-memory-audit-writer.ts`
- **Escritura paralela en `configuration`:**
  - `src/modules/configuration/ports/outbound/security-policy-writer.ts` declara `ConfigurationAuditCategory = "TECHNICAL_GOVERNANCE_AND_MASTER_DATA"`.
  - `src/modules/configuration/adapters/outbound/prisma-security-policy-writer.ts` inserta directamente mediante `tx.auditLog.create(...)` usando esa misma categoría.
- **Impacto:** Reescribir los 22 importadores de `identity` sería innecesariamente invasivo; conviene conservar el puerto de `identity` detrás de un adaptador fino y alinear el nombre oficial de la categoría con `configuration`.

### V4 — Prisma 6.19.3 con carpeta multi-archivo y seed

- **Estado actual:**
  - `package.json` declara `"@prisma/client": "6.19.3"` y `"prisma": "6.19.3"`.
  - `prisma/schema.prisma` es un archivo único con `schemas = ["identity", "configuration", "audit"]`, `url = env("DATABASE_URL")` y `directUrl = env("MIGRATION_DATABASE_URL")`.
  - Migraciones versionadas en `prisma/migrations/`.
  - No existe sección `prisma` en `package.json` ni archivo `prisma.config.ts`.
- **Pendiente de comprobación práctica en WP-0.1:**
  - Al iniciar WP-0.1a/0.1b se verificará en base de datos descartable el comportamiento real de `prisma validate`, `prisma generate`, `prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema --exit-code` y `prisma migrate reset` + seed (sin avisos de deprecación).
  - En `seed.ts` deberá evitarse `upsert` sobre tablas inmutables porque PostgreSQL bloquea la rama `UPDATE` incluso cuando no cambia la fila.

### V5 — Trigger `audit_log_immutable_trigger`

- **Estado actual (`prisma/migrations/20261218180000_init_identity_configuration_audit/migration.sql`):**
  - La función `"audit"."prevent_audit_log_mutation"()` solo interpola `TG_OP` y fija literalmente el nombre de tabla en el mensaje:
    `'audit.audit_log es estrictamente append-only: operación % prohibida'`.
  - No utiliza `TG_TABLE_SCHEMA` ni `TG_TABLE_NAME`, por lo que **no es genérica**.
  - Además, `tests/e2e/helpers/e2e-db.ts` ejecuta explícitamente `ALTER TABLE audit.audit_log DISABLE TRIGGER audit_log_immutable_trigger` y `ENABLE TRIGGER audit_log_immutable_trigger`.
- **Impacto:** Preservar `audit.prevent_audit_log_mutation()` y `audit_log_immutable_trigger` intactos; definir una función genérica nueva para las tablas inmutables de Sprint 0 y módulos posteriores (ver `docs/conventions.md`).

### V6 — Catálogo real de roles (`role.ts`) y permisos (`permissions.ts`)

- **Mapeo exacto ACT-xx → `RoleCode` (`src/modules/identity/domain/role.ts`):**

| Actor (Spec v1.0) | `RoleCode` vigente | Etiqueta oficial |
|---|---|---|
| `ACT-01` | `WEIGHBRIDGE_OPERATOR` | Operador de Báscula |
| `ACT-02` | `LAB_CHEMIST` | Químico/Laboratorio |
| `ACT-04` | `PLANT_OPERATOR` | Operador de Planta |
| `ACT-05` | `QUALITY_ANALYST` | Analista de Calidad |
| `ACT-06` | `METALLURGIST` | Ingeniero Metalurgista |
| `ACT-07` | `OPERATIONS_MANAGER` | Gerente de Operaciones |
| `ACT-08` | `COMMERCIAL_OFFICER` | Responsable Comercial |
| `ACT-09` | `SYSTEM_ADMIN` | Administrador del Sistema |

- **11 permisos vigentes (`src/modules/identity/domain/permissions.ts`) — NO renombrar ni eliminar:**
  1. `identity.users.list`
  2. `identity.users.read`
  3. `identity.users.create`
  4. `identity.users.update`
  5. `identity.users.changeRole`
  6. `identity.users.deactivate`
  7. `identity.users.unlock`
  8. `identity.users.revokeSessions`
  9. `security.policy.read`
  10. `security.policy.update`
  11. `session.logout`

- **Hallazgo crítico en `ROLE_PERMISSIONS.SYSTEM_ADMIN`:**
  - Actualmente se define como `Object.freeze([...PERMISSIONS])`.
  - Si se agregaran los 46 permisos nuevos a `PERMISSIONS` sin reemplazar ese spread por una lista explícita, `SYSTEM_ADMIN` (`ACT-09`) recibiría automáticamente todos los permisos transaccionales y de negocio de S1–S4, violando la separación de funciones (RF-001, I-05).

---

## Acuerdos técnicos derivados de la auditoría (vinculantes para WP-0.1–WP-0.5)

1. **WP-0.4 — Compatibilidad de errores en Server Actions:**
   Preservar los 14 códigos legados de M 0.1 en `ActionErrorCode` y definir `StandardActionErrorCode` (incluyendo `INDETERMINATE`) para `MappedApplicationError` en módulos nuevos.

2. **WP-0.1 — Privilegios por defecto, inmutabilidad y seeds:**
   Aplicar `ALTER DEFAULT PRIVILEGES` (tablas + secuencias) en los 6 esquemas nuevos (`master_data`, `reception`, `operations`, `balance`, `commercial`, `integration`), con `REVOKE UPDATE, DELETE` explícito y trigger genérico (`TG_TABLE_SCHEMA`, `TG_TABLE_NAME`, `TG_OP`) en tablas inmutables. En `seed.ts`, usar `findUnique` + `create` (no `upsert`) sobre tablas inmutables.

3. **WP-0.2 — Categoría oficial de auditoría y adaptador de `identity`:**
   Adoptar `"TECHNICAL_GOVERNANCE_AND_MASTER_DATA"` como nombre oficial de la categoría de auditoría (alineado a `PrismaSecurityPolicyWriter` y `security-policy-writer.ts`) y mantener `identity/ports/outbound/audit-writer.ts` detrás de un adaptador fino (`identity-audit-writer-adapter.ts`).

4. **WP-0.5 — Limpieza E2E segura y preservación del trigger de auditoría:**
   Reutilizar `resolveSafeTestDatabaseUrls()` (de `tests/integration/postgres-test-guard.ts`) en `tests/e2e/helpers/e2e-db.ts` y preservar intacto el trigger `audit_log_immutable_trigger`.

5. **WP-0.3 — Protección explícita de `ACT-09` en RBAC:**
   Reemplazar `[...PERMISSIONS]` en `ROLE_PERMISSIONS.SYSTEM_ADMIN` por una lista explícita antes de agregar los 46 permisos nuevos del Anexo B.
