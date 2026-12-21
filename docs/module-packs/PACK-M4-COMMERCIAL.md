# PACK-M4-COMMERCIAL — Paquete de Desarrollo Cerrado (Módulo 4: Contratos de Suministro, Certificación, Smelter Terms, Despacho, Valorización y Reportes)

| Campo | Valor |
|---|---|
| Caja / Módulo | Caja 4 — Módulo 4 (`commercial`) + Reportes y Exportación (`RF-038`) |
| Rama Git asignada | `feat/m4-commercial` (creada desde `main` tras Fase 0) |
| Esquema PostgreSQL | `@@schema("commercial")` |
| Requisitos Funcionales | `RF-008` *(por `DA-004`)*, `RF-032`, `RF-033`, `RF-034`, `RF-035`, `RF-036`, `RF-037` *(Should)*, `RF-038` |
| Precedencia | Este paquete prevalece sobre `docs/context/PROJECT_ANALYSIS.md`. |

---

## 1. Frontera de Archivos (Lista Blanca y Prohibiciones)

### Archivos que SÍ puedes crear/editar
- `src/modules/commercial/**` (`domain/`, `ports/`, `application/`, `adapters/outbound/`)
- `src/infrastructure/composition/commercial.ts`
- `src/app/(authenticated)/commercial/**` (`supply-contracts/`, `certification/`, `smelter-contracts/`, `blending/`, `dispatches/`)
- `src/app/(authenticated)/reports/**` (`RF-038` tableros y exportador PDF/CSV/JSON)
- *(Solo si descarga binaria PDF/CSV/JSON lo exige según `REPOSITORY_LAYOUT.md` §5)*: un Route Handler GET de solo lectura bajo `src/app/api/reports/export/route.ts` con verificación estricta de sesión y permiso `reports.export`.
- `tests/unit/commercial/**`
- `tests/integration/commercial-*.integration.test.ts` (plano, estándar de `REPOSITORY_LAYOUT.md`)
- `tests/e2e/commercial-*.spec.ts` (plano, estándar de `REPOSITORY_LAYOUT.md`)
- `prisma/schema.prisma` (SOLO modelos con `@@schema("commercial")` al entrar en Etapa 3, tras `git pull origin main`) y su migración propia en `prisma/migrations/`

### Archivos PROHIBIDOS (no editar sin PR consensuado)
- `src/contracts/**`, `src/shared/**`, `package.json`
- `src/modules/identity/**`, `src/modules/configuration/**`, `src/modules/audit/**`, `src/modules/master-data/**`
- `src/modules/reception/**`, `src/modules/plant/**`, `src/modules/balance/**`

---

## 2. Explícitamente PROHIBIDO Implementar (Recortes y Frontera MES)

No implementar ninguno de estos elementos aunque aparezcan en `docs/context/PROJECT_ANALYSIS.md`:
- **NO** implementar doble pesaje de salida ni multi-camión por `WEIGHBRIDGE_OPERATOR` en `RF-035`: el despacho se confirma en **un solo paso por `COMMERCIAL_OFFICER` (`1 lote comercial = 1 despacho`)**.
- **NO** implementar anulación post-despacho en `RF-035` (cualquier ajuste o cancelación ocurre antes en `RF-034`).
- **NO** implementar portales B2B para minas (`EXT-01`) o fundiciones (`EXT-02`), conectores bursátiles en tiempo real (LME/LBMA), *price participation* ni coberturas (*hedging*).
- **NO** implementar facturación fiscal/tributaria, asientos contables ERP, cobranza, pagos bancarios, aduanas ni rastreo GPS.
- **NO** implementar optimizador autónomo de programación lineal en `RF-034` (solo simulador interactivo *What-If*) ni constructor BI *drag-and-drop* en `RF-038`.
- **NO** modificar directamente tablas de `plant` para actualizar $C_{\text{TMS}}$ o reservas de almacén: invocar siempre `ConcentrateLotInventoryPort`.
- **NO** usar aritmética flotante nativa (`number`): usar exclusivamente `src/shared/decimal.ts`.

