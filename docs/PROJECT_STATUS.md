# PROJECT_STATUS.md

## Estado vigente

- Proyecto: MES para plantas concentradoras de minerales.
- Módulo seleccionado: Identidad y Control de Acceso.
- Requisitos activos: RF-001 y CU-001.
- Plan técnico: `docs/IDENTITY_IMPLEMENTATION_PLAN.md`.
- Registro de decisiones arquitectónicas: `docs/architecture/DECISIONS.md`.
- Decisiones arquitectónicas aprobadas: DA-001 a DA-008 (incluye reconciliación de DA-006 como aprobada).
- DA-009: pendiente de formalización.

## Etapa actual

E2 — Diseño de políticas de acceso y contratos del núcleo (pendiente de inicio).

- E0 (Validación de la línea base técnica): completada.
- Gate G0: aprobada por el responsable humano.
- E1 (Dominio `User` y `Role` — RF-001 / CU-001, contrato de dominio v1.1): completada.
- Gate G1: aprobada por el responsable humano.

## Estado de preparación

Dominio `User` y `Role` implementado y verificado bajo el contrato de dominio aprobado v1.1, con inmutabilidad en tiempo de ejecución mediante `Object.freeze()` en `ROLE_CODES` y `USER_STATUSES`.

### Entregables de E1

- `src/modules/identity/domain/role.ts`: catálogo cerrado de ocho roles oficiales (`ROLE_CODES` congelado), tipo `RoleCode` y validación en tiempo de ejecución `isRoleCode()`.
- `src/modules/identity/domain/user.ts`: entidad `User` (`create`, `updateProfile`, `changeRole`, `deactivate`, `reconstitute`), catálogo `USER_STATUSES` congelado, tipo `UserStatus` y errores `UserDomainError`.
- `tests/unit/identity/user.test.ts`: pruebas unitarias del contrato de dominio v1.1 e inmutabilidad de catálogos.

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

Iniciar E2 — Diseñar políticas de acceso y contratos del núcleo (política RBAC fija en código, modelo de bloqueo temporal separado del estado administrativo y puertos mínimos del núcleo), según `docs/IDENTITY_IMPLEMENTATION_PLAN.md` §7 (E2).

No comenzar la implementación de código de E2 hasta presentar y obtener aprobación humana del diseño correspondiente.

## Restricciones temporales

Durante la transición a E2 se mantienen prohibidos:

- Migraciones.
- Tablas de PostgreSQL.
- Proveedor de autenticación.
- Interfaces gráficas.
- Endpoints.
- Funcionalidades ajenas al alcance autorizado.

## Siguiente objetivo

Presentar y acordar el diseño de la política RBAC, el modelo de bloqueo temporal y los contratos del núcleo para proceder con E2.

## Historial de avances

- **2026-12-14 — E0 completada y Gate G0 aprobada:** validada la línea base técnica; alineadas las rutas en `docs/context/` (`PROJECT_ANALYSIS.md`, `TECHNICAL_ESSAY.pdf`); restaurado `docs/architecture/DECISIONS.md` (`DA-001` a `DA-008` aprobadas, `DA-009` pendiente); incorporada configuración mínima de Vitest (`vitest.config.ts`); autorizada la transición a E1 para el diseño de `User` y `Role`.
- **2026-12-14 — E1 completada y Gate G1 aprobada:** implementado el dominio `User` y `Role` conforme al contrato de dominio v1.1 (`src/modules/identity/domain/role.ts`, `src/modules/identity/domain/user.ts`, `tests/unit/identity/user.test.ts`), con `Object.freeze()` en catálogos; verificadas 42 pruebas unitarias en Vitest, `typecheck`, `lint` y `build`; autorizada la transición a E2.
