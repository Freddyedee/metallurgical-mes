## 2. Archivo: `docs/module-packs/PACK-M2-PLANT.md`

```markdown
# PACK-M2-PLANT — Paquete de Desarrollo Cerrado (Módulo 2: Operación de Planta, Calidad Bihoraria, Alertas, Paradas, Concentrado y n8n)

| Campo | Valor |
|---|---|
| Caja / Módulo | Caja 2 — Módulo 2 (`plant`) + Adaptador n8n (`RF-039`) |
| Rama Git asignada | `feat/m2-plant` (creada desde `main` tras Fase 0) |
| Esquema PostgreSQL | `@@schema("plant")` |
| Requisitos Funcionales | `RF-018`, `RF-019`, `RF-020`, `RF-021`, `RF-022`, `RF-023`, `RF-024`, `RF-039` (adaptador *webhooks* n8n) |
| Precedencia | Este paquete prevalece sobre `docs/context/PROJECT_ANALYSIS.md`. |

---

## 1. Frontera de Archivos (Lista Blanca y Prohibiciones)

### Archivos que SÍ puedes crear/editar
- `src/modules/plant/**` (`domain/`, `application/`, `ports/`, `adapters/`)
- `src/infrastructure/integrations/n8n/**` (implementación de `NotificationDispatcherPort` — `RF-039`)
- `src/infrastructure/composition/plant.ts`
- `src/app/(authenticated)/plant/**` (Server Components, `_components/`, `_actions/`)
- `tests/unit/plant/**`, `tests/integration/plant/**`, `tests/e2e/plant/**`
- `prisma/schema.prisma` (SOLO modelos con `@@schema("plant")` al entrar en Etapa 3, tras `git pull origin main`) y su migración propia en `prisma/migrations/`

### Archivos PROHIBIDOS (no editar sin PR consensuado)
- `src/contracts/**`
- `src/shared/**`
- `src/modules/identity/**`, `src/modules/configuration/**`, `src/modules/audit/**`, `src/modules/master-data/**`
- `src/modules/reception/**`, `src/modules/balance/**`, `src/modules/commercial/**`
- `package.json`

---

## 2. Explícitamente PROHIBIDO Implementar (Recortes de Auditoría)

No implementar ninguno de estos elementos aunque aparezcan en `docs/context/PROJECT_ANALYSIS.md`:
- **NO** implementar campo dual de granulometría (`P80` en $\mu m$): la única métrica fija permitida es **`% pasante malla -200 Tyler`** (`[0, 100]`).
- **NO** implementar modelo Maestro–Detalle multi-circuito dentro de un mismo turno: se fija **`1 turno = 1 circuito/línea activa`** (permitiendo turnos simultáneos en paralelo sobre circuitos distintos).
- **NO** implementar el estado intermedio `PENDIENTE_CIERRE`: el turno solo tiene **2 estados (`ABIERTO`, `CERRADO`)**.
- **NO** implementar bloqueos por telemetría SCADA ni banderas de contingencia.
- **NO** implementar importación CSV/JSON en `RF-021`, ni certificación parcial por sub-bloques, ni cola/versionado de re-ensayos.
- **NO** implementar estados de alerta `ACUSADA` ni `TRASPASADA_RELEVO` (solo **`ACTIVA`** y **`RESUELTA`**).
- **NO** implementar alertas automáticas por reloj (`EXC-16`) ni alerta por turbidez de *overflow* (`EXC-15`).
- **NO** implementar `OPERACION_DEGRADADA_BYPASS`, división parada programada/no programada, continuidad automática de paradas al siguiente turno, ni cierre supletorio de turno por `METALLURGIST` (`ACT-06`).
- **NO** implementar ajustes conciliados / *override* post-cierre por `METALLURGIST` (`ACT-06`) en `RF-020` o `RF-024`.
- **NO** usar `number` de JavaScript para cálculos de masas, reactivos, porcentajes o ajustes por delta: usar exclusivamente `src/shared/decimal.ts`.

---

## 3. Permisos RBAC Asignados (`src/modules/identity/domain/permissions.ts`)

| Permiso | Rol(es) autorizados | Uso en M2 |
|---|---|---|
| `plant.recipes.manage` | `METALLURGIST` | Crear y versionar Recetas Operativas (`RF-018`) |
| `plant.recipes.read` | `PLANT_OPERATOR`, `QUALITY_ANALYST`, `METALLURGIST`, `OPERATIONS_MANAGER` | Consultar receta vigente en solo lectura |
| `plant.shifts.operate` | `PLANT_OPERATOR` | Abrir turno (`RF-019`), captura bihoraria (`RF-020`), paradas y cierre (`RF-023`), producción concentrado (`RF-024`) |
| `plant.quality.record` | `QUALITY_ANALYST` | Captura bihoraria de granulometría, colas y control de concentrado (`RF-021`) |
| `plant.alerts.resolve` | `PLANT_OPERATOR`, `METALLURGIST` | Resolver alertas (`ACTIVA` → `RESUELTA` con nota obligatoria, `RF-022`) |
| `plant.read` | `PLANT_OPERATOR`, `QUALITY_ANALYST`, `METALLURGIST`, `OPERATIONS_MANAGER` | Consultar turnos, ventanas, alertas, paradas y lotes producidos |

---

## 4. Contratos entre Cajas (`src/contracts/`)

### Puertos que CONSUME M2 (crear fakes en memoria en `tests/unit/plant/fakes/`)
1. `MasterDataQueryPort` (`src/contracts/master-data.contract.ts`): circuitos (`FLOTACION`/`LIXIVIACION`), elementos químicos, reactivos activos, espesadores (límites `maxBedHeightM` y `maxTorquePct`) y almacenes de concentrado seco (compatibilidad de metal y `maxCapacityTms`).
2. `OperationalConfigReaderPort` (`src/contracts/configuration.contract.ts`): esquema de turnos (`shiftSchedule`), `biHourlyIntervalMinutes`, `circuitProductModel` (`TWO_PRODUCTS`/`THREE_PRODUCTS`) y configuración de *webhooks* n8n.
3. `BlendingAndStockpilePort` (`src/contracts/reception.contract.ts`): obtener Orden de *Blending* Vigente por ruta (`findActiveBlendingOrderByRoute`) y ejecutar descuento/reversión atómica de *stockpiles* por delta (`applyMillFeedDelta`).
4. Puertos existentes de infraestructura/M0.1: `AuthorizationService`, `AuditWriter`, `TransactionRunner`, `Clock`.

### Puertos que IMPLEMENTA y EXPONE M2
1. **`PlantPeriodDataReaderPort`** (`src/contracts/plant.contract.ts` — consumido por M3 `balance` en `RF-025`/`RF-026`):
   - `getPeriodClosureInputs(periodStart, periodEnd)`: devuelve `openShiftIds` (para bloquear `RN-06`), resúmenes consolidados de turnos `CERRADO`, lecturas de cierre de espesadores `CONCENTRADO` y lotes de concentrado producidos.
2. **`ConcentrateLotInventoryPort`** (`src/contracts/plant.contract.ts` — consumido por M4 `commercial` en `RF-032`/`RF-034`/`RF-035`):
   - `listLotsPendingCertification()`, `listReleasedLotsWithAvailableBalance()`, `findProductionLotById(lotId)`.
   - `recalculateLotTmsOnCertification(cmd)`: dentro de `TransactionRunner`, rechaza si el lote ya tiene reservas o despachos; conserva `operationalMoisturePct`, guarda `certifiedMoisturePct`, recalcula `currentDryTonnageTms = calculateDryTonnage(wetTonnageTmh, certifiedMoisturePct, 2)`, aplica `delta = newTms - previousTms` al saldo del lote y del almacén (validando capacidad y no negatividad) y actualiza `certificationStatus`.
   - `reserveConcentrateTms`, `releaseReservedConcentrateTms`, `consumeReservedConcentrateOnDispatch`: bloquea si el lote no está `LIBERADO_PARA_VENTA` o no tiene `availableDryTonnageTms` suficiente.
3. **`NotificationDispatcherPort`** (`src/contracts/notifications.contract.ts` — `RF-039`, en `src/infrastructure/integrations/n8n/`):
   - Despacho HTTP POST JSON asíncrono/no bloqueante hacia URLs de n8n configuradas en `RF-006`, con `event_id` único (idempotencia), registro de estado (`ENVIADO` | `FALLIDO`) y sin revertir jamás la transacción de negocio ante fallo de red (`EXC-33`).

---

## 5. Especificación Funcional Depurada de M2

### RF-018 — Receta Operativa (*setpoints*) por circuito
- **Actor:** `METALLURGIST` (`plant.recipes.manage`).
- **Alcance:** crear/versionar receta para un circuito `ACTIVO` (`RF-005`), con referencia opcional a la Orden de *Blending* Vigente (`RF-017`).
- **Variables con bandas (`min <= target <= max`):** tasa alimentación ($t/h$), densidad de pulpa ($g/cm^3$), `%` sólidos, **granulometría única (`% pasante malla -200 Tyler`)**, pH (`[0, 14]`), dosis específica ($g/t$) de reactivos activos (`RF-004`), espesamiento (`%` sólidos *underflow* y umbral operativo de torque dentro de `maxTorquePct` de `RF-005`) y límite máximo de ley en colas por metal valioso (`RF-004`).
- **Versionado simple no retroactivo:** editar exige motivo técnico obligatorio, incrementa `version` y mantiene intacta la versión fija de los turnos ya abiertos o cerrados.

### RF-019 — Apertura de Turno Operativo (`1 turno = 1 circuito/línea activa`, 2 estados)
- **Actor:** `PLANT_OPERATOR` (`plant.shifts.operate`).
- **Reglas:**
  - Selecciona jornada, franja horaria de `RF-006` y un único circuito `ACTIVO` que posea receta publicada en `RF-018`.
  - Bloquea doble turno `ABIERTO` en el **mismo circuito y misma franja horaria**, pero **permite**: (a) turnos simultáneos en paralelo sobre **circuitos distintos**, y (b) abrir la **siguiente franja horaria** del mismo circuito aunque el turno saliente siga `ABIERTO` completando pendientes.
  - Al abrir en estado `ABIERTO`: estampa hora servidor, muestra notas de relevo del último turno `CERRADO` de ese circuito, fija `recipeVersionId` de `RF-018`, enlaza la Orden de *Blending* Vigente de la misma ruta (`RF-017`, si existe) y pre-crea la grilla de ventanas bihorarias según `biHourlyIntervalMinutes` (`120` min → 6 cortes en 12 h o 4 en 8 h), cada una con dos sub-estados independientes: `operationStatus = PENDIENTE_OPERACION` y `qualityStatus = PENDIENTE_CALIDAD`.

### RF-020 — Captura Bihoraria Operativa + Alimentación Real ($F_{\text{TMH}} \rightarrow F_{\text{TMS}}$)
- **Actor:** `PLANT_OPERATOR` (`plant.shifts.operate`), solo en turnos `ABIERTO`.
- **Campos manuales validados por corte de 2 h:** `feedWetTonnageTmh` ($F_{\text{TMH}} \ge 0$), caudal de pulpa, agua de proceso, densidad de pulpa, `%` sólidos, amperaje molino, consumo real de cada reactivo activo (`kg`), pH, flujo de aire (opcional), espesador (nivel cama $m$, densidad y `%` sólidos *underflow*, torque `%`, caudal agua recuperada, turbidez opcional, humedad torta opcional).
- **Validaciones físicas:** rechazar negativos, porcentajes fuera de `[0, 100]`, pH fuera de `[0, 14]`, cama > `maxBedHeightM` o torque > `maxTorquePct` (`RF-005`).
- **Cálculos y actualización atómica (`TransactionRunner`):**
  1. Si `feedWetTonnageTmh > 0`: exigir Orden de *Blending* vinculada; calcular `feedDryTms = calculateDryTonnage(feedWetTonnageTmh, blending.projectedHumidityPct, 2)`; invocar `blendingAndStockpilePort.applyMillFeedDelta({ previousFeedTms, newFeedTms, ... })`. Si falla por saldo insuficiente (`EXC-11`), revertir y bloquear. Si `feedWetTonnageTmh === 0`, `feedDryTms = 0` (si había un valor previo en una edición, igual llamar `applyMillFeedDelta` con `newFeedTms = "0.00"` para devolver el saldo previo).
  2. Consumo teórico por reactivo: `theoreticalKg = (feedDryTms * recipeSetpointGPerT) / 1000`.
  3. Marcar `operationStatus = OPERACION_CAPTURADA` (sin tocar `qualityStatus`) y disparar evaluación de alertas (`RF-022`).
  4. **Edición en turno `ABIERTO`:** `PLANT_OPERATOR` puede corregir sus registros mientras el turno siga `ABIERTO` (recalculando reactivos, aplicando delta en *stockpiles* y reevaluando `RF-022`). Al cerrar el turno (`RF-023`) queda inmutable.

### RF-021 — Registro Bihorario de Calidad (Granulometría + Colas + Concentrado opcional)
- **Actor:** `QUALITY_ANALYST` (`plant.quality.record`), solo en turnos `ABIERTO`.
- **Guardado único consolidado por ventana bihoraria:**
  - Granulometría obligatoria: `meshMinus200Pct` (`% pasante malla -200 Tyler` en `[0, 100]`), `sampleCode` y observaciones opcionales.
  - Leyes en colas obligatorias: todos los metales valiosos trazados del circuito (`RF-004`).
  - Ley de control de concentrado en proceso (opcional): 1 corriente en `TWO_PRODUCTS` o hasta 2 corrientes en `THREE_PRODUCTS`.
- **Validaciones:** no negativos, rangos físicos de `RF-004`, sumatoria porcentual $\le 100\%$ (`RN-03`).
- **Efectos:** cambia `qualityStatus = CALIDAD_CERTIFICADA` (sin alterar `operationStatus`) y dispara evaluación de `RF-022`. Editable por `QUALITY_ANALYST` solo mientras el turno siga `ABIERTO`; inmutable en `CERRADO`.

### RF-022 — Detección de Desviaciones, Alertas (2 estados) y Despacho Crítico a n8n
- **Disparador único:** se ejecuta inmediatamente tras cada guardado o edición válida en `RF-020` o `RF-021` (nunca por reloj ni por turbidez).
- **Condiciones evaluadas vs. `RF-018` / `RF-005`:**
  - `EXC-09`: tasa alimentación, densidad/`%` sólidos o sobrecarga de amperaje en molino.
  - `EXC-10`: `meshMinus200Pct` fuera de banda objetivo de `RF-018`.
  - `EXC-11`: pH fuera de banda o desviación significativa entre consumo real y teórico de reactivos.
  - `EXC-13`: `%` sólidos *underflow* fuera de banda, torque sobre umbral operativo o nivel de cama próximo al máximo físico.
  - `EXC-14`: ley en colas superior al techo permitido de `RF-018`.
- **Severidad y anti-fatiga:**
  - `ADVERTENCIA`: solo tablero interno del MES (no sale a n8n).
  - `CRITICA`: tablero interno + dispara `notificationDispatcher.dispatch({ type: "CRITICAL_PLANT_ALERT", ... })` hacia n8n (no bloqueante, $< 5\text{ min}$).
- **Antiduplicación y ciclo de 2 estados (`ACTIVA` → `RESUELTA`):** no duplicar alerta `ACTIVA` sobre misma `(windowId, variableName)` (actualizar o reevaluar si el dato se edita en turno `ABIERTO`). Solo `PLANT_OPERATOR` o `METALLURGIST` (`plant.alerts.resolve`) pasan a `RESUELTA` exigiendo `correctiveAction` obligatoria. Prohibido borrado físico.

### RF-023 — Paradas Operativas (`PARADA`) y Cierre Controlado de Turno
- **Actor:** `PLANT_OPERATOR` (`plant.shifts.operate`).
- **Paradas:** un solo tipo `PARADA` con etapa/equipo afectado, categoría de causa (`MECANICA` | `ELECTRICA` | `ATORO_PROCESO` | `FALTA_ALIMENTACION` | `MANTENIMIENTO` | `EXTERNA`), `startedAt`, `endedAt` estrictamente dentro de `[shiftStart, shiftEnd]` con `endedAt > startedAt` y sin solapamientos con otras paradas del turno, más observación obligatoria. Si una `PARADA` cubre completamente una ventana bihoraria, marca automáticamente sus sub-estados pendientes como `JUSTIFICADA_PARADA`.
- **Compuerta de cierre (`ABIERTO` → `CERRADO`, exclusivo de `PLANT_OPERATOR`):**
  - Bloquear e informar faltante exacto si: (a) alguna ventana no está `(OPERACION_CAPTURADA y CALIDAD_CERTIFICADA)` ni `JUSTIFICADA_PARADA`; (b) alguna parada no tiene fin válido; (c) existe alguna alerta `CRITICA` en estado `ACTIVA`; o (d) faltan `handoverNotes` (observaciones de relevo).
  - Al cerrar atómicamente: congela el turno en `CERRADO` (`RN-09`), calcula y persiste el resumen consolidado (horas marcha, horas parada, `%` disponibilidad, $F_{\text{TMS}}$ total, $C_{\text{TMS}}$ total de `RF-024`, consumos de reactivos, leyes promedio en colas, control de concentrado y últimas lecturas de espesadores) y despacha evento `SHIFT_CLOSED` a n8n (`RF-039`).

### RF-024 — Producción de Concentrado Filtrado por Tanda e Ingreso a Almacén
- **Actor:** `PLANT_OPERATOR` (`plant.shifts.operate`), solo en turnos `ABIERTO`.
- **Registro manual por evento/tanda (no bihorario):** soporta 1 corriente (`TWO_PRODUCTS`) o 2 corrientes diferenciadas por `primaryElementCode` (`THREE_PRODUCTS`). Captura metal principal (`RF-004`), almacén `ACTIVO` compatible (`RF-005`), `wetTonnageTmh > 0`, `operationalMoisturePct` en `[0, 100)`, referencia de empaque/pila y observaciones.
- **Cálculo y efectos atómicos:**
  - `currentDryTonnageTms = calculateDryTonnage(wetTonnageTmh, operationalMoisturePct, 2)`.
  - Validar capacidad del almacén (`warehouseBalance + currentDryTonnageTms <= maxCapacityTms`).
  - Generar lote `LOT-CON-YYYYMMDD-XXX` en estado `PENDIENTE_CERTIFICACION` con `availableDryTonnageTms = currentDryTonnageTms` y actualizar saldo del almacén.
  - Editable por `PLANT_OPERATOR` en turno `ABIERTO` ajustando por delta el saldo del almacén (bloqueado al cerrar el turno).
  - Expone `recalculateLotTmsOnCertification` vía `ConcentrateLotInventoryPort` para recálculo por delta cuando `QUALITY_ANALYST` certifique humedad oficial en M4 (`RF-032`).

---

## 6. Modelo Candidato en PostgreSQL (`@@schema("plant")`)

- `operating_recipes` y `operating_recipe_reagents` / `operating_recipe_tailing_limits`: versión numerada por `circuit_id`, bandas `min/target/max` en `@db.Decimal(18, 6)`, `mesh_minus_200_min/target/max`, `is_current`, `change_reason`.
- `operating_shifts`: `id`, `circuit_id`, `processing_route`, `shift_date`, `shift_window_code`, `shift_start`, `shift_end`, `status` (`ABIERTO` | `CERRADO`), `operator_user_id`, `recipe_id`, `blending_order_id`, `initial_notes`, `handover_notes`, resumen consolidado al cierre (`operating_hours`, `stoppage_hours`, `availability_pct`, `total_feed_tms`, `total_concentrate_tms`, `all_windows_justified_stop`).
- `bi_hourly_windows`: `shift_id`, `window_index`, `window_start`, `window_end`, `operation_status` (`PENDIENTE_OPERACION` | `OPERACION_CAPTURADA` | `JUSTIFICADA_PARADA`), `quality_status` (`PENDIENTE_CALIDAD` | `CALIDAD_CERTIFICADA` | `JUSTIFICADA_PARADA`), lecturas operativas de `RF-020` (`feed_wet_tmh`, `feed_dry_tms`, molienda, flotación, espesador + `reagent_consumptions_json`) y lecturas analíticas de `RF-021` (`mesh_minus_200_pct`, `sample_code`, `tailings_grades_json`, `process_concentrate_grades_json`).
- `operational_alerts`: `shift_id`, `window_id`, `exception_code`, `severity` (`ADVERTENCIA` | `CRITICA`), `status` (`ACTIVA` | `RESUELTA`), `variable_name`, `measured_value`, `breached_limit`, `deviation`, `corrective_action`, `resolved_by`, `resolved_at`.
- `shift_stoppages`: `shift_id`, `equipment_stage`, `cause_category`, `started_at`, `ended_at`, `notes`.
- `concentrate_production_lots` y `concentrate_warehouse_balances`: lote `LOT-CON-...`, `shift_id`, `circuit_id`, `warehouse_id`, `primary_element_code`, `wet_tonnage_tmh`, `operational_moisture_pct`, `certified_moisture_pct`, `current_dry_tonnage_tms`, `reserved_dry_tonnage_tms`, `dispatched_dry_tonnage_tms`, `available_dry_tonnage_tms`, `certification_status`.
- `n8n_dispatch_logs`: historial de envíos `RF-039` (`event_id` único, `event_type`, `payload_json`, `status`, `http_status`, `error_message`, `attempt_count`, `dispatched_at`).

---

## 7. Checklist de Ejecución (*Inside-Out*)

1. **Etapa 1 — Dominio puro + Pruebas unitarias (`tests/unit/plant/`):**
   - [ ] Entidades y validadores puros: `OperatingRecipe` (`RF-018`), `OperatingShift` + generador de ventanas (`RF-019`), evaluador de desviaciones `AlertEvaluator` (`RF-022`), `ShiftStoppage` + cobertura de ventanas (`RF-023`) y `ConcentrateProductionLot` con recálculo por delta (`RF-024`).
   - [ ] Pruebas unitarias exactas con `decimal.ts` (bandas, `% malla -200`, consumo teórico de reactivos `kg`, alerta `ADVERTENCIA` vs. `CRITICA`, bloqueo de cierre con alerta `CRITICA` activa, recálculo $C_{\text{TMS}}$ de `100 TMH @ 8% → 92 TMS` a `@ 9% → 91 TMS` ajustando `-1 TMS` en almacén).
2. **Etapa 2 — Aplicación + Contratos + Dobles en memoria:**
   - [ ] Casos de uso de `RF-018` a `RF-024` + implementación de `PlantPeriodDataReaderPort` y `ConcentrateLotInventoryPort` + adaptador `N8nWebhookDispatcher` (`NotificationDispatcherPort`, `RF-039`).
   - [ ] Pruebas de aplicación con fakes de `MasterDataQueryPort`, `OperationalConfigReaderPort`, `BlendingAndStockpilePort`, `NotificationDispatcherPort`, `AuthorizationService`, `AuditWriter` y `PassThroughTransactionRunner` (incluyendo pruebas de no-rollback cuando falla n8n y pruebas negativas RBAC).
3. **Etapa 3 — Persistencia Prisma (`@@schema("plant")`) + Integración:**
   - [ ] Hacer `git pull origin main`, agregar modelos `@@schema("plant")` en `prisma/schema.prisma`, crear migración con `mes_migrator` y otorgar privilegios a `mes_app`.
   - [ ] Implementar adaptadores Prisma (con `SELECT ... FOR UPDATE` en `concentrate_warehouse_balances` y `concentrate_production_lots`) y pruebas de integración contra `metallurgical_mes_test` (`:5433`).
4. **Etapa 4 — Composition Root + Server Actions + UI (`/plant/*`):**
   - [ ] Crear `src/infrastructure/composition/plant.ts` y conectar `N8nWebhookDispatcher`.
   - [ ] Rutas Next.js en español: `/plant/recipes`, `/plant/shifts`, `/plant/shifts/[id]` (grilla bihoraria `RF-020`/`RF-021`, alertas `RF-022`, paradas/cierre `RF-023`, lotes concentrado `RF-024`).
   - [ ] Verificar `npm run test:unit`, `npm run test:integration`, `npm run typecheck`, `npm run lint`, `npm run build`.

---

## 8. Prompt de Arranque para el Agente de IA (Copiar y Pegar)

> Estás asignado exclusivamente a la **Caja 2 — Módulo 2 (`plant`)** y al adaptador n8n (`RF-039`) en la rama `feat/m2-plant` del proyecto `metallurgical_mes`.
> Lee primero `AGENTS.md`, `docs/PROJECT_STATUS.md`, `docs/module-packs/PACK-M2-PLANT.md` y los contratos en `src/contracts/` (`common.types.ts`, `master-data.contract.ts`, `configuration.contract.ts`, `reception.contract.ts`, `plant.contract.ts`, `notifications.contract.ts`).
> **Reglas estrictas:**
> 1. Trabaja solo dentro de la lista blanca de archivos de `PACK-M2-PLANT.md` §1. Prohibido editar `src/contracts/`, `src/shared/`, `src/modules/identity/` u otros módulos.
> 2. Respeta todas las prohibiciones de §2 (solo `% pasante malla -200 Tyler`, `1 turno = 1 circuito`, solo estados `ABIERTO`/`CERRADO`, solo alertas `ACTIVA`/`RESUELTA`, sin `EXC-15`/`EXC-16`, solo `PARADA` acotada al turno sin *bypass*, sin CSV/JSON ni banderas SCADA, cierre exclusivo de `PLANT_OPERATOR`).
> 3. Usa `src/shared/decimal.ts` para todo cálculo de masas, reactivos, porcentajes y deltas de almacén.
> 4. Comienza por **Etapa 1 (Dominio puro + pruebas unitarias en Vitest)** sin crear todavía migraciones Prisma ni UI. Presenta primero tu plan breve de archivos de dominio y pruebas para confirmación antes de editar.