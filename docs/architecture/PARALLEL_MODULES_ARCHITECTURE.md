# Arquitectura de Desarrollo en Paralelo — Fase 0 (Módulos M0–M4)

| Control documental | Valor |
|---|---|
| Identificador | MES-ARCH-PARALLEL-001 |
| Versión | 1.0 — Línea base de Fase 0 aprobada para desarrollo en paralelo |
| Fecha | 2026-12-21 |
| Ruta canónica | `docs/architecture/PARALLEL_MODULES_ARCHITECTURE.md` |
| Decisiones vinculantes | `DA-001` a `DA-009` (`docs/architecture/DECISIONS.md`) |

## 1. Propósito

Establecer la frontera exacta de módulos ("cajas cerradas"), los contratos compartidos (`src/contracts/`), las convenciones de persistencia multi-esquema y el registro oficial de depuración de requisitos funcionales respecto a `docs/context/PROJECT_ANALYSIS.md`, habilitando el desarrollo simultáneo de 4 integrantes (M1–M4) junto con la culminación de M0 (`M0.2` y `M0.3`).

## 2. Mapa de Cajas Cerradas y Propiedad de Recursos

Cada módulo posee un único esquema PostgreSQL (`@@schema`), una única carpeta bajo `src/modules/`, un archivo en `src/infrastructure/composition/` y una rama de rutas en `src/app/(authenticated)/`. Ningún módulo puede importar código interno ni tablas Prisma de otro módulo (`DA-002`, `DA-003`, `DA-004`).

| Caja | Módulo | RF cubiertos | Esquema BD (`@@schema`) | Código (`src/modules/...`) | Composición (`src/infrastructure/composition/...`) | Rutas Web (`src/app/(authenticated)/...`) |
|---|---|---|---|---|---|---|
| M0 | Base (en curso) | M0.1 (`RF-001`, `002`) + M0.2 (`RF-003` a `005`) + M0.3 (`RF-006`, `007`) | `identity`, `configuration`, `audit`, `master_data` | `identity/`, `configuration/`, `audit/`, `master-data/` | `identity.ts`, `configuration.ts`, `audit.ts`, `master-data.ts` | `/admin/*` |
| Caja 1 | M1 Recepción | `RF-009`, `RF-012`, `RF-015`, `RF-017` | `reception` | `reception/` | `reception.ts` | `/reception/*` |
| Caja 2 | M2 Planta | `RF-018` a `RF-024`, adaptador n8n (`RF-039`) | `plant` | `plant/` | `plant.ts` | `/plant/*` |
| Caja 3 | M3 Balance | `RF-025`, `RF-026`, `RF-028` a `RF-031`, Asistente IA (`RF-040`) | `balance` | `balance/` | `balance.ts` | `/balance/*` |
| Caja 4 | M4 Comercial | `RF-008` (`DA-004`), `RF-032` a `RF-037`, Exportador (`RF-038`) | `commercial` | `commercial/` | `commercial.ts` | `/commercial/*` |

## 3. Base Compartida Congelada en Fase 0

1. **Aritmética decimal exacta (`src/shared/decimal.ts`):** Se aprueba `decimal.js` como única librería matemática compartida (precisión 28, `ROUND_HALF_UP`). Todos los valores críticos cruzan `src/contracts/` como `DecimalString` (`string`). Prohibido usar aritmética flotante nativa (`number`) en masas, leyes, promedios ponderados, WLS o liquidaciones USD.
2. **Contratos entre cajas (`src/contracts/`):**
   - `common.types.ts`: tipos de dominio compartidos (`ProcessingRoute`, `ElementGradeValue`, `ActorAuditRef`, etc.).
   - `master-data.contract.ts` (Frontera A — implementa M0.2): consulta de minas, vehículos, choferes, elementos, minerales, reactivos, circuitos, *stockpiles*, espesadores y almacenes.
   - `configuration.contract.ts` (Frontera A — implementa M0.3): parámetros operativos y metalúrgico-contables (`RF-006`) y configuración de *webhooks* n8n.
   - `commercial.contract.ts` (Frontera B y E — implementa M4): contratos de suministro y acumulación de cuotas hacia M1 (`RF-008` por `DA-004`) y lectura opcional de leyes certificadas (`RF-032`) hacia M3 (`RF-026`).
   - `reception.contract.ts` (Frontera C — implementa M1): Orden de *Blending* Vigente y aplicación atómica por delta de alimentación a molienda (`RF-020` → `RF-015`).
   - `plant.contract.ts` (Frontera D y E — implementa M2): insumos consolidados de cierre de período hacia M3 (`RF-025`/`RF-026`), y gestión/recálculo atómico de $C_{\text{TMS}}$ y reservas de lotes de concentrado hacia M4 (`RF-032`/`RF-034`/`RF-035`).
   - `notifications.contract.ts` (Frontera F — `RF-039`): despacho *fire-and-log* de eventos críticos hacia n8n sin revertir transacciones de negocio (`EXC-33`).
