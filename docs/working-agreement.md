# Acuerdo de Trabajo del Equipo — MES Metalúrgico v1.0

Guía operativa de una página para desarrollar en paralelo sobre **S1–S4** después del cierre de Sprint 0 (**Gate 1**).

---

## 1. Cómo levantar el entorno local en 5 comandos

**Prerrequisitos:** Node.js **22+** (requerido por `--experimental-strip-types` y `process.loadEnvFile`), Docker Desktop activo, y archivo `.env` creado a partir de `.env.example` con valores locales únicos (`POSTGRES_DEV_ADMIN_PASSWORD`, `MES_DEV_MIGRATOR_PASSWORD`, `MES_DEV_APP_PASSWORD`, `POSTGRES_TEST_*`, `MES_TEST_*`, `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `TEST_DATABASE_URL` y `TEST_MIGRATION_DATABASE_URL`).

```bash
npm ci
docker compose up -d
npm run db:generate
npm run db:migrate:deploy && npm run db:seed:demo
npm run dev
```

* `docker compose up -d` levanta `postgres-dev` (`127.0.0.1:5432`) y `postgres-test` (`127.0.0.1:5433`).
* En **PowerShell 5.1**, ejecuta el paso 4 con `;` o en dos líneas (`npm run db:migrate:deploy; npm run db:seed:demo`). Si `ExecutionPolicy` bloquea `npm.ps1` o `npx.ps1`, usa `npm.cmd` y `npx.cmd` (p. ej. `npm.cmd run dev`, `npx.cmd prisma validate`).
* **Cambio en `docker/postgres/init/`:** esos scripts solo corren al crear un volumen vacío. Si cambian, todo el equipo ejecuta `docker compose down -v`, vuelve a levantar con `docker compose up -d` y repite migraciones y seed.
* **Nota de scripts:** los seeds viven en `prisma/seed.ts` (aún no existe `prisma/seeds/`) y los scripts vigentes de BD en `package.json` son `db:generate`, `db:migrate:deploy`, `db:migrate:status`, `db:seed` (`reference`) y `db:seed:demo` (`reference` + `demo`).

---

## 2. Propiedad de archivos, primer hito (Semana 1) y adaptadores

| Rol | Rama | Propiedad principal | Primer hito (Semana 1) |
| --- | --- | --- | --- |
| **Dev 1 (S1)** | `feat/s1-reception` | `src/modules/reception/`, `src/app/(authenticated)/reception/`, `src/infrastructure/composition/reception.ts`, `prisma/schema/reception.prisma`, `tests/*/reception/` | Contrato de suministro (RF-008), camión con TMH (RF-009), certificación de laboratorio (RF-012), apilado en *stockpile* (RF-015). |
| **Dev 2 (S2)** | `feat/s2-operations` | `src/modules/operations/`, `src/app/(authenticated)/operations/`, `src/infrastructure/composition/operations.ts`, `prisma/schema/operations.prisma`, `tests/*/operations/` | Publicar receta (RF-018), abrir turno (RF-019), ventana bihoraria (RF-020/RF-021), cerrar turno (RF-023). |
| **Dev 3 (S3)** | `feat/s3-balance` | `src/modules/balance/`, `src/app/(authenticated)/balance/`, `src/infrastructure/composition/balance.ts`, `prisma/schema/balance.prisma`, `tests/*/balance/` | Cubicar WIP (RF-025), congelar *snapshot* (RF-026), balance preliminar de 2 productos (RF-027) contra los casos A y B del Anexo A. |
| **Dev 4 (S4)** | `feat/s4-commercial` | `src/modules/commercial/`, `src/app/(authenticated)/commercial/`, `src/infrastructure/composition/commercial.ts`, `prisma/schema/commercial.prisma`, `tests/*/commercial/` | Certificar lote comercial (RF-032), *Smelter Terms* (RF-033), simular *blending* (RF-034), confirmar despacho (RF-035) y emitir valorización (RF-036). *(UI CRUD de M 0.2/M 0.3 asignada por defecto a Dev 4; reasignable al cierre de Semana 3.)* |
| **Guardián (`freddy`, D-08)** | Compartidos / transversales | `src/shared/`, `src/modules/audit/`, `src/modules/identity/domain/permissions.ts`, `src/app/_shared/`, `src/app/_server/`, `src/components/layout/navigation.ts`, `prisma/schema/{base,master-data,configuration,identity,audit,integration}.prisma`, `prisma/migrations/`, `prisma/seed.ts`, `prisma.config.ts`, `docker/`, `.github/`, `scripts/`, `package.json`, `package-lock.json`, `adapter-mode.ts` y composición/módulos transversales | Revisión de archivos compartidos, propiedad dual en `ports/inbound/` y generación de migraciones oficiales. |

**Selección de adaptadores (`MES_ADAPTER_<MODULO>=seeded|prisma`, D-07):**

* `src/infrastructure/composition/adapter-mode.ts` resuelve `MES_ADAPTER_RECEPTION`, `MES_ADAPTER_OPERATIONS`, `MES_ADAPTER_BALANCE`, `MES_ADAPTER_COMMERCIAL` e `MES_ADAPTER_INTEGRATION` (por defecto `seeded` en dev/test). `MES_ADAPTER_MASTER_DATA` y `MES_ADAPTER_CONFIGURATION` solo admiten `prisma`.
* Para ejercitar las dos ramas de RF-032 con el adaptador *seeded* de balance, puede usarse `MES_SEEDED_BALANCE_CERTIFIED=true`.
* **Bloqueo de producción:** si `NODE_ENV=production` y cualquier módulo resuelve a `seeded`, la composición **lanza un error fatal al arrancar**. De igual modo, `prisma/seed.ts` aborta antes de conectarse a la BD si `SEED_PROFILE=demo` (o `--profile=demo`) se ejecuta con `NODE_ENV=production`.

---

## 3. Regla de oro de migraciones

1. En local, itera sobre tu propia BD de desarrollo con `npx prisma db push`.
2. Sincroniza tu rama con `main` usando **`git merge origin/main`** (sin exigir `rebase`). Tras traer nuevas migraciones de `main`, actualiza tu BD con `npm run db:migrate:deploy` (o `npx prisma migrate reset` + `npm run db:seed:demo` si necesitas recrearla desde cero).
3. **Prohibido versionar archivos dentro de `prisma/migrations/` en ramas de *feature*.**
4. Si tu PR modifica `prisma/schema/*.prisma`, el job `static-and-unit` debe pasar en verde; el paso `migrate diff` en `database-and-integration` emitirá intencionalmente una advertencia (`::warning::`) para avisar al guardián.
5. Antes del merge, **el guardián (`freddy`)** sincroniza con `origin/main`, genera la migración oficial (`npx prisma migrate dev --create-only --name <descripcion>`), agrega el SQL manual que Prisma no genera (triggers de inmutabilidad `prevent_immutable_row_mutation`, `REVOKE UPDATE, DELETE`, `GRANT`s y restricciones `CHECK`), valida y sube ese último commit al PR.
6. Una migración ya fusionada en `main` **no se edita**; cualquier ajuste es una migración nueva.

---

## 4. Protocolo de contratos (`ports/inbound/`)

* Un consumidor que necesite un método o campo nuevo abre un issue con etiqueta **`contract-request`** al módulo proveedor; **nunca** edita un puerto ajeno.
* Solo el proveedor modifica su `ports/inbound/` mediante un PR etiquetado **`contract-change`** (revisión dual `@DEVx @GUARDIAN`).
* **Cambio aditivo** (método nuevo o campo opcional): aviso al equipo y revisión del consumidor principal. **Cambio incompatible:** issue previo, aprobación de consumidores y actualización en el mismo PR del adaptador *seeded*/real, la suite de contrato y los consumidores.
* **Regla permanente:** cada puerto cuenta con su suite de contrato (`tests/unit/<modulo>/contracts/<puerto>.contract.ts`). Ningún módulo cambia `MES_ADAPTER_<MODULO>` de `seeded` a `prisma` sin pasar al 100 % la suite de contrato contra su adaptador real.

---

## 5. Rituales y reglas de convivencia

* **Daily de 10 minutos:** qué hice, qué haré, qué me bloquea y qué contrato necesito.
* **Bloqueo > 2 horas:** avisar de inmediato, sin esperar a la siguiente daily.
* **Ramas y PRs:** ramas de vida corta (**≤ 3 días**), PR pequeños (referencia **~400 líneas** sin archivos generados) y sincronización frecuente con `git merge origin/main`.
* **Archivos compartidos:** PR dedicado con etiqueta **`shared`**. SLA de revisión del guardián: **≤ 24 horas hábiles** (con suplente designado en sus ausencias).
* **E2E en CI:** corre en `push` a `main` y bajo demanda en PR con la etiqueta `run-e2e`.
