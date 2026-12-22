# **SPRINT 0 v2: PLAN ANALÍTICO Y TÉCNICO PARA HABILITACIÓN DE DESARROLLO PARALELO (MES v1.0)**

**Propósito:** Preparar la base del repositorio (cierre de **M 0.1 — Identidad y RBAC**) para que **4 desarrolladores** construyan en paralelo **S1, S2, S3 y S4** sin bloqueos funcionales entre sí y sin colisiones constantes en Git. Esta v2 **reemplaza a la v1** e incorpora la evaluación realizada sobre ella.

**Fuente de verdad funcional:** `02_Especificacion_Software_MES_v1.md` (Línea Base MVP v1.0).

**Estimación:** Núcleo bloqueante (WP-0.0 a WP-0.7): **4–6 días-persona**; con dos personas en pistas A/B (§6): **3–4 días calendario**. Las tareas de Semana 1–2 (§7) **no bloquean** el arranque de las ramas.

## **0\. Cómo leer este documento**

* **Núcleo bloqueante** (WP-0.0 a WP-0.7): debe estar en `main` antes de abrir las 4 ramas de feature.  
* **Gate 0** (tras WP-0.0): Dev 3 y Dev 4 pueden empezar **solo dominio puro** (`domain/` \+ tests unitarios) sin esperar al resto.  
* **Gate 1** (Definition of Done de §6): se abren las 4 ramas completas.  
* **Decisiones D-01…D-08** (§2.3): cada una trae un valor por defecto. Si no se responde, el ejecutor usa el valor por defecto y lo deja escrito en `docs/decisions.md`.  
* **Verificaciones V1…V6** (§4): se ejecutan antes de escribir código, porque dos de ellas cambian el diseño de WP-0.1 y WP-0.4.

## **1\. Qué cambia respecto a v1**

| \# | Cambio | Motivo |
| ----- | ----- | ----- |
| 1 | La decisión de librería decimal pasa de "paso 6" a **WP-0.0** | Contratos y columnas ya transportan TMS, leyes y humedad; cambiar el tipo después rompe todos los contratos y todo lo construido sobre ellos. |
| 2 | Referencias entre módulos **solo por ID escalar**, sin `@relation` ni FK | Prisma exige el campo inverso en el modelo ajeno: S1 tendría que editar `master-data.prisma`, que no es suyo. |
| 3 | Dueño único del **lote de concentrado** y del **saldo de almacén** \+ `concentrate-lot-command-service` (puerto de escritura) | RF-032 y RF-035 (S4) modifican datos creados por RF-024 (S2). La v1 solo tenía contratos de lectura. |
| 4 | Composición sin ciclos S3↔S4 (query services "hoja") | `balance` consulta a `commercial` (RF-026) y `commercial` a `balance` (RF-032). |
| 5 | Catálogo de permisos rehecho: **46 nuevos** (v1: 22\) | Faltaban master-data y parámetros; `blending.manage` mezclaba 3 actores; la auditoría exige alcance por rol (RF-007); RF-006 segrega ACT-07 de ACT-09. |
| 6 | Puerto `critical-event-publisher` (RF-039) | Lo emiten los 4 subsistemas; sin puerto común, cada dev inventa el suyo. |
| 7 | Parámetros operativos **versionados, con `asOf` y zona horaria de planta** | RF-006 exige no retroactividad; RF-026 congela parámetros en el snapshot. |
| 8 | `seed.ts` como **orquestador** \+ seeds por módulo \+ perfiles `reference` / `demo` | Un único `seed.ts` sería el nuevo punto de choque. |
| 9 | WP-0.2 migra también el writer de auditoría de `configuration` | Evita dos caminos de auditoría (puerto genérico y `tx.auditLog.create` directo). |
| 10 | Guardarraíles automáticos: CI, CODEOWNERS, `check-architecture`, plantilla de PR, acuerdo de trabajo | El problema de fondo es entre personas; la regla escrita se olvida, la automática no. |
| 11 | Regla de migraciones: el **autor** genera la migración como último commit tras rebase | Los triggers, GRANTs e inmutabilidades son SQL manual que `db push` no produce; así además se puede revisar el SQL. |
| 12 | **Contract tests compartidos** (adaptador seeded ≡ adaptador real) | Hace verdadera la promesa de "cambiar una línea en la composición". |
| 13 | Navegación: solo raíces de módulo \+ `layout.tsx` propio por módulo | Evita que cada dev reedite `navigation.ts` para sus subpantallas. |
| 14 | Seeded **nunca en producción** y selección por variable de entorno | Datos ficticios en un sistema metalúrgico/comercial real sería un incidente grave. |
| 15 | Hito de Dev 4 corregido: RF-032 → RF-033 → RF-034 → **RF-035** → RF-036 | RF-036 solo opera sobre lotes DESPACHADO (RF-035); la v1 omitía RF-035. |
| 16 | Estimación realista, pistas A/B y Gate 0 | La v1 estimaba 1–2 días para un alcance de varios días. |
| 17 | Decisiones explícitas: Zod, `src/shared/`, idioma de literales, redondeo | Quedaban implícitas y generaban 4 criterios distintos. |

## **2\. Fundamentación analítica**

### **2.1 Problema que resuelve el Sprint 0**

Abrir hoy 4 ramas para S1–S4 produciría tres tipos de bloqueo:

1. **Técnico (colisiones en Git):** `prisma/schema.prisma` y `prisma/migrations/`, `docker/postgres/init/01-init-roles-and-schemas.sh`, `permissions.ts`, `navigation.ts`, `action-result.ts` / `action-error-mapper.ts`, el `AuditWriter` (acoplado a `identity`), `tests/e2e/helpers/e2e-db.ts` y `package.json`.  
2. **Funcional (dependencia en cadena):** S2 depende de la orden de blending de S1; S3 de turnos cerrados de S2; S4 de lotes de concentrado de S2 y del estado de cierre de S3. Todos dependen de maestros (M 0.2), parámetros (M 0.3) y auditoría.  
3. **De coordinación (personas):** sin dueños de archivo automatizados, sin CI y sin protocolo de cambio de contratos, las reglas dependen de que 4 personas las recuerden.

### **2.2 Estrategia: Contract-First \+ Seeds \+ Aislamiento por esquema \+ Guardarraíles automáticos**

Principios que el repositorio debe cumplir desde el cierre de este sprint (los verifica `check-architecture`, WP-0.7):

* **P1 — Fronteras de módulo:** un módulo no importa `domain/`, `application/` ni `adapters/` de otro. Solo importa `ports/inbound/`. *Excepción ya aprobada en M 0.1:* `configuration` → `identity/domain/lockout-policy.ts`.  
* **P2 — Referencias por ID:** entre módulos solo hay columnas `String @db.Uuid` (o el tipo de ID vigente), sin `@relation` ni FK. La integridad se valida en los casos de uso a través de los puertos. Como `mes_app` no tiene `DELETE` y la spec prohíbe borrado físico, el riesgo de huérfanos es bajo.  
* **P3 — Cantidades como `DecimalString`:** en puertos, DTOs, `ActionResult.data` y `previousValue/newValue` de auditoría, toda cantidad física o monetaria viaja como string decimal. Esto además es **necesario** porque los objetos `Decimal` no se serializan entre Server Actions y Client Components.  
* **P4 — Query services son hojas:** un query service depende solo de repositorios de su propio módulo (más `master-data` y `configuration`), nunca de query services de otros módulos. Así la composición no tiene ciclos.  
* **P5 — Escrituras cruzadas solo por `*-command-service.ts`**, ejecutadas dentro de la transacción del llamador (el contexto `AsyncLocalStorage` de `PrismaTransactionRunner` ya lo permite).  
* **P6 — Archivos compartidos con guardián:** cambios solo por PR pequeño, etiquetado `shared`, revisado en ≤ 24 h hábiles.

