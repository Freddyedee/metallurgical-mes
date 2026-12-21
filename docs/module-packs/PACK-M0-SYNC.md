# PACK-M0-SYNC — Guía de Sincronización para M0.2 y M0.3 (Catálogos Maestros, Configuración Global y Auditoría)

| Campo | Valor |
|---|---|
| Alcance | M0.2 (`RF-003`, `RF-004`, `RF-005`) y M0.3 (`RF-006` completo, `RF-007 / CU-007`) |
| Rama Git | `feat/m0-masterdata-config` (hacer `git pull origin main` / rebase tras Fase 0) |
| Esquemas PostgreSQL | `master_data` (nuevo) + `configuration` y `audit` (ya existentes) |
| Carpetas asignadas | `src/modules/master-data/**`, extensiones en `src/modules/configuration/**` y `src/modules/audit/**`, `src/infrastructure/composition/master-data.ts`, `src/app/(authenticated)/admin/master-data/**`, `/admin/configuration`, `/admin/audit` |

---

## 1. Cambios clave tras la auditoría de RF (qué ajustar o no construir)

1. **`RF-005` (Infraestructura Física):**
   - **NO construir Tolvas** como entidad de inventario (eliminadas junto con `RF-010`).
   - **SÍ incluir sub-registro de Circuitos / Líneas de procesamiento** (`code`, `name`, `processingRoute`: `FLOTACION` | `LIXIVIACION`, `status`: `ACTIVO` | `EN_MANTENIMIENTO` | `INACTIVO`).
   - Espesadores mantienen `stream` (`CONCENTRADO` | `RELAVES`), `innerDiameterM`, `cylinderHeightM`, `coneHeightM`, `maxBedHeightM`, `maxTorquePct` y `status` (**sin** flag `incluir_en_delta_I` ni tanques auxiliares).
2. **`RF-006` (Configuración Global):**
   - **NO construir banderas técnicas de contingencia** (`ALLOW_MANUAL_WEIGHT` ni contingencia de planta — eliminadas en auditoría).
   - Mantener segregación estricta:
     - `OPERATIONS_MANAGER` (`config.operational.update`): esquema de turnos (`24 h` continuas sin huecos), `biHourlyIntervalMinutes` (`120`), `dailyMetallurgicalCutoffTime`, `circuitProductModel` (`TWO_PRODUCTS` | `THREE_PRODUCTS`), `unexplainedLossThresholdPct` (`2.00`), `irregularTareTolerancePct` (`EXC-02`), `gradeDiscrepancyTolerancePct` (`EXC-06`), `defaultConcentrateMaxMoisturePct` (`9.00`), `instrumentalStdDevs` ($\sigma_j > 0$). Motivo obligatorio y no retroactividad.
     - `SYSTEM_ADMIN` (`security.policy.update` ya listo + `config.webhooks.manage`): URLs de *webhooks* n8n y destinatarios.
3. **`RF-007` (`CU-007` — Consulta y Exportación de `AuditLog`):**
   - Solo lectura con filtros y exportación CSV/PDF bajo `audit.logs.read`, segregando categorías por rol: `SYSTEM_ADMIN` (seguridad/catálogos/técnico), `OPERATIONS_MANAGER` (negocio/operación/comercial/alertas críticas), `METALLURGIST` (solo trazabilidad operativa y metalúrgica).

---

## 2. Contratos exactos que debes conectar al cerrar M0.2 y M0.3

Tus compañeros de M1–M4 ya están programando contra estas dos interfaces usando fakes en memoria. Al terminar tus adaptadores Prisma, expón su implementación desde `src/infrastructure/composition/master-data.ts` y `configuration.ts` cumpliendo exactamente:

- **`MasterDataQueryPort`** (`src/contracts/master-data.contract.ts`) — implementado en `src/modules/master-data/adapters/outbound/`.
- **`OperationalConfigReaderPort`** (`src/contracts/configuration.contract.ts`) — implementado en `src/modules/configuration/adapters/outbound/`.

*(No modifiques los nombres de métodos ni tipos de `src/contracts/` sin acordarlo primero con el equipo.)*

---

## 3. Permisos y Rutas Canónicas (`REPOSITORY_LAYOUT.md`)

- **Permisos pre-registrados:** `masterData.read`, `masterData.manage`, `config.operational.read`, `config.operational.update`, `config.webhooks.manage`, `audit.logs.read`.
- **Rutas URL fijas:** `/admin/master-data/suppliers`, `/admin/master-data/metallurgy`, `/admin/master-data/infrastructure`, `/admin/configuration`, `/admin/audit`.