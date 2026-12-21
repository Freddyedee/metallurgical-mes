# PACK-M3-BALANCE — Paquete de Desarrollo Cerrado (Módulo 3: Balance Metalúrgico, Reconciliación WLS, Sellado y Asistente IA)

| Campo | Valor |
|---|---|
| Caja / Módulo | Caja 3 — Módulo 3 (`balance`) + Asistente IA (`RF-040`) |
| Rama Git asignada | `feat/m3-balance` (creada desde `main` tras Fase 0) |
| Esquema PostgreSQL | `@@schema("balance")` |
| Requisitos Funcionales | `RF-025`, `RF-026` *(fusiona RF-027)*, `RF-028`, `RF-029`, `RF-030`, `RF-031` *(prioridad Should/Could)*, `RF-040` |
| Precedencia | Este paquete prevalece sobre `docs/context/PROJECT_ANALYSIS.md`. |

---

## 1. Frontera de Archivos (Lista Blanca y Prohibiciones)

### Archivos que SÍ puedes crear/editar
- `src/modules/balance/**` (`domain/`, `ports/`, `application/`, `adapters/outbound/`)
- `src/infrastructure/integrations/ai/**` (adaptador consultivo LLM para `RF-040`)
- `src/infrastructure/composition/balance.ts`
- `src/app/(authenticated)/balance/**` (`holdup/`, `closures/`, `closures/[id]/`, `assistant/`)
- `tests/unit/balance/**`
- `tests/integration/balance-*.integration.test.ts` (plano, estándar de `REPOSITORY_LAYOUT.md`)
- `tests/e2e/balance-*.spec.ts` (plano, estándar de `REPOSITORY_LAYOUT.md`)
- `prisma/schema.prisma` (SOLO modelos con `@@schema("balance")` al entrar en Etapa 3, tras `git pull origin main`) y su migración propia en `prisma/migrations/`

### Archivos PROHIBIDOS (no editar sin PR consensuado)
- `src/contracts/**`, `src/shared/**`, `package.json`
- `src/modules/identity/**`, `src/modules/configuration/**`, `src/modules/audit/**`, `src/modules/master-data/**`
- `src/modules/reception/**`, `src/modules/plant/**`, `src/modules/commercial/**`

---

## 2. Explícitamente PROHIBIDO Implementar (Recortes de Auditoría)

No implementar ninguno de estos elementos aunque aparezcan en `docs/context/PROJECT_ANALYSIS.md`:
- **NO** implementar `RF-027` como paso o estado separado: el pre-cierre, *snapshot* y balance preliminar viven unificados en **`RF-026`**.
- **NO** usar `incluir_en_delta_I`, espesadores de relaves ni tanques auxiliares en `RF-025`: cubicar únicamente espesadores de corriente **`CONCENTRADO`** de `RF-005`.
- **NO** implementar método `FACTOR_LLENADO`, alertas por antigüedad de ensayo de *underflow* ni flujo de anulación/versionado de `CUB-ESP` en `RF-025`.
- **NO** implementar cola de solicitudes de re-ensayo en `EXC-18`, referencias a `RF-016`/topografía ni doble vía de masa de colas medidas ($T_{\text{TMS}}$ se calcula siempre por diferencia de masa seca).
- **NO** bloquear cierres mensuales por falta de certificación comercial en `RF-032` (priorizar `RF-032` si existe; si no, usar ley de control de `RF-021` marcada `PROVISIONAL`).
- **NO** crear estados `NO_APLICA_PARADA_TOTAL` ni `RECONCILIACION_FALLIDA` en `RF-028` (solo `BALANCE_RECONCILIADO`).
- **NO** implementar gestor de archivos adjuntos ni sub-módulo de planes de acción con responsables en `RF-029` (solo Justificación Técnica estructurada).
- **NO** emitir liberación comercial de lotes desde `RF-030` (la liberación física/comercial pertenece exclusivamente a M4 `RF-032`).
- **NO** implementar reapertura retroactiva con recálculo en cascada en `RF-031`.
- **NO** permitir que el Asistente IA (`RF-040`) escriba, certifique, apruebe o modifique ningún registro operativo o contable.
- **NO** usar aritmética flotante nativa (`number`): usar exclusivamente `src/shared/decimal.ts`.

---