---

## 3. Permisos RBAC Asignados (`src/modules/identity/domain/permissions.ts`)

| Permiso | Rol(es) autorizados | Uso en M4 |
|---|---|---|
| `commercial.supplyContracts.manage` | `COMMERCIAL_OFFICER` | Crear/editar/suspender contratos de suministro (`RF-008`) |
| `commercial.supplyContracts.read` | `COMMERCIAL_OFFICER`, `WEIGHBRIDGE_OPERATOR`, `LAB_CHEMIST`, `METALLURGIST`, `OPERATIONS_MANAGER` | Consultar contratos de suministro y saldo de cuotas |
| `commercial.quality.certify` | `QUALITY_ANALYST` | Certificar humedad oficial, leyes, cuarentena `EXC-20` y liberar lotes (`RF-032`) |
| `commercial.sales.manage` | `COMMERCIAL_OFFICER` | Fundiciones, *Smelter Terms*, cotizaciones (`RF-033`), *blending* (`RF-034`), despacho (`RF-035`), valorización (`RF-036`/`RF-037`) |
| `commercial.read` | `COMMERCIAL_OFFICER`, `QUALITY_ANALYST`, `METALLURGIST`, `OPERATIONS_MANAGER` | Consultar certificados, contratos, despachos y valorizaciones |
| `reports.export` | `OPERATIONS_MANAGER`, `METALLURGIST`, `COMMERCIAL_OFFICER` | Consultar tableros KPI y exportar PDF/CSV/JSON (`RF-038`, filtrado por rol) |

---

## 4. Contratos entre Cajas (`src/contracts/`)

### Puertos que CONSUME M4 (crear fakes en memoria en `tests/unit/commercial/fakes/`)
1. `MasterDataQueryPort` (`src/contracts/master-data.contract.ts`): minas activas (`RF-003`), elementos químicos y tipos de mineral (`RF-004`), almacenes (`RF-005`).
2. `OperationalConfigReaderPort` (`src/contracts/configuration.contract.ts`): `defaultConcentrateMaxMoisturePct` (`EXC-20`, base `9.00`).
3. `ConcentrateLotInventoryPort` (`src/contracts/plant.contract.ts`):
   - `listLotsPendingCertification()`, `listReleasedLotsWithAvailableBalance()`, `findProductionLotById(id)`.
   - `recalculateLotTmsOnCertification(cmd)` en `RF-032` (recalcula $C_{\text{TMS}}$ y saldo de almacén por delta en M2).
   - `reserveConcentrateTms` / `releaseReservedConcentrateTms` en `RF-034`.
   - `consumeReservedConcentrateOnDispatch` en `RF-035` (descuenta lo despachado y libera remanente reservado).
4. `NotificationDispatcherPort` (`src/contracts/notifications.contract.ts`): evento `COMMERCIAL_QUARANTINE_EXC20` al activar cuarentena por humedad en `RF-032`.
5. Puertos existentes: `AuthorizationService`, `AuditWriter`, `TransactionRunner`, `Clock`.

### Puertos que IMPLEMENTA y EXPONE M4 (`src/contracts/commercial.contract.ts`)
1. **`SupplyContractPort`** (consumido por M1 `reception` conforme a `DA-004`):
   - `findContractForReception(contractId)` y `listActiveContractsByMine(mineId, atDate)`.
   - `accumulateDeliveredTms(cmd)`: dentro de `TransactionRunner` (con `SELECT ... FOR UPDATE` sobre el contrato), suma `deltaTms` a `accumulatedTms`, recalcula `remainingQuotaTms`, pasa automáticamente a estado `CERRADO` cuando `remainingQuotaTms <= 0` y devuelve `quotaReachedWarning`.
2. **`CertifiedConcentrateGradeReaderPort`** (consumido opcionalmente por M3 `balance` en `RF-026`):
   - `findCertifiedGradesByProductionLotIds(lotIds)`: devuelve las leyes comerciales oficiales certificadas en `RF-032` para los lotes que ya cuenten con certificado.

