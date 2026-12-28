# Registro de Decisiones Arquitectónicas (DECISIONS)

Este documento consolida el registro vigente de decisiones arquitectónicas del proyecto `metallurgical-mes`, recuperado a partir del commit `752d1d7` (`docs/DA.md`) y alineado con `AGENTS.md`, `docs/management/PROJECT_STATUS.md` y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md`.

> **Nota de trazabilidad (E0):** En el archivo histórico `752d1d7:docs/DA.md`, el encabezado detallado de `DA-006` indicaba *"Pendiente de aprobación formal"* mientras que la tabla resumen del mismo documento, `AGENTS.md`, `docs/management/PROJECT_STATUS.md` y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` la registraban como **Aprobada**. En esta consolidación se reconcilia el estado detallado de `DA-006` como **Aprobada** y se incorpora `DA-009` como **Pendiente de formalización**.

---

## Registro vigente

| ID | Decisión | Estado |
|---|---|---|
| DA-001 | Distribución especializada de la lógica de cálculo. | Aprobada |
| DA-002 | Comunicación entre módulos mediante contratos explícitos. | Aprobada |
| DA-003 | Base de datos PostgreSQL única con propiedad lógica delimitada. | Aprobada |
| DA-004 | Propiedad de las entidades según su responsabilidad de negocio. | Aprobada |
| DA-005 | Independencia tecnológica del dominio. | Aprobada |
| DA-006 | Organización interna mediante arquitectura hexagonal proporcional. | Aprobada |
| DA-007 | RBAC con roles y permisos preestablecidos. | Aprobada |
| DA-008 | Persistencia de roles en PostgreSQL y definición de permisos en código. | Aprobada |
| DA-009 | Diseño evolutivo del esquema mediante migraciones (Prisma Migrate, `P-09`). | Aprobada |

---

## DA-001 — Distribución de la lógica de cálculo

**Estado:** Aprobada

**Decisión:** distribuir las reglas de cálculo según las responsabilidades de negocio de cada módulo, permitiendo la reutilización de operaciones matemáticas comunes cuando esté justificada.

**Justificación:** favorecer la independencia funcional, la cohesión y la localización de los cambios.

**Fundamento:** Pressman, capítulo 8, conceptos de diseño; arquitectura hexagonal proporcional e ISO/IEC 25010:2023.

**Consecuencia técnica:** no se construirá un módulo genérico que concentre indiscriminadamente todos los cálculos del MES.

---

## DA-002 — Comunicación entre módulos

**Estado:** Aprobada

**Decisión:** establecer contratos explícitos de comunicación entre los módulos, ocultando sus detalles internos de implementación.

**Fundamento:** abstracción, encapsulamiento, ocultamiento de información y bajo acoplamiento.

**Atributos de calidad favorecidos:** mantenibilidad y modularidad.

**Consecuencia técnica:** cada módulo expondrá las operaciones y los datos necesarios para colaborar con otros módulos, sin que estos dependan directamente de su implementación interna.

---

## DA-003 — Arquitectura de persistencia

**Estado:** Aprobada

**Decisión:** utilizar una única base de datos relacional PostgreSQL, estableciendo límites lógicos de propiedad y acceso a los datos de cada módulo.

**Fundamentos:**

- Independencia funcional.
- Integridad referencial.
- Consistencia transaccional.
- Reducción de la complejidad accidental.
- Proporcionalidad arquitectónica.

**Consecuencia técnica:** compartir una base de datos no significa que todos los módulos tengan libertad para modificar cualquier tabla.

---

## DA-004 — Propiedad de las entidades del dominio (Asignación de responsabilidades)

**Estado:** Aprobada

**Decisión:** asignar la propiedad de los datos y sus reglas al módulo responsable de gestionarlos desde la perspectiva del negocio.

**Fundamento:** encapsulamiento, cohesión funcional y separación de responsabilidades.

**Consecuencia:** el módulo comercial será responsable de los contratos de suministro. Recepción podrá consultar su vigencia y condiciones mediante contratos de comunicación, pero no modificarlos directamente.

> **Enmienda formal (Sprint 0 — 2026-12-21):** Se enmienda la consecuencia anterior respecto a la propiedad de los contratos de suministro: **`RF-008` (`SupplyContract`, contratos de suministro de mineral)** queda asignado al módulo **`reception` (Subsistema S1, esquema `reception`)** en lugar de `commercial` (S4), para mantener consistencia con `docs/requirements/02_Especificacion_Software_MES_V1.md`, el catálogo congelado de `src/modules/identity/domain/permissions.ts` (`reception.contracts.manage`, otorgado a `COMMERCIAL_OFFICER` / `ACT-08`) y el balance de carga entre S1 y S4.