## 3. Permisos RBAC Asignados (`src/modules/identity/domain/permissions.ts`)

| Permiso | Rol(es) autorizados | Uso en M3 |
|---|---|---|
| `balance.holdup.manage` | `METALLURGIST` | Cubicar y editar `CUB-ESP` antes del sellado (`RF-025`) |
| `balance.execute` | `METALLURGIST` | Ejecutar `RF-026`, `RF-028`, justificación `EXC-17` (`RF-029`) y crear notas `RF-031` |
| `balance.approve` | `OPERATIONS_MANAGER` | Revisar, rechazar (`EXC-19`) o sellar `BALANCE_CERTIFICADO` (`RF-030`) y aprobar/rechazar notas (`RF-031`) |
| `balance.read` | `METALLURGIST`, `OPERATIONS_MANAGER`, `PLANT_OPERATOR`, `QUALITY_ANALYST` | Consultar cubicaciones, balances, residuos y actas |
| `ai.assistant.query` | `OPERATIONS_MANAGER`, `METALLURGIST`, `COMMERCIAL_OFFICER` | Consultar Asistente IA de solo lectura (`RF-040`) |

---

## 4. Contratos entre Cajas (`src/contracts/`)

### Puertos que CONSUME M3 (crear fakes en memoria en `tests/unit/balance/fakes/`)
1. `MasterDataQueryPort` (`src/contracts/master-data.contract.ts`): `listConcentrateThickenersForCubication()`, `listActiveElements()`, `listActiveCircuits()`.
2. `OperationalConfigReaderPort` (`src/contracts/configuration.contract.ts`): `dailyMetallurgicalCutoffTime`, `circuitProductModel`, `unexplainedLossThresholdPct` (base `2.00`), `instrumentalStdDevs` ($\sigma_j > 0$).
3. `PlantPeriodDataReaderPort` (`src/contracts/plant.contract.ts`): `getPeriodClosureInputs(periodStart, periodEnd)` (turnos abiertos/cerrados, lecturas cierre espesadores, lotes concentrado `RF-024`).
4. `CertifiedConcentrateGradeReaderPort` (`src/contracts/commercial.contract.ts`): lectura opcional de leyes oficiales certificadas (`RF-032`) para priorizar sobre `RF-021`.
5. `NotificationDispatcherPort` (`src/contracts/notifications.contract.ts`): eventos `BALANCE_CRITICAL_IMBALANCE_EXC17` (`RF-029`) y `BALANCE_CERTIFIED` (`RF-030`).
6. Puertos existentes: `AuthorizationService`, `AuditWriter`, `TransactionRunner`, `Clock`.

*M3 no expone puertos de escritura hacia otros módulos; M4 (`RF-038`) consultará sus vistas/actas certificadas únicamente en solo lectura cuando se integre el reporte consolidado.*

---

## 5. Especificación Funcional y Matemática Depurada de M3

### RF-025 — Cubicación Geométrica de *Hold-up* en Espesadores de `CONCENTRADO`
- **Actor:** `METALLURGIST` (`balance.holdup.manage`).
- **Entradas:** precarga únicamente espesadores `CONCENTRADO` de `RF-005` ($D$, $r = D/2$, $H_{\text{cil}}$, $H_{\text{cono}}$, $h_{\max}$) y lecturas de cierre de `RF-023` ($h$, $\rho_{\text{pulpa}}$, `%` sólidos), ajustables manualmente.
- **Validaciones físicas:** rechazar $h < 0$, $h > h_{\max}$, `%` sólidos fuera de $[0, 100]$, o $\rho_{\text{pulpa}} \le 1.0$ cuando $h > 0$. Admitir $h = 0 \implies \text{TMS}_{\text{hold-up}} = 0$.
- **Fórmulas (`decimal.ts`):**
  - Si $h \le H_{\text{cono}}$: $V_{\text{cama}} = \frac{1}{3}\pi \left(r \cdot \frac{h}{H_{\text{cono}}}\right)^2 h$.
  - Si $h > H_{\text{cono}}$: $V_{\text{cama}} = \frac{1}{3}\pi r^2 H_{\text{cono}} + \pi r^2 (h - H_{\text{cono}})$.
  - $\text{TMS}_{\text{hold-up}} = V_{\text{cama}} \times \rho_{\text{pulpa}} \times \frac{\%\text{Sólidos}}{100}$ (`RN-14`).
  - Ley de cama: sugerida automáticamente desde el concentrado del período (`ESTIMADA`) o sobrescrita manualmente por `ACT-06` (`ENSAYO_UNDERFLOW`).
  - Variación: $\Delta I = \text{Inv}_{\text{final}} - \text{Inv}_{\text{inicial}}$ (TMS y fino por elemento; inicial `0` solo en el primer corte histórico).