---

## 5. Especificación Funcional y Matemática Depurada de M4

### RF-008 — Contratos de Suministro de Mineral (`DA-004`)
- **Actor:** `COMMERCIAL_OFFICER` (`commercial.supplyContracts.manage`).
- **Alcance:** múltiples contratos `VIGENTE` simultáneos por mina activa (`RF-003`), código único, fechas `validUntil > validFrom` (pasa a `VENCIDO` automáticamente al expirar), cuota obligatoria `contractedQuotaTms > 0` con saldo descontable (cierre automático a `CERRADO` en `0` TMS), tipos de mineral activos (`RF-004`) y parámetros de calidad por mineral (ley esperada, humedad máxima e impurezas como referencia para alertas en M1 `RF-012`).
- **Protección histórica:** no borrado físico si tiene lotes asociados; prohibido reducir cuota por debajo de `accumulatedTms`; motivo obligatorio en edición/suspensión; cambios de calidad solo hacia futuro.

### RF-032 — Certificación Analítica Comercial, Humedad (`EXC-20`) y Liberación
- **Actor:** `QUALITY_ANALYST` (`commercial.quality.certify`).
- **Flujo:** selecciona lote en `PENDIENTE_CERTIFICACION` (o en `EN_CUARENTENA_COMERCIAL` tras re-acondicionamiento/secado) desde `ConcentrateLotInventoryPort`. Captura `sampleCode`, `certifiedMoisturePct` (`[0, 100)`), leyes definitivas de metales valiosos e impurezas (`RF-004`, no negativas, suma `% <= 100%`) y retención manual opcional.
- **Reglas (`TransactionRunner`):**
  - Invoca `concentrateLotInventoryPort.recalculateLotTmsOnCertification(...)` (rechaza si el lote ya fue reservado o despachado).
  - Si `certifiedMoisturePct > defaultConcentrateMaxMoisturePct` (base `9%`) o hay retención manual de calidad: activa `EXC-20`, estado `EN_CUARENTENA_COMERCIAL` y despacha `COMMERCIAL_QUARANTINE_EXC20` a n8n (no bloqueante).
  - Si cumple: emite certificado inmutable `CERT-PROD-YYYYMMDD-XXX`, estado `LIBERADO_PARA_VENTA`, calcula metal fino certificado (`RN-05`) y agrega bandera informativa `ALTA_IMPUREZA_REQUIERE_BLENDING` si alguna impureza supera umbral referencial.

### RF-033 — Fundiciones Compradoras, Contratos *Smelter Terms* y Cotizaciones
- **Actor:** `COMMERCIAL_OFFICER` (`commercial.sales.manage`).
- **Entidades:**
  1. **Fundiciones (`EXT-02`):** código único, razón social, país/destino, notas, estado (`ACTIVO` | `INACTIVO`).
  2. **Contratos de venta (*Smelter Terms*):** código, versión, fundición activa, producto/metal principal, moneda (`USD`), vigencia (auto `VENCIDO`), cuota referencial opcional, `provisionalPaymentPct` (`(0, 100]`), reglas de metal pagable (`payablePct`, `minUnitDeduction`, `minPayableGrade`), maquilas (`tcPerTms`, `rcPerPayableUnit`, `fixedChargesPerTms`), `maxMoisturePct`, escalas de penalidad por impureza (`franchise`, `stepIncrement > 0`, `penaltyPerStep`, `rejectionLimit > franchise`) y tolerancias destino (`weightTolerancePct`, `splittingLimits`). Versionado inmutable (`RN-09`) cuando tiene lotes asociados.
  3. **Cotizaciones de mercado (`LME`/`LBMA`/`COMEX`):** elemento activo, fecha/período, precio `> 0`, unidad (`USD/t` | `USD/lb` | `USD/oz_troy`), fuente.