---

## DA-005 — Independencia tecnológica del dominio

**Estado:** Aprobada

**Decisión:** mantener las reglas de negocio y los cálculos del dominio independientes de las tecnologías de presentación, persistencia e integración.

**Fundamento de ingeniería de software:**

- Abstracción.
- Inversión de dependencias (DIP).
- Separación de intereses.
- Independencia funcional.

**Justificación:** los cambios en Next.js, PostgreSQL, Supabase o n8n no deberían obligarnos a modificar las reglas metalúrgicas.

**Consecuencia técnica:** el dominio no dependerá directamente de tecnologías de infraestructura o presentación.

---

## DA-006 — Organización interna de los módulos

**Estado:** Aprobada *(reconciliado desde `752d1d7:docs/DA.md`, donde la tabla resumen ya la registraba como Aprobada; confirmado en `AGENTS.md` §3 y `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md` §3)*

**Decisión:** organizar internamente los módulos siguiendo una arquitectura hexagonal proporcional a su complejidad y criticidad.

| Elemento | Responsabilidad |
|---|---|
| Dominio | Entidades, reglas de negocio, cálculos e invariantes. |
| Aplicación | Coordinación y ejecución de los casos de uso. |
| Puertos | Contratos de interacción con el núcleo del software. |
| Adaptadores de entrada | Presentación, API y mecanismos de interacción. |
| Adaptadores de salida | Persistencia e integraciones externas. |

**Fundamento de ingeniería de software:**

- Arquitectura de puertos y adaptadores.
- Modularidad.
- Alta cohesión y bajo acoplamiento.
- Separación de responsabilidades.
- Ocultamiento de información.

**Justificación:** facilitar el mantenimiento y las pruebas independientes de los componentes, evitando imponer estructuras innecesariamente complejas a módulos sencillos.

**Consecuencia técnica:** no todos los módulos tendrán necesariamente la misma complejidad estructural. La separación será proporcional al riesgo.

---

## DA-007 — RBAC con roles y permisos preestablecidos

**Estado:** Aprobada

**Decisión:** el administrador gestionará las cuentas y asignará uno de los ocho roles oficiales, pero no podrá crear roles nuevos ni modificar sus permisos.

**Fundamento:** menor privilegio, separación de funciones, simplicidad de diseño y prevención de escalamiento de privilegios.

---

## DA-008 — Persistencia de roles y definición de permisos

**Estado:** Aprobada

**Decisión:**

- Almacenar los roles como un catálogo relacional preestablecido.
- Definir los permisos de cada rol en el código del módulo de identidad.
- Incorporar nuevos roles mediante cambios controlados y versionados del software.

**Fundamento:** simplicidad, mantenibilidad, trazabilidad y control de cambios.

---

## DA-009 — Diseño evolutivo del esquema mediante migraciones

**Estado:** Aprobada *(formalizada en E5 — Issue #16, junto con la resolución de `P-09`)*

**Decisión:** adoptar un diseño evolutivo del esquema de base de datos PostgreSQL 17 mediante migraciones versionadas, revisadas y reproducibles administradas exclusivamente con **Prisma Migrate** (`prisma/schema.prisma` y `prisma/migrations/`), manteniendo los tres esquemas lógicos (`identity`, `configuration`, `audit`) dentro de una única base de datos (`DA-003`), separación estricta entre permisos de migración (`mes_migrator`) y permisos de ejecución (`mes_app`), y sin introducir dependencias de Prisma en dominio ni aplicación (`DA-005`, `DA-006`).

**Fundamento:** trazabilidad de cambios de esquema, reproducibilidad desde base vacía, menor privilegio operativo, atomicidad transaccional y evolución controlada por módulo.

**Consecuencia técnica:**

- Prisma Client se utiliza para operaciones ordinarias dentro de los adaptadores de salida de cada módulo; SQL parametrizado (`$queryRaw` / `$executeRaw`) se restringe a bloqueos explícitos (`SELECT ... FOR UPDATE`, `LOCK TABLE ... IN SHARE ROW EXCLUSIVE MODE`) y DDL de restricciones/triggers/privilegios en migraciones.
- Toda modificación futura del esquema debe incorporarse mediante una nueva migración versionada en `prisma/migrations/` ejecutada con el rol `mes_migrator`.
