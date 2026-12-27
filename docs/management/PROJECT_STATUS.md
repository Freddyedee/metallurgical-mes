# PROJECT_STATUS.md

## Estado vigente

- Proyecto: MES para plantas concentradoras de minerales.
- Módulo seleccionado: Identidad y Control de Acceso.
- Plan técnico: `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.8 — cierre formal de `Gate G7` y `M0.1`).
- Diseño de acceso y seguridad E2: `docs/architecture/IDENTITY_ACCESS_DESIGN.md` (v0.3, aprobado en E2-A).
- Decisiones técnicas y transaccionales E4: `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E4.md` (v1.0, `D1`–`D4` y `C-E4-01`..`C-E4-05` aprobadas formalmente; `Gate G4` cerrada).
- Decisiones técnicas e integración web E6: `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md` (v1.1, `E6-D01`–`E6-D56` implementadas y verificadas; `P-11` resuelta; `Gate G6` cerrada formalmente).
- Registro de decisiones arquitectónicas: `docs/architecture/DECISIONS.md`.
- Decisiones arquitectónicas aprobadas: DA-001 a DA-009 (incluye reconciliación de DA-006 y formalización de DA-009 en E5).
- P-09: resuelta con Prisma ORM (`6.19.3`) y Prisma Migrate sobre PostgreSQL 17.
- P-11: resuelta con Next.js App Router (Server Components + Server Actions), Composition Root modular server-only, cookie `HttpOnly` `mes_session`, `GetOwnProfile` y Playwright (Chromium).

### Estado real de requisitos (distinción diseño / implementado / verificado)

- **Implementados y verificados localmente:**
  - **E1 — Dominio puro (`G1 aprobada`):** `RF-001 / CU-001` *(parcial: entidad `User` v1.1 y catálogo `Role`).*

  - **E2 — Dominio puro (completada y aprobada; `Gate G2` cerrada formalmente):** política RBAC fija (`RF-001`, `RF-002`, corte mínimo `RF-006`), política de bloqueo temporal P-05 (`RF-002 / CU-002`) y contrato/validador `LockoutPolicyConfig` (corte mínimo `RF-006`).

  - **E3.1 — Aplicación con dobles en memoria (completada y aprobada):** casos de uso `CreateUser`, `GetUser`, `ListUsers`, contexto `AuthenticatedActorContext`, DTO administrativo `AdminUserDto`, errores tipados `IdentityApplicationError` y puertos mínimos de salida `UserRepository`, `AuditWriter` y `Clock` (`RF-001 / CU-001`, autorización servidor `RF-002`, corte mínimo `RF-007` para `USER_CREATED` y `ACCESS_DENIED`).

  - **E3.2 — Aplicación con dobles en memoria (completada y aprobada por el responsable humano):** casos de uso `UpdateUser`, `ChangeUserRole` y `DeactivateUser`, puerto `SessionService` (`revokeAllForUser`), conteo `countActiveByRole` y acciones de auditoría `USER_UPDATED`, `USER_ROLE_CHANGED` y `USER_DEACTIVATED` conforme a P-04 A/B/C (`RF-001 / CU-001`, `I-01`..`I-08`, `I-12`, `I-16`).

  - **E3.3 — Aplicación con dobles en memoria (completada y aprobada por el responsable humano):** caso de uso `Login`, DTO `LoginResult`, puerto `CredentialService`, `SessionService.createSession()`, código `INVALID_CREDENTIALS` y auditoría `LOGIN_FAILED` sin `LOGIN_SUCCEEDED` (`RF-002 / CU-002`, `I-09`, `I-11`, `I-16`).

  - **E3.4 — Aplicación con dobles en memoria (completada y aprobada por el responsable humano):** puertos `LockoutStateRepository` y `SecurityPolicyReader` (solo lectura), integración de `LockoutPolicy` en `Login`, caso de uso `UnlockUser` y auditoría `ACCOUNT_LOCKED` / `ACCOUNT_UNLOCKED` conforme a P-05 y P-06 (`RF-002 / CU-002`, corte mínimo `RF-006` y `RF-007`, `I-09`..`I-12`, `I-14`, `I-16`).

  - **E3.5 — Aplicación con dobles en memoria (completada y aprobada por el responsable humano):** puerto público `AuthorizationService`, ampliación de `SessionService` (`resolveSession`, `revokeSession`), casos de uso `Authorize`, `Logout` y `RevokeUserSessions`, y error tipado `SELF_SESSION_REVOCATION` manteniendo P-10 diferido sin `LOGOUT_SUCCEEDED` ni `USER_SESSIONS_REVOKED` (`RF-001`, `RF-002 / CU-002`, `DA-002`, `I-08`, `I-12`, `I-13`, `I-16`).

  - **E3.6 — Aplicación con dobles en memoria (completada, verificada y aprobada por el responsable humano):** corte mínimo del módulo `configuration` con casos de uso `GetSecurityPolicy` (`security.policy.read`) y `UpdateSecurityPolicy` (`security.policy.update`), contratos `ConfigurationSecurityPolicyReader` (`SecurityPolicySnapshot` con revisión opaca) y `SecurityPolicyWriter` (`commitChange` atómico con evento `SECURITY_POLICY_CHANGED` bajo categoría `TECHNICAL_GOVERNANCE_AND_MASTER_DATA` y sin duplicación en comando), adaptador `ConfigurationSecurityPolicyReaderAdapter` hacia `SecurityPolicyReader` de `identity`, aislamiento de errores `SecurityPolicyUnavailableError` / `DEPENDENCY_FAILURE` en `Login`, doble en memoria de estado lógico único (`C-01`–`C-08`), suite contractual reutilizable (9 pruebas) y pruebas de aplicación y colaboración intermodular (20 pruebas) (`RF-006 / CU-006` parcial, `RF-002 / CU-002`, `RF-007` parcial, `DA-002`..`DA-008`, `I-10`, `I-12`, `I-15`, `I-16`).


- **Decisiones técnicas aprobadas y cerradas documentalmente:**

  - **E4 — Decisiones técnicas (Issue #15, completada y aprobada; `Gate G4` cerrada formalmente):** decisiones `D1`–`D4` y correcciones `C-E4-01`..`C-E4-05` aprobadas por el responsable humano: autenticación propia sobre PostgreSQL único (`DA-003`) con `node:crypto` `scrypt` (`N=2^16, r=8, p=2` y `maxmem` adecuado conforme a OWASP), política de contraseñas NIST (`>= 15` y al menos `64` caracteres, rechazo de contraseñas comunes/comprometidas), mitigación temporal y provisión inicial (`CreateUser` + bootstrap CLI de ejecución única) (`P-07`); sesiones persistentes de 8 h almacenando `SHA-256(sessionId)` con revocación inmediata en servidor (`P-08`); `TransactionRunner` obligatorio en producción (*pass-through* exclusivo para dobles explícitos de prueba), confirmación de intentos fallidos antes de devolver `INVALID_CREDENTIALS` y bloqueos `SELECT ... FOR UPDATE` simples para concurrencia `Login`/revocación, protección del último administrador y bootstrap (`D3`); y resolución integral de `P-10` (`USER_SESSIONS_REVOKED` incluido, `LOGIN_SUCCEEDED`/`LOGOUT_SUCCEEDED`/lecturas exitosas excluidos, `USER_ACTIVATED` diferido con `P-04 D`, *fail-closed* estricto sin afirmar persistencia cuando PostgreSQL está indisponible y preservación íntegra de `E3.6`). Limitación registrada previa a uso productivo: ausencia de rotación y recuperación de contraseñas en `M0.1`.

  - **E5 — Persistencia real (Issue #16, completada y aprobada; `Gate G5` cerrada formalmente):** formalización de `DA-009`, resolución de `P-09` con Prisma `6.19.3` y PostgreSQL 17 (entornos dev `:5432` y test `:5433` aislados), migración inicial `20261218180000_init_identity_configuration_audit`, adaptadores reales, bootstrap CLI único y pruebas de integración/concurrencia/privilegios.

  - **E6 — Adaptadores de entrada e interfaz funcional (Issue #17, completada y aprobada; `Gate G6` cerrada formalmente):** resolución de `P-11` conforme a `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md` (`E6-D01`–`E6-D56`), Composition Root server-only modular (`src/infrastructure/composition/`), ampliación aprobada `GetOwnProfile`, transporte de sesión mediante cookie `HttpOnly` `mes_session`, 7 rutas funcionales en Next.js App Router con Server Components y Server Actions explícitas, protección de rutas y acciones en servidor, 264 pruebas unitarias, 19 de integración, 6 E2E (Playwright Chromium), validación funcional humana y comprobación final READ-ONLY en `metallurgical_mes_dev`.

- **Cierre formal de `M0.1` (`E7`, plan simplificado v0.8):**

  - **E7 — Verificación integral, reconciliación y cierre (`Issue #18`, completada y aprobada; `Gate G7` cerrada formalmente):** reconciliación documental, matriz de trazabilidad de `RF-001`, `RF-002`, `RF-006` y `RF-007` (conservando explícitamente su cobertura parcial), consolidación de evidencias `E0`–`E6` sobre la línea base `9fc0903ffaa87550255c64ff13e5087108937ac7`, ratificación formal del diferimiento de `P-04 D`, reconciliación de `P-12` (manteniendo pendiente la decisión de prioridad global posterior a `M0.1` y conservando la recomendación del ensayo técnico sobre `S3` como alternativa a evaluar durante el análisis arquitectónico global, sin convertirla en prioridad aprobada) y registro formal de limitaciones. **`Gate G7` y `M0.1` (`Issue #4`) cerrados formalmente por el responsable humano (2026-12-19).**
  - *Nota:* los tiempos objetivo son estimaciones orientativas, no criterios que permitan omitir requisitos críticos.