- **Salida:** certificado `CUB-ESP-YYYYMMDD-GG` en estado `INVENTARIO_TRANSITO_CUBICADO`, editable por `ACT-06` solo mientras el período no tenga `BALANCE_CERTIFICADO` (`RF-030`).

### RF-026 — Pre-cierre, *Snapshot* y Balance Preliminar (2 y 3 productos)
- **Actor:** `METALLURGIST` (`balance.execute`).
- **Compuerta de completitud (`RN-06`):** bloquear e informar faltante exacto si `openShiftIds.length > 0`, falta `CUB-ESP` de apertura o cierre, falta masa/ley en algún lote del período o (en cierre mensual) faltan días en la secuencia del mes.
- **Consistencia analítica (`EXC-18`):** si $F_{\text{TMS}} > 0$, exigir $c_i > f_i > t_i \ge 0$ para el metal principal recuperado de cada corriente de concentrado (excluyendo impurezas `As`/`Hg` y metales secundarios en 3 productos). Si falla, bloquear con diagnóstico exacto (sin cola de re-ensayos). Si $F_{\text{TMS}} = 0$ y todas las ventanas son `JUSTIFICADA_PARADA`, etiquetar `SIN_ALIMENTACION`.
- **Cálculos sobre *snapshot* inmutable (`decimal.ts`):**
  - **Balance real preliminar (`RN-15`):**
    - $T_{\text{TMS}} = F_{\text{TMS}} - \sum C_{k,\text{TMS}} - \Delta I_{\text{TMS}}$ (bloquear si $T_{\text{TMS}} < 0$).
    - Finos $M_{F,i}, M_{C_k,i}, \Delta M_{I,i}, M_{T,i}$ (`calculateFineMetalContent`).
    - $R_{\text{real},i} = \frac{\sum M_{C_k,i} + \Delta M_{I,i}}{M_{F,i}} \times 100\%$, recuperación neta $\frac{\sum M_{C_k,i}}{M_{F,i}} \times 100\%$, pérdida en colas $P_{T,i} = \frac{M_{T,i}}{M_{F,i}} \times 100\%$.
    - Desbalance crudo: $D_i = M_{F,i} - (\sum M_{C_k,i} + M_{T,i} + \Delta M_{I,i})$, $D_{\%,i} = \frac{D_i}{M_{F,i}} \times 100\%$.
    - Consumo específico de reactivos ($g/t$ seca tratada).
  - **Balance teórico (`RN-16`) y *Call Factor*:**
    - **2 productos:** $C_{\text{teór}} = F \cdot \frac{f - t}{c - t}$, $R_{\text{teór}} = \frac{c(f - t)}{f(c - t)} \times 100\%$, $K = \frac{c - t}{f - t}$.
    - **3 productos (2 metales principales $A, B$):** resolver sistema lineal $2 \times 2$:
      $$C_1(c_{1A} - t_A) + C_2(c_{2A} - t_A) = F(f_A - t_A)$$
      $$C_1(c_{1B} - t_B) + C_2(c_{2B} - t_B) = F(f_B - t_B)$$
      bloquear si el determinante es `0` o si $C_1 < 0$, $C_2 < 0$ o $T_{\text{teór}} < 0$.
    - *Call Factor* = $R_{\text{real}} / R_{\text{teór}}$.
  - **Caso `SIN_ALIMENTACION` ($F_{\text{TMS}} = 0$):** marcar `N/A` en $R, K, P_T$, *Call Factor* y consumo específico sin división por cero; evaluar cuadre $C$ vs. $\Delta I$.
- **Estado de salida:** `BALANCE_PRELIMINAR_CALCULADO` (regenerable por nueva versión antes de `RF-030`).