### **2.3 Decisiones de arquitectura**

| ID | Decisión | Valor por defecto | confirmación//valor sugerido |
| ----- | ----- | ----- | ----- |
| **D-01** | **Aritmética decimal.** `decimal.js` encapsulado en `src/shared/decimal/decimal.ts` (contexto aislado, precisión interna 40 dígitos). Redondeo solo al persistir/mostrar, según la escala del campo. Modo de redondeo provisional `ROUND_HALF_UP`. | `decimal.js` \+ `ROUND_HALF_UP` | **Modo de redondeo decimal**  |
| **D-02** | **Validación en la capa de entrada** con Zod, solo en Server Actions. El dominio mantiene sus validaciones manuales (defensa en profundidad). | Zod (versión estable vigente, fijada exacta) | Confirmado |
| **D-03** | **`src/shared/`** nuevo: código puro (sin Prisma, sin Next.js, sin imports de módulos). Contiene `decimal/`, `json/`, `time/`, `codes/` y `demo-scenario/`. Dueño: guardián. | Crear | Crear `src/shared/` ) |
| **D-04** | **Idioma.** Identificadores (tipos, archivos, campos, tablas, columnas) en inglés. Los **literales de estados de negocio** se conservan **tal cual la spec** (`PENDIENTE_LAB`, `LIBERADO_PARA_VENTA`, `FLOTACION`, `LIXIVIACION`…) para trazabilidad con una spec "única fuente de verdad". Glosario en `docs/glossary.md`. | Literales de la spec | literales de negocio en español tal cual la spec  |
| **D-05** | **Propiedad del lote de concentrado y saldo de almacén:** `operations` (S2). El saldo es un **libro de movimientos append-only** (ENTRADA de RF-024, SALIDA de RF-035, AJUSTE de RF-032); saldo \= suma. S4 escribe solo mediante `concentrate-lot-command-service`. S4 conserva en `commercial` sus propios datos (certificado comercial, reservas, despachos). | Como se describe | No |
| **D-06** | **Parámetros operativos versionados e inmutables** (`revision`, `effectiveFrom`), con `plantTimeZone` (IANA). Una revisión nueva es una fila nueva; nunca `UPDATE`. | Zona horaria IANA de la planta (`plantTimeZone`)  | America/Caracas  |
| **D-07** | **Adaptadores seeded:** solo dev/test. Selección por variable `MES_ADAPTER_<MODULO>=seeded|prisma` (por defecto `seeded` en dev). La composición **lanza error al arrancar** si `NODE_ENV=production` y hay un adaptador seeded. | Como se describe | No |
| **D-08** | **Guardián:** persona nombrada responsable de los archivos compartidos, contratos y migraciones. | Quien ejecuta el Sprint 0 | **Sí (freddy)** |

**Convención de columnas decimales** (se documenta como comentario en `base.prisma` y en `docs/conventions.md`; Prisma no tiene alias de tipos, se repite en cada campo):

| Tipo lógico | Tipo Prisma | Uso |
| ----- | ----- | ----- |
| `MASS_T` | `Decimal @db.Decimal(16,4)` | TMH, TMS, toneladas de metal fino |
| `WEIGH_T` | `Decimal @db.Decimal(12,2)` | Peso bruto, tara (báscula, 2 decimales según RF-009) |
| `GRADE` | `Decimal @db.Decimal(14,6)` | Leyes en la unidad base del elemento (%, g/t, ppm) |
| `PERCENT` | `Decimal @db.Decimal(9,4)` | Humedad, % sólidos, tolerancias, umbrales |
| `MONEY_USD` | `Decimal @db.Decimal(18,4)` | Importes comerciales |
| `SIGMA` | `Decimal @db.Decimal(14,8)` | Desviaciones estándar instrumentales (σj) |

## **3\. Convenciones de M 0.1 preservadas y añadidas**

**Preservadas (sin cambios):** kebab-case en inglés para archivos/carpetas, PascalCase para clases e interfaces; sin *barrel exports*; capas `domain/`, `ports/inbound/`, `ports/outbound/` (+ `repositories/`), `application/` (`dto/`, `errors/`, `use-cases/`), `adapters/outbound/`; capa de entrada solo en `src/app/(authenticated)/<ruta>/` con Server Components (lectura) y Server Actions en `_actions/` (mutaciones); un archivo de composición por módulo en `src/infrastructure/composition/<modulo>.ts` con `Object.freeze`; pruebas en `tests/unit|integration|e2e`.

**Añadidas por este sprint:**

* `src/shared/` (D-03).  
* Puertos de escritura entre módulos: sufijo `*-command-service.ts` en `ports/inbound/`.  
* Suites de contrato reutilizables: `tests/unit/<modulo>/contracts/<puerto>.contract.ts`, exportan `run<Puerto>ContractSuite(factory)` (mismo patrón que ya usa el repo en `contracts/`).  
* `prisma/seeds/` y `prisma/schema/` (multi-archivo).  
* `docs/` con `decisions.md`, `glossary.md`, `conventions.md`, `working-agreement.md`, `sprint-0-verification.md`.  
* `scripts/check-architecture.ts` (WP-0.7).

## **4\. Verificaciones previas (antes de escribir código)**

Resultados en `docs/sprint-0-verification.md`. Cada una indica qué decide.

| ID | Verificación | Decide |
| ----- | ----- | ----- |
| **V1** | Buscar en `src/` y `tests/` usos de códigos concretos de `ActionErrorCode` (`switch`, comparaciones, aserciones de tests). | Estrategia de compatibilidad de WP-0.4 (mantener alias vs. migrar consumidores). |
| **V2** | En `01-init-roles-and-schemas.sh`: ¿existe `ALTER DEFAULT PRIVILEGES` para `mes_migrator` → `mes_app`? ¿Quién es dueño de los esquemas? | WP-0.1: sin default privileges, cada tabla nueva exigiría un GRANT manual y volvería a tocarse el script. |
| **V3** | Listar importadores de `identity/ports/outbound/audit-writer.ts` (`src/` y `tests/`). | Alcance del adaptador fino en WP-0.2. |
| **V4** | Con Prisma 6.19.3 y carpeta multi-archivo: dónde queda `migrations/`, cómo se declara `schema` y `seed` (`package.json#prisma` vs. `prisma.config.ts`), qué URL usa `migrate reset` para ejecutar el seed, y que `prisma validate` no emita avisos de deprecación. Probar en una BD descartable. | WP-0.1 (estructura de carpetas y scripts). |
| **V5** | ¿La función del trigger `audit_log_immutable_trigger` es genérica y reutilizable? | Plantilla de "tabla inmutable" (certificados, snapshots, actas) en WP-0.1. |
| **V6** | Leer `role.ts` (códigos reales de los 8 `RoleCode`) y los 11 permisos existentes en `permissions.ts`. | WP-0.3: mapear ACT-xx → `RoleCode` y **no renombrar** los permisos existentes. |

**Aviso operativo:** los scripts de `docker-entrypoint-initdb.d` solo corren al crear el volumen. Cuando cambie el script de init, todo el equipo debe ejecutar `docker compose down -v` y levantar de nuevo.

## **5\. Paquetes de trabajo del núcleo bloqueante**

### **WP-0.0 — Decisiones, librerías y base compartida (desbloquea el Gate 0\)**

**Objetivo:** Fijar lo que todos los demás paquetes y los 4 subsistemas necesitan desde el primer día.

**Acciones técnicas:**