3. **Permisos RBAC pre-registrados (`src/modules/identity/domain/permissions.ts`):** Todos los permisos de `M0.2` a `M4` y Bloque 6 quedan registrados en Fase 0 bajo los 8 roles oficiales (`DA-007`, `DA-008`), manteniendo a `SYSTEM_ADMIN` sin permisos transaccionales de negocio.

## 4. Registro Oficial de Depuración de Requisitos (Delta vs. `PROJECT_ANALYSIS.md`)

`docs/context/PROJECT_ANALYSIS.md` refleja el estado histórico de Actividades 1–8. Los cambios auditados y aprobados que rigen la implementación son obligatorios y tienen precedencia sobre dicho documento:

| Área / RF | Decisión aprobada en auditoría | Qué queda explícitamente FUERA de implementación |
|---|---|---|
| **M0 (`RF-005`)** | Se agrega sub-registro de **circuitos/líneas de procesamiento** (`FLOTACION`/`LIXIVIACION`) y se retiran tolvas del catálogo. | Tolvas de gruesos/finos como unidad de inventario; flag `incluir_en_delta_I` y tanques auxiliares. |
| **M0 (`RF-006`)** | Se conservan parámetros temporales, metalúrgico-contables (Gerencia) y seguridad/n8n (Admin). | Banderas técnicas de contingencia (`ALLOW_MANUAL_WEIGHT` y contingencia de planta). |
| **M1 (`RF-008`)** | Permanece en el módulo **`commercial`** conforme a `DA-004`, consumido por `reception` vía `SupplyContractPort`. | Modificación directa de contratos desde `reception`. |
| **M1 (`RF-009` a `RF-017`)** | Flujo simplificado a **4 RF en `reception`**: `RF-009` (ingreso + pesaje manual validado en un solo paso), `RF-012` (muestra + humedad + leyes de cabeza en formulario manual validado), `RF-015` (inventario ponderado en *stockpiles* productivos) y `RF-017` (simulador *what-if* y Orden de *Blending* Vigente). | **Baja / diferidos:** `RF-010` (tolvas), `RF-011` (doble pesaje/tique separado), `RF-013` (cola/versionado de re-ensayos), `RF-014` (cuarentenas de entrada), `RF-016` (*rehandling* y ajustes topográficos), importación CSV/JSON en laboratorio de entrada. |
| **M2 (`RF-018`)** | Receta operativa por circuito con versionado simple no retroactivo. | Campo dual de granulometría ($P_{80}$); se fija únicamente **`% pasante malla -200 Tyler`**. No incluye turbidez máxima de *overflow*. |
| **M2 (`RF-019`)** | Modelo **`1 turno = 1 circuito/línea activa`** (escalable a líneas paralelas en simultáneo) con solo **2 estados (`ABIERTO`, `CERRADO`)**. | Modelo Maestro–Detalle multi-circuito dentro de un mismo turno; estado intermedio `PENDIENTE_CIERRE`. |
| **M2 (`RF-020`)** | Captura manual validada cada 2 h + alimentación real $F_{\text{TMH}} \rightarrow F_{\text{TMS}}$ con descuento/reversión por delta en *stockpiles*; editable por `ACT-04` mientras el turno siga `ABIERTO`. | Bloqueo por telemetría SCADA; ajuste conciliado / *override* post-cierre por `ACT-06`. |
| **M2 (`RF-021`)** | Formulario manual único por ventana bihoraria (`% pasante malla -200` + colas obligatorias + control de concentrado opcional), editable por `ACT-05` mientras el turno siga `ABIERTO`. | Importación CSV/JSON; certificación parcial separada por sub-bloques; cola y versionado de re-ensayos. |
| **M2 (`RF-022`)** | Evaluación inmediata al guardar/editar `RF-020`/`RF-021`; **2 estados (`ACTIVA`, `RESUELTA`)**; despacho a n8n solo para severidad `CRITICA` ($< 5\text{ min}$). | Estados `ACUSADA` y `TRASPASADA_RELEVO`; alerta por reloj de ventana vencida (`EXC-16`); alerta de turbidez de rebose (`EXC-15`). |
| **M2 (`RF-023`)** | Tipo único **`PARADA`** acotada a la franja horaria del turno; cierre bloqueado ante cualquier alerta `CRITICA` en `ACTIVA`; cierre exclusivo de `ACT-04`. | `OPERACION_DEGRADADA_BYPASS`; división programada/no programada; continuidad automática de paradas entre turnos; cierre supletorio por `ACT-06`. |
| **M2 (`RF-024`)** | Captura manual por tanda (1 o 2 corrientes); editable por delta en turno `ABIERTO`; recálculo atómico de $C_{\text{TMS}}$ y almacén al certificar humedad en `RF-032` (bloqueado solo si el lote fue reservado/despachado). | Telemetría de balanza de concentrado; ajuste conciliado por `ACT-06`. |
| **M3 (`RF-025`)** | Cubicación geométrica manual validada únicamente sobre espesadores de corriente **`CONCENTRADO`**; ley `ESTIMADA` o `ENSAYO_UNDERFLOW` manual; editable por `ACT-06` antes de sellar en `RF-030`. | Método por `FACTOR_LLENADO`; alerta por antigüedad de ensayo; anulación/versionado de `CUB-ESP`; espesadores de relaves en $\Delta I$. |
| **M3 (`RF-026` + `RF-027`)** | **Fusión en un único `RF-026`** (pre-cierre + *snapshot* + Balance Preliminar real y teórico 2/3 productos); $T_{\text{TMS}}$ siempre por diferencia de masa seca; ley certificada de `RF-032` priorizada si existe sin bloquear cierre por M4. | **Baja formal de `RF-027`**; cola de solicitudes de re-ensayo en `EXC-18`; referencias a `RF-016`/topografía; doble vía de colas medidas. |
| **M3 (`RF-028`)** | Motor WLS iterativo (2 y 3 productos) con $\sigma_j$ de solo lectura desde `RF-006`, $T_{\text{TMS}}$ libre, matriz de residuos $z_j$ y estado único **`BALANCE_RECONCILIADO`**. | Estados dedicados `NO_APLICA_PARADA_TOTAL` y `RECONCILIACION_FALLIDA`. |
| **M3 (`RF-029`)** | Auditoría bilateral ($|D_{\%,i}| \le 2\%$), bloqueo `BLOQUEADO_EXC17`, alerta crítica a n8n y **Justificación Técnica estructurada** para elevación excepcional a `RF-030`. | Gestor de archivos adjuntos y sub-módulo de planes de acción con responsables asignados. |
| **M3 (`RF-030`, `RF-031`)** | Se conservan íntegros (alineando referencias de `RF-030` hacia `RF-026` y «Justificación Técnica `EXC-17`»). | Reapertura destructiva con recálculo en cascada. |

## 5. Protocolo Anti-Colisión en Git y Prisma

1. **Ramas fijas:** Cada integrante trabaja en su rama (`feat/m0-masterdata-config`, `feat/m1-reception`, `feat/m2-plant`, `feat/m3-balance`, `feat/m4-commercial`) creada desde `main` tras fusionar Fase 0.
2. **Desarrollo *inside-out*:** Todo módulo comienza en `domain/` + `application/` + `tests/unit/` usando dobles en memoria de los contratos de `src/contracts/`. Así nadie queda bloqueado por M0 ni por módulos vecinos.
3. **Migraciones Prisma (`DA-009`):** Un módulo solo edita `prisma/schema.prisma` cuando entra a su etapa de persistencia real, agregando modelos **exclusivamente en su propio `@@schema`**. Antes de crear su migración hace `git pull origin main`, sube un PR pequeño solo con el esquema/migración y, tras el *merge*, el resto hace `git pull` + `npm run db:generate`.
4. **Prohibición de modificar `src/contracts/` sin acuerdo:** Cualquier cambio de firma en `src/contracts/` requiere aprobación del responsable humano y aviso inmediato a todos los módulos consumidores.