### RF-034 — Simulación de *Blending* Comercial, Reserva y Orden de Carga
- **Actor:** `COMMERCIAL_OFFICER` (`commercial.sales.manage`).
- **Simulador *What-If*:** solo lotes `LIBERADO_PARA_VENTA` con `availableDryTonnageTms > 0` compatibles con el contrato `VIGENTE` elegido. Calcula en vivo TMS total, TMH referencial y leyes/humedad/impurezas ponderadas por TMS (`calculateMassWeightedAverage`).
- **Compuertas:** bloqueo duro ante humedad > `maxMoisturePct` (`EXC-20`), impureza > `rejectionLimit` (`EXC-21`), asignación > disponible o > cuota contractual; advertencia no bloqueante si supera `franchise`.
- **Confirmación atómica:** crea `LOT-DESP-YYYYMMDD-XXX` fijando la versión exacta del contrato, invoca `concentrateLotInventoryPort.reserveConcentrateTms(...)` y emite estado `AUTORIZADA_PARA_DESPACHO`. Editable o cancelable (invocando `releaseReservedConcentrateTms`) solo antes de `RF-035`.

### RF-035 — Confirmación Simplificada de Despacho (1 Paso)
- **Actor:** `COMMERCIAL_OFFICER` (`commercial.sales.manage`).
- **Flujo:** sobre un lote `AUTORIZADA_PARA_DESPACHO`, registra referencia logística básica (transporte/guía, precinto/contenedor, notas) y confirma `dispatchedTms > 0` (por defecto igual a las TMS programadas; si se ajusta, recalcula TMH con la humedad ponderada sin superar saldo disponible).
- **Confirmación atómica:** invoca `concentrateLotInventoryPort.consumeReservedConcentrateOnDispatch(...)`, cambia estado a `DESPACHADO` (inmutable, `RN-09`) y emite comprobante `DESP-YYYYMMDD-XXX` consultable/imprimible.

### RF-036 — Valorización Comercial Provisional bajo *Smelter Terms*
- **Actor:** `COMMERCIAL_OFFICER` (`commercial.sales.manage`), sobre lote `DESPACHADO`.
- **Constantes exactas de conversión (`decimal.ts`):**
  - `1 t = 2204.62262185 lb`
  - `1 kg = 32.1507465686 oz_troy` (equivalente a `1 oz_troy = 31.1034768 g`)
- **Motor *Smelter Terms* (`RN-19` a `RN-23`):**
  1. **Metal contenido y pagable (`RN-19`):** si ley < `minPayableGrade`, pagable = `0`; en otro caso `payableGrade = min(grade * payablePct / 100, max(0, grade - minUnitDeduction))` (aplica la deducción más restrictiva; garantiza $M_{\text{pagable}} \le M_{\text{contenido}}$).
  2. **Valor bruto (`RN-20`):** $\sum (M_{\text{pagable},i} \times \text{Cotización}_i)$ convirtiendo unidades exactas.
  3. **Maquilas (`RN-21`):** $\text{TC}_{\text{total}} = \text{TMS} \times \text{tcPerTms}$, $\text{RC}_{\text{total}} = \sum (M_{\text{pagable},i} \times \text{rc}_i)$, más cargos fijos por TMS.
  4. **Penalidades (`RN-22`):** por cada impureza donde `grade > franchise`: $\text{Penalidad} = \frac{\text{grade} - \text{franchise}}{\text{stepIncrement}} \times \text{penaltyPerStep} \times \text{TMS}$.
  5. **Valor neto e importe provisional (`RN-23`):** $\text{Neto} = \text{Bruto} - \text{TC} - \text{RC} - \text{Fijos} - \text{Penalidades}$ (alertar si $\le 0$); $\text{Provisional} = \text{Neto} \times \frac{\text{provisionalPaymentPct}}{100}$.
- **Salida:** snapshot inmutable `VAL-PROV-YYYYMMDD-XXX`, estado `VALORIZACION_PROVISIONAL_EMITIDA`, exportable PDF/CSV/JSON. Permite anular con motivo obligatorio y re-emitir versión numerada únicamente antes de `RF-037`.