1. Ejecutar V1–V6 y registrar D-01…D-08 en `docs/decisions.md`.  
2. Instalar `decimal.js` y `zod` con versiones exactas (sin `^`).  
3. Crear `src/shared/decimal/decimal.ts`:  
   * Contexto aislado (`Decimal.clone`) con precisión 40 y `ROUND_HALF_UP`.  
   * Tipo marcado `DecimalString`, guard `isDecimalString`, `dec(value)`, `toDecimalString(d, scale?)`.  
   * Helpers `add`, `sub`, `mul`, `div`, `sum` y **`weightedAverage(items)`** (la spec exige promedio ponderado por TMS, nunca aritmético simple: sección 4.1).  
   * Prohibido `Number()` / `parseFloat()` sobre cantidades. Tests: `0.1 + 0.2`, ponderado de las dos pilas del Anexo A, conservación de masa del Anexo A.  
4. Crear `src/shared/time/period-range.ts`: `PeriodRange { start: Date; end: Date }` con convención **semiabierta `[start, end)`** y `assertValidPeriodRange`. Crear `src/shared/json/json-value.ts` con el tipo `JsonValue` (lo usan la auditoría y los eventos críticos).  
5. Crear `docs/glossary.md` (identificador en inglés ↔ literal de la spec) y `docs/conventions.md` (tabla de columnas decimales de §2.3, regla P2, regla P3).

**Gate 0:** al fusionar este paquete, Dev 3 y Dev 4 crean su rama y trabajan **únicamente** en `src/modules/balance/domain/` o `src/modules/commercial/domain/` con tests unitarios (cálculo de balance de 2/3 productos, WLS, valorización bajo *Smelter Terms*). No tocan esquema, composición ni archivos compartidos.

### **WP-0.1 — Esquemas PostgreSQL, Prisma multi-archivo, Maestros (M 0.2) y Parámetros (M 0.3)**

**Objetivo:** Eliminar la colisión sobre `schema.prisma` y el script de init, y entregar PostgreSQL real con datos maestros.

**0.1a — Refactor sin cambios de comportamiento (commit propio):**

1. Mover `prisma/schema.prisma` a `prisma/schema/`: `base.prisma` (datasource, generator, `schemas`), `identity.prisma`, `configuration.prisma`, `audit.prisma`.  
2. **Criterio de aceptación del refactor:** `prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema --exit-code` no reporta diferencias, y `prisma validate` / `prisma generate` pasan. No se genera ninguna migración en este commit.

**0.1b — Nuevos esquemas, modelos, migración y seeds:**

3. **Script de init (`docker/postgres/init/01-init-roles-and-schemas.sh`)**: crear **6** esquemas nuevos: `master_data`, `reception`, `operations`, `balance`, `commercial` e `integration` (este último reservado para el outbox de RF-039; se pre-aprovisiona para no volver a tocar el script). Para cada uno:  
   * `mes_migrator`: DDL/DML completos.  
   * `mes_app`: `USAGE` sobre el esquema.  
   * `ALTER DEFAULT PRIVILEGES FOR ROLE mes_migrator IN SCHEMA <x> GRANT SELECT, INSERT, UPDATE ON TABLES TO mes_app` y `GRANT USAGE, SELECT ON SEQUENCES TO mes_app` (si V2 indica que no existía). **Sin DELETE/TRUNCATE ni DDL para `mes_app`.**  
4. **`base.prisma`**: `schemas = ["identity","configuration","audit","master_data","reception","operations","balance","commercial","integration"]`. Todo modelo **y todo enum** lleva `@@schema("...")`.  
5. **Archivos vacíos con cabecera de propiedad** (solo comentario): `reception.prisma`, `operations.prisma`, `balance.prisma`, `commercial.prisma`, `integration.prisma`.  
6. **`master-data.prisma`** (RF-003 a RF-005). Relaciones Prisma permitidas **solo entre modelos de este mismo archivo**:

| Modelo | Campos clave | Reglas |
| ----- | ----- | ----- |
| `Mine` | código único, razón social, yacimiento/concesión, estado (`ACTIVO|INACTIVO|SUSPENDIDO`) | sin borrado físico |
| `Driver` | documento único, nombre, `mineId`, estado | pertenece a una mina |
| `Vehicle` | matrícula única, `mineId`, capacidad máx. legal (`WEIGH_T`, \> 0), tara histórica de referencia (`WEIGH_T`, \> 0), estado |  |
| `ChemicalElement` | símbolo único, clasificación (`METAL_VALIOSO|IMPUREZA_PENALIZABLE`), unidad base (`%|g/t|ppm`), rango físico mín/máx (`GRADE`), estado | unidad base inmutable con historial |
| `MineralType` \+ `MineralTypeElement` | código único, nombre, clasificación → ruta (`SUPERFICIAL_OXIDOS→LIXIVIACION`, `PROFUNDA_SULFUROS→FLOTACION`), elementos trazados |  |
| `Reagent` | código único, nombre, etapa (`LIXIVIACION|FLOTACION|REGULACION_PH|ESPESAMIENTO`), unidad base (`g/t|kg/h|L/min`), tope físico | unidad inmutable con historial |
| `Stockpile` | código único, zona, ruta, capacidad máx. (`MASS_T`, \> 0), estado (`ACTIVO|EN_MANTENIMIENTO|INACTIVO`) |  |
| `ProcessVessel` (espesadores y tanques) | código único, nombre, corriente (`CONCENTRADO|FILTRO|RELAVES`), `includeInDeltaI` (defecto: true en concentrado/filtro, false en relaves), `D`, `hCilindro`, `hCono` (\> 0), altura máx. de cama (\> 0), torque máx. (0, 100\] |  |
| `ConcentrateWarehouse` | código único, bodega, metal principal (`elementId`), capacidad máx. (`MASS_T`, \> 0), estado |  |
| `ProcessCircuit` \+  `CircuitVessel` \+ `CircuitReagent` | código único, nombre, ruta, modelo (`2_PRODUCTOS|3_PRODUCTOS`), etapas con `sequence` y `arrangement` (`SERIE|PARALELO`), equipos y reactivos asociados | Topología **mínima**; ampliarla es cambio de contrato (§8.3) |

7. **`configuration.prisma` — parámetros operativos (RF-006, ámbito ACT-07).** Tablas **inmutables** (nueva revisión \= nuevas filas; `mes_app` solo INSERT/SELECT):

| Modelo | Campos |
| ----- | ----- |
| `OperationalParameterSet` | `revision` (único), `effectiveFrom`, `reason` (obligatorio salvo la revisión inicial), `createdBy`, `createdAt`, `plantTimeZone` (IANA), `bihoraryPeriodMinutes` (120), `dailyCutTime` (`HH:mm`), `unexplainedLossThresholdPct`, `tareTolerancePct` (EXC-02), `gradeDiscrepancyTolerancePct` (EXC-06), `underflowAssayMaxAgeHours`, `commercialMoistureLimitPct` |
| `ShiftDefinition` | `setId`, `sequence`, `name`, `startTime`, `durationMinutes` (cobertura de 24 h sin huecos ni solapes: se valida en dominio/caso de uso) |
| `ImpurityThreshold` | `setId`, `elementSymbol`, `thresholdValue` (`GRADE`) |
| `InstrumentSigma` | `setId`, `variableKey`, `sigma` (`SIGMA`, \> 0), `kind` (`ABSOLUTO|RELATIVO_PCT`) — *RELATIVO\_PCT valor por defecto de la seed demo.*  |

Los parámetros de seguridad (ACT-09) siguen en `security_policy` (sin cambios). La configuración de *webhooks* a n8n queda para el hito de integración (esquema `integration` reservado). 8\. **Plantilla de tabla inmutable:** reutilizar (o generalizar, según V5) la función del trigger de `audit_log` y aplicarla a las tablas de §7 con `REVOKE UPDATE`. Documentar el patrón en `docs/conventions.md` para que cada módulo lo aplique a sus certificados, *snapshots* y actas. 