- **Alcance real y parcial de requisitos al cierre formal de `M0.1`:**
  - `RF-001 / CU-001`: **parcial** (núcleo administrativo de `M0.1` implementado, probado y validado funcionalmente; sin reactivación `P-04 D`, edición de `loginIdentifier`, rotación/recuperación de contraseñas ni contraste frente a operaciones reales de `M0.2`/`S1`–`S4`).
  - `RF-002 / CU-002`: **parcial** (mecanismo transversal de autenticación, sesiones, bloqueo/desbloqueo y autorización RBAC en servidor implementado, probado y validado para los 11 permisos de `M0.1`; permisos/operaciones de negocio de `M0.2`, `M0.3` y `S1`–`S4` aún no existen).
  - `RF-006 / CU-006`: **parcial (corte mínimo de seguridad)** (únicamente `maxFailedAttempts` `3–10` y `lockoutDurationMinutes` `5–60` en `configuration`; parámetros operativos/contables de Gerencia, webhooks n8n y banderas `ALLOW_MANUAL_WEIGHT` diferidos a `M0.3`).
  - `RF-007 / CU-007`: **parcial (solo escritura *append-only* de `M0.1`)** (10 acciones obligatorias persistidas en `audit.audit_log` con trigger inmutable y privilegios mínimos; consulta segregada, filtros y exportación CSV/PDF diferidos a `M0.3` / `CU-007`).
  - **Declaración expresa:** el cierre formal de `M0.1` no equivale a que el MES completo esté terminado ni habilitado para producción.

## Etapa actual

**E7 (`Issue #18`) y M0.1 (`Issue #4`) completados y `Gate G7` cerrada formalmente por el responsable humano (2026-12-19).** Reconciliación sobre la línea base `9fc0903ffaa87550255c64ff13e5087108937ac7` sin modificaciones de código productivo, pruebas, esquemas, migraciones ni decisiones `DA-001`–`DA-009`. La decisión de prioridad global posterior a `M0.1` permanece pendiente de análisis arquitectónico global y autorización humana.

