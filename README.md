# MES Metalúrgico — Sistema de Ejecución de Manufactura (v1.0)

**Sistema de Ejecución de Manufactura (*Manufacturing Execution System*, Nivel 3)** para plantas concentradoras de mineral (**Cu, Zn, Au**) con soporte para rutas tecnológicas de **flotación** y **lixiviación**.

El sistema actúa como puente integrador entre la operación de planta (Niveles 1 y 2: básculas, muestreadores, sensores, PLC/SCADA y laboratorio) y la gestión financiera/comercial (Nivel 4: ERP y fundiciones internacionales). Captura, valida, relaciona, reconcilia y audita la trazabilidad operativa completa: desde la recepción de camiones en báscula hasta el cierre del balance metalúrgico y la valorización comercial bajo *Smelter Terms*.

---

## Tabla de Contenidos

1. [Alcance, Fronteras e Invariantes del Dominio](#1-alcance-fronteras-e-invariantes-del-dominio)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Arquitectura del Sistema](#3-arquitectura-del-sistema)
4. [Mapa de Módulos y Estado Actual](#4-mapa-de-módulos-y-estado-actual)
5. [Contratos entre Módulos y Desarrollo en Paralelo](#5-contratos-entre-módulos-y-desarrollo-en-paralelo)
6. [Seguridad, Roles (RBAC) y Auditoría Inmutable](#6-seguridad-roles-rbac-y-auditoría-inmutable)
7. [Arranque Rápido Local](#7-arranque-rápido-local)
8. [Scripts Disponibles](#8-scripts-disponibles)
9. [Estructura del Repositorio](#9-estructura-del-repositorio)
10. [Flujo de Trabajo, Gobierno en GitHub y CI/CD](#10-flujo-de-trabajo-gobierno-en-github-y-cicd)
11. [Documentación Vigente](#11-documentación-vigente)

---

## 1. Alcance, Fronteras e Invariantes del Dominio

### Frontera del Sistema (Nivel 3 — MES)

| Dimensión | Dentro del Alcance (*In-Scope*) | Fuera del Alcance (*Out-of-Scope*) |
| :--- | :--- | :--- |
| **Operación Industrial** | Lógica de negocio, validaciones, trazabilidad, balance metalúrgico (2 y 3 productos) y valorización comercial (*PR-001* a *PR-015*). | Control físico directo de maquinaria, programación PLC/SCADA, drivers de hardware (RS-232/Modbus/OPC) y simuladores 2D/3D. |
| **Captura de Datos** | Captura manual validada e interfaces preparadas para ingesta estructurada (agnósticas a la fuente). | Conexión física directa a básculas, flujómetros o analizadores de laboratorio en campo. |
| **Gestión Comercial** | Certificación de lotes, *blending* virtual, órdenes de despacho, cálculo de metal pagable, deducciones TC/RC, penalidades y exportación (PDF/CSV/JSON). | Facturación fiscal, contabilidad ERP, cobranza bancaria, seguros marítimos, aduanas y rastreo GPS. |
| **Automatización e IA** | Emisión asíncrona y no bloqueante de eventos críticos hacia **n8n** (*RF-039*) y asistencia interpretativa informativa con IA (*RF-040*). | Decisiones autónomas de certificación o modificación automática de registros oficiales por IA. |

### Invariantes Metalúrgicas y Contables Aplicadas
* **Base seca obligatoria:** todo balance opera en Toneladas Métricas Secas ($\text{TMS} = \text{TMH} \times (1 - \%H_2O / 100)$).
* **Conservación de masa y metal fino:** $F = C + T + \Delta I$ y $F \cdot f_i = C \cdot c_i + T \cdot t_i + \Delta M_i$ por especie química (Au, Cu, Zn e impurezas As, Hg), extensible a circuitos de 3 productos ($C_1, C_2$).
* **Consistencia física:** jerarquía $c > f > t \ge 0$, recuperación acotada ($0\% \le R \le 100\%$), razón de concentración $K \ge 1$, peso bruto $\ge$ tara y prohibición de masas, leyes o humedades negativas.
* **Ponderación másica:** toda consolidación de leyes en *stockpiles* o *blending* usa promedio ponderado por masa seca (TMS), nunca promedio aritmético simple.
* **Precisión aritmética:** todos los cálculos físicos y financieros se ejecutan con `decimal.js` (precisión 40, `ROUND_HALF_UP`) y el tipo marcado `DecimalString`; nunca con `number` de punto flotante binario.

---

## 2. Stack Tecnológico

| Capa | Tecnología | Rol en el Proyecto |
| :--- | :--- | :--- |
| **Frontend y BFF** | Next.js 16.5 (App Router + Server Actions), TypeScript, Tailwind CSS | Interfaz modular por subsistema, validación de sesión en servidor y acciones transaccionales. |
| **Base de Datos** | PostgreSQL 17 (`postgres:17-alpine` en Docker Compose) | Persistencia relacional con **9 esquemas aislados**, roles segregados (`mes_migrator` / `mes_app`), restricciones `CHECK` y *triggers* de inmutabilidad. |
| **ORM y Migraciones** | Prisma 6.19 (`prisma.config.ts` + carpeta `prisma/schema/`) | Esquemas divididos por módulo sin relaciones cruzadas y cliente tipado generado. |
| **Precisión y Validación** | `decimal.js` (`10.6.0`) y `zod` (`4.6.7`) | Aritmética decimal exacta en dominio y validación tipada en frontera web. |
| **Pruebas** | Vitest (unitarias, contrato e integración) y Playwright (E2E) | Verificación de dominio, contratos intermodulares, persistencia real en PostgreSQL 17 y flujos en navegador. |
| **Calidad y CI/CD** | ESLint, TypeScript (`tsc --noEmit`), Validador AST (`scripts/check-architecture.ts`), GitHub Actions | Protección automática de fronteras hexagonales, tipos, migraciones y pruebas en cada PR. |

---

## 3. Arquitectura del Sistema

El repositorio implementa un **monolito modular con Arquitectura Hexagonal** diseñado explícitamente para que **4 desarrolladores trabajen en paralelo** sin bloqueos ni conflictos constantes en Git:

* **Aislamiento de módulos (`src/modules/<modulo>/`):** cada dominio separa `domain/`, `application/`, `ports/inbound/`, `ports/outbound/` y `adapters/`. Ningún módulo puede importar capas internas de otro módulo.
* **Aislamiento de base de datos (9 esquemas PostgreSQL):** `identity`, `audit`, `configuration`, `master_data`, `reception`, `operations`, `balance`, `commercial` e `integration`. Cada módulo tiene su propio archivo `.prisma` dentro de `prisma/schema/` con prohibición estricta de `@relation` entre archivos (las referencias cruzadas se almacenan como IDs escalares).
* **Segregación de privilegios e inmutabilidad en PostgreSQL:**
  * `mes_migrator` es propietario de los esquemas y ejecuta migraciones.
  * `mes_app` es el rol de ejecución de la aplicación: carece de `CREATE`, no tiene `DELETE` por defecto y tiene revocados `UPDATE` y `DELETE` sobre tablas inmutables (`audit.audit_log`, `configuration.operational_parameters`, `shift_definitions`, `impurity_thresholds`, `instrument_sigmas`), reforzado además por *triggers* de inmutabilidad a nivel de motor.
* **Composición modular (`src/infrastructure/composition/`):** existe un archivo de ensamblaje por módulo para evitar colisiones de Git y prevenir ciclos de dependencias entre subsistemas (como S3 ↔ S4).
* **Gobierno arquitectónico automatizado (`scripts/check-architecture.ts`):** analiza el AST de TypeScript y los archivos Prisma en cada PR y en local para garantizar:
  * **Regla R1 (Imports):** cero imports entre capas internas de módulos distintos, `src/shared/` libre de dependencias de Prisma/Next.js y `domain/` libre de infraestructura.
  * **Regla R2 (Prisma):** correspondencia exacta `<archivo>.prisma → @@schema("<esquema>")` y cero relaciones cruzadas entre esquemas.

---

## 4. Mapa de Módulos y Estado Actual

| Bloque | Módulo / Esquema BD | Ruta UI Protegida | Alcance Funcional (Requisitos) | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **M 0.1** | `identity`, `audit` | `/login`, `/profile`, `/admin/*` | Autenticación, gestión de usuarios, RBAC (8 roles), política de bloqueo y bitácora inmutable (*RF-001, RF-002, RF-007 base*). | ✅ Implementado y verificado |
| **M 0.2** | `master-data` (`master_data`) | `/admin/master-data` | Catálogos maestros: minas, flota, elementos, minerales, reactivos, circuitos, *stockpiles*, espesadores y almacenes (*RF-003 a RF-005*). | 🟡 BD + *seed* + puerto Prisma listos *(UI CRUD pendiente)* |
| **M 0.3** | `configuration` | `/admin/parameters` | Parámetros operativos versionados e inmutables (zona `America/Caracas`, tolerancias, turnos, umbrales, $\sigma_j$) (*RF-006*). | 🟡 BD + *seed* + puerto Prisma listos *(UI pendiente)* |
| **S1** | `reception` | `/reception` | Contratos de suministro, báscula (TMH), laboratorio de entrada (TMS/leyes), *stockpiles* y *blending* de alimentación (*RF-008 a RF-017*). | 🔵 Listo para desarrollo paralelo |
| **S2** | `operations` | `/operations` | Recetas metalúrgicas, turnos, control bihorario cada 2 h, alertas, paradas/bypass y producción de concentrados (*RF-018 a RF-024*). | 🔵 Listo para desarrollo paralelo |
| **S3** | `balance` | `/balance` | Cubicación WIP en espesadores, pre-cierre/*snapshot*, balance preliminar 2/3 productos, reconciliación WLS y aprobación gerencial (*RF-025 a RF-031*). | 🔵 Listo para desarrollo paralelo |
| **S4** | `commercial` | `/commercial` | Certificación comercial de concentrados, contratos *Smelter Terms*, *blending* comercial, despacho y valorización (*RF-032 a RF-037*). | 🔵 Listo para desarrollo paralelo |
| **Transversal** | `integration` | — | Emisión de eventos críticos hacia n8n, tableros KPI y asistencia analítica IA (*RF-038 a RF-040*). | 🔵 Puerto base + *logging* listos |

---

## 5. Contratos entre Módulos y Desarrollo en Paralelo

Para evitar bloqueos en cadena ($S1 \rightarrow S2 \rightarrow S3 \leftrightarrow S4$), los módulos se comunican **exclusivamente** a través de **8 puertos congelados** en `src/modules/<modulo>/ports/inbound/`.

Cada subsistema puede alternar de forma independiente entre su adaptador simulado (`seeded`, respaldado por el escenario matemáticamente cuadrado en `src/shared/demo-scenario/mes-demo-scenario.ts`) y su implementación real en PostgreSQL (`prisma`) mediante la variable de entorno `MES_ADAPTER_<MODULO>` resuelta en `src/infrastructure/composition/adapter-mode.ts`.

| # | Puerto (`ports/inbound/`) | Módulo Dueño | Modo Actual | Propósito Principal |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `master-data-query-service.ts` | `master-data` | **Prisma (real)** | Lectura de minas, flota, elementos, minerales, reactivos, circuitos, *stockpiles*, espesadores y almacenes. |
| 2 | `operational-config-reader.ts` | `configuration` | **Prisma (real)** | Lectura de parámetros operativos vigentes por fecha (`asOf`) sin retroactividad. |
| 3 | `reception-query-service.ts` | `reception` (S1) | `seeded` → `prisma` | Orden de *blending* activa, alimentación seca $F$ ponderada, verificación de lotes pendientes de lab y saldo de *stockpiles*. |
| 4 | `operations-query-service.ts` | `operations` (S2) | `seeded` → `prisma` | Estado de cierre de turnos, resumen operativo del período, lotes producidos, pendientes de certificación y saldo de almacenes. |
| 5 | `balance-status-query-service.ts` | `balance` (S3) | `seeded` → `prisma` | Consulta de estado sellado (`BALANCE_CERTIFICADO`) por fecha productiva y circuito. |
| 6 | `commercial-query-service.ts` | `commercial` (S4) | `seeded` → `prisma` | Confirmación de lotes de concentrado certificados y ensayos definitivos del período. |
| 7 | `concentrate-lot-command-service.ts` | `operations` (S2) | `seeded` → `prisma` | Escritura cruzada controlada (D-05): S4 certifica o registra salida de despacho sobre lotes cuya propiedad es de S2. |
| 8 | `critical-event-publisher.ts` | `integration` | *Logging* → n8n | Publicación asíncrona de los 6 eventos críticos oficiales (nunca lanza ni revierte transacciones de negocio). |

> **Salvaguarda de producción (D-07):** si `NODE_ENV=production` intenta resolver cualquier módulo en modo `seeded`, o ejecutar el perfil de semilla `demo`, el sistema aborta explícitamente para impedir que datos ficticios lleguen a producción.

---

## 6. Seguridad, Roles (RBAC) y Auditoría Inmutable

El control de acceso se rige por **8 roles oficiales** (un único rol activo por usuario, sin herencia jerárquica) y un catálogo congelado de **57 permisos granulares** (`src/modules/identity/domain/permissions.ts`), validados en servidor mediante `AuthorizationService` y `requirePermission(...)`:

| Código de Rol (`RoleCode`) | Actor | Ámbito Principal |
| :--- | :--- | :--- |
| `WEIGHBRIDGE_OPERATOR` | ACT-01 — Operador de Báscula | Registro de ingresos, rechazos y pesajes vehiculares (S1). |
| `LAB_CHEMIST` | ACT-02 — Químico / Laboratorista | Recepción de muestras y certificación de humedad, leyes de cabeza e impurezas (S1). |
| `PLANT_OPERATOR` | ACT-04 — Operador de Planta | Apilamiento/alimentación, apertura y cierre de turnos, captura bihoraria, paradas y producción (S1/S2). |
| `QUALITY_ANALYST` | ACT-05 — Analista de Control de Calidad | Certificación de granulometría ($P_{80}$), leyes en colas y liberación/cuarentena de concentrados (S2/S4). |
| `METALLURGIST` | ACT-06 — Ingeniero Metalurgista | *Blending*, recetas, supervisión operativa, cubicación WIP, pre-cierre, balance y reconciliación WLS (S1/S2/S3). |
| `OPERATIONS_MANAGER` | ACT-07 — Gerente de Operaciones | Parámetros de negocio, aprobación/sellado de balances, *overrides* excepcionales y auditoría integral (Transversal). |
| `COMMERCIAL_OFFICER` | ACT-08 — Responsable Comercial | Contratos de suministro/venta, *blending* comercial, despacho y valorización *Smelter Terms* (S1/S4). |
| `SYSTEM_ADMIN` | ACT-09 — Administrador del Sistema | Cuentas/RBAC, catálogos maestros, políticas de seguridad, *webhooks* n8n y auditoría técnica (M 0). |

* **Separación estricta TI vs. Negocio:** `SYSTEM_ADMIN` tiene garantizado por pruebas automatizadas **cero permisos** de operación de planta, balance, comercialización o modificación de parámetros operativos de negocio.
* **Bitácora inmutable (`audit.audit_log`):** registra automáticamente eventos de seguridad, configuración técnica y operaciones de negocio con visibilidad segregada por rol (`view_all`, `view_security_master`, `view_operations`).

---

## 7. Arranque Rápido Local

> Para instrucciones detalladas de convivencia diaria, resolución de conflictos y flujo de migraciones, consulta **[`docs/guides/working-agreement.md`](docs/guides/working-agreement.md)**.

### Prerrequisitos
* **Node.js** >= 22 LTS (incluye `npm` y ejecución nativa `--experimental-strip-types`).
* **Docker Desktop** en ejecución (solo para PostgreSQL 17; la app Next.js corre en local con Node.js).
* **Git**.

### Variables de Entorno
Copia `.env.example` hacia `.env` y verifica las cadenas de conexión locales:
* `DATABASE_URL` y `MIGRATION_DATABASE_URL`: apuntan a `postgres-dev` (`127.0.0.1:5432`, base `metallurgical_mes_dev`) usando los roles `mes_app` y `mes_migrator`.
* `TEST_DATABASE_URL` y `TEST_MIGRATION_DATABASE_URL`: apuntan a `postgres-test` (`127.0.0.1:5433`, base `metallurgical_mes_test`; todas las URLs de test deben terminar en `_test` según la guardia `postgres-test-guard.ts`).
* `MES_ADAPTER_RECEPTION`, `MES_ADAPTER_OPERATIONS`, `MES_ADAPTER_BALANCE`, `MES_ADAPTER_COMMERCIAL`: por defecto `seeded` en desarrollo local (cambiar a `prisma` al conectar un adaptador real).

### Puesta en Marcha (5 pasos)

```bash
# 1. Instalar dependencias exactas desde package-lock.json
npm ci

# 2. Crear archivo local de variables de entorno
cp .env.example .env

# 3. Levantar PostgreSQL 17 (dev en :5432 y test en :5433 con los 9 esquemas)
docker compose up -d --wait

# 4. Generar cliente Prisma, aplicar migraciones oficiales y sembrar datos (reference + demo)
npm run db:generate
npm run db:migrate:deploy
npm run db:seed:demo

# 5. Iniciar el servidor de desarrollo
npm run dev
