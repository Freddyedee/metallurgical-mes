# PROJECT_STATUS.md

## Estado vigente

- Proyecto: MES para plantas concentradoras de minerales.
- Módulo seleccionado: Identidad y Control de Acceso.
- Plan técnico: `docs/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.2).
- Diseño de acceso y seguridad E2: `docs/architecture/IDENTITY_ACCESS_DESIGN.md` (v0.3, aprobado en E2-A).
- Registro de decisiones arquitectónicas: `docs/architecture/DECISIONS.md`.
- Decisiones arquitectónicas aprobadas: DA-001 a DA-008 (incluye reconciliación de DA-006 como aprobada).
- DA-009: pendiente de formalización.

### Estado real de requisitos (distinción diseño / implementado / verificado)

- **Implementados y verificados localmente:**
  - **E1 — Dominio puro (`G1 aprobada`):** `RF-001 / CU-001` *(parcial: entidad `User` v1.1 y catálogo `Role`).*
  - **E2 — Dominio puro (verificado localmente; `G2` pendiente de cierre formal):** política RBAC fija (`RF-001`, `RF-002`, corte mínimo `RF-006`), política de bloqueo temporal P-05 (`RF-002 / CU-002`) y contrato/validador `LockoutPolicyConfig` (corte mínimo `RF-006`).
  - **E3.1 — Aplicación con dobles en memoria (verificado localmente; `G3` pendiente):** casos de uso `CreateUser`, `GetUser`, `ListUsers`, contexto `AuthenticatedActorContext`, DTO administrativo `AdminUserDto`, errores tipados `IdentityApplicationError` y puertos mínimos de salida `UserRepository`, `AuditWriter` y `Clock` (`RF-001 / CU-001`, autorización servidor `RF-002`, corte mínimo `RF-007` para `USER_CREATED` y `ACCESS_DENIED`).
- **Pendientes de etapas posteriores (`E3.2`–`E7`):**
  - Casos de uso restantes de `E3` (`E3.2`–`E3.6`: edición de perfil, cambio de rol, desactivación, autenticación, bloqueo/desbloqueo, cierre y revocación de sesiones, configuración de seguridad en `configuration`; `activate()` diferido a P-04 y eventos adicionales/lecturas a P-10).
  - Proveedor real de autenticación y provisión de credenciales (`E4`), persistencia PostgreSQL y migraciones (`E5`), e integración Next.js / UI (`E6`).
- **Nota de alcance:** ningún requisito (`RF-001`, `RF-002`, `RF-006`, `RF-007`) está completado a nivel de sistema; la persistencia real y la autenticación **no** están implementadas. La evidencia de `E3.1` se verificó exclusivamente con dobles en memoria.

## Etapa actual

E3.1 — Casos de uso iniciales de aplicación (`CreateUser`, `GetUser`, `ListUsers`) implementados y verificados con dobles en memoria; pendiente de revisión humana antes de avanzar a E3.2.

- **E0 (Validación de la línea base técnica):** completada.
- **Gate G0:** aprobada por el responsable humano.
- **E1 (Dominio `User` y `Role` — RF-001 / CU-001, contrato de dominio v1.1):** completada.
- **Gate G1:** aprobada por el responsable humano.
- **E2-A (Diseño de políticas de acceso y contratos del núcleo — `IDENTITY_ACCESS_DESIGN.md` v0.3):** aprobado por el responsable humano (P-05 y P-06 aprobados; P-04 y P-10 diferidos).
- **E2 (Implementación de políticas RBAC, política de bloqueo P-05):** implementada y verificada localmente (ver «Resultados reales de E2»).
- **Gate G2:** pendiente de cierre formal en este registro (revisión humana).
- **E3.1 (Aplicación con dobles — `CreateUser`, `GetUser`, `ListUsers`):** implementada y verificada localmente con dobles en memoria (ver «Resultados reales de E3.1»).
- **E3.2–E3.6 / Gate G3:** pendientes de revisión humana y ejecución progresiva. No aprobados.

## Estado de preparación

Dominio `User` y `Role` implementado y verificado bajo el contrato de dominio aprobado v1.1, con inmutabilidad en tiempo de ejecución mediante `Object.freeze()` en `ROLE_CODES` y `USER_STATUSES`.

### Entregables de E1

- `src/modules/identity/domain/role.ts`: catálogo cerrado de ocho roles oficiales (`ROLE_CODES` congelado), tipo `RoleCode` y validación en tiempo de ejecución `isRoleCode()`.
- `src/modules/identity/domain/user.ts`: entidad `User` (`create`, `updateProfile`, `changeRole`, `deactivate`, `reconstitute`), catálogo `USER_STATUSES` congelado, tipo `UserStatus` y errores `UserDomainError`.
- `tests/unit/identity/user.test.ts`: pruebas unitarias del contrato de dominio v1.1 e inmutabilidad de catálogos.

### Entregables de E3.1 (pendientes de revisión humana)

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

### Entregables de E2 (pendientes de revisión G2)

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

Revisión humana de la evidencia de E3.1 (y cierre formal de G2 si procede) antes de autorizar **E3.2** (`UpdateUser`, `ChangeUserRole`, `DeactivateUser`).

No modificar `User` v1.1 (`activate()` diferido a P-04), no avanzar a E3.2 ni comenzar proveedor de autenticación, adaptadores reales, PostgreSQL o UI sin aprobación humana.

## Restricciones temporales

Durante la etapa E3 se mantienen prohibidos:

- Migraciones y DDL.
- Tablas de PostgreSQL y adaptadores reales de persistencia.
- Proveedor real de autenticación y manejo de contraseñas reales (E4).
- Interfaces gráficas y endpoints (E6).
- Funcionalidades ajenas al alcance autorizado (`RF-003`–`RF-005`, `RF-006` completo, `RF-007` global, P-04 y P-10).

## Siguiente objetivo

Obtener revisión y aprobación humana de E3.1 para continuar con E3.2.

## Historial de avances

- **2026-12-14 — E0 completada y Gate G0 aprobada:** validada la línea base técnica; alineadas las rutas en `docs/context/` (`PROJECT_ANALYSIS.md`, `TECHNICAL_ESSAY.pdf`); restaurado `docs/architecture/DECISIONS.md` (`DA-001` a `DA-008` aprobadas, `DA-009` pendiente); incorporada configuración mínima de Vitest (`vitest.config.ts`); autorizada la transición a E1 para el diseño de `User` y `Role`.
- **2026-12-14 — E1 completada y Gate G1 aprobada:** implementado el dominio `User` y `Role` conforme al contrato de dominio v1.1 (`src/modules/identity/domain/role.ts`, `src/modules/identity/domain/user.ts`, `tests/unit/identity/user.test.ts`), con `Object.freeze()` en catálogos; verificadas 42 pruebas unitarias en Vitest, `typecheck`, `lint` y `build`; autorizada la transición a E2.
- **2026-12-15 — E2-A aprobada y reconciliación documental preparada:** el responsable humano aprobó `docs/architecture/IDENTITY_ACCESS_DESIGN.md` (v0.3), cerrando P-05 y P-06 y manteniendo diferidos P-04 y P-10; reconciliados `docs/IDENTITY_IMPLEMENTATION_PLAN.md` (v0.2) y `docs/PROJECT_STATUS.md`.
- **2026-12-15 — E2 implementada (G2 pendiente):** política RBAC (`permissions.ts`) y política de bloqueo P-05 (`lockout-policy.ts`) con 79 pruebas unitarias nuevas; 121 pruebas, `typecheck`, `lint`, `build` y `git diff --check` aprobados localmente tras corregir inmutabilidad de `LockoutState.lockedUntil`.
- **2026-12-16 — E3.1 implementada (en revisión humana):** implementados puertos mínimos (`Clock`, `UserRepository`, `AuditWriter`) y casos de uso `CreateUser`, `GetUser` y `ListUsers` con 26 pruebas de aplicación sobre dobles en memoria; 147 pruebas en 4 archivos, `typecheck`, `lint`, `build` y `git diff --check` aprobados localmente.