9\. **Una única migración consolidada:** `init_master_data_and_operational_config`.

10\. **Seeds** (`prisma/seed.ts` orquestador, registrado según V4): \- `prisma/seeds/reference.seed.ts` — datos de referencia, **todos los entornos**: elementos (Au g/t, Cu %, Zn %, As %, Hg ppm), 2 tipos de mineral, 4 reactivos y la revisión 1 de parámetros. \- `prisma/seeds/demo-master-data.seed.ts` — escenario de planta, **solo dev/test**: 2 minas, 4 choferes, 4 vehículos con tara histórica; 2 *stockpiles* `FLOTACION`; 2 espesadores (`ESP-CONC-01` con `includeInDeltaI=true`, `ESP-REL-01` con `false`); 2 almacenes (Cu); 2 circuitos (`CIR-FLOT-01` de 2 productos, `CIR-FLOT-02` de 3 productos); parámetros demo (turnos 2×12 h 06:00–18:00 / 18:00–06:00, corte 06:00, periodicidad 120 min, umbral de pérdidas 2.0000 %, humedad comercial 9.0000 %, tolerancias y σj marcadas `DEMO`). \- Stubs vacíos con la firma `seed<Modulo>(prisma, profile)`: `reception.seed.ts`, `operations.seed.ts`, `balance.seed.ts`, `commercial.seed.ts`, `integration.seed.ts` (cada dueño completa el suyo). \- Perfil por `SEED_PROFILE=reference|demo`; `demo` se niega a correr con `NODE_ENV=production`. **Idempotencia:** `upsert` por clave natural (código/símbolo), nunca `TRUNCATE`. \- Scripts de `package.json`: `db:seed` (reference), `db:seed:demo` (reference \+ demo), `db:reset:local` (`migrate reset` \+ demo). La semilla obligatoria de M 0.1 (8 roles y política de bloqueo) permanece en su migración.

### **WP-0.2 — AuditWriter como puerto transversal (RF-007)**

**Objetivo:** Que cualquier módulo audite dentro de la misma transacción ACID, con `reason` y `authorizationRef`.

**Acciones técnicas:**

1. Crear `src/modules/audit/ports/inbound/audit-writer.ts`:  
   * `category`: `"SECURITY_AND_ACCESS" | "MASTER_DATA_AND_CONFIG" | "OPERATIONS_AND_METALLURGY" | "COMMERCIAL_AND_EXCEPTIONS"`.  
   * `module`: unión cerrada y pre-registrada: `"identity" | "configuration" | "master_data" | "reception" | "operations" | "balance" | "commercial" | "integration"`.  
   * Campos: `actorId`, `actorRole`, `category`, `module`, `entityType`, `entityId`, `action: string`, `previousValue?`, `newValue?` (JSON-serializable; decimales como `DecimalString`), `reason?`, `authorizationRef?`, `occurredAt?`.  
   * **El catálogo de acciones es de cada módulo** (`<modulo>/domain/<modulo>-audit-actions.ts`, `as const`); no hay enum central de acciones.  
2. Reescribir `prisma-audit-writer.ts` para implementar el puerto con `getActivePrismaClient(this.prisma)` y mapear `reason` y `authorizationRef`.  
3. **Identity (según V3):** conservar su puerto `ports/outbound/audit-writer.ts` y añadir un adaptador fino `identity/adapters/outbound/identity-audit-writer-adapter.ts` que delega en el puerto genérico fijando `module="identity"` y `category="SECURITY_AND_ACCESS"` (mismo patrón que `configuration-security-policy-reader-adapter.ts`). Los casos de uso y tests de identity **no cambian**.  
4. **Configuration:** `PrismaSecurityPolicyWriter` deja de usar `tx.auditLog.create(...)` y usa el puerto genérico, con el mismo contenido de auditoría.  
5. `getAuditWriter()` en `composition/audit.ts` retorna el puerto transversal.  
6. **Pruebas nuevas:** (a) una auditoría escrita dentro de `runInTransaction` se revierte si el caso de uso falla; (b) `reason` y `authorizationRef` quedan persistidos; (c) `PrismaSecurityPolicyWriter` produce el mismo registro que antes.  
7. **Aceptación:** 100 % de los tests de M 0.1 en verde.

### **WP-0.3 — Congelamiento del catálogo de permisos RBAC**

**Objetivo:** Que `permissions.ts` no vuelva a ser un punto de colisión.

**Acciones técnicas:**

1. Añadir a `PERMISSIONS` los **46 permisos del Anexo B** con la convención `<modulo>.<recurso>.<accion>`. **No renombrar ni reutilizar** los 11 existentes (V6).  
2. Completar `ROLE_PERMISSIONS` con la matriz del Anexo B, mapeando cada ACT-xx al `RoleCode` real (V6). La matriz deriva de los actores que nombra cada RF; las filas `*.records.view` y `*.view` son **propuestas a validar con negocio**.  
3. **Pruebas de dominio (tabla-guiadas):**  
   * Cada permiso tiene al menos un rol.  
   * La matriz del Anexo B coincide exactamente con `ROLE_PERMISSIONS` (test de instantánea).  
   * **Invariante ACT-09:** solo posee `master_data.*`, `configuration.operational_params.view`, `integration.*`, `audit.logs.view_security_master`, `audit.logs.export` y sus permisos de seguridad de M 0.1; ningún `reception.*`, `operations.*`, `balance.*` ni `commercial.*`.  
4. **Protocolo posterior al congelamiento:** solo se **añaden** permisos (PR `shared`, guardián); nunca se renombra ni se cambia el significado de un código existente.

### **WP-0.4 — Mapeo de errores desacoplado**

**Objetivo:** Que cada módulo lance errores propios sin editar `action-result.ts` ni `action-error-mapper.ts`.

**Acciones técnicas:**

1. `ActionErrorCode` transversal y estable: `VALIDATION_ERROR`, `BUSINESS_RULE_VIOLATION`, `CONFLICT`, `NOT_FOUND`, `FORBIDDEN`, `UNAUTHENTICATED`, `INTERNAL_ERROR`. Si V1 muestra consumidores de códigos antiguos, mantenerlos como alias o migrarlos en el mismo commit.  
2. Definir `MappedApplicationError` (`code`, `message`, `fieldErrors?`) y el guard `isMappedApplicationError(error: unknown)` en `src/app/_shared/`.  
3. Refactorizar `mapActionError`: mantener primero las ramas existentes (`IdentityApplicationError`, `ConfigurationApplicationError`), después el guard genérico, y por último `INTERNAL_ERROR` con **mensaje genérico** (no filtrar mensajes internos al cliente). `isNextNavigationError` sigue pasando de largo.  
4. **Pruebas:** error mapeado, error desconocido, error de navegación, compatibilidad con Identity/Configuration.

### **WP-0.5 — Navegación, páginas raíz y limpieza E2E dinámica**

**Objetivo:** Eliminar los últimos puntos de colisión antes de abrir ramas.

**Acciones técnicas:**