### RF-037 — Conciliación en Destino y Valorización Definitiva *(Prioridad Should)*
- **Actor:** `COMMERCIAL_OFFICER`, sobre `VALORIZACION_PROVISIONAL_EMITIDA`.
- Registra TMS/humedad/leyes reportadas por fundición + cotización final + referencia documental; compara contra planta: dispara `EXC-22` (peso) o `EXC-23` (*splitting limit*) → `EN_CONCILIACION_COMERCIAL` exigiendo valores finales acordados + justificación documental.
- Re-ejecuta el mismo motor de `RF-036`, calcula `finalAdjustment = netFinal - provisionalAmount`, emite `VAL-DEF-YYYYMMDD-XXX` inmutable y cierra en `VALORIZACION_COMERCIAL_CERRADA` (exportable PDF/CSV/JSON).

### RF-038 — Tableros KPI y Exportación Oficial PDF/CSV/JSON
- **Actores:** `OPERATIONS_MANAGER` (global), `METALLURGIST` (operativo-metalúrgico), `COMMERCIAL_OFFICER` (comercial) (`reports.export`).
- Reportes estandarizados por turno, día y mes distinguiendo datos provisionales vs. certificados (y mostrando Original / Ajustes `RF-031` / Neto cuando aplique), exportables en PDF, CSV y JSON con trazabilidad en `AuditLog`.

---

## 6. Modelo Candidato en PostgreSQL (`@@schema("commercial")`)

- `supply_contracts` y `supply_contract_quality_specs` (`RF-008`): código, `mine_id`, vigencia, `contracted_quota_tms`, `accumulated_tms`, `status`, especificaciones por `mineral_type_id`.
- `concentrate_commercial_certificates` (`RF-032`): `code` (`CERT-PROD-...`), `production_lot_id`, `version`, `sample_code`, `certified_moisture_pct`, `certified_tms`, `grades_json`, `status`, `high_impurity_flag`, `hold_reason`, `certified_by`, `certified_at`.
- `smelters` (`RF-033`), `sales_contracts` + `sales_contract_metal_rules` + `sales_contract_penalty_scales`, `market_quotes`.
- `dispatch_lots` y `dispatch_lot_allocations` (`RF-034`, `RF-035`): `code` (`LOT-DESP-...`), `sales_contract_id`, `sales_contract_version`, `status` (`AUTORIZADA_PARA_DESPACHO` | `CANCELADA` | `DESPACHADO` | `VALORIZACION_PROVISIONAL_EMITIDA` | `EN_CONCILIACION_COMERCIAL` | `VALORIZACION_COMERCIAL_CERRADA`), `programmed_tms`, `dispatched_tms`, `dispatched_tmh`, `weighted_moisture_pct`, `weighted_grades_json`, `dispatch_voucher_code` (`DESP-...`), `transport_ref`, `seal_ref`, `dispatched_at`, y desglose por `production_lot_id`.
- `commercial_valuations` (`RF-036`, `RF-037`): `code` (`VAL-PROV-...` / `VAL-DEF-...`), `dispatch_lot_id`, `valuation_type` (`PROVISIONAL` | `DEFINITIVA`), `version`, `status` (`VIGENTE` | `ANULADA`), `snapshot_inputs_json`, `breakdown_json`, `gross_value_usd`, `total_tc_rc_usd`, `total_penalties_usd`, `net_payable_usd`, `liquidated_amount_usd`, `final_adjustment_usd`, `destination_reconciliation_json`, `issued_by`, `issued_at`.

---

## 7. Checklist de Ejecución (*Inside-Out*)

