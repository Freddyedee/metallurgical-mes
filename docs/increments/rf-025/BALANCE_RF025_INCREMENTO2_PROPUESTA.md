# Propuesta técnica — RF-025, incremento 2: datos compartidos y regla de dominio

- **Estado:** APROBADA e IMPLEMENTADA (`3c0e228`), verificada localmente el 2026-12-27. Resultado en §8. Sin PR ni CI.
- **Fecha:** 2026-12-27
- **Aprobación:** D2-1 a D2-5 aprobadas el 2026-12-27; D2-2 revisada y aprobada el mismo día (`ESP-REL-02`).
- **Módulo:** `balance` (S3), con cambios en `master-data`, `shared` y `scripts/`
- **Especificación:** `docs/requirements/RF-025_ESPECIFICACION.md`
- **Propuesta base:** `docs/architecture/BALANCE_RF025_TECHNICAL_PROPOSAL.md` (B-02 y B-05; entrega por incrementos, sección 6)
- **Contexto:** proyecto académico. No es un sistema para operación real de planta. Se prefiere la solución más directa que demuestre el requisito y sea verificable.

## 1. Objetivo y alcance

Dejar los datos de referencia y el verificador de arquitectura en un estado coherente antes de persistir nada (incremento 3). Este incremento cambia archivos compartidos, por eso va en un PR aparte, etiquetado `shared`.

**Dentro**

- Corregir la doble contabilización de B-02 en los datos iniciales.
- Corregir las lecturas incoherentes de B-05 en el escenario de referencia.
- Añadir al verificador una regla que impida que el dominio de un módulo dependa de sus propias capas de aplicación o adaptadores.
- Probar que el escenario de referencia reproduce las cifras del Anexo A a través del dominio ya implementado.

**Fuera**

- Persistencia, migraciones y restricción única por día (incremento 3).
- Casos de uso y control de acceso (incremento 4).
- Pantallas (incremento 5).
- Contrato con S2 para B-06 (`contract-request`).
- Importación de geometría desde Excel o CSV. RF-005 es el propietario de la geometría; una importación sería una funcionalidad nueva. Queda diferida (sección 7).

## 2. Decisiones

| ID | Tema | Decisión propuesta | Motivo |
|---|---|---|---|
| D2-1 | Espesador compartido (B-02) | `CIR-FLOT-02` recibe un espesador propio de concentrado, `ESP-CONC-02`, con la misma geometría que `ESP-CONC-01`. | Evita que el mismo material se cubique en dos circuitos. Es lo más simple: no hay reglas nuevas de reparto. |
| D2-2 | Espesador de relaves (revisado 2026-12-27) | Cada espesador pertenece a un único circuito, también los de relaves: `ESP-REL-02` para `CIR-FLOT-02`, con la geometría de `ESP-REL-01`. | Una sola regla sin excepciones. Los relaves no entran en ΔI, así que el coste es una fila de datos. |
| D2-3 | Lecturas del escenario (B-05) | Caso A: 1.50 m, 61.14 %, 1.666 g/cm³. Caso B: 1.60 m, 63.01 %, 1.665 g/cm³. Las masas declaradas no cambian. | Ver verificación en §4. |
| D2-4 | Regla de dominio del verificador | Un archivo en `src/modules/<m>/domain/` solo puede importar `domain/` de su propio módulo, `src/shared/` y paquetes externos permitidos. | Hoy la regla R1.3 solo prohíbe `@prisma/client` y `next`. Un dominio podría importar `application/` o `adapters/` de su módulo sin que nadie lo detecte. |
| D2-5 | Limitación del modelo geométrico (F-04) | Se declara como limitación académica: el modelo no está validado con datos de planta ni con un metalurgista. Se valida solo contra los valores de referencia de la especificación y contra una verificación independiente de alta precisión. | Es lo que corresponde a un proyecto académico. Se registra para que no se presente como validado. Confirmada el 2026-12-27. |

## 3. Diseño

### 3.1 Datos iniciales (`prisma/seed.ts`)

- Añadir el espesador `ESP-CONC-02` (`CONCENTRADO`, `includeInDeltaI: true`), con los mismos valores geométricos y de par que `ESP-CONC-01`.
- Añadir el espesador `ESP-REL-02` (`RELAVES`, `includeInDeltaI: false`), con la geometría de `ESP-REL-01`.
- Cambiar la asignación de `CIR-FLOT-02` a `ESP-CONC-02` y `ESP-REL-02`. Sus asignaciones anteriores se sustituyen, no se suman.
- No añadir lecturas para `ESP-CONC-02`: ningún caso del escenario lo usa todavía.

Efecto en los recuentos del seed: 4 espesadores y 4 asignaciones circuito–espesador. Hoy son 2 y 4. Las asignaciones no cambian porque `CIR-FLOT-02` ya tenía dos y se sustituyen.

### 3.2 Escenario de referencia (`src/shared/demo-scenario/mes-demo-scenario.ts`)

- Caso A: `bedHeightM` de `1.2000` a `1.5000`; sólidos y densidad según D2-3.
- Caso B: `bedHeightM` de `1.4500` a `1.6000`; sólidos y densidad según D2-3.
- Las masas declaradas (40 y 50 TMS) y el resto del escenario no cambian.

### 3.3 Regla del verificador (`scripts/check-architecture.ts`)

Nueva regla **`R1_DOMAIN_INTERNAL`**, añadida junto a `R1_DOMAIN_IMPORT`:

- Alcance: archivos `src/modules/<m>/domain/**`.
- Un import (estático, dinámico o de tipo) que resuelva dentro de `src/modules/<m>/` es válido solo si su segmento siguiente es `domain`.
- Son válidos los imports a `@/shared/**`, a paquetes externos que no estén prohibidos y a rutas relativas dentro de `domain/`.
- Cualquier otro caso produce una violación con la misma forma que las demás reglas.

