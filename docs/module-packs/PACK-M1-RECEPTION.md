# PACK-M1-RECEPTION — Paquete de Desarrollo Cerrado (Módulo 1: Recepción, Laboratorio de Entrada, Stockpiles y Blending)

| Campo | Valor |
|---|---|
| Caja / Módulo | Caja 1 — Módulo 1 (`reception`) |
| Rama Git asignada | `feat/m1-reception` (creada desde `main` tras Fase 0) |
| Esquema PostgreSQL | `@@schema("reception")` |
| Requisitos Funcionales | `RF-009`, `RF-012`, `RF-015`, `RF-017` |
| Nota `DA-004` | `RF-008` (Contratos de suministro) pertenece a **`commercial`** (M4). Este módulo solo lo consulta y acumula cuotas vía `SupplyContractPort`. |
| Precedencia | Este paquete prevalece sobre `docs/context/PROJECT_ANALYSIS.md`. |

---

## 1. Frontera de Archivos (Lista Blanca y Prohibiciones)

### Archivos que SÍ puedes crear/editar
- `src/modules/reception/**` (`domain/`, `application/`, `ports/`, `adapters/`)
- `src/infrastructure/composition/reception.ts`
- `src/app/(authenticated)/reception/**` (Server Components, `_components/`, `_actions/`)
- `tests/unit/reception/**`, `tests/integration/reception/**`, `tests/e2e/reception/**`
- `prisma/schema.prisma` (SOLO modelos con `@@schema("reception")` al entrar en Etapa 3, tras `git pull origin main`) y su migración propia en `prisma/migrations/`

### Archivos PROHIBIDOS (no editar sin PR consensuado)
- `src/contracts/**`
- `src/shared/**`
- `src/modules/identity/**`, `src/modules/configuration/**`, `src/modules/audit/**`, `src/modules/master-data/**`
- `src/modules/plant/**`, `src/modules/balance/**`, `src/modules/commercial/**`
- `package.json`

---

## 2. Explícitamente PROHIBIDO Implementar (Recortes de Auditoría)

No implementar ninguno de estos elementos aunque aparezcan en `docs/context/PROJECT_ANALYSIS.md`:
- **NO** implementar `RF-008` (CRUD de contratos de suministro; pertenece a `commercial`).
- **NO** implementar `RF-010` (tolvas de gruesos/finos como inventario, reservas en tránsito, alerta `EXC-08`, reasignación por radio).
- **NO** implementar `RF-011` separado (doble pesaje en dos pasos con estado `EN_PLANTA`, generación de tiques PDF/QR ni anulación de tiques por Gerencia).
- **NO** implementar `RF-013` ni `RF-014` (estado intermedio `EN_ANALISIS`, inspección de bolsa rota `EXC-04`, cola o versionado de re-ensayos, cuarentenas de entrada `EN_CUARENTENA` ni *override* gerencial).
- **NO** implementar `RF-016` (*rehandling* entre pilas ni ajustes por topografía).
- **NO** implementar importación CSV/JSON en laboratorio de entrada ni banderas SCADA/`ALLOW_MANUAL_WEIGHT`.
- **NO** usar `number` de JavaScript para cálculos de masas, leyes, humedad o promedios ponderados: usar exclusivamente `src/shared/decimal.ts`.

---

## 3. Permisos RBAC Asignados (`src/modules/identity/domain/permissions.ts`)

| Permiso | Rol(es) autorizados | Uso en M1 |
|---|---|---|
| `reception.weighbridge.record` | `WEIGHBRIDGE_OPERATOR` | Registrar ingreso/pesaje consolidado o rechazo (`RF-009`) |
| `reception.lab.certify` | `LAB_CHEMIST` | Certificar humedad, leyes e impurezas en un paso (`RF-012`) |
| `reception.stockpiles.stack` | `PLANT_OPERATOR`, `METALLURGIST` | Apilar lote `CERTIFICADO` en *stockpile* compatible (`RF-015`) |
| `reception.stockpiles.read` | `WEIGHBRIDGE_OPERATOR`, `LAB_CHEMIST`, `PLANT_OPERATOR`, `METALLURGIST`, `OPERATIONS_MANAGER` | Consultar bandejas de lotes y saldos ponderados de pilas |
| `reception.blending.manage` | `METALLURGIST` | Simular *What-If* y emitir Orden de *Blending* Vigente (`RF-017`) |

*Regla de seguridad:* Toda operación mutante valida sesión y permiso en servidor mediante `AuthorizationService`, registra trazabilidad mediante `AuditWriter` dentro de `TransactionRunner` y jamás construye el actor desde `FormData`.

---

## 4. Contratos entre Cajas (`src/contracts/`)

### Puertos que CONSUME M1 (crear fakes en memoria en `tests/unit/reception/fakes/`)
1. `MasterDataQueryPort` (`src/contracts/master-data.contract.ts`): minas, vehículos con tara histórica/capacidad, choferes, elementos químicos, tipos de mineral (ruta `FLOTACION`/`LIXIVIACION`) y *stockpiles*.
2. `OperationalConfigReaderPort` (`src/contracts/configuration.contract.ts`): tolerancia `irregularTareTolerancePct` (`EXC-02`) y `gradeDiscrepancyTolerancePct` (`EXC-06`).
3. `SupplyContractPort` (`src/contracts/commercial.contract.ts`): consultar contrato vigente (`findContractForReception`, `listActiveContractsByMine`) y acumular TMS certificadas atómicamente (`accumulateDeliveredTms`).
4. Puertos existentes de infraestructura/M0.1: `AuthorizationService`, `AuditWriter`, `TransactionRunner`, `Clock`.

### Puerto que IMPLEMENTA y EXPONE M1 (`src/contracts/reception.contract.ts`)
- **`BlendingAndStockpilePort`** (consumido por M2 `plant` en `RF-019` y `RF-020`):
  - `findActiveBlendingOrderByRoute(route)`
  - `findBlendingOrderById(blendingOrderId)`
  - `applyMillFeedDelta(cmd)`: dentro de `TransactionRunner`, revierte el descuento proporcional de `previousFeedTms` y aplica el descuento proporcional de `newFeedTms` sobre cada *stockpile* origen según `proportionPct / 100`. Bloquea cualquier saldo negativo devolviendo `{ ok: false, code: "INSUFFICIENT_STOCKPILE_BALANCE", insufficientStockpileIds, message }` (`EXC-11`). Recalcula el saldo disponible sin alterar las leyes ponderadas de la pila (consumir masa homogénea mantiene la ley de la pila).

---

## 5. Especificación Funcional Depurada de M1

### Flujo de estados de un Lote de Recepción
```text
[RF-009 Báscula]
  ├── Incumplimiento/seguridad ──► RECHAZADO (con causa obligatoria)
  └── Pesaje válido ─────────────► PENDIENTE_LAB (TMH + código MUE-XXX, stockpile_id = NULL)
                                        │
[RF-012 Lab. Entrada]                   ▼
                                   CERTIFICADO (inmutable; TMS + metal teórico + descuenta RF-008)
                                        │
[RF-015 Apilamiento]                    ▼
                                   APILADO (inmutable; vinculado a Stockpile + recalcula leyes ponderadas)