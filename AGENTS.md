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

Consultar la documentación arquitectónica vigente antes de modificar estas decisiones.

No considerar aprobadas decisiones pendientes ni propuestas de diseño.

## 4. Reglas de dependencia

- El dominio no depende de Next.js, React, PostgreSQL, Supabase ni servicios externos.
- La aplicación coordina casos de uso mediante el dominio y los contratos correspondientes.
- Los puertos definen contratos independientes de infraestructura.
- Los adaptadores conectan tecnologías concretas con el núcleo.
- La interfaz de usuario invoca casos de uso y no accede directamente a la persistencia privada.
- Los módulos no dependen de los detalles internos de otros módulos.

La existencia de una carpeta no justifica introducir componentes o abstracciones innecesarias.

## 5. Entorno tecnológico

Tecnologías de referencia:

- Next.js y TypeScript.
- Tailwind CSS.
- PostgreSQL.
- Vitest.
- Git y GitHub.
- Vercel.

Inspeccionar las dependencias y configuraciones reales del repositorio antes de asumir versiones o herramientas instaladas.

No instalar nuevas dependencias sin justificar su necesidad y obtener autorización cuando corresponda.

## 6. Fuentes documentales

Antes de trabajar:

1. Consultar el estado vigente del proyecto.
2. Identificar el requisito funcional y caso de uso correspondiente.
3. Leer el plan técnico del módulo afectado.
4. Consultar las decisiones arquitectónicas aplicables.

Plan del módulo de Identidad y Control de Acceso:

`docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md`

Los planes específicos contienen el alcance, las etapas autorizables, las restricciones, los criterios de aceptación y las pruebas correspondientes.

Si una fuente no está disponible o existe una contradicción, comunicarlo. No inventar requisitos ni resolver discrepancias silenciosamente.

## 7. Protocolo de trabajo

Antes de modificar código:

- Inspeccionar el estado real del repositorio.
- Identificar el alcance autorizado.
- Revisar los requisitos y decisiones aplicables.
- Presentar una propuesta técnica cuando exista una decisión significativa.
- Identificar archivos afectados, riesgos y pruebas necesarias.
- Esperar aprobación humana cuando corresponda.

Durante la implementación:

- Trabajar exclusivamente sobre la tarea autorizada.
- Preservar el código y los cambios existentes.
- Evitar sobreingeniería.
- Mantener la trazabilidad con los requisitos.
- Aplicar principios de ingeniería de software según necesidades concretas.
- No modificar arquitectura, seguridad, contratos o esquemas sin autorización.

Después de implementar:

- Identificar los archivos modificados.
- Justificar las decisiones tomadas.
- Ejecutar las comprobaciones y pruebas correspondientes.
- Informar los resultados reales y las limitaciones.
- Presentar evidencia para la revisión humana.
- No avanzar automáticamente a la siguiente etapa.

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
- `docs/management/PROJECT_STATUS.md`: estado actual del desarrollo y alcance autorizado.
- Los planes de implementación específicos de cada módulo, ubicados en `docs/increments/`.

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