1. **Etapa 1 — Dominio puro + Pruebas unitarias (`tests/unit/commercial/`):**
   - [ ] `SupplyContract` (`RF-008`: saldo descontable y cierre automático a `0` TMS).
   - [ ] Evaluador de certificación comercial (`RF-032`: `EXC-20`, bandera impurezas, suma `% <= 100`).
   - [ ] Simulador *blending* comercial (`RF-034`: promedio ponderado, `EXC-20`, `EXC-21`, advertencia *franchise*).
   - [ ] Motor *Smelter Terms* (`RF-036`/`RF-037`: pruebas exactas con `decimal.ts` para Cu `%` en `USD/lb`, Au `g/t` en `USD/oz_troy`, deducción más restrictiva, TC/RC, penalidades As/Hg, provisional `90%` y ajuste final).
2. **Etapa 2 — Aplicación + Contratos + Dobles en memoria:**
   - [ ] Casos de uso `RF-008`, `RF-032` a `RF-037` + `SupplyContractPort` + `CertifiedConcentrateGradeReaderPort` + servicio de exportación `RF-038`.
   - [ ] Pruebas con fakes de `MasterDataQueryPort`, `OperationalConfigReaderPort`, `ConcentrateLotInventoryPort`, `NotificationDispatcherPort` y pruebas negativas RBAC.
3. **Etapa 3 — Persistencia Prisma (`@@schema("commercial")`) + Integración:**
   - [ ] `git pull origin main`, agregar modelos `@@schema("commercial")` en `prisma/schema.prisma`, crear migración con `mes_migrator` y privilegios `mes_app`.
   - [ ] Repositorios Prisma (`SELECT ... FOR UPDATE` en `accumulateDeliveredTms` y `dispatch_lots`) y `tests/integration/commercial-persistence.integration.test.ts` contra `:5433`.
4. **Etapa 4 — Composition Root + Server Actions + UI (`/commercial/*` y `/reports`):**
   - [ ] Crear `src/infrastructure/composition/commercial.ts`.
   - [ ] Rutas Next.js en español: `/commercial/supply-contracts`, `/commercial/certification`, `/commercial/smelter-contracts`, `/commercial/blending`, `/commercial/dispatches`, `/reports`.
   - [ ] Verificar `npm run test:unit`, `npm run test:integration`, `npm run typecheck`, `npm run lint`, `npm run build`.

---

## 8. Prompt de Arranque para el Agente de IA (Copiar y Pegar)

> Estás asignado exclusivamente a la **Caja 4 — Módulo 4 (`commercial`)** (incluyendo `RF-008` por `DA-004` y reportes `RF-038`) en la rama `feat/m4-commercial` del proyecto `metallurgical_mes`.
> Lee primero `AGENTS.md`, `docs/PROJECT_STATUS.md`, `docs/architecture/REPOSITORY_LAYOUT.md`, `docs/module-packs/PACK-M4-COMMERCIAL.md` y los contratos en `src/contracts/` (`common.types.ts`, `master-data.contract.ts`, `configuration.contract.ts`, `plant.contract.ts`, `commercial.contract.ts`, `notifications.contract.ts`).
> **Reglas estrictas:**
> 1. Trabaja solo dentro de la lista blanca de archivos de `PACK-M4-COMMERCIAL.md` §1 y sigue estrictamente `REPOSITORY_LAYOUT.md`. Prohibido editar `src/contracts/`, `src/shared/`, `src/modules/identity/` u otros módulos.
> 2. Respeta todas las prohibiciones de §2 (despacho en 1 paso por `COMMERCIAL_OFFICER`, sin doble pesaje de salida, sin portales externos, sin facturación fiscal/ERP, sin tocar tablas de `plant` directamente).
> 3. Usa `src/shared/decimal.ts` para toda matemática de *Smelter Terms*, conversiones `t`/`lb`/`oz_troy`, promedios ponderados y cuotas.
> 4. Comienza por **Etapa 1 (Dominio puro + pruebas unitarias en Vitest, priorizando el motor `SmelterTerms` y `SupplyContract`)** sin crear todavía migraciones Prisma ni UI. Presenta primero tu plan breve de archivos de dominio y pruebas para confirmación antes de editar.