# Glosario Técnico y de Dominio (MES v1.1)

> **Regla D-04:** Los identificadores de código y base de datos se escriben en **inglés**. Los **literales de estado de negocio** y enumeraciones funcionales se conservan en **español**, exactamente tal como aparecen en `docs/requirements/02_Especificacion_Software_MES_V1.md` (única fuente de verdad vinculante).

---

## 1. Roles oficiales (`ACT-xx` ↔ `RoleCode`)

| Actor (Spec) | `RoleCode` (código/BD) | Denominación en español |
|---|---|---|
| `ACT-01` | `WEIGHBRIDGE_OPERATOR` | Operador de Báscula |
| `ACT-02` | `LAB_CHEMIST` | Químico/Laboratorio |
| `ACT-04` | `PLANT_OPERATOR` | Operador de Planta |
| `ACT-05` | `QUALITY_ANALYST` | Analista de Calidad |
| `ACT-06` | `METALLURGIST` | Ingeniero Metalurgista |
| `ACT-07` | `OPERATIONS_MANAGER` | Gerente de Operaciones |
| `ACT-08` | `COMMERCIAL_OFFICER` | Responsable Comercial |
| `ACT-09` | `SYSTEM_ADMIN` | Administrador del Sistema |

---

## 2. Entidades principales y campos de dominio

| Término en spec | Entidad / concepto en inglés | Esquema / módulo |
|---|---|---|
| Mina proveedora | `Mine` (`code`, `legalName`, `concession`, `status`) | `master_data` |
| Chofer autorizado | `Driver` (`documentNumber`, `fullName`, `mineId`, `status`) | `master_data` |
| Vehículo minero | `Vehicle` (`plate`, `mineId`, `maxLegalCapacityT`, `referenceTareT`, `status`) | `master_data` |
| Elemento químico | `ChemicalElement` (`symbol`, `classification`, `baseUnit`, `minRange`, `maxRange`, `status`) | `master_data` |
| Tipo de mineral | `MineralType` (`code`, `name`, `classification`, `processRoute`) | `master_data` |
| Reactivo químico | `Reagent` (`code`, `name`, `stage`, `baseUnit`, `maxPhysicalLimit`) | `master_data` |
| Pila de homogeneización (*stockpile*) | `Stockpile` (`code`, `zone`, `processRoute`, `maxCapacityTms`, `status`) | `master_data` |
| Espesador / tanque de proceso | `ProcessVessel` (`code`, `name`, `stream`, `includeInDeltaI`, `diameter`, `cylinderHeight`, `coneHeight`, `maxBedHeight`, `maxTorquePct`) | `master_data` |
| Almacén de concentrado seco | `ConcentrateWarehouse` (`code`, `warehouseName`, `primaryElementId`, `maxCapacityTms`, `status`) | `master_data` |
| Circuito / línea de procesamiento | `ProcessCircuit` (`code`, `name`, `processRoute`, `balanceModel`) | `master_data` |
| Conjunto de parámetros operativos | `OperationalParameterSet` (`revision`, `effectiveFrom`, `reason`, `plantTimeZone`, `bihoraryPeriodMinutes`, `dailyCutTime`, `unexplainedLossThresholdPct`, `tareTolerancePct`, `gradeDiscrepancyTolerancePct`, `underflowAssayMaxAgeHours`, `commercialMoistureLimitPct`) | `configuration` |
| Desviación estándar instrumental ($\sigma_j$) | `InstrumentSigma` (`setId`, `variableKey`, `sigma`, `kind`) | `configuration` |
| Contrato de suministro | `SupplyContract` | `reception` (S1) |
| Lote de recepción | `ReceptionLot` | `reception` (S1) |
| Orden de *blending* de entrada | `BlendingOrder` | `reception` (S1) |
| Receta operativa (*setpoints*) | `OperationalRecipe` | `operations` (S2) |
| Turno operativo | `Shift` | `operations` (S2) |
| Ventana bihoraria | `BihoraryWindow` | `operations` (S2) |
| Lote de concentrado filtrado | `ConcentrateLot` | `operations` (S2 — dueño D-05) |
| Movimiento de almacén (libro *append-only*) | `WarehouseMovement` (`ENTRADA` \| `SALIDA` \| `AJUSTE`) | `operations` (S2 — dueño D-05) |
| Cubicación de inventario en tránsito | `HoldupCertificate` / `WipMeasurement` | `balance` (S3) |
| *Snapshot* de pre-cierre | `PrecloseSnapshot` | `balance` (S3) |
| Acta de balance metalúrgico | `MetallurgicalBalance` | `balance` (S3) |
| Certificado comercial de producto | `CommercialCertificate` | `commercial` (S4) |
| Fundición compradora / contrato *Smelter Terms* | `Smelter`, `SmelterContract` | `commercial` (S4) |
| Orden / lote de despacho comercial | `DispatchOrder`, `DispatchLot` | `commercial` (S4) |
| Valorización comercial provisional | `ProvisionalValuation` | `commercial` (S4) |
| Rango temporal semiabierto `[start, end)` | `PeriodRange` (`start: Date`, `end: Date`) | `src/shared/time/` |
| Cantidad decimal serializable | `DecimalString` (string branded base-10) | `src/shared/decimal/` |