- **E0 (Validación de la línea base técnica):** completada.
- **Gate G0:** aprobada por el responsable humano.
- **E1 (Dominio `User` y `Role` — RF-001 / CU-001, contrato de dominio v1.1):** completada.
- **Gate G1:** aprobada por el responsable humano.
- **E2-A (Diseño de políticas de acceso y contratos del núcleo — `IDENTITY_ACCESS_DESIGN.md` v0.3):** aprobado por el responsable humano (P-05 y P-06 aprobados; P-04 y P-10 diferidos).
- **E2 (Implementación de políticas RBAC, política de bloqueo P-05):** completada, verificada y aprobada por el responsable humano (ver «Resultados reales de E2»).
- **Gate G2:** cerrada formalmente por el responsable humano.
- **E3.1 (Aplicación con dobles — `CreateUser`, `GetUser`, `ListUsers`):** completada y aprobada por el responsable humano.
- **E3.2 (Aplicación con dobles — `UpdateUser`, `ChangeUserRole`, `DeactivateUser` y `P-04` A/B/C):** completada y aprobada por el responsable humano (ver «Resultados reales de E3.2»).
- **E3.3 (Aplicación con dobles — `Login` con adaptadores de prueba):** completada y aprobada por el responsable humano (ver «Resultados reales de E3.3»).
- **E3.4 (Aplicación con dobles — Bloqueo temporal en `Login` y `UnlockUser`):** completada y aprobada por el responsable humano (ver «Resultados reales de E3.4»).
- **E3.5 (Aplicación con dobles — `Authorize`, `Logout` y `RevokeUserSessions`):** completada y aprobada por el responsable humano (ver «Resultados reales de E3.5»).
- **E3.6 (Aplicación con dobles — Configuración mínima de seguridad en `configuration`):** completada, verificada y aprobada por el responsable humano (ver «Resultados reales de E3.6»).
- **Gate G3:** cerrada formalmente por el responsable humano (2026-12-17), ratificando el diferimiento de `P-04 D` (reevaluar antes de cerrar `M0.1`), el traslado de `P-10` como condición obligatoria para `G4` y la permanencia de `DA-009` pendiente (`P-12`) hasta `E4`/`E5`.
- **E4 (Decisiones técnicas — Issue #15):** completada y aprobada por el responsable humano (`D1`–`D4` y `C-E4-01`..`C-E4-05` registradas en `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E4.md` y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` v0.6).
- **Gate G4:** cerrada formalmente por el responsable humano (2026-12-18), cerrando `P-07`, `P-08` y `P-10`.
- **E5 (Persistencia real y migraciones — Issue #16):** implementada y verificada localmente contra PostgreSQL 17 en Docker Desktop (dev `:5432` y test `:5433` separados con volúmenes persistentes).
- **Gate G5:** cerrada formalmente por el responsable humano (2026-12-18), verificando persistencia tras reinicio de `metallurgical-mes-pg-test`, reejecución idempotente de `prisma migrate deploy`, rechazo de duplicados, concurrencia `Login` vs `RevokeUserSessions`, imposibilidad de `TRUNCATE` con `mes_app`, y ausencia de credenciales activas en archivos versionables (`.env.example` versionado y `.env` ignorado).
- **E6 (Adaptadores de entrada e interfaz funcional — Issue #17):** implementada y verificada en Next.js App Router con Composition Root modular, `GetOwnProfile`, 7 rutas funcionales, pruebas unitarias/integración/E2E (Playwright Chromium), validación funcional humana y comprobación final READ-ONLY en PostgreSQL (`metallurgical_mes_dev`).
- **Gate G6:** cerrada formalmente por el responsable humano (2026-12-19), formalizando la resolución de `P-11` (`docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md` v1.1) sin discrepancias técnicas.
- **E7 (Verificación integral, reconciliación y cierre — Issue #18):** completada y aprobada por el responsable humano (reconciliación documental, trazabilidad `RF-001`/`RF-002`/`RF-006`/`RF-007` con cobertura parcial explícita, ratificación del diferimiento de `P-04 D`, reconciliación de `P-12` manteniendo pendiente la prioridad global post-`M0.1`, consolidación de evidencias `E0`–`E6` y verificación de línea base).
- **Gate G7:** cerrada formalmente por el responsable humano (2026-12-19), formalizando el cierre honesto de **M0.1 (`Issue #4`)** sin declarar el MES completo ni apto para producción.

## Estado de preparación

Dominio `User` y `Role` implementado y verificado bajo el contrato de dominio aprobado v1.1, con inmutabilidad en tiempo de ejecución mediante `Object.freeze()` en `ROLE_CODES` y `USER_STATUSES`.

### Entregables de E1

- `src/modules/identity/domain/role.ts`: catálogo cerrado de ocho roles oficiales (`ROLE_CODES` congelado), tipo `RoleCode` y validación en tiempo de ejecución `isRoleCode()`.
- `src/modules/identity/domain/user.ts`: entidad `User` (`create`, `updateProfile`, `changeRole`, `deactivate`, `reconstitute`), catálogo `USER_STATUSES` congelado, tipo `UserStatus` y errores `UserDomainError`.
- `tests/unit/identity/user.test.ts`: pruebas unitarias del contrato de dominio v1.1 e inmutabilidad de catálogos.

### Reconciliación y evidencias de E7 (aprobada; Gate G7 cerrada formalmente — 2026-12-19)

- **Línea base verificada:** rama `E6_Adaptadores_de_entrada_interfaz`, base funcional `9fc0903ffaa87550255c64ff13e5087108937ac7` sincronizada con `origin/E6_Adaptadores_de_entrada_interfaz`; cero modificaciones en código productivo, pruebas, esquemas, migraciones, credenciales ni decisiones `DA-001`–`DA-009`.
- **Decisiones aprobadas en `Gate G7`:**
  - **Cobertura parcial de requisitos:** aprobada la reconciliación de `RF-001`, `RF-002`, `RF-006` y `RF-007` conservando explícitamente su cobertura parcial.
  - **`P-04 D` (reactivación de usuarios):** ratificado el diferimiento aprobado (sin `ActivateUser`, sin `USER_ACTIVATED` y sin modificar `User` v1.1); se reevaluará únicamente ante requerimiento operativo explícito aprobado en un incremento futuro (contrato `User` v1.2 con política obligatoria de credenciales).
  - **`P-12` (alcance y prioridad global):** dada por reconciliada (`DA-009` aprobada en `E5` sin modificaciones; numeración `RF-01`/`CU-01` del ensayo técnico vs. `RF-001`/`CU-001` de `PROJECT_ANALYSIS.md` y fronteras entre `M0.1`, `M0.2`, `M0.3` y `S1`–`S4` delimitadas). La decisión de prioridad global posterior a `M0.1` permanece pendiente; la recomendación del ensayo técnico sobre `S3` se conserva como una alternativa a evaluar durante el análisis arquitectónico global, sin convertirla en prioridad aprobada.
- **Comprobaciones reejecutadas en E7 sobre `9fc0903` (sin tocar BD):**
  - `npm run test:unit`: **264 pruebas aprobadas en 15 archivos** (código de salida 0).
  - `npm run typecheck`: aprobado (código de salida 0).
  - `npm run lint`: aprobado (código de salida 0).
  - `git diff --check`: aprobado tras la actualización documental de cierre.
- **Evidencias vigentes recuperadas de E6 sobre el mismo commit `9fc0903` (sin cambios de código ni esquema):**
  - `npm run test:integration`: **19 pruebas aprobadas en 2 archivos** contra `metallurgical_mes_test` (`127.0.0.1:5433`).
  - `npm run test:e2e`: **6 pruebas aprobadas en 4 archivos** (Playwright Chromium, `T-E6-01`..`T-E6-10`, contra `metallurgical_mes_test`).
  - `npm run build`: aprobado (compilación exitosa).
  - Verificación READ-ONLY de `metallurgical_mes_dev`: consistencia confirmada (8 roles, 4 cuentas, 12 sesiones con hash SHA-256 y TTL fijo 8 h, política `5/15/rev 3`, 41 eventos en los 10 tipos del catálogo cerrado, trigger inmutable habilitado y 0 fugas de secretos).
  - Validación funcional humana reportada por el responsable humano (9 flujos en interfaz sobre `metallurgical_mes_dev`; validación académica, no industrial en planta).
- **Limitaciones que permanecen al cierre formal de `M0.1`:** ausencia de rotación/cambio y recuperación de contraseñas; ausencia de MFA/SSO; ausencia de reactivación de cuentas (`P-04 D`) y de edición de `loginIdentifier`; ausencia de consulta y exportación global de auditoría (`CU-007`); alcance de `RF-006` limitado a bloqueo de seguridad; matriz RBAC limitada a los 11 permisos de `M0.1` sin operaciones reales de `M0.2`/`M0.3`/`S1`–`S4`; indisponibilidad de PostgreSQL opera en rechazo *fail-closed* sin persistencia de eventos durante la caída; inmutabilidad de `audit_log` protege contra roles de aplicación pero no frente a superusuario DDL de infraestructura; y ausencia de validación industrial en planta real.

### Entregables de E6 (aprobados; Gate G6 cerrada)

- Especificación y trazabilidad: `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md` (`E6-D01`–`E6-D56`, resolución de `P-11`).
- Núcleo (única ampliación aprobada): `src/modules/identity/application/dto/own-profile.dto.ts`, `src/modules/identity/application/use-cases/get-own-profile.ts` y `ROLE_LABELS` / `getRoleName()` en `src/modules/identity/domain/role.ts`.
- Composition Root server-only: `src/infrastructure/composition/` (`audit.ts`, `configuration.ts`, `identity.ts`), con inyección explícita por constructor y reutilización del `PrismaClient` y `TransactionRunner` de E5.
- Frontera web y transporte seguro: `src/app/_shared/action-result.ts`, `src/app/_server/` (`session.ts` con cookie `HttpOnly` `mes_session`, `authorization.ts`, `action-error-mapper.ts`).
- Rutas, pantallas y acciones explícitas (7 rutas): `/login` (`loginAction`), `/` (inicio autenticado con navegación declarativa por permisos), `/profile` (perfil propio de solo lectura), `/admin/users`, `/admin/users/new` (`createUserAction`), `/admin/users/[id]` (`updateUserAction`, `changeUserRoleAction`, `deactivateUserAction`, `unlockUserAction`, `revokeUserSessionsAction`), `/admin/security` (`updateSecurityPolicyAction`), más `logoutAction` en el layout autenticado `(authenticated)/layout.tsx`.
- Componentes compartidos con consumidores reales: `src/components/ui/` (`alert.tsx`, `button.tsx`, `confirm-dialog.tsx`, `form-field.tsx`, `input.tsx`, `select.tsx`, `textarea.tsx`) y `src/components/layout/` (`app-header.tsx`, `app-sidebar.tsx`, `app-shell.tsx`, `navigation.ts`, `access-denied-panel.tsx`, `service-unavailable-panel.tsx`).
- Pruebas E6: `tests/unit/identity/application/get-own-profile.test.ts`, `tests/unit/web/` (`session.test.ts`, `authorization.test.ts`, `action-error-mapper.test.ts`), `playwright.config.ts` (aislado contra `metallurgical_mes_test` vía `postgres-test-guard.ts`) y `tests/e2e/` (`authentication.spec.ts`, `user-management.spec.ts`, `access-control.spec.ts`, `security-policy.spec.ts`, `helpers/e2e-db.ts`).

### Resultados reales de E6 (2026-12-19)

- Pruebas unitarias (`npm run test:unit`): **264 pruebas aprobadas en 15 archivos** (242 existentes + 22 de `GetOwnProfile` y helpers web).
- Pruebas de integración PostgreSQL 17 (`npm run test:integration`): **19 pruebas aprobadas en 2 archivos** contra `metallurgical_mes_test` (`127.0.0.1:5433`).
- Pruebas E2E (`npm run test:e2e`, Playwright Chromium): **6 pruebas aprobadas en 4 archivos** contra `metallurgical_mes_test` cubriendo los escenarios `T-E6-01` a `T-E6-10` (incluyendo invocación directa de Server Action protegida sin pasar por la UI y aislamiento de contextos).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- Validación funcional humana en interfaz (`metallurgical_mes_dev`): comprobados satisfactoriamente autenticación y cierre voluntario de sesión, registro administrativo de trabajadores, consulta y actualización de datos personales, cambio de roles, protección de rutas administrativas, revocación de sesiones, desactivación de usuarios, bloqueo y desbloqueo de cuentas, y modificación de la política de seguridad.
- Comprobación final READ-ONLY en PostgreSQL (`metallurgical_mes_dev`, `default_transaction_read_only = on`): confirmada la consistencia entre interfaz, persistencia y auditoría (8 roles oficiales, 4 cuentas activas/inactivas con credenciales `scrypt` `N=65536/r=8/p=2`, 12 sesiones con hash SHA-256 y TTL fijo de 8 h con revocación atómica en logout/revocación administrativa/cambio de rol/desactivación, política `5/15/rev 3`, 41 eventos obligatorios en los 10 tipos del catálogo cerrado, trigger `audit_log_immutable_trigger` habilitado y 0 fugas de secretos).

### Entregables de E5 (aprobados; Gate G5 cerrada)

- Infraestructura Docker y BD: `docker-compose.yml` (`postgres-dev` `:5432` y `postgres-test` `:5433` con volúmenes persistentes), `docker/postgres/init/01-init-roles-and-schemas.sh` (`mes_migrator` vs `mes_app`), `.env.example`.
- Esquema y migración Prisma: `prisma/schema.prisma`, `prisma/migrations/migration_lock.toml`, `prisma/migrations/20261218180000_init_identity_configuration_audit/migration.sql` (tres esquemas: `identity`, `configuration`, `audit`; restricciones `CHECK`; semilla de 8 roles oficiales y política inicial `5/15/rev 1`; trigger append-only `audit_log_immutable_trigger`; privilegios mínimos para `mes_app`).
- Ajustes E4 (`D1`–`D4`): `src/modules/identity/domain/password-policy.ts`, `src/modules/identity/ports/outbound/transaction-runner.ts`, `CredentialService.provisionPassword` / `verifyAgainstDummy`, `AuditWriter` (`USER_SESSIONS_REVOKED`), `UserRepository.findByIdForUpdate` / `countActiveByRoleForUpdate`, orden determinista de bloqueos en `ChangeUserRole`/`DeactivateUser` para prevenir deadlocks, y commit-before-throw en `Login`.
- Infraestructura compartida y adaptadores: `src/infrastructure/database/` (`prisma-client.ts`, `prisma-transaction-context.ts`, `prisma-transaction-runner.ts`), `src/modules/identity/adapters/outbound/` (`prisma-user-repository.ts`, `prisma-lockout-state-repository.ts`, `prisma-session-service.ts`, `scrypt-prisma-credential-service.ts`, `system-clock.ts`, `bootstrap-system-admin.ts`), `scripts/bootstrap-admin.ts`, `src/modules/audit/adapters/outbound/prisma-audit-writer.ts`, `src/modules/configuration/adapters/outbound/` (`prisma-security-policy-reader.ts`, `prisma-security-policy-writer.ts`).
- Pruebas: `tests/unit/identity/fakes/pass-through-transaction-runner.ts`, `tests/unit/identity/password-policy.test.ts` (4 pruebas), `tests/integration/postgres-test-guard.ts`, `tests/integration/security-policy-postgres.contract.test.ts` (9 pruebas contractuales sobre PostgreSQL 17 real), `tests/integration/identity-persistence.integration.test.ts` (8 pruebas de integración y concurrencia real).

### Resultados reales de E5 (2026-12-18)

- Pruebas unitarias (`npm run test:unit`): **242 pruebas aprobadas en 11 archivos** (238 existentes + 4 de `password-policy.ts`).
- Pruebas de integración PostgreSQL 17 (`npm run test:integration`): **19 pruebas aprobadas en 2 archivos** (10 de persistencia/concurrencia/privilegios/duplicados/bootstrap + 9 contractuales `SecurityPolicyStore` sobre PostgreSQL 17 real, protegidas por `postgres-test-guard.ts` sin fallbacks literales).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa con Turbopack).

### Entregables de E3.6 (aprobados)

- `src/modules/configuration/ports/outbound/clock.ts`: puerto `Clock` del módulo `configuration`.
- `src/modules/configuration/ports/outbound/configuration-security-policy-reader.ts`: `SECURITY_POLICY_TARGET_ID`, `SecurityPolicySnapshot` (con revisión opaca e inmutabilidad profunda) y `ConfigurationSecurityPolicyReader`.
- `src/modules/configuration/ports/outbound/security-policy-writer.ts`: contrato único `SecurityPolicyWriter` (`commitChange`), comando sin redundancias `CommitSecurityPolicyChangeCommand`, evento `SecurityPolicyChangedAuditEvent` (`TECHNICAL_GOVERNANCE_AND_MASTER_DATA` / `SECURITY_POLICY_CHANGED`) y errores contractuales `SecurityPolicyConflictError` y `SecurityPolicyPersistenceError`.
- `src/modules/configuration/application/dto/security-policy.dto.ts` y `src/modules/configuration/application/errors/configuration-application-error.ts`: DTOs públicos inmutables sin `revision` y errores controlados `ConfigurationApplicationError` (`CONFLICT` vs `DEPENDENCY_FAILURE` con `CONFIRMED_FAILURE` / `INDETERMINATE`).
- `src/modules/configuration/application/use-cases/get-security-policy.ts` y `update-security-policy.ts`: casos de uso `GetSecurityPolicy` y `UpdateSecurityPolicy` autorizados mediante `AuthorizationService` de `identity`.
- `src/modules/configuration/adapters/outbound/configuration-security-policy-reader-adapter.ts`: adaptador hacia `SecurityPolicyReader` de `identity`, más ajustes mínimos de frontera en `identity` (`isAuthorizationRejection`, `SecurityPolicyUnavailableError` y aislamiento fail-closed `DEPENDENCY_FAILURE` en `Login`).
- `tests/unit/configuration/fakes/in-memory-security-policy-store.ts`, `tests/unit/configuration/contracts/security-policy-store.contract.ts`, `tests/unit/configuration/contracts/in-memory-security-policy-store.contract.test.ts` (9 pruebas contractuales reutilizables) y `tests/unit/configuration/application/security-policy-e3-6.test.ts` (20 pruebas de aplicación, fronteras y colaboración funcional con `Authorize` y `Login`).
- **Cumplimiento y limitaciones:** satisface `D1`–`D10` y `C-01`–`C-08`; las pruebas sobre `InMemorySecurityPolicyStore` verifican el contrato lógico y la orquestación de aplicación, pero no demuestran transacciones ACID reales, aislamiento concurrente, rollback físico ni durabilidad en PostgreSQL (E5) ni el control de formularios obsoletos en UI (E6).

### Resultados reales de E3.6 (2026-12-17)

- Test (`npm test`): 238 pruebas aprobadas en 10 archivos (209 existentes intactas + 9 contractuales de `SecurityPolicyStore` + 20 de aplicación y colaboración intermodular E3.6).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E3.5 (aprobados)

- `src/modules/identity/ports/inbound/authorization-service.ts`: puerto público de autorización `AuthorizationService` (`authorize`), reutilizando `VerifiedActor` sin exponer `sessionId`.
- `src/modules/identity/ports/outbound/session-service.ts`: ampliado con `resolveSession()` (`ActiveSession`) y `revokeSession()`.
- `src/modules/identity/application/errors/identity-application-error.ts`: agregado código `SELF_SESSION_REVOCATION`.
- `src/modules/identity/application/use-cases/authorize.ts`: caso de uso `Authorize` (resolución en vivo de sesión y cuenta en servidor, verificación RBAC y `status === "ACTIVE"` con denegación por defecto, `ACCESS_DENIED` con `targetId` contextual y retorno `VerifiedActor`).
- `src/modules/identity/application/use-cases/logout.ts`: caso de uso `Logout` (`session.logout` para los ocho roles, invalidación exclusiva del `sessionId` propio sin afectar sesiones paralelas y sin evento `LOGOUT_SUCCEEDED` diferido por P-10).
- `src/modules/identity/application/use-cases/revoke-user-sessions.ts`: caso de uso `RevokeUserSessions` (`identity.users.revokeSessions`, exclusivo de `SYSTEM_ADMIN` sobre otro usuario; rechaza auto-revocación con `SELF_SESSION_REVOCATION` sin `ACCESS_DENIED` ni modificación de sesiones, y sin `USER_SESSIONS_REVOKED` diferido por P-10).
- `tests/unit/identity/fakes/in-memory-session-service.ts` actualizado, ajuste de stubs en `user-management-e3-2.test.ts` y `authentication-e3-3.test.ts`, y nueva suite `tests/unit/identity/application/session-authorization-e3-5.test.ts` (13 pruebas de aplicación con dobles en memoria).

### Resultados reales de E3.5 (2026-12-16)

- Test (`npm test`): 209 pruebas aprobadas en 8 archivos (42 de E1 + 29 RBAC + 50 bloqueo + 26 E3.1 + 28 E3.2 + 7 E3.3 + 14 E3.4 + 13 E3.5).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E3.4 (aprobados)

- `src/modules/identity/ports/outbound/repositories/lockout-state-repository.ts`: puerto `LockoutStateRepository` (`findByUserId`, `save`), independiente de `UserRepository` y sin borrado físico.
- `src/modules/identity/ports/outbound/security-policy-reader.ts`: puerto de salida `SecurityPolicyReader` (`getLockoutPolicy`), exclusivamente de lectura en `identity`.
- `src/modules/identity/ports/outbound/audit-writer.ts`: agregadas acciones `ACCOUNT_LOCKED` y `ACCOUNT_UNLOCKED`.
- `src/modules/identity/application/use-cases/login.ts`: integración de `evaluatePreAuthentication()`, `registerFailedAttempt()`, `registerSuccessfulAuthentication()`, `LockoutStateRepository` y `SecurityPolicyReader` respetando fronteras temporales, reducción de umbral P-05, mensaje genérico `INVALID_CREDENTIALS` y ausencia de secretos.
- `src/modules/identity/application/use-cases/unlock-user.ts`: caso de uso `UnlockUser` (`identity.users.unlock`, exclusivo de `SYSTEM_ADMIN`), reinicio a `failedAttempts = 0` y `lockedUntil = null` mediante `unlockAccount()`, comportamiento *no-op* cuando ya está limpio (`failedAttempts === 0 && lockedUntil === null`), registro `ACCOUNT_UNLOCKED` (también cuando reinicia `failedAttempts > 0` sin bloqueo vigente) y conservación de `ACTIVE`/`INACTIVE` sin reactivación ni revocación de sesiones. Propagación de errores de `AuditWriter` sin devolver éxito falso; si falla tras guardar `LockoutState`, el estado limpio queda parcialmente persistido (atomicidad entre persistencia y auditoría pendiente de E5).
- `tests/unit/identity/fakes/in-memory-lockout-state-repository.ts`, `tests/unit/identity/fakes/in-memory-security-policy-reader.ts` (con `DEFAULT_LOCKOUT_POLICY_CONFIG`), ajuste de inyección en `authentication-e3-3.test.ts` y nueva suite `tests/unit/identity/application/lockout-e3-4.test.ts` (14 pruebas de aplicación con dobles en memoria).

### Resultados reales de E3.4 (2026-12-16)

- Test (`npm test`): 196 pruebas aprobadas en 7 archivos (42 de E1 + 29 RBAC + 50 bloqueo + 26 E3.1 + 28 E3.2 + 7 E3.3 + 14 E3.4).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E3.3 (aprobados)

- `src/modules/identity/ports/outbound/credential-service.ts`: puerto mínimo `CredentialService` (`verifyPassword`).
- `src/modules/identity/ports/outbound/session-service.ts`: ampliado con `createSession()` (`sessionId` secreto de servidor).
- `src/modules/identity/ports/outbound/audit-writer.ts`: agregada acción `LOGIN_FAILED`.
- `src/modules/identity/application/errors/identity-application-error.ts`: agregado código `INVALID_CREDENTIALS`.
- `src/modules/identity/application/dto/login-result.dto.ts`: `LoginResult` (`sessionId`, `issuedAt` protegido por clausura, `actor` confiable congelado).
- `src/modules/identity/application/use-cases/login.ts`: caso de uso `Login` (rechazo uniforme sin enumeración ni secretos, `LOGIN_FAILED` sin `LOGIN_SUCCEEDED` y sin `LockoutPolicy`).
- `tests/unit/identity/fakes/in-memory-credential-service.ts`, ampliación de `in-memory-session-service.ts` y `tests/unit/identity/application/authentication-e3-3.test.ts` (7 pruebas de aplicación con dobles en memoria).

### Resultados reales de E3.3 (2026-12-16)

- Test (`npm test`): 182 pruebas aprobadas en 6 archivos (42 de E1 + 29 RBAC + 50 bloqueo + 26 E3.1 + 28 E3.2 + 7 E3.3).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E3.2 (aprobados)

- `src/modules/identity/ports/outbound/session-service.ts`: puerto mínimo `SessionService` (`revokeAllForUser`).
- `src/modules/identity/ports/outbound/repositories/user-repository.ts`: agregado `countActiveByRole(role)`.
- `src/modules/identity/ports/outbound/audit-writer.ts`: agregadas acciones `USER_UPDATED`, `USER_ROLE_CHANGED` y `USER_DEACTIVATED`.
- `src/modules/identity/application/errors/identity-application-error.ts`: agregados códigos `LAST_ACTIVE_ADMIN` y `SELF_DEACTIVATION`, más mapeos compartidos de errores de dominio/unicidad.
- `src/modules/identity/application/use-cases/update-user.ts`, `change-user-role.ts`, `deactivate-user.ts`: casos de uso `UpdateUser`, `ChangeUserRole` y `DeactivateUser` conforme a `P-04` A/B/C.
- `tests/unit/identity/fakes/in-memory-session-service.ts`, actualización de `in-memory-user-repository.ts` y `tests/unit/identity/application/user-management-e3-2.test.ts` (28 pruebas de aplicación con dobles en memoria).

### Resultados reales de E3.2 (2026-12-16)

- Test (`npm test`): 175 pruebas aprobadas en 5 archivos (42 de E1 + 29 RBAC + 50 bloqueo + 26 E3.1 + 28 E3.2).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E3.1 (aprobados)

- `src/modules/identity/ports/outbound/clock.ts`: puerto `Clock`.
- `src/modules/identity/ports/outbound/repositories/user-repository.ts`: puerto `UserRepository` (sin borrado físico) y `DuplicateUserError`.
- `src/modules/identity/ports/outbound/audit-writer.ts`: puerto `AuditWriter` (append-only hacia `audit`) y `AuditEvent` (`USER_CREATED`, `ACCESS_DENIED`).
- `src/modules/identity/application/errors/identity-application-error.ts`: `IdentityApplicationError`.
- `src/modules/identity/application/context/authenticated-actor-context.ts`: `AuthenticatedActorContext` y `assertAuthorizedActor()`.
- `src/modules/identity/application/dto/admin-user.dto.ts`: `AdminUserDto` y `toAdminUserDto()` (uso administrativo exclusivo, sin secretos).
- `src/modules/identity/application/use-cases/create-user.ts`, `get-user.ts`, `list-users.ts`: casos de uso `CreateUser`, `GetUser` y `ListUsers` desacoplados mediante inyección de puertos.
- `tests/unit/identity/fakes/` (`fixed-clock.ts`, `in-memory-audit-writer.ts`, `in-memory-user-repository.ts`) y `tests/unit/identity/application/user-management-e3-1.test.ts` (26 pruebas de aplicación con dobles en memoria).

### Resultados reales de E3.1 (2026-12-16)

- Test (`npm test`): 147 pruebas aprobadas en 4 archivos (42 de E1 + 29 RBAC + 50 bloqueo + 26 de aplicación E3.1).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Entregables de E2 (aprobados; Gate G2 cerrada)

- `src/modules/identity/domain/permissions.ts`: catálogo cerrado `PERMISSIONS` (11 permisos; sin `identity.roles.read` ni `identity.users.activate`), `isPermission()`, matriz congelada `ROLE_PERMISSIONS` indexada por `RoleCode` y contrato de autorización de dominio `isAuthorized()` con denegación por defecto (estado `ACTIVE`, rol y permiso validados en tiempo de ejecución).
- `src/modules/identity/domain/lockout-policy.ts`: `LockoutPolicyConfig` con límites P-05 (`3/5/10`, `5/15/60`, enteros inclusivos), `LockoutState`, `evaluatePreAuthentication()`, `registerFailedAttempt()`, `registerSuccessfulAuthentication()`, `unlockAccount()` e `isLockActive()`; política determinista con hora inyectada e independiente de `UserStatus`.
- `tests/unit/identity/permissions.test.ts` (29 pruebas) y `tests/unit/identity/lockout-policy.test.ts` (50 pruebas).
- Puertos restantes de E3 (`CredentialService`, `SessionService`, `SecurityPolicyReader`): no creados todavía; se incorporan en `E3.3`–`E3.6` cuando se consuman (`IDENTITY_ACCESS_DESIGN.md` §9).

### Resultados reales de E2 (2026-12-15)

- Test (`npm test`): 121 pruebas aprobadas en 3 archivos (42 de E1 + 29 RBAC + 50 bloqueo, tras corrección de inmutabilidad en `LockoutState.lockedUntil`).
- Typecheck (`npm run typecheck`): aprobado (código de salida 0).
- Lint (`npm run lint`): aprobado (código de salida 0).
- Build (`npm run build`): aprobado (compilación exitosa).
- `git diff --check`: sin problemas.

### Resultados reales de E1

- Test (`npm test`): 42 pruebas unitarias aprobadas (`tests/unit/identity/user.test.ts`).
- Typecheck (`npm run typecheck`): aprobado (`tsc --noEmit`, código de salida 0).
- Lint (`npm run lint`): aprobado (`eslint`, código de salida 0).
- Build (`npm run build`): aprobado (`next build`, compilación exitosa).

### Resultados reales de E0

- Typecheck (`npm run typecheck`): aprobado.
- Lint (`npm run lint`): aprobado.
- Build (`npm run build`): aprobado.
- Test (`npm test`): sin pruebas existentes (`No test files found`); la primera prueba real se incorporó en E1.
- Vitest: configuración mínima (`vitest.config.ts`) incorporada al repositorio.

### Asuntos administrativos pendientes

- Confirmación de accesos de integrantes y reglas de revisión de PR en GitHub (verificación administrativa pendiente en el remoto; no sustituye ni invalida la preparación técnica del dominio).

## Siguiente tarea autorizada

**RF-025, incremento 1 (autorizado por el responsable humano, 2026-12-26):** cálculo de dominio de la cubicación de inventario en tránsito, sus pruebas unitarias y los límites de tamaño de archivo en `balance`. Alcance en `docs/requirements/RF-025_ESPECIFICACION.md` y `docs/architecture/BALANCE_RF025_TECHNICAL_PROPOSAL.md`. Aprobado el 2026-12-27, con las interpretaciones I-05 a I-07 de la especificación. 

**RF-025, incremento 2 (autorizado por el responsable humano, 2026-12-27):** datos de referencia compartidos (B-02, B-05) y regla `R1_DOMAIN_INTERNAL`, según `docs/increments/rf-025/BALANCE_RF025_INCREMENTO2_PROPUESTA.md`. Implementado y verificado localmente; pendiente de PR hacia `develop`. 

**RF-025, incremento 3 (autorizado por el responsable humano como guardián, 2026-12-27):** persistencia según `docs/increments/rf-025/BALANCE_RF025_INCREMENTO3_PERSISTENCIA.md`, con migración oficial y recreación de las bases locales. Implementado y verificado localmente. 

**RF-025, incremento 4 (autorizado por el responsable humano, 2026-12-27):** casos de uso según `docs/increments/rf-025/BALANCE_RF025_INCREMENTO4_CASOS_DE_USO.md`. Implementado y verificado localmente. 

**RF-025, partes 5a-0 y 5a (autorizadas por el responsable humano, 2026-12-27):** consulta nueva de circuitos en datos maestros (cambio de contrato), regla de circuito activo y primeras pantallas, según `docs/increments/rf-025/BALANCE_RF025_INCREMENTO5_INTERFAZ.md`. La parte 5b (corrección, dibujo y experiencia de uso, `docs/increments/rf-025/BALANCE_RF025_INCREMENTO5B_UIUX.md`) se autorizó y se implementó el 2026-12-27. La parte 5c (E2E en suite aparte sobre `next dev` y paso en CI) se autorizó y se implementó el 2026-12-27. RF-025 se cerró el 2026-12-27 con visto bueno del responsable humano (`docs/increments/rf-025/RF-025_CIERRE.md`). El resto de `S3` no está autorizado.

Para todo lo demás: esperar autorización humana explícita para definir la prioridad global posterior a `M0.1` (evaluando durante el análisis arquitectónico global la continuación por `M0.2`/`M0.3` frente a la alternativa del ensayo técnico sobre `S3`, sin prioridad preaprobada).

## Restricciones temporales

Tras el cierre formal de **Gate G7** y **M0.1** se mantienen prohibidos hasta nueva autorización humana, con la única excepción de RF-025, incrementos 1 a 4 y partes 5a-0 y 5a, indicada arriba:

- Iniciar `M0.2`, `M0.3` o análisis/implementación de subsistemas industriales `S1`–`S4`.
- Declarar el MES completo terminado o el sistema apto para producción.
- Modificar código productivo, pruebas, esquemas, migraciones, credenciales o decisiones aprobadas (`DA-001`–`DA-009`).
- Implementar `P-04 D` o ampliar el catálogo oficial de roles.
- Modificar datos persistentes de desarrollo en `metallurgical_mes_dev`.

## Siguiente objetivo

Realizar el análisis arquitectónico global y definir por autoridad humana la prioridad del siguiente incremento posterior a `M0.1`.

## Historial de avances

- **2026-12-14 — E0 completada y Gate G0 aprobada:** validada la línea base técnica; alineadas las rutas en `docs/context/` (`PROJECT_ANALYSIS.md`, `TECHNICAL_ESSAY.pdf`); restaurado `docs/architecture/DECISIONS.md` (`DA-001` a `DA-008` aprobadas, `DA-009` pendiente); incorporada configuración mínima de Vitest (`vitest.config.ts`); autorizada la transición a E1 para el diseño de `User` y `Role`.
- **2026-12-14 — E1 completada y Gate G1 aprobada:** implementado el dominio `User` y `Role` conforme al contrato de dominio v1.1 (`src/modules/identity/domain/role.ts`, `src/modules/identity/domain/user.ts`, `tests/unit/identity/user.test.ts`), con `Object.freeze()` en catálogos; verificadas 42 pruebas unitarias en Vitest, `typecheck`, `lint` y `build`; autorizada la transición a E2.
- **2026-12-15 — E2-A aprobada y reconciliación documental preparada:** el responsable humano aprobó `docs/architecture/IDENTITY_ACCESS_DESIGN.md` (v0.3), cerrando P-05 y P-06 y manteniendo diferidos P-04 y P-10; reconciliados `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.2) y `docs/management/PROJECT_STATUS.md`.
- **2026-12-15 — E2 implementada (G2 pendiente):** política RBAC (`permissions.ts`) y política de bloqueo P-05 (`lockout-policy.ts`) con 79 pruebas unitarias nuevas; 121 pruebas, `typecheck`, `lint`, `build` y `git diff --check` aprobados localmente tras corregir inmutabilidad de `LockoutState.lockedUntil`.
- **2026-12-16 — E3.1 implementada (en revisión humana):** implementados puertos mínimos (`Clock`, `UserRepository`, `AuditWriter`) y casos de uso `CreateUser`, `GetUser` y `ListUsers` con 26 pruebas de aplicación sobre dobles en memoria; 147 pruebas en 4 archivos, `typecheck`, `lint`, `build` y `git diff --check` aprobados localmente.
- **2026-12-16 — E3.2 completada y aprobada; inicio de E3.3 autorizado:** el responsable humano aprobó formalmente `E3.2` (`SessionService`, `UpdateUser`, `ChangeUserRole`, `DeactivateUser`, P-04 A/B/C y 28 pruebas nuevas; 175 pruebas totales aprobadas en la verificación previa) y autorizó iniciar la preparación técnica READ-ONLY de `E3.3` manteniendo abierta Gate G3.
- **2026-12-16 — E3.3 completada y aprobada:** implementados `CredentialService`, `SessionService.createSession()`, `LoginResult`, `Login` y `LOGIN_FAILED` con 7 pruebas nuevas sobre dobles en memoria; 182 pruebas en 6 archivos aprobadas y registradas en el commit `fe6e266`.
- **2026-12-16 — E3.4 completada y aprobada:** creados `LockoutStateRepository` y `SecurityPolicyReader`, integrada `LockoutPolicy` en `Login`, implementado `UnlockUser` (con semántica *no-op* cuando `failedAttempts === 0 && lockedUntil === null` y propagación de fallos de `AuditWriter` con estado parcial pendiente de atomicidad en E5) y añadidas acciones `ACCOUNT_LOCKED` / `ACCOUNT_UNLOCKED` con 14 pruebas nuevas sobre dobles en memoria; 196 pruebas en 7 archivos aprobadas y publicadas en el commit `3da1053`.
- **2026-12-16 — E3.5 completada y aprobada; cierre formal de Gate G2:** el responsable humano aprobó formalmente el cierre de **Gate G2** (`E2`), confirmó la aprobación de **E3.4** (`3da1053`, 14 pruebas propias / 196 acumuladas) y aprobó **E3.5** (`499f039`, puerto público `AuthorizationService`, `SessionService` ampliado con `resolveSession`/`revokeSession`, `Authorize`, `Logout`, `RevokeUserSessions`, `SELF_SESSION_REVOCATION` y 13 pruebas nuevas; **209 pruebas aprobadas en 8 archivos**, `typecheck`, `lint`, `build` y `git diff --check` satisfactorios). **E3.6** queda como siguiente incremento pendiente y **Gate G3** permanece abierta.
- **2026-12-17 — Cierre formal de Gate G3 y ratificación de decisiones (`P-04 D`, `P-10`, `P-12`):** el responsable humano aprobó formalmente el cierre de **E3** y **Gate G3** sobre la línea base `12f8d0a` (**117 pruebas de E3**, **238 pruebas acumuladas en 10 archivos**), ratificando: (a) `P-04 D` mantenida diferida (`User` v1.1 sin `activate()`, reevaluar antes del cierre de `M0.1`); (b) `P-10` trasladada formalmente a `E4` como condición obligatoria para cerrar `G4` (conservando `D4`/`D5` de `E3.6`); y (c) `P-12` con `DA-009` pendiente de formalización hasta `E4`/`E5`, manteniendo el alcance parcial de `RF-001`, `RF-002`, `RF-006` y `RF-007`. **E4** permanece en `Backlog` sin iniciar.
- **2026-12-18 — Cierre formal de E5 y aprobación humana de Gate G5 (Issue #16, `DA-009`, `P-09`):** formalizada `DA-009` y resuelta `P-09` con Prisma `6.19.3` y PostgreSQL 17 en Docker Desktop (entornos dev `:5432` y test `:5433` separados con volúmenes persistentes). Aplicada la migración inicial `20261218180000_init_identity_configuration_audit` con los esquemas `identity`, `configuration` y `audit`, separación `mes_migrator` vs `mes_app`, trigger append-only en `audit.audit_log`, semilla de 8 roles y política `5/15/rev 1`. Eliminados fallbacks de credenciales en `docker-compose.yml`, `.env.example` y `postgres-test-guard.ts` (`.env.example` versionable, `.env` ignorado). Verificadas persistencia tras reinicio de contenedor, reejecución idempotente de migraciones, rechazo de duplicados, concurrencia `Login` vs `RevokeUserSessions`, bloqueo de `TRUNCATE` con `mes_app`, deadlock de último `SYSTEM_ADMIN` corregido, **242 pruebas unitarias**, **19 pruebas de integración PostgreSQL 17**, `typecheck`, `lint` y `build` aprobados. **Gate G5** cerrada formalmente; **E6** permanece sin iniciar.
- **2026-12-18 — Cierre formal de E4 y aprobación humana de Gate G4 (`D1`–`D4`, `C-E4-01`..`C-E4-05`, Issue #15):** verificada la línea base (`238` pruebas en 10 archivos, `typecheck`, `lint` y `build` aprobados), el responsable humano aprobó formalmente las decisiones `D1` (`P-07`), `D2` (`P-08`), `D3` (estrategia transaccional) y `D4` (`P-10`), junto con las correcciones `C-E4-01` a `C-E4-05` (`scrypt` `N=2^16, r=8, p=2` con `maxmem` adecuado; política NIST `>= 15` y al menos `64` caracteres + rechazo de contraseñas comunes/comprometidas y mitigación temporal; `TransactionRunner` obligatorio en producción y *pass-through* solo como doble explícito de prueba; confirmación de intentos fallidos antes de devolver `INVALID_CREDENTIALS` y bloqueos `FOR UPDATE` simples para login/revocación, último administrador y bootstrap único; *fail-closed* estricto conservando `E3.6` sin afirmar persistencia con BD indisponible), cerrando formalmente **Gate G4**. Consolidado en `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E4.md` (v1.0) y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.6), registrando la ausencia de rotación/recuperación de contraseñas como limitación previa a uso productivo y programando para `E5` la verificación del costo de `scrypt` en el entorno objetivo.
- **2026-12-19 — Cierre formal de E6 y aprobación humana de Gate G6 (Issue #17, `P-11`):** implementados los adaptadores web en Next.js App Router (Server Components, Server Actions explícitas, Composition Root modular server-only, transporte por cookie `HttpOnly` `mes_session`, ampliación `GetOwnProfile`, 7 rutas funcionales y componentes compartidos) conforme a `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md` (`E6-D01`–`E6-D56`), formalizando la resolución de `P-11`. Verificados **264 pruebas unitarias** (15 archivos), **19 pruebas de integración PostgreSQL 17** (2 archivos), **6 pruebas E2E Playwright Chromium** (4 archivos, escenarios `T-E6-01`..`T-E6-10`), `typecheck`, `lint`, `build`, validación funcional humana en interfaz y comprobación final READ-ONLY en `metallurgical_mes_dev` (consistencia de usuarios, roles, sesiones/revocaciones, política de seguridad y 41 eventos obligatorios de auditoría sin fugas de secretos). **Gate G6** cerrada formalmente; **E7** (`Issue #18`) queda pendiente de autorización humana.
- **2026-12-19 — Cierre formal de E7, Gate G7 y M0.1 (`Issue #18`, `Issue #4`, `P-04 D`, `P-12`):** el responsable humano aprobó formalmente **Gate G7** y el cierre de **M0.1** sobre la línea base `9fc0903ffaa87550255c64ff13e5087108937ac7` (sin cambios de código productivo, pruebas, esquemas, migraciones ni decisiones `DA-001`–`DA-009`): (a) aprobada la reconciliación de `RF-001`, `RF-002`, `RF-006` y `RF-007` conservando explícitamente su cobertura parcial; (b) ratificado el diferimiento de `P-04 D`; (c) dada por reconciliada `P-12`, manteniendo pendiente la decisión de prioridad global posterior a `M0.1` y conservando la recomendación del ensayo técnico sobre `S3` como alternativa a evaluar durante el análisis arquitectónico global sin convertirla en prioridad aprobada; (d) consolidadas las evidencias `E0`–`E6` (19 integración, 6 E2E, `build`, verificación READ-ONLY de `metallurgical_mes_dev` y validación funcional humana) junto con reejecución limpia en `E7` de **264 pruebas unitarias** (15 archivos), `typecheck`, `lint` y `git diff --check`; (e) actualizados `docs/management/PROJECT_STATUS.md` y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.8), con declaración expresa de que el cierre de `M0.1` no equivale a MES completo ni habilitado para producción.