1. **`navigation.ts`:** registrar **solo las raíces**: `/reception`, `/operations`, `/balance`, `/commercial`, `/admin/master-data`, `/admin/parameters`, visibles con `canAccessPermission` sobre `reception.records.view`, `operations.records.view`, `balance.records.view`, `commercial.records.view`, `master_data.catalog.view` y `configuration.operational_params.view`. Las subpantallas **no se registran aquí**.  
2. **Páginas y layouts mínimos** en cada raíz: `page.tsx` (Server Component, `export const dynamic = "force-dynamic"`) y `layout.tsx` que ejecuta `requirePermission(<permiso .view>)` (defensa en profundidad en el servidor). El subnavegador interno de cada módulo vive en **su** `layout.tsx` (propiedad del dev), así `navigation.ts` no se vuelve a editar.  
3. **`e2e-db.ts`:** refactorizar `resetAndSeedE2eDatabase`:  
   * Truncado **dinámico** (consulta a `pg_tables`, identificadores citados con `quote_ident`) de **todas** las tablas de `master_data`, `reception`, `operations`, `balance`, `commercial`, `integration` y de las de `configuration` **excepto** `security_policy`, con `RESTART IDENTITY CASCADE`. La lista de esquemas es una **lista blanca explícita**: nunca se trunca `identity` ni `audit` de forma dinámica (mantener su tratamiento actual).  
   * Después ejecuta los seeds `reference` \+ `demo`.  
   * **Salvaguarda:** se niega a correr si la BD destino no es la de E2E (usar el patrón de nombre/variable que ya use el repo, o exigir `E2E=true`).

### **WP-0.6 — Contratos de frontera (`ports/inbound/`), adaptadores reales y adaptadores seeded**

**Objetivo:** Congelar las interfaces TypeScript que conectan los módulos para que S1–S4 avancen de forma independiente, y garantizar que el adaptador seeded y el real se comportan igual.

**Los 8 contratos** (nombres de método en inglés; períodos como `PeriodRange` semiabierto; cantidades como `DecimalString`; sin importar entidades de `domain/` ajenas):

| \# | Puerto y archivo (`src/modules/…`) | Métodos mínimos | Consumidores | Adaptador en Sprint 0 |
| ----- | ----- | ----- | ----- | ----- |
| 1 | `master-data/ports/inbound/master-data-query-service.ts` | `getActiveMines()`, `getActiveDriversByMine(mineId)`, `getVehicleWithHistory(vehicleId)`, `getActiveElements()`, `getMineralType(id)`, `getActiveReagents()`, `getActiveStockpiles()`, `getActiveProcessVessels()`, `getActiveWarehouses()`, `getActiveCircuits()`, `getCircuitTopology(circuitId)` | S1–S4 | **Real (Prisma)** |
| 2 | `configuration/ports/inbound/operational-config-reader.ts` | `getOperationalParameters(asOf?: Date)` → revisión vigente a esa fecha: turnos, periodicidad, corte, `plantTimeZone`, umbrales, tolerancias, humedad comercial, impurezas, σj | S1–S4 | **Real (Prisma)** |
| 3 | `reception/ports/inbound/reception-query-service.ts` | `getActiveBlendingOrder(circuitId)`, `getFeedSummaryByPeriod(range, circuitId)`, `hasPendingLabLotsInFeed(range)`, `getStockpileBalance(stockpileId)` | S2, S3, (CRUD maestros) | Seeded |
| 4 | `operations/ports/inbound/operations-query-service.ts` | `areAllShiftsClosed(range)`, `getPeriodOperationalSummary(range, circuitId)` (reactivos, colas, lecturas de cierre de espesadores), `getProductionLotsByPeriod(range)`, `getPendingCertificationLots()`, `getWarehouseBalance(warehouseId)` | S3, S4, (CRUD maestros) | Seeded |
| 5 | `balance/ports/inbound/balance-status-query-service.ts` | `isPeriodBalanceCertified(productionDate, circuitId)` | S4 (RF-032) | Seeded |
| 6 | `commercial/ports/inbound/commercial-query-service.ts` | `areAllPeriodConcentrateLotsCertified(range)`, `getCertifiedConcentrateAssays(range)` | S3 (RF-026 mensual) | Seeded |
| 7 | `operations/ports/inbound/concentrate-lot-command-service.ts` **(escritura)** | `applyCommercialCertification(input)`, `registerDispatchExit(input)` | S4 (RF-032, RF-035) | Seeded (con estado en memoria) |
| 8 | `integration/ports/inbound/critical-event-publisher.ts` | `publish(event)` | S1–S4 (RF-039) | Log (`logging-critical-event-publisher.ts`) |

**Semántica de los puertos 7 y 8 (lo no obvio):**

ts

```ts
// src/modules/operations/ports/inbound/concentrate-lot-command-service.ts
export interface ConcentrateLotCommandService {
  // RF-032: S4 informa el resultado de la certificación comercial.
  // operations actualiza el estado del lote y, si recalculateTms es true
  // (el balance del período sigue abierto), recalcula C_TMS con la humedad
  // oficial y registra un movimiento AJUSTE en el libro del almacén.
  applyCommercialCertification(input: {
    readonly lotId: string;
    readonly outcome: "LIBERADO_PARA_VENTA" | "EN_CUARENTENA_COMERCIAL";
    readonly officialHumidityPct: DecimalString;
    readonly certificateCode: string;
    readonly recalculateTms: boolean;
    readonly actor: VerifiedActor;          // de identity/ports/inbound
    readonly authorizationRef?: string;
  }): Promise<{ readonly officialTms: DecimalString }>;

  // RF-035: descuento definitivo; valida que no haya saldos negativos.
  registerDispatchExit(input: {
    readonly dispatchCode: string;
    readonly allocations: ReadonlyArray<{ readonly lotId: string; readonly tmsDispatched: DecimalString }>;
    readonly actor: VerifiedActor;
    readonly authorizationRef?: string;
  }): Promise<void>;
}
```

* Ambos métodos se ejecutan **dentro de la transacción del llamador**. No re-autorizan (el llamador ya autorizó con `commercial.*`); auditan bajo `module="operations"` con el `actor` y `authorizationRef` recibidos.  
* `getPendingCertificationLots()` significa "lotes sin resultado comercial aplicado", estado que mantiene `operations` mediante este mismo puerto: **S2 no depende de S4**.  
* `CriticalEvent`: `eventId` (UUID, idempotencia), `type` ∈ `ENTRY_IMPURITY_ALERT` (EXC-07), `COMMERCIAL_QUARANTINE` (EXC-20), `OPERATIONAL_ALERT_CRITICAL`, `UNEXPLAINED_LOSS_BLOCKED` (EXC-17), `SHIFT_CLOSED`, `BALANCE_CERTIFIED`; más `sourceModule`, `occurredAt`, `payload: Readonly<Record<string, JsonValue>>`. **`publish` nunca lanza ni revierte la transacción del llamador** (RF-039). El adaptador real (outbox transaccional en el esquema `integration` \+ entrega a n8n) es del hito de integración.

**Acciones técnicas:**

1. Crear los 8 archivos de puerto, con DTOs de retorno propios (`*.dto.ts` junto al puerto o en `application/dto/` del proveedor) y errores que implementen `MappedApplicationError`.  
2. Implementar en Prisma los puertos 1 y 2 (conectados al seed) y extender `composition/configuration.ts` con `getOperationalConfigReader()`; crear `composition/master-data.ts`.  
3. Crear los adaptadores seeded (`adapters/outbound/seeded-*.ts`) de los puertos 3–8. Todos leen el **escenario único** de `src/shared/demo-scenario/mes-demo-scenario.ts` (solo lectura para los devs; se amplía únicamente añadiendo exports). Estado inicial: ambos lotes de concentrado en `PENDIENTE_CERTIFICACION` y balance no certificado; el seeded de `balance` acepta `MES_SEEDED_BALANCE_CERTIFIED=true` para ejercitar las dos ramas de RF-032.  
4. **Composición sin ciclos:** cada `composition/<modulo>.ts` expone getters **separados** para sus query/command services (`getReceptionQueryService()`, `getOperationsQueryService()`, `getConcentrateLotCommandService()`, `getBalanceStatusQueryService()`, `getCommercialQueryService()`, `getCriticalEventPublisher()`), construidos solo con dependencias propias (regla P4). `getXComposition()` (casos de uso) puede consumir los getters de otros módulos. Selección de adaptador por `MES_ADAPTER_<MODULO>`; con `NODE_ENV=production` y `seeded`, **lanza error al arrancar**.  
5. **Suites de contrato:** una por puerto en `tests/unit/<proveedor>/contracts/<puerto>.contract.ts`. Los puertos 3–8 se ejecutan contra el seeded ahora; el proveedor las ejecutará contra su adaptador real cuando lo publique (regla permanente). Los puertos 1–2 se ejecutan contra Prisma en `tests/integration/*.contract.test.ts`.  
6. **Prueba de humo de composición:** todos los getters resuelven sin ciclos; el seeded falla en producción.  
7. **Prueba del escenario:** los datos del Anexo A cumplen conservación de masa y de metal.