### RF-028 — Motor de Reconciliación Estadística WLS
- **Actor:** `METALLURGIST` (`balance.execute`).
- **Reglas:** lee $\sigma_j > 0$ congeladas del *snapshot* de `RF-026` en modo estrictamente de solo lectura (prohibido editar ponderaciones). Minimiza $J = \sum \left(\frac{x_j - \hat{x}_j}{\sigma_j}\right)^2$ sujeto a conservación exacta de masa seca ($\hat{F} = \sum \hat{C}_k + \hat{T} + \Delta \hat{I}$) y metal fino ($\hat{F}\hat{f}_i = \sum \hat{C}_k \hat{c}_{k,i} + \hat{T}\hat{t}_i + \Delta \hat{I}\hat{g}_{I,i}$) con $\hat{F}, \hat{C}_k, \hat{T} \ge 0$, tratando $T_{\text{TMS}}$ siempre como **variable libre** (sin penalización en $J$).
- **Salidas paralelas (sin sobrescribir lo medido):** flujos y leyes conciliadas, $\hat{R}_i$, $\hat{K}$, estadístico $J$ y matriz de residuos ($x_j, \hat{x}_j, r_j, r_{\%,j}, z_j = |\hat{x}_j - x_j| / \sigma_j$) marcando variables cuyo $z_j$ excede su banda de incertidumbre.
- **Estado único:** `BALANCE_RECONCILIADO` (omite iteraciones en `SIN_ALIMENTACION`; si no converge, conserva `BALANCE_PRELIMINAR_CALCULADO` y devuelve diagnóstico técnico).

### RF-029 — Detección de Pérdidas No Explicadas (`EXC-17`) y Bloqueo
- **Disparador automático inmediato tras `RF-028`:**
  - Verifica para cada metal valioso: $|D_{\%,i}| \le \text{umbral RF-006}$ (base `2.0%`), cotas reconciliadas ($0\% \le \hat{R}_i \le 100\%$, $\hat{K} \ge 1$) y ausencia de error sistemático en $z_j$ (o cuadre físico en `SIN_ALIMENTACION`).
  - **Conforme:** clasifica `DENTRO_DE_TOLERANCIA` → estado `LISTO_PARA_APROBACION`.
  - **No conforme:** estado `BLOQUEADO_EXC17`, clasifica por metal (`PERDIDA_NO_EXPLICADA` si $D_i > 0$, `SOBRECIERRE_APARENTE` si $D_i < 0$, o `ERROR_SISTEMATICO_INSTRUMENTAL`), dispara `BALANCE_CRITICAL_IMBALANCE_EXC17` vía `NotificationDispatcherPort` (n8n, no bloqueante).
- **Resolución exclusiva de `METALLURGIST` (sin auto-aprobación):**
  - **Ruta 1:** corregir dato fuente permitido (ej. `RF-025`) y regenerar `RF-026`/`RF-028`.
  - **Ruta 2:** completar **Justificación Técnica de Investigación (`EXC-17`)** obligatoria (causa raíz del catálogo cerrado + diagnóstico técnico + referencia textual de evidencia) → pasa a `PENDIENTE_APROBACION_EXCEPCIONAL` para decisión de Gerencia en `RF-030`.

### RF-030 — Revisión, Rechazo (`EXC-19`) o Sellado Gerencial Inmutable
- **Actor:** `OPERATIONS_MANAGER` (`balance.approve`).
- **Vista consolidada:** *snapshot* (`RF-026`), preliminar vs. teórico, WLS y residuos (`RF-028`), `CUB-ESP` (`RF-025`) y Justificación Técnica (`RF-029`) si aplica.
- **Acciones excluyentes:**
  - **Rechazar (`EXC-19`):** motivo técnico obligatorio → `RECHAZADO_GERENCIA` (devuelve a `ACT-06` conservando historial).
  - **Aprobar y sellar (`BALANCE_CERTIFICADO`):** exige justificación gerencial adicional si viene de `PENDIENTE_APROBACION_EXCEPCIONAL`; emite acta inmutable `BAL-MET-YYYYMMDD` o `BAL-MET-YYYYMM` (`ORDINARIA` | `EXCEPCIONAL_EXC17`), bloquea definitivamente modificaciones (`RN-09`, `RN-17`) y dispara `BALANCE_CERTIFIED` hacia n8n (sin liberar lotes comerciales).

