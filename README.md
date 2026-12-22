# MES Metalúrgico (v1.0)

Sistema de Ejecución de Manufactura (*Manufacturing Execution System*, Nivel 3) para plantas concentradoras de mineral (**Cu, Zn, Au**; rutas de **flotación** y **lixiviación**). Captura, valida, reconcilia y audita la trazabilidad operativa desde la recepción de mineral en báscula hasta el balance metalúrgico y la valorización comercial (*Smelter Terms*).

---

## Arquitectura y Stack Tecnológico

El proyecto está organizado como un **monolito modular con Arquitectura Hexagonal** preparado para el desarrollo en paralelo de 4 desarrolladores sin bloqueos entre subsistemas:

* **Aplicación Web:** Next.js 16.5 (App Router + Server Actions), TypeScript, Tailwind CSS.
* **Base de Datos y ORM:** PostgreSQL 17 (Docker Compose con 9 esquemas aislados y roles separados `mes_migrator` / `mes_app`) + Prisma 6.19 (esquema multi-archivo en `prisma/schema/` vía `prisma.config.ts`).
* **Precisión y Validación:** `decimal.js` (precisión 40, `ROUND_HALF_UP`) para cálculos metalúrgicos/financieros y `zod` para validación en frontera web.
* **Pruebas y Calidad:** Vitest (unitarias e integración), Playwright (E2E), ESLint, validador arquitectónico AST (`scripts/check-architecture.ts`) y CI/CD en GitHub Actions.
* **Desacoplamiento entre Módulos:** Comunicación exclusiva mediante interfaces en `ports/inbound/` e inyección desde `src/infrastructure/composition/`. Cada subsistema puede correr contra adaptadores `seeded` (datos determinísticos del escenario de referencia) o `prisma` mediante `MES_ADAPTER_<MODULO>` (el modo `seeded` está bloqueado automáticamente en `NODE_ENV=production`).

---

## Mapa de Módulos y Estado Actual

| Bloque | Módulo / Esquema BD | Ruta UI | Alcance funcional | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **M 0.1** | `identity`, `audit` | `/login`, `/profile`, `/admin/*` | Autenticación, RBAC (8 roles), política de seguridad y bitácora inmutable | ✅ Implementado |
| **M 0.2 / 0.3** | `master-data`, `configuration` | `/admin/master-data`, `/admin/parameters` | Catálogos maestros, parámetros operativos versionados e inmutables y *seeds* | 🟡 Base BD + puertos listos *(UI pendiente)* |
| **S1** | `reception` | `/reception` | Contratos de suministro, báscula (TMH), laboratorio de entrada, *stockpiles* y *blending* (RF-008 a RF-017) | 🔵 Listo para desarrollo paralelo |
| **S2** | `operations` | `/operations` | Recetas, turnos, control bihorario, paradas y producción de concentrados (RF-018 a RF-024) | 🔵 Listo para desarrollo paralelo |
| **S3** | `balance` | `/balance` | Cubicación WIP en espesadores, *snapshot*, balance 2/3 productos y reconciliación (RF-025 a RF-031) | 🔵 Listo para desarrollo paralelo |
| **S4** | `commercial` | `/commercial` | Certificación comercial, *Smelter Terms*, *blending* comercial, despacho y valorización (RF-032 a RF-037) | 🔵 Listo para desarrollo paralelo |
| **Transversal** | `integration` | — | Eventos críticos para automatización (n8n) y asistencia analítica informativa (RF-038 a RF-040) | 🔵 Puerto base listo |

---

## Arranque Rápido Local

> Para el detalle completo del flujo de trabajo, variables de entorno y solución de problemas, consulta **[`docs/working-agreement.md`](docs/working-agreement.md)**.

### Prerrequisitos
* **Node.js** >= 22 LTS
* **Docker Desktop** (en ejecución)
* **Git**

### Puesta en marcha
```bash
# 1. Instalar dependencias exactas
npm ci

# 2. Configurar variables locales a partir de la plantilla
cp .env.example .env

# 3. Levantar PostgreSQL 17 (dev en :5432 y test en :5433)
docker compose up -d --wait

# 4. Generar cliente Prisma, aplicar migraciones y sembrar datos de referencia + demo
npm run db:generate
npm run db:migrate:deploy
npm run db:seed:demo

# 5. Iniciar servidor de desarrollo
npm run dev