### **WP-0.7 — Guardarraíles de equipo**

**Objetivo:** Que las reglas se cumplan sin depender de la memoria de nadie.

**0.7a — CI y verificación de arquitectura (se hace en el Paso 2, para que todos los commits posteriores queden vigilados):**

1. `.github/workflows/ci.yml`, en cada PR a `main`: PostgreSQL 17 con los scripts de `docker/postgres/init/`, `npm ci`, `prisma validate`, `prisma generate`, `migrate deploy`, seed demo, `tsc --noEmit`, lint (si existe), `check:architecture`, tests unit \+ integration, `build`. **E2E** en un job aparte: en push a `main` y bajo demanda (etiqueta `run-e2e`), para no frenar los PR.  
2. `scripts/check-architecture.ts` \+ `npm run check:architecture`:  
   * **R1 (imports):** un archivo de `src/modules/<A>/` no importa `@/modules/<B>/(domain|application|adapters|ports/outbound)/…` con B ≠ A (lista blanca: `configuration → identity/domain/lockout-policy.ts`). `src/shared/**` no importa `src/modules`, `src/app`, `@prisma/client` ni `next`. `domain/` no importa `@prisma/client` ni `next`.  
   * **R2 (esquema):** en `prisma/schema/*.prisma`, ningún `@relation` apunta a un modelo definido en otro archivo; cada `model`/`enum` lleva el `@@schema` que corresponde a su archivo.  
   * Debe pasar sobre el código existente de M 0.1.  
3. Paso de CI "migraciones sincronizadas": `prisma migrate diff` desde `prisma/migrations` hacia `prisma/schema` con `--exit-code` y base *shadow*. Obliga a generar la migración antes de fusionar (§8.2).

**0.7b — Propiedad y acuerdo de trabajo (Paso 7):**

4. `.github/CODEOWNERS`:

```
# Guardián: archivos compartidos
/src/shared/                                        @GUARDIAN
/src/modules/audit/                                 @GUARDIAN
/src/modules/identity/domain/permissions.ts         @GUARDIAN
/src/app/_shared/  /src/app/_server/                @GUARDIAN
/src/components/layout/navigation.ts                @GUARDIAN
/prisma/schema/base.prisma                          @GUARDIAN
/prisma/schema/master-data.prisma                   @GUARDIAN
/prisma/schema/configuration.prisma                 @GUARDIAN
/prisma/migrations/                                 @GUARDIAN
/prisma/seed.ts  /docker/  /.github/  /scripts/  /package.json   @GUARDIAN
# Módulos (contratos: dueño + guardián)
/src/modules/reception/                             @DEV1
/src/modules/reception/ports/inbound/               @DEV1 @GUARDIAN
/src/app/(authenticated)/reception/                 @DEV1
/prisma/schema/reception.prisma  /prisma/seeds/reception.seed.ts   @DEV1
# …igual para operations (@DEV2), balance (@DEV3), commercial (@DEV4)
# integration: @GUARDIAN hasta el hito de integración
```

5. `.github/pull_request_template.md` con casillas: ¿toca un archivo compartido? (etiqueta `shared`); ¿cambia un contrato? (etiqueta `contract-change`); ¿Modifica `prisma/schema/`? (si sí, avisar al guardián para generar la migración oficial antes del merge; no subir archivos en `prisma/migrations/`) ; ¿añade dependencias?; ¿pasa `check:architecture`?  
6. `docs/working-agreement.md` (una página): contenido de §8 \+ "cómo levantar el entorno en 5 comandos".  
7. Protección de `main` (configuración manual en GitHub): PR obligatorio, 1 aprobación, revisión de CODEOWNERS, CI requerido, sin *force-push*.  
8. **Prueba de onboarding:** una persona distinta del ejecutor clona el repo limpio y lo levanta usando solo `docs/working-agreement.md` en ≤ 15 minutos.

## **6\. Secuencia de ejecución, pistas y Definition of Done**

Rama `chore/sprint-0-parallel-foundation`, **1 commit por paquete** (0.1 lleva dos: 0.1a y 0.1b), PR a `main` con CI en verde, fusionado **conservando los commits**.

| Paso | Paquete | Notas |
| ----- | ----- | ----- |
| 1 | V1–V6 \+ **WP-0.0** | Al fusionar: **Gate 0** (Dev 3 y Dev 4 empiezan dominio puro) |
| 2 | **WP-0.7a** | CI y `check-architecture` desde el principio |
| 3 | **WP-0.1** (0.1a → 0.1b) |  |
| 4 | **WP-0.2**, **WP-0.3**, **WP-0.4** | Independientes entre sí |
| 5 | **WP-0.5** | Requiere WP-0.3 |
| 6 | **WP-0.6** | Requiere WP-0.0, 0.1 y 0.2 |
| 7 | **WP-0.7b** \+ verificación del DoD | **Gate 1** |

**Pistas para dos personas** (reduce a 3–4 días calendario): **Pista A:** WP-0.0 → WP-0.1 → WP-0.6. **Pista B:** WP-0.7a → WP-0.2 → WP-0.3 → WP-0.4 → WP-0.5 → WP-0.7b. Puntos de contacto: `package.json` y `composition/*`; coordinar por PR pequeños.

### **Criterios de aceptación (Definition of Done — Gate 1\)**

**Datos y esquema**

* \[ \] `prisma validate` y `prisma generate` pasan con `prisma/schema/`; el refactor 0.1a no produjo migración.  
* \[ \] `prisma migrate reset` \+ seed demo limpios; el seed ejecutado **dos veces** deja los mismos conteos (idempotente).  
* \[ \] `SEED_PROFILE=demo` con `NODE_ENV=production` falla.  
* \[ \] Ninguna relación Prisma cruza archivos de esquema (R2).

**Calidad**

* \[ \] 100 % de las pruebas de M 0.1 (unit, integration, E2E) en verde, sin regresiones.  
* \[ \] `tsc --noEmit`, `npm run build` y `npm run check:architecture` en verde.  
* \[ \] Pruebas nuevas en verde: decimal, auditoría transaccional, permisos (instantánea \+ invariante ACT-09), mapeo de errores, `e2e-db` dinámico.

**Contratos**

* \[ \] Los 8 puertos existen y compilan; adaptadores reales (1–2) y seeded/log (3–8) listos en `composition/`.  
* \[ \] Las 8 suites de contrato pasan; la prueba de humo de composición pasa (sin ciclos; seeded falla en producción).  
* \[ \] Las cifras seeded cumplen el Anexo A (conservación de masa y metal).

**Equipo**

* \[ \] CI verde, CODEOWNERS activo, `main` protegida, plantilla de PR y `docs/working-agreement.md` publicados.  
* \[ \] Prueba de onboarding superada.

## **7\. Tareas de Semana 1–2 (no bloquean las ramas)**

| ID | Tarea | Dueño | Fecha límite | Consumidores |
| ----- | ----- | ----- | ----- | ----- |
| SW-01 | `src/app/_server/form-data-parser.ts`: helpers Zod (`parseDecimalField` → `DecimalString`, texto, fecha, enum) que devuelven `fieldErrors` compatibles con `ActionResult`; aplicarlo a una Server Action existente como ejemplo | Guardián | Día 2 | Todos |
| SW-02 | `src/shared/time/production-day.ts`: `getProductionDay(instant, params)` y `getProductionDayRange(day, params)` con `Intl` y `plantTimeZone` (sin dependencias nuevas); tests de cambio de día y de zona horaria | Guardián | Día 2 | Dev 2, Dev 3 |
| SW-03 | `src/shared/codes/daily-code.ts`: formateador puro (`REC-YYYYMMDD-XXX`, `LOT-CON-…`, `BAL-MET-…`); cada módulo implementa su contador con `FOR UPDATE` (patrón ya usado en el repo) | Guardián | Día 2 | Dev 1, 2, 3, 4 |
| SW-04 | Kit de UI mínimo en `src/components/ui/`: `table`, `status-badge`, `card`, `tabs`, `decimal-input` | Dev 1 | Día 4 | Todos |
| SW-05 | **Primera integración real:** al cerrar la semana 2, reemplazar en la composición el seeded de `reception` por el real si S1 completó el camino feliz de RF-017; ejecutar su suite de contrato | Dev 1 \+ Dev 2 | Fin de semana 2 | S2, S3 |
| SW-06 | Regla permanente: al publicar un adaptador real, ejecutar la suite de contrato del puerto contra él antes de cambiar `MES_ADAPTER_<MODULO>` | Cada proveedor | Continuo | — |

## **8\. Protocolo de arranque para el equipo (post-Sprint 0\)**

### **8.1 Propiedad de archivos y primer hito (camino feliz, semana 1\)**

Cada dev es dueño de: `modules/<m>/`, `app/(authenticated)/<m>/`, `composition/<m>.ts`, `prisma/schema/<m>.prisma`, `prisma/seeds/<m>.seed.ts` y `tests/*/<m>/`.

| Integrante | Rama | Primer hito |
| ----- | ----- | ----- |
| **Dev 1 (S1)** | `feat/s1-reception` | Contrato de suministro (RF-008), camión con TMH (RF-009), certificación de laboratorio (RF-012), apilado en *stockpile* (RF-015) |
| **Dev 2 (S2)** | `feat/s2-operations` | Publicar receta (RF-018), abrir turno (RF-019), ventana bihoraria (RF-020/RF-021), cerrar turno (RF-023) |
| **Dev 3 (S3)** | `feat/s3-balance` | Cubicar WIP (RF-025), congelar *snapshot* (RF-026), balance preliminar de 2 productos (RF-027) contra los casos A y B del Anexo A |
| **Dev 4 (S4)** | `feat/s4-commercial` | Certificar lote comercial (RF-032), *Smelter Terms* (RF-033), simular *blending* (RF-034), **confirmar despacho (RF-035)** y emitir valorización (RF-036) |

La UI CRUD de M 0.2/M 0.3 queda asignada a Dev 4 por defecto (la spec lo sugiere); se puede reasignar al cierre de la semana 3 según la carga real.

### **8.2 Regla de oro de migraciones**

1. En local: `prisma db push` solo contra tu propia BD. Tras cada `pull` que traiga migraciones nuevas: `npm run db:reset:local`.  
2. **Ninguna rama versiona `prisma/migrations/` mientras desarrolla.**  
3. Cada dev desarrolla en su rama usando `prisma db push` local y actualiza su rama con **`git merge origin/main`** (sin exigir `rebase`).  
   Ninguna rama de *feature* versiona archivos dentro de `prisma/migrations/`.  
   Cuando un PR que modificó `prisma/schema/*.prisma` está listo para fusionar, **el guardián** (con Antigravity) genera la migración oficial (`prisma migrate dev --create-only`) y añade el SQL manual (triggers de inmutabilidad, `REVOKE UPDATE`, `CHECK`) como último commit sobre el PR antes del merge.  
4. Si `main` avanzó con otra migración antes de fusionar: repetir el punto 3\. El orden de fusión es el orden de llegada.  
5. Una migración ya fusionada **no se edita**; las correcciones son migraciones nuevas.  
6. `prisma/migrations/` tiene como dueño al guardián, que revisa el SQL.

### **8.3 Protocolo de contratos**

* Solo el **proveedor** modifica su puerto, con PR etiquetado `contract-change`.  
* **Cambio aditivo** (método nuevo, campo opcional): aviso al equipo y una revisión del consumidor principal.  
* **Cambio incompatible:** issue previo y aprobación de los consumidores; el mismo PR actualiza el seeded, la suite de contrato y los consumidores.  
* Un consumidor que necesita algo abre un issue `contract-request` al proveedor; **no edita el puerto ajeno**.  
* Mientras el adaptador real no exista, la suite de contrato es la definición del comportamiento.  
* 

### **8.4 Rituales y reglas de convivencia**

* Sincronización diaria de 10 minutos: qué hice, qué haré, qué me bloquea, qué contrato necesito.  
* **Bloqueado más de 2 horas: se avisa**, sin esperar al día siguiente.  
* Ramas de vida corta (≤ 3 días), PR pequeños (referencia ≈ 400 líneas de diff sin archivos generados),"sincronización frecuente con `main` mediante `git merge origin/main` .  
* Archivos compartidos: PR separado con etiqueta `shared`, revisión del guardián en ≤ 24 h hábiles; el guardián nombra un suplente para sus ausencias.  
* Cuando cambie el script de init de PostgreSQL: aviso al equipo y `docker compose down -v`.

## **9\. Fuera de alcance y deuda conocida**

* **Fuera del Sprint 0:** UI CRUD de maestros y parámetros (RF-003 a RF-006), consulta y exportación de auditoría (RF-007), adaptador real de eventos con outbox y n8n (RF-039), reportes (RF-038) y los RF diferidos a Fase 2 (RF-031, RF-037, RF-040).  
* **Restricción para la fase CRUD:** las reglas "no reducir capacidad por debajo del saldo", "no inactivar con saldo \> 0" y "no cambiar unidad base con historial" (RF-003 a RF-005) requieren que `master-data` consulte saldos y uso de otros módulos. Se resolverá con puertos *outbound* de `master-data` implementados en la composición sobre `getStockpileBalance` y `getWarehouseBalance` (ya incluidos) y un futuro `hasUsage`.  
* **Sin FK entre módulos:** la integridad referencial entre módulos se valida en los casos de uso (P2).  
* **Riesgos residuales:** los contratos pueden cambiar (mitigado por §8.3 y las suites); el guardián puede convertirse en cuello de botella (mitigado por el SLA de 24 h y el suplente); los umbrales y tolerancias del seed son de demostración y **no normativos**.

---

## **Anexo A — Escenario numérico coherente (`mes-demo-scenario.ts`)**

Circuito `CIR-FLOT-01` (FLOTACION, 2 productos), metal principal Cu, un día de producción (2026-12-20, corte 06:00), base seca. Todas las masas en TMS, leyes en % de Cu.

| Concepto | Caso A (ΔI \= 0\) | Caso B (ΔI \= \+10) |
| ----- | ----- | ----- |
| Alimentación F | 1000.0000 | 1000.0000 |
| Ley de cabeza f | 1.5150 | 1.7625 |
| Metal en F (t Cu) | 15.1500 | 17.6250 |
| Concentrado C | 50.6000 | 50.6000 |
| Ley de concentrado c | 25.2500 | 25.2500 |
| Metal en C (t Cu) | 12.7765 | 12.7765 |
| Variación de inventario ΔI | 0.0000 | 10.0000 (25.0000 %, ESTIMADA) |
| Metal en ΔI (t Cu) | 0.0000 | 2.5000 |
| Colas T \= F − C − ΔI | 949.4000 | 939.4000 |
| Ley de colas t | 0.2500 | 0.2500 |
| Metal en T (t Cu) | 2.3735 | 2.3485 |
| **Cuadre de masa** | 50.6 \+ 949.4 \+ 0 \= 1000 ✔ | 50.6 \+ 939.4 \+ 10 \= 1000 ✔ |
| **Cuadre de metal** | 12.7765 \+ 0 \+ 2.3735 \= 15.15 ✔ | 12.7765 \+ 2.5 \+ 2.3485 \= 17.625 ✔ |
| Jerarquía c \> f \> t ≥ 0 | 25.25 \> 1.515 \> 0.25 ✔ | 25.25 \> 1.7625 \> 0.25 ✔ |
| C teórico \= F(f−t)/(c−t) | 50.6000 (coincide) | 60.5000 (**no coincide: la fórmula teórica no incluye ΔI; es lo esperado**) |

* **Alimentación (S1):** pilas `SP-FLOT-01` \= 700 TMS y `SP-FLOT-02` \= 300 TMS. Leyes de Cu: caso A 1.5000 % y 1.5500 %; caso B 1.8000 % y 1.6750 % (promedio ponderado por TMS \= ley de cabeza f de cada caso).  
* **WIP (S2/S3):** `ESP-CONC-01` (`includeInDeltaI=true`): caso A 40 → 40 TMS; caso B 40 → 50 TMS. `ESP-REL-01` (`includeInDeltaI=false`) presente y excluido del cálculo.  
* **Lotes de concentrado (S2/S4):** `LOT-CON-20261220-001`: TMH 25.0000, humedad provisional 8.0000 % → TMS 23.0000, Cu 25.2500 %. `LOT-CON-20261220-002`: TMH 30.0000, humedad provisional 8.0000 % → TMS 27.6000, Cu 25.2500 %. Suma \= 50.6000 TMS \= C. Ambos nacen en `PENDIENTE_CERTIFICACION`.

## **Anexo B — Matriz de permisos (46 nuevos)**

**Roles:** ACT-01 Operador de Báscula · ACT-02 Químico/Laboratorista de entrada · ACT-04 Operador de Planta · ACT-05 Analista de Control de Calidad · ACT-06 Ingeniero Metalurgista · ACT-07 Gerente de Operaciones · ACT-08 Responsable Comercial · ACT-09 Administrador del Sistema. Mapear cada uno al `RoleCode` real (V6). Las filas `view` son **propuestas a validar con negocio**; el resto deriva del actor que nombra cada RF.

| Permiso | RF | 01 | 02 | 04 | 05 | 06 | 07 | 08 | 09 |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| `master_data.suppliers_fleet.manage` | 003 |  |  |  |  |  |  |  | ● |
| `master_data.chemistry.manage` | 004 |  |  |  |  |  |  |  | ● |
| `master_data.infrastructure.manage` | 005 |  |  |  |  |  |  |  | ● |
| `master_data.catalog.view` | 003–005 |  |  |  |  |  | ● |  | ● |
| `configuration.operational_params.manage` | 006 |  |  |  |  |  | ● |  |  |
| `configuration.operational_params.view` | 006 |  |  |  |  | ● | ● |  | ● |
| `integration.webhooks.manage` | 006, 039 |  |  |  |  |  |  |  | ● |
| `integration.events.view` | 039 |  |  |  |  |  | ● |  | ● |
| `integration.events.resend` | 039 |  |  |  |  |  |  |  | ● |
| `audit.logs.view_all` | 007 |  |  |  |  |  | ● |  |  |
| `audit.logs.view_security_master` | 007 |  |  |  |  |  |  |  | ● |
| `audit.logs.view_operations` | 007 |  |  |  |  | ● |  |  |  |
| `audit.logs.export` | 007 |  |  |  |  | ● | ● |  | ● |
| `reception.contracts.manage` | 008 |  |  |  |  |  |  | ● |  |
| `reception.weighing.register` | 009 | ● |  |  |  |  |  |  |  |
| `reception.lab.certify` | 012 |  | ● |  |  |  |  |  |  |
| `reception.stockpiles.stack` | 015 |  |  | ● |  | ● |  |  |  |
| `reception.blending.manage` | 017 |  |  |  |  | ● |  |  |  |
| `reception.feed.record` | 017 |  |  | ● |  |  |  |  |  |
| `reception.blending.override` | 017 |  |  |  |  |  | ● |  |  |
| `reception.records.view` | 008–017 | ● | ● | ● |  | ● | ● | ● |  |
| `operations.recipes.manage` | 018 |  |  |  |  | ● |  |  |  |
| `operations.shifts.manage` | 019, 023 |  |  | ● |  |  |  |  |  |
| `operations.shifts.close_supplementary` | 023 |  |  |  |  | ● |  |  |  |
| `operations.bihorary.record` | 020 |  |  | ● |  |  |  |  |  |
| `operations.concentrate.record` | 024 |  |  | ● |  |  |  |  |  |
| `operations.records.adjust` | 020, 024 |  |  |  |  | ● |  |  |  |
| `operations.quality.certify` | 021 |  |  |  | ● |  |  |  |  |
| `operations.quality.request_reassay` | 021 |  |  |  |  | ● |  |  |  |
| `operations.alerts.manage` | 022 |  |  | ● |  | ● |  |  |  |
| `operations.records.view` | 018–024 |  |  | ● | ● | ● | ● |  |  |
| `balance.holdup.certify` | 025 |  |  |  |  | ● |  |  |  |
| `balance.preclose.execute` | 026 |  |  |  |  | ● |  |  |  |
| `balance.calculate.execute` | 027 |  |  |  |  | ● |  |  |  |
| `balance.reconcile.execute` | 028 |  |  |  |  | ● |  |  |  |
| `balance.investigation.manage` | 029 |  |  |  |  | ● |  |  |  |
| `balance.approve.decide` | 030 |  |  |  |  |  | ● |  |  |
| `balance.records.view` | 025–030 |  |  |  |  | ● | ● |  |  |
| `commercial.quality.certify` | 032 |  |  |  | ● |  |  |  |  |
| `commercial.contracts.manage` | 033 |  |  |  |  |  |  | ● |  |
| `commercial.blending.manage` | 034 |  |  |  |  |  |  | ● |  |
| `commercial.dispatch.confirm` | 035 |  |  |  |  |  |  | ● |  |
| `commercial.valuation.emit` | 036 |  |  |  |  |  |  | ● |  |
| `commercial.records.view` | 032–036 |  |  |  | ● | ● | ● | ● |  |
| `reports.kpi.view` | 038 |  |  |  |  | ● | ● | ● |  |
| `reports.export` | 038 |  |  |  |  | ● | ● | ● |  |

**Alcance de auditoría (RF-007), aplicado en el caso de uso de consulta:** `view_all` (ACT-07) \= las 4 categorías; `view_security_master` (ACT-09) \= `SECURITY_AND_ACCESS` \+ `MASTER_DATA_AND_CONFIG`; `view_operations` (ACT-06) \= solo `OPERATIONS_AND_METALLURGY`. `audit.logs.export` exporta únicamente el alcance que el actor ya puede ver.

**Alcance de reportes (RF-038):** ACT-07 global, ACT-06 S1–S3, ACT-08 S4, aplicado en el caso de uso.