### RF-031 — Notas de Ajuste Contable-Metalúrgico Post-Cierre *(Prioridad Should/Could)*
- `METALLURGIST` crea nota `NAJ-BAL-YYYYMMDD-XXX` sobre un acta `BALANCE_CERTIFICADO` con causa raíz, deltas no nulos ($\Delta \text{TMS}, \Delta M_i$), justificación y referencia de evidencia → `PENDIENTE_APROBACION_AJUSTE`.
- `OPERATIONS_MANAGER` aprueba (`AJUSTE_APROBADO`) o rechaza con observaciones (`AJUSTE_RECHAZADO`). No modifica el acta `BAL-MET` ni inventarios físicos; inmutable tras decisión.

### RF-040 — Asistente Analítico Interpretativo IA (Solo Lectura)
- **Actores:** `OPERATIONS_MANAGER`, `METALLURGIST`, `COMMERCIAL_OFFICER` (`ai.assistant.query`).
- **Adaptador:** `src/infrastructure/integrations/ai/` (consume API LLM vía variable de entorno server-only; degradación elegante sin afectar el MES si el servicio falla o hace timeout).
- **Alcance:** construye un contexto estructurado de solo lectura (métricas de balances, residuos $z_j$, desbalances `EXC-17`, recuperaciones) según el ámbito del rol autenticado, envía la consulta al LLM y persiste en `balance.ai_assistant_logs` (`actorId`, `actorRole`, `prompt`, `contextSummary`, `response`, `model`, `tokensUsed`, `occurredAt`). **Nunca ejecuta escrituras ni aprobaciones.**

---

## 6. Modelo Candidato en PostgreSQL (`@@schema("balance")`)

- `thickener_cubications`: `id`, `code` (`CUB-ESP-...`), `thickener_id`, `cutoff_at`, `bed_height_m`, `pulp_density_g_cm3`, `solids_pct`, `bed_volume_m3`, `holdup_tms`, `grade_source` (`ESTIMADA` | `ENSAYO_UNDERFLOW`), `underflow_assay_ref`, `grades_json`, `delta_tms`, `delta_fine_metal_json`, `status`, `certified_by`, `certified_at`.
- `metallurgical_balances`: `id`, `act_code` (`BAL-MET-...`, nullable hasta sellado), `period_type` (`DAILY` | `MONTHLY`), `period_start`, `period_end`, `version`, `no_feed_flag`, `status` (`BALANCE_PRELIMINAR_CALCULADO` | `BALANCE_RECONCILIADO` | `LISTO_PARA_APROBACION` | `BLOQUEADO_EXC17` | `PENDIENTE_APROBACION_EXCEPCIONAL` | `RECHAZADO_GERENCIA` | `BALANCE_CERTIFICADO`), `snapshot_params_json`, `snapshot_inputs_json`, `wls_objective_j`, `approval_type`, `manager_justification`, `rejection_notes`, `approved_by`, `certified_at`.
- `balance_streams`: `balance_id`, `circuit_id`, `stream_type` (`F` | `C1` | `C2` | `T` | `DELTA_I`), `element_code`, `unit`, `measured_tms`, `measured_grade`, `measured_fine_metal`, `reconciled_tms`, `reconciled_grade`, `reconciled_fine_metal`.
- `balance_residuals`: `balance_id`, `circuit_id`, `variable_key`, `measured_value`, `reconciled_value`, `abs_adjustment`, `pct_adjustment`, `std_dev`, `z_score`, `exceeds_uncertainty`.
- `balance_exc17_justifications`: `balance_id`, `root_cause_category`, `technical_diagnosis`, `evidence_reference`, `submitted_by`, `submitted_at`.
- `balance_adjustment_notes`: `id`, `code` (`NAJ-BAL-...`), `balance_id`, `root_cause_category`, `deltas_json`, `justification`, `evidence_reference`, `status`, `created_by`, `decided_by`, `decision_notes`, `decided_at`.
- `ai_assistant_logs`: `id`, `actor_id`, `actor_role`, `prompt`, `context_snapshot_json`, `response_text`, `model_name`, `tokens_used`, `status`, `created_at`.

---

## 7. Checklist de Ejecución (*Inside-Out*)

