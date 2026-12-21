# Arquitectura de Directorios, Convenciones y Mapa de Rutas

| Control documental | Valor |
|---|---|
| Identificador | MES-REPO-LAYOUT-001 |
| Versión | 1.0 — Estructura canónica congelada (Fase 0) |
| Fecha | 2026-12-21 |
| Ruta canónica | `docs/architecture/REPOSITORY_LAYOUT.md` |
| Alcance | Todo el repositorio (`M0`–`M4` y Bloque 6) |

> **Regla de cumplimiento obligatorio:** Ningún desarrollador ni agente de IA puede crear carpetas de primer nivel, renombrar capas existentes ni inventar rutas URL fuera de este mapa sin aprobación humana previa.

---

## 1. Árbol Canónico del Repositorio

```text
metallurgical_mes/
├── AGENTS.md                               # Directrices globales para agentes de IA
├── docker/postgres/init/                   # Inicialización de roles y esquemas locales
├── docs/
│   ├── PROJECT_STATUS.md                   # Estado vivo y autorizaciones vigentes
│   ├── IDENTITY_IMPLEMENTATION_PLAN.md     # Plan histórico cerrado de M0.1
│   ├── architecture/                       # Documentos arquitectónicos oficiales
│   │   ├── DECISIONS.md                    # DA-001 a DA-009
│   │   ├── REPOSITORY_LAYOUT.md            # ESTE DOCUMENTO (mapa oficial de carpetas y rutas)
│   │   ├── PARALLEL_MODULES_ARCHITECTURE.md# Fronteras, contratos y depuración de RF
│   │   ├── IDENTITY_ACCESS_DESIGN.md
│   │   ├── IDENTITY_TECHNICAL_DECISIONS_E4.md
│   │   └── IDENTITY_TECHNICAL_DECISIONS_E6.md
│   ├── context/                            # Fuentes históricas (solo referencia)
│   │   ├── PROJECT_ANALYSIS.md
│   │   └── TECHNICAL_ESSAY.pdf
│   └── module-packs/                       # Paquetes cerrados "entrar y programar"
│       ├── PACK-M0-SYNC.md
│       ├── PACK-M1-RECEPTION.md
│       ├── PACK-M2-PLANT.md
│       ├── PACK-M3-BALANCE.md
│       └── PACK-M4-COMMERCIAL.md
├── prisma/
│   ├── schema.prisma                       # Multi-esquema PostgreSQL 17 (DA-003, DA-009)
│   └── migrations/                         # Migraciones versionadas (mes_migrator)
├── scripts/                                # Scripts CLI operativos server-only (ej. bootstrap-admin.ts)
├── src/
│   ├── shared/                             # SOLO utilidades puras seguras para dominio
│   │   └── decimal.ts                      # Único punto de entrada de decimal.js
│   ├── contracts/                          # SOLO interfaces/DTOs entre módulos (DA-002; 0 lógica, 0 Prisma)
│   │   ├── common.types.ts
│   │   ├── master-data.contract.ts
│   │   ├── configuration.contract.ts
│   │   ├── commercial.contract.ts
│   │   ├── reception.contract.ts
│   │   ├── plant.contract.ts
│   │   └── notifications.contract.ts
│   ├── modules/                            # Cajas cerradas (hexagonal proporcional, DA-006)
│   │   ├── identity/                       # M0.1 (cerrado)
│   │   ├── configuration/                  # M0.1 + M0.3
│   │   ├── audit/                          # M0.1 + M0.3
│   │   ├── master-data/                    # M0.2 (RF-003, RF-004, RF-005)
│   │   ├── reception/                      # M1 (RF-009, RF-012, RF-015, RF-017)
│   │   ├── plant/                          # M2 (RF-018 a RF-024)
│   │   ├── balance/                        # M3 (RF-025, RF-026, RF-028 a RF-031, RF-040)
│   │   └── commercial/                     # M4 (RF-008, RF-032 a RF-038)
│   ├── infrastructure/                     # Adaptadores compartidos y Composition Root (server-only)
│   │   ├── database/                       # PrismaClient, AsyncLocalStorage y TransactionRunner
│   │   ├── composition/                    # 1 archivo por módulo (inyección explícita por constructor)
│   │   │   ├── audit.ts
│   │   │   ├── configuration.ts
│   │   │   ├── identity.ts
│   │   │   ├── master-data.ts
│   │   │   ├── reception.ts
│   │   │   ├── plant.ts
│   │   │   ├── balance.ts
│   │   │   └── commercial.ts
│   │   └── integrations/                   # Conectores externos no-BD
│   │       ├── n8n/                        # RF-039 (NotificationDispatcherPort)
│   │       └── ai/                         # RF-040 (Cliente API LLM consultivo)
│   ├── components/                         # SOLO componentes UI compartidos con >= 2 consumidores reales
│   │   ├── ui/                             # Primitivas (button, input, select, alert, confirm-dialog, etc.)
│   │   └── layout/                         # AppShell, AppHeader, AppSidebar, navigation.ts, paneles de error
│   └── app/                                # Next.js App Router (adaptador de entrada web)
│       ├── _server/                        # Helpers web server-only (session, authorization, error-mapper)
│       ├── _shared/                        # Contratos serializables cliente-servidor (action-result.ts)
│       ├── login/                          # Ruta pública única
│       └── (authenticated)/                # Todas las rutas protegidas del MES
└── tests/
    ├── unit/                               # Agrupado por módulo + web
    │   ├── identity/
    │   ├── configuration/
    │   ├── master-data/
    │   ├── reception/
    │   ├── plant/
    │   ├── balance/
    │   ├── commercial/
    │   └── web/
    ├── integration/                        # Plano: postgres-test-guard.ts + <modulo>-*.integration.test.ts
    └── e2e/                                # Plano: helpers/e2e-db.ts + <modulo>-*.spec.ts