# AGENTS.md — Directrices de ingeniería y desarrollo

## 1. Contexto del proyecto

El proyecto consiste en un MES (Manufacturing Execution System) para plantas de procesamiento de minerales.

Comprende la recepción del mineral, laboratorio y calidad, inventarios y homogeneización, operación de planta, balance metalúrgico, despacho y valorización comercial, junto con capacidades transversales de administración, identidad, configuración y auditoría.

El proyecto se desarrolla en el contexto académico de Ingeniería de Software. Las decisiones deben ser justificables, verificables y trazables a los requisitos.

## 2. Metodología de desarrollo

- Proceso Unificado Ágil complementado con prácticas de Scrum, proporcional a la madurez del producto.
- Desarrollo iterativo e incremental, priorizando incrementos funcionales y verificables.
- Priorización según riesgos, necesidades y requisitos actuales.
- Evitar abstracciones, validaciones y funcionalidades especulativas.
- Conservar la arquitectura hexagonal proporcional y el monolito modular.
- Desarrollo desde el dominio hacia los adaptadores externos.
- Aplicar pruebas proporcionales a la criticidad.
- Mantener documentación concisa y suficiente.
- Agrupar las aprobaciones de decisiones significativas, evitando ciclos innecesarios de revisión en tareas rutinarias autorizadas.
- No sacrificar seguridad, integridad de datos ni reglas de negocio para reducir tiempos.
- Diferir funcionalidades no esenciales, registrando cuándo deben reconsiderarse.

No implementar módulos completos anticipadamente ni ampliar el alcance de una tarea sin autorización.

## 3. Arquitectura vigente

El sistema adopta un monolito modular con arquitectura hexagonal proporcional.

Decisiones aprobadas:

- DA-001: lógica de cálculo especializada por responsabilidad de negocio.
- DA-002: comunicación entre módulos mediante contratos explícitos.
- DA-003: PostgreSQL único con propiedad lógica delimitada.
- DA-004: propiedad de las entidades según responsabilidades de negocio.
- DA-005: independencia tecnológica del dominio.
- DA-006: organización interna mediante dominio, aplicación, puertos y adaptadores.
- DA-007: RBAC con roles y permisos preestablecidos.
- DA-008: catálogo de roles persistido y matriz de permisos definida en código.
- DA-009: diseño evolutivo del esquema mediante migraciones con Prisma Migrate (`mes_migrator` vs. `mes_app`).

Esquemas PostgreSQL por módulo:
- `identity`, `configuration`, `audit` (M0.1 ya implementado + extensiones M0.3)
- `master_data` (M0.2: RF-003, RF-004, RF-005)
- `reception` (M1: RF-009, RF-012, RF-015, RF-017)
- `plant` (M2: RF-018 a RF-024)
- `balance` (M3: RF-025, RF-026, RF-028 a RF-031)
- `commercial` (M4: RF-008, RF-032 a RF-037)

Consultar la documentación arquitectónica vigente antes de modificar estas decisiones.

No considerar aprobadas decisiones pendientes ni propuestas de diseño.

## 4. Reglas de dependencia y trabajo en paralelo ("Cajas Cerradas")

- El dominio no depende de Next.js, React, Prisma, PostgreSQL, Supabase ni servicios externos.
- Única librería matemática compartida permitida en dominio y aplicación: `src/shared/decimal.ts` (respaldada por `decimal.js`). Prohibido usar aritmética flotante nativa (`number`) para cálculos de masas (TMH/TMS), leyes, recuperaciones, WLS o liquidaciones USD.
- Los módulos se comunican exclusivamente mediante las interfaces y DTOs de `src/contracts/`. Prohibido importar archivos desde `src/modules/<otro-modulo>/` o consultar directamente tablas Prisma de otro esquema `@@schema`.
- La interfaz de usuario (Server Components y Server Actions explícitas en `src/app/`) invoca casos de uso vía `src/infrastructure/composition/<modulo>.ts` y nunca accede a Prisma ni construye el actor desde el cliente.
- **Aislamiento de archivos en ramas paralelas:** un agente asignado a un módulo solo puede crear o editar archivos dentro de:
  - `src/modules/<su-modulo>/`
  - `src/infrastructure/composition/<su-modulo>.ts`
  - `src/app/(authenticated)/<su-modulo>/`
  - `tests/unit/<su-modulo>/`, `tests/integration/<su-modulo>/`, `tests/e2e/<su-modulo>/`