1. **Etapa 1 — Dominio puro + Pruebas unitarias (`tests/unit/balance/`):**
   - [ ] Cubicación geométrica (`RF-025`: cono parcial y cono + cilindro, `h = 0`, $\Delta I$).
   - [ ] Motor determinístico 2 y 3 productos (`RF-026`: incluir el oráculo del ensayo técnico `CA-01`: `100 TMS, f=4%, c=10%, t=2% -> C=25, T=75, R=62.5%` + sistema $2 \times 2$ + caso `SIN_ALIMENTACION`).
   - [ ] Motor WLS iterativo con Multiplicadores de Lagrange (`RF-028`: $T_{\text{TMS}}$ libre, conservación exacta a 0 residual, cálculo $z_j$ y $J$, manejo de no convergencia).
   - [ ] Evaluador bilateral `EXC-17` (`RF-029`: $+2.1\%$ pérdida, $-2.1\%$ sobrecierre, violación $z_j$).
2. **Etapa 2 — Aplicación + Dobles en memoria:**
   - [ ] Casos de uso `RF-025`, `RF-026`, `RF-028`, `RF-029`, `RF-030`, `RF-031` y `QueryBalanceAssistant` (`RF-040`).
   - [ ] Pruebas con fakes de `MasterDataQueryPort`, `OperationalConfigReaderPort`, `PlantPeriodDataReaderPort`, `CertifiedConcentrateGradeReaderPort`, `NotificationDispatcherPort`, cliente LLM mockeado y pruebas negativas RBAC (bloqueo auto-aprobación `METALLURGIST` en `RF-030`/`RF-031`).
3. **Etapa 3 — Persistencia Prisma (`@@schema("balance")`) + Integración:**
   - [ ] `git pull origin main`, agregar modelos `@@schema("balance")` en `prisma/schema.prisma`, crear migración con `mes_migrator` y privilegios `mes_app`.
   - [ ] Implementar repositorios Prisma y `tests/integration/balance-persistence.integration.test.ts` contra `:5433`.
4. **Etapa 4 — Composition Root + Server Actions + UI (`/balance/*`):**
   - [ ] Crear `src/infrastructure/composition/balance.ts` y `src/infrastructure/integrations/ai/`.
   - [ ] Rutas Next.js en español: `/balance/holdup`, `/balance/closures`, `/balance/closures/[id]`, `/balance/assistant`.
   - [ ] Verificar `npm run test:unit`, `npm run test:integration`, `npm run typecheck`, `npm run lint`, `npm run build`.

---

## 8. Prompt de Arranque para el Agente de IA (Copiar y Pegar)

> Estás asignado exclusivamente a la **Caja 3 — Módulo 3 (`balance`)** y al Asistente IA consultivo (`RF-040`) en la rama `feat/m3-balance` del proyecto `metallurgical_mes`.
> Lee primero `AGENTS.md`, `docs/PROJECT_STATUS.md`, `docs/architecture/REPOSITORY_LAYOUT.md`, `docs/module-packs/PACK-M3-BALANCE.md` y los contratos en `src/contracts/` (`common.types.ts`, `master-data.contract.ts`, `configuration.contract.ts`, `plant.contract.ts`, `commercial.contract.ts`, `notifications.contract.ts`).
> **Reglas estrictas:**
> 1. Trabaja solo dentro de la lista blanca de archivos de `PACK-M3-BALANCE.md` §1 y sigue estrictamente `REPOSITORY_LAYOUT.md`. Prohibido editar `src/contracts/`, `src/shared/`, `src/modules/identity/` u otros módulos.
> 2. Respeta todas las prohibiciones de §2 (solo espesadores `CONCENTRADO`, `RF-026` unificado sin `RF-027`, $T_{\text{TMS}}$ por diferencia y libre en WLS, sin cola de re-ensayos, solo `BALANCE_RECONCILIADO`, justificación estructurada sin adjuntos en `EXC-17`, IA estrictamente solo lectura).
> 3. Usa `src/shared/decimal.ts` para toda matemática (geometría, 2/3 productos, WLS y residuos).
> 4. Comienza por **Etapa 1 (Dominio puro + pruebas unitarias en Vitest, incluyendo oráculo CA-01, 3 productos y WLS)** sin crear todavía migraciones Prisma ni UI. Presenta primero tu plan breve de archivos de dominio y pruebas para confirmación antes de editar.