---

## 3. Literales de estado y enumeraciones oficiales (en español)

### 3.1 Maestros, configuración y captura (M 0.2, M 0.3 y transversal)

| Dominio / campo | Literales oficiales |
|---|---|
| Estado de mina / chofer / vehículo | `ACTIVO`, `INACTIVO`, `SUSPENDIDO` |
| Estado de infraestructura (*stockpile*, almacén, etc.) | `ACTIVO`, `EN_MANTENIMIENTO`, `INACTIVO` |
| Clasificación de elemento químico | `METAL_VALIOSO`, `IMPUREZA_PENALIZABLE` |
| Unidad base de elemento químico | `%`, `g/t`, `ppm` |
| Clasificación de mineral | `SUPERFICIAL_OXIDOS`, `PROFUNDA_SULFUROS` |
| Ruta tecnológica (`processRoute`) | `FLOTACION`, `LIXIVIACION` |
| Etapa de reactivo | `LIXIVIACION`, `FLOTACION`, `REGULACION_PH`, `ESPESAMIENTO` |
| Unidad base de reactivo | `g/t`, `kg/h`, `L/min` |
| Corriente de espesador / tanque | `CONCENTRADO`, `FILTRO`, `RELAVES` |
| Modelo de balance | `2_PRODUCTOS`, `3_PRODUCTOS` |
| Disposición de etapas | `SERIE`, `PARALELO` |
| Tipo de desviación estándar $\sigma_j$ | `ABSOLUTO`, `RELATIVO_PCT` |
| Origen de dato (SUP-01) | `MANUAL`, `TELEMETRIA` |
| Categorías de auditoría (`AuditLog.category`) | `SECURITY_AND_ACCESS`, `TECHNICAL_GOVERNANCE_AND_MASTER_DATA`, `OPERATIONS_AND_METALLURGY`, `COMMERCIAL_AND_EXCEPTIONS` |

> **Nota (acuerdo WP-0.2):** `"TECHNICAL_GOVERNANCE_AND_MASTER_DATA"` es el nombre oficial de la segunda categoría de auditoría, alineado con `security-policy-writer.ts` y `PrismaSecurityPolicyWriter`.

### 3.2 Subsistema 1 — Recepción, Laboratorio y Stockpiles (`reception`)

| Entidad / campo | Literales oficiales | RF |
|---|---|---|
| Contrato de suministro | `VIGENTE`, `SUSPENDIDO`, `CERRADO`, `VENCIDO` | RF-008 |
| Lote de recepción | `PENDIENTE_LAB`, `CERTIFICADO`, `APILADO`, `RECHAZADO` | RF-009, RF-012, RF-015 |

### 3.3 Subsistema 2 — Monitoreo de Turnos Operativos (`operations`)

| Entidad / campo | Literales oficiales | RF |
|---|---|---|
| Turno operativo | `ABIERTO`, `CERRADO` | RF-019, RF-023 |
| Ventana bihoraria (sub-estados) | `PENDIENTE_OPERACION`, `PENDIENTE_CALIDAD`, `OPERACION_CAPTURADA`, `CALIDAD_CERTIFICADA`, `JUSTIFICADA_PARADA` | RF-019–RF-023 |
| Severidad de alerta | `ADVERTENCIA`, `CRITICA` | RF-022 |
| Ciclo de vida de alerta | `ACTIVA`, `RESUELTA` | RF-022 |
| Tipo de parada | `PARADA` | RF-023 |
| Métrica oficial de granulometría | `% pasante malla -200 Tyler` (`[0%, 100%]`) | RF-018, RF-021, RF-022, RF-038 |
| Lote de concentrado (estado inicial) | `PENDIENTE_CERTIFICACION` | RF-024 |
| Movimiento del libro de almacén | `ENTRADA`, `SALIDA`, `AJUSTE` | RF-024, RF-032, RF-035 |

### 3.4 Subsistema 3 — Balance y Reconciliación Metalúrgica (`balance`)

| Entidad / campo | Literales oficiales | RF |
|---|---|---|
| Origen de ley WIP | `ESTIMADA`, `ENSAYO_UNDERFLOW` | RF-025 |
| Certificado de cubicación | `INVENTARIO_TRANSITO_CUBICADO` | RF-025 |
| Ley de concentrado en pre-cierre | `PROVISIONAL` (ley de control RF-021 cuando aún no existe certificación oficial RF-032) | RF-026 |
| Pre-cierre y anomalía | `EN_REVISION_ANALITICA`, `PRECIERRE_CONGELADO`, `SIN_ALIMENTACION` | RF-026 |
| Determinación de colas | `DIFERENCIA_MASA` | RF-027 |
| Balance preliminar | `BALANCE_PRELIMINAR_CALCULADO` | RF-027 |
| Reconciliación WLS | `BALANCE_RECONCILIADO` | RF-028 |
| Auditoría de pérdidas (EXC-17) | `LISTO_PARA_APROBACION`, `BLOQUEADO_EXC17`, `PERDIDA_NO_EXPLICADA`, `SOBRECIERRE_APARENTE`, `ERROR_SISTEMATICO_INSTRUMENTAL`, `PENDIENTE_APROBACION_EXCEPCIONAL` | RF-029 |
| Decisión gerencial / cierre | `RECHAZADO_GERENCIA`, `BALANCE_CERTIFICADO` | RF-030 |

### 3.5 Subsistema 4 — Despacho Comercial y Valorización (`commercial`)

| Entidad / campo | Literales oficiales | RF |
|---|---|---|
| Certificación comercial del lote | `PENDIENTE_CERTIFICACION`, `EN_CUARENTENA_COMERCIAL`, `LIBERADO_PARA_VENTA` | RF-032 |
| Marca informativa de impurezas | `ALTA_IMPUREZA_REQUIERE_BLENDING` | RF-032 |
| Contrato *Smelter Terms* | `VIGENTE`, `VENCIDO` | RF-033 |
| Orden / lote de despacho | `AUTORIZADA_PARA_DESPACHO`, `DESPACHADO` | RF-034, RF-035 |
| Valorización comercial | `VALORIZACION_PROVISIONAL_EMITIDA` | RF-036 |

### 3.6 Bloque 6 — Integración de eventos críticos (`integration`)

| Concepto | Literales / nombres |
|---|---|
| Estado de entrega *webhook* | `ENVIADO`, `REINTENTANDO`, `FALLIDO` |
| Tipos de evento (`CriticalEvent.type`) | `ENTRY_IMPURITY_ALERT` (EXC-07), `COMMERCIAL_QUARANTINE` (EXC-20), `OPERATIONAL_ALERT_CRITICAL` (RF-022), `UNEXPLAINED_LOSS_BLOCKED` (EXC-17), `SHIFT_CLOSED` (RF-023), `BALANCE_CERTIFIED` (RF-030) |

---

## 4. Formatos de código de negocio y siglas metalúrgicas

| Código / sigla | Significado |
|---|---|
| `REC-YYYYMMDD-XXX` | Lote de recepción en báscula (RF-009) |
| `MUE-XXX` | Muestra de laboratorio de entrada (RF-009, RF-012) |
| `LOT-CON-YYYYMMDD-XXX` | Lote de concentrado filtrado (RF-024) |
| `CUB-ESP-YYYYMMDD-GG` | Certificado de cubicación de espesadores/WIP (RF-025) |
| `BAL-MET-YYYYMMDD` / `BAL-MET-YYYYMM` | Acta oficial de balance diario / mensual (RF-030) |
| `CERT-PROD-YYYYMMDD-XXX` | Certificado analítico comercial de producto (RF-032) |
| `LOT-DESP-YYYYMMDD-XXX` | Lote de despacho comercial conformado (RF-034) |
| `DESP-YYYYMMDD-XXX` | Comprobante operativo de despacho (RF-035) |
| `VAL-PROV-YYYYMMDD-XXX` | Valorización comercial provisional (RF-036) |
| `TMH` / `TMS` | Toneladas Métricas Húmedas / Toneladas Métricas Secas |
| $F$, $C_k$, $T$, $\Delta I$ | Alimentación, concentrados, colas y variación de inventario WIP (TMS) |
| $f$, $c$, $t$ | Leyes de cabeza, concentrado y colas (en unidad base del elemento) |
| $R$, $K$ | Recuperación metalúrgica (%) y razón de concentración |
| `WLS` | Reconciliación por Mínimos Cuadrados Ponderados con Multiplicadores de Lagrange |
| `TC/RC` | Cargos de tratamiento y refinación (*Treatment Charge / Refining Charge*) |
| `% pasante malla -200 Tyler` | Única métrica oficial de granulometría en v1.1 (`[0%, 100%]`; RF-018, RF-021, RF-022, RF-038) |

---

## 5. Códigos de excepción relevantes (MVP v1.1)

| Código | Descripción breve | RF |
|---|---|---|
| `EXC-02` | Tara irregular respecto a referencia histórica | RF-009 |
| `EXC-03` | Muestra inexistente o ya certificada | RF-012 |
| `EXC-05` | Humedad sobre límite contractual en entrada (informativa) | RF-012 |
| `EXC-06` | Discrepancia crítica entre ley declarada y certificada (informativa) | RF-012 |
| `EXC-07` | Impurezas ($\text{As}$/$\text{Hg}$) sobre referencia contractual en entrada | RF-012, RF-039 |
| `EXC-09`, `EXC-10`, `EXC-13`, `EXC-14` | Desviaciones operativas y analíticas evaluadas al guardar/editar frente a receta y límites físicos (`EXC-10` usa `% pasante malla -200 Tyler`) | RF-022 |
| `EXC-11` | Alerta de agotamiento prematuro de *stockpile* | RF-017 |
| `EXC-17` | Pérdidas no explicadas o violación de cotas en balance (bloqueante) | RF-029, RF-039 |
| `EXC-18` | Anomalía analítica en pre-cierre ($c > f > t \ge 0$) | RF-026 |
| `EXC-19` | Rechazo gerencial del balance metalúrgico | RF-030 |
| `EXC-20` | Humedad sobre límite comercial o defecto físico (cuarentena) | RF-032, RF-034, RF-039 |
| `EXC-21` | Bloqueo contractual por límite de rechazo de impurezas | RF-033, RF-034 |