- **Archivos protegidos (prohibido editar sin PR acordado por el equipo):** `src/contracts/*`, `src/shared/*`, `src/modules/identity/*`, `package.json` y `prisma/migrations/*` ajenas. Las migraciones Prisma de un módulo se integran en PRs pequeños tras `git pull` de `main`.
La existencia de una carpeta no justifica introducir componentes o abstracciones innecesarias.

## 5. Entorno tecnológico
Tecnologías aprobadas (`package.json`):

- Next.js `16.5.1` (App Router: Server Components + Server Actions, sin API REST para mutaciones UI) y TypeScript.
- React `19.3.1` y Tailwind CSS `4.3.3`.
- PostgreSQL 17 (Docker: dev `:5432`, test `:5433`) y Prisma `6.19.3`.
- `decimal.js` (centralizada en `src/shared/decimal.ts`).
- Vitest `5.1.2` y Playwright (Chromium).
- Git, GitHub y Vercel.

Inspeccionar las dependencias y configuraciones reales del repositorio antes de asumir versiones o herramientas instaladas. No instalar nuevas dependencias sin autorización humana expresa.

## 6. Fuentes documentales y orden de precedencia

Antes de trabajar:

  Leer este `AGENTS.md` y `docs/PROJECT_STATUS.md` y `REPOSITORY_LAYOUT.md`.
1. Consultar el estado vigente del proyecto.
2. Identificar el requisito funcional y caso de uso correspondiente.
3. Leer el plan técnico del módulo afectado.
4. Consultar las decisiones arquitectónicas aplicables.

5. Leer el paquete oficial del módulo asignado en `docs/module-packs/PACK-MX-*.md`.
6. Consultar `docs/architecture/DECISIONS.md` y los contratos en `src/contracts/`.

**Regla de precedencia:** los paquetes `docs/module-packs/PACK-MX-*.md` contienen los requisitos funcionales **auditados y depurados** que rigen la implementación actual. `docs/context/PROJECT_ANALYSIS.md` se conserva como referencia histórica de Actividades 1–8; **nunca** implementar funcionalidades descartadas en el paquete del módulo (por ejemplo, tolvas, doble pesaje, cuarentenas de entrada, importación CSV/JSON de laboratorio, banderas `ALLOW_MANUAL_WEIGHT`, estado `PENDIENTE_CIERRE` o *bypass* en planta) aunque aparezcan en el análisis histórico.

Plan del módulo de Identidad y Control de Acceso:

`docs/IDENTITY_IMPLEMENTATION_PLAN.md`

Los planes específicos contienen el alcance, las etapas autorizables, las restricciones, los criterios de aceptación y las pruebas correspondientes.

Si una fuente no está disponible o existe una contradicción, comunicarlo. No inventar requisitos ni resolver discrepancias silenciosamente.

## 7. Protocolo de trabajo

Antes de modificar código:

- Inspeccionar el estado real del repositorio (`git status`, rama, contratos existentes).
- Confirmar que los archivos a tocar pertenecen exclusivamente a la caja asignada.
- Presentar propuesta técnica breve si existe una decisión de diseño o cambio de contrato.

- Identificar el alcance autorizado.
- Revisar los requisitos y decisiones aplicables.
- Presentar una propuesta técnica cuando exista una decisión significativa.
- Identificar archivos afectados, riesgos y pruebas necesarias.
- Esperar aprobación humana cuando corresponda.

Durante la implementación:

- Seguir el orden *inside-out*: dominio + tests unitarios → aplicación + dobles en memoria → adaptadores Prisma + tests de integración → Server Actions y UI.
- Trabajar exclusivamente sobre el alcance del `PACK-MX-*.md` asignado.
- Mantener inglés en código/identificadores y español en la interfaz de usuario.
- No modificar arquitectura, seguridad, contratos ni esquemas ajenos sin autorización.

- Trabajar exclusivamente sobre la tarea autorizada.
- Preservar el código y los cambios existentes.
- Evitar sobreingeniería.
- Mantener la trazabilidad con los requisitos.
- Aplicar principios de ingeniería de software según necesidades concretas.

Después de implementar:

- Ejecutar `npm run test:unit`, `npm run typecheck`, `npm run lint`, `npm run build` (y `npm run test:integration` si hubo persistencia).
- Informar archivos modificados, resultados reales de comandos y limitaciones.
- No aprobar automáticamente el cierre ni fusionar sin revisión humana.

- Justificar las decisiones tomadas.
- Ejecutar las comprobaciones y pruebas correspondientes.
- Presentar evidencia para la revisión humana.


## 8. Calidad y verificación

La implementación debe acompañarse de pruebas proporcionales a su criticidad.

Comprobar, cuando corresponda:

- Tipado de TypeScript.
- ESLint.
- Pruebas unitarias e integrales.
- Compilación.
- Cumplimiento de los criterios de aceptación.
- Respeto de los límites arquitectónicos.

No modificar pruebas para ocultar defectos, deshabilitar validaciones para obtener una compilación exitosa ni fabricar evidencia de cumplimiento.

Distinguir entre diseñado, implementado, verificado y validado.

## 9. Seguridad y restricciones operativas

- Aplicar menor privilegio y separación de funciones.
- No exponer secretos ni credenciales.
- No realizar cambios destructivos, despliegues o modificaciones de bases de datos productivas sin autorización.
- No eliminar registros históricos.
- No introducir mecanismos que eviten las comprobaciones de autorización.

## 10. Autoridad de decisión

El responsable humano del proyecto conserva la autoridad sobre el alcance, los requisitos, las decisiones arquitectónicas y la aprobación de los incrementos.

Los agentes pueden investigar, proponer, diseñar, implementar y verificar dentro del alcance autorizado.

No pueden aprobar unilateralmente sus propias decisiones ni declarar completado un incremento sin evidencia y revisión.

## Fuentes de contexto y consulta documental

El repositorio conserva las siguientes fuentes documentales:

- `docs/context/PROJECT_ANALYSIS.md`: análisis integral del proyecto, investigación del dominio, actores, procesos, necesidades, requisitos funcionales, reglas de negocio y casos de uso.
- `docs/context/TECHNICAL_ESSAY.pdf`: fundamentación metodológica, arquitectónica y de calidad.
- `docs/architecture/DECISIONS.md`: registro de decisiones arquitectónicas vigentes.
- `docs/PROJECT_STATUS.md`: estado actual del desarrollo y alcance autorizado.
- Los planes de implementación específicos de cada módulo, ubicados en `docs/`.

### Política de recuperación de contexto

No cargar indiscriminadamente toda la documentación del proyecto antes de ejecutar una tarea.

Consultar primero el estado vigente y el plan de implementación correspondiente al módulo afectado. Recuperar del análisis integral únicamente las secciones relacionadas con los requisitos, actores, procesos y reglas de negocio necesarios para la tarea.

### Restricciones de interpretación

- Distinguir entre hipótesis, propuestas, requisitos validados y decisiones aprobadas.
- No convertir información descriptiva del dominio en requisitos adicionales sin autorización.
- No interpretar la existencia de una funcionalidad documentada como evidencia de su implementación.
- No resolver contradicciones entre fuentes documentales de manera unilateral.
- Mantener la trazabilidad entre los requisitos originales, las decisiones de diseño, la implementación y las pruebas.
- No modificar las fuentes documentales originales sin autorización expresa.

Ante información insuficiente o contradictoria, comunicar el problema al responsable humano antes de tomar decisiones que afecten el alcance o la arquitectura.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