**Antes de fusionar**, ejecutar la regla sobre todo el repositorio. Si aparece alguna violación existente, se informa al responsable humano. No se añade a la lista blanca sin aprobación, porque la lista blanca actual está cerrada por decisión de M 0.1.

### 3.4 Pruebas de la regla

En `tests/unit/scripts/check-architecture.test.ts`, con casos positivos y negativos:

- Dominio que importa `application/` propio → violación.
- Dominio que importa `adapters/` propio → violación.
- Dominio que importa `@/shared/...` → sin violación.
- Dominio que importa `domain/` propio con ruta relativa → sin violación.
- Archivo fuera de `domain/` que importa `application/` propio → sin violación por esta regla.

## 4. Pruebas

Niveles según ISO/IEC/IEEE 29119. Qué prueba cada uno:

| Nivel | Prueba | Criterio |
|---|---|---|
| Unitario | Casos de la regla `R1_DOMAIN_INTERNAL` (§3.4) | D2-4 |
| Unitario (datos) | El escenario, pasado por `calculateHoldup`, da 40.0000 TMS en A y 50.0000 TMS en B; el ΔI con apertura de 40 TMS es 0 en A y +10.0000 TMS en B; el ΔM de cobre es +2.5000 t en B | CA-05, CA-08, B-05 |
| Integración | Lista exacta de asignaciones: cada espesador en un único circuito | CA-01, B-02 |
| Integración | Recuentos de `tests/integration/e2e-db-reset.integration.test.ts`: espesadores 2 → 4; asignaciones 4 → 4 | D2-1, D2-2 |
| Regresión | `tests/unit/shared/mes-demo-scenario.test.ts` y los contratos de `master-data` y `operations` | Sin cambio de contrato |

Las pruebas de integración requieren PostgreSQL. Si no está disponible localmente, se dice así en el informe; no se marca como verificada.

**Pruebas que cambian por diseño:** el recuento de espesadores. Se actualizan porque el dato cambia a propósito, no para hacer pasar una prueba. Se indicará cada cambio en el PR.

**Verificación del B-05 (realizada en esta propuesta):** con la fórmula de RF-025 (D = 12 m, Hc = 1.8 m):

| Caso | Lecturas propuestas | Volumen (m³) | TMS |
|---|---|---:|---:|
| A | 1.50 m, 61.14 %, 1.666 g/cm³ | 39.2699 | 40.0000 (40.000030) |
| B | 1.60 m, 63.01 %, 1.665 g/cm³ | 47.6591 | 50.0000 (49.999973) |

Ambos casos cuadran a 4 decimales, como exige RQ-01. Esta comprobación se hizo fuera del código productivo, con aritmética decimal de alta precisión. La prueba unitaria de §4 la repetirá sobre el código real.

## 5. Criterio de salida del incremento

1. `npm run typecheck`, `npm run lint`, `npm run check:architecture` y `npm run test:unit` sin errores.
2. `npm run build` sin errores.
3. Verificador ejecutado sobre el repositorio completo, con el resultado informado.
4. Pruebas de integración ejecutadas o declaradas como no ejecutadas, con el motivo.
5. Trazabilidad de la especificación actualizada: CA-01, CA-05, CA-08 con las pruebas nuevas.
6. Ninguna prueba debilitada; cada cambio de expectativa explicado en el PR.

## 6. Estándares y criterios de ingeniería aplicados

| Estándar | Aplicación concreta |
|---|---|
| ISO/IEC/IEEE 29148:2018 | Cada cambio de datos se traza a B-02, B-05 y a un criterio de aceptación de la especificación. |
| ISO/IEC/IEEE 12207:2017 | Cambios compartidos en un PR aparte, con línea base identificable y revisión antes de continuar. |
| ISO/IEC 25010:2023 | Mantenibilidad (modularidad): la regla impide que el dominio se acople a capas que cambian con más frecuencia. |
| ISO/IEC/IEEE 29119 | Pruebas en niveles unitario, integración y regresión, con criterios de aceptación definidos antes de ejecutarlas. |

## 7. Diferido y condiciones de revisión

| Elemento | Motivo | Revisar cuando |
|---|---|---|
| Importación de geometría desde Excel o CSV | Funcionalidad nueva, no requerida por RF-025 | Se solicite explícitamente en RF-005 |
| Validación del modelo geométrico con datos de planta (F-04) | Proyecto académico (D2-5) | Si el proyecto se presenta como sistema operativo |
| Restricción única por espesador y día (B-02, base de datos) | Es persistencia | Incremento 3 |
| Contrato con S2 para UUID o código (B-06) | Es integración | Antes del incremento 4 |

## 8. Resultado

Las cinco preguntas de la propuesta (D2-1 a D2-5 y el destino del PR) se aprobaron el 2026-12-27.

| Comprobación | Resultado |
|---|---|
| Tipos, lint y arquitectura (repositorio completo) | Sin violaciones |
| Compilación | Sin errores |
| Pruebas unitarias | 495 de 495 |
| Pruebas de integración | 34 de 34, sobre un PostgreSQL 17 temporal creado desde `docker/postgres/init` |

**Hallazgos**

| Hallazgo | Efecto | Tratamiento |
|---|---|---|
| El seed usa `upsert` y no retira asignaciones | Re-sembrar una base anterior deja `CIR-FLOT-02` con sus dos espesadores antiguos y los dos nuevos | Recrear la base de desarrollo, con autorización |
| El volumen de `postgres-test` es anterior a los esquemas actuales | `mes_migrator` no puede crearlos y la integración falla en ese contenedor | Recrear el volumen, con autorización |
