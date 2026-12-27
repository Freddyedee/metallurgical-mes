# Propuesta técnica — RF-025: cubicación de inventario en tránsito (WIP)

- **Estado:** PROPUESTA. B-01 a B-05 aprobadas por el responsable humano (2026-12-26); distribución de archivos y límites de tamaño (sección 4) aprobados el mismo día. B-06 resuelta el 2026-12-27 (D4-1). Incrementos 1 a 4 implementados; reconciliado el 2026-12-27. No autoriza por sí misma cambios de código, esquema ni contratos.
- **Fecha:** 2026-12-26
- **Módulo:** `balance` (S3)
- **Especificación:** `docs/requirements/RF-025_ESPECIFICACION.md` define el requisito; este documento define el diseño.
- **Requisito:** RF-025 de `docs/requirements/02_Especificacion_Software_MES_V1.md` (línea base v1.1), con las simplificaciones de `D-09` en `docs/management/SPRINT0_DECISIONS.md`.
- **Decisiones aplicables:** DA-001 a DA-009, D-01 a D-09 y reglas P1 a P5 de `docs/guides/conventions.md`.

## 1. Objetivo y alcance

El Ingeniero Metalurgista (ACT-06) registra, por circuito y día de producción, cuánto concentrado queda retenido en los espesadores. El sistema calcula la masa seca, el metal fino y la variación ΔI respecto al día anterior, y emite el certificado `CUB-ESP`.

| Incluido | Excluido |
|---|---|
| Espesadores `CONCENTRADO` con `includeInDeltaI = true`, no `INACTIVO` (I-06) | Espesadores `RELAVES` y equipos `FILTRO` |
| Método geométrico: cono parcial o cono + cilindro | Factor de llenado (eliminado en v1.1) |
| Precarga de lecturas de cierre y captura manual | Telemetría |
| Ley `ESTIMADA` o `ENSAYO_UNDERFLOW` | Alerta por antigüedad del ensayo (eliminada en v1.1) |
| Emisión y edición auditada del certificado | *Snapshot* (RF-026), balance (RF-027) y sellado (RF-030) |

El análisis original (`docs/context/`) describe un alcance mayor. Donde difiere, esta propuesta sigue la v1.1.

## 2. Decisiones

### B-01 — Edición del certificado

**Problema.** RN-09 y el análisis original exigen que un certificado emitido sea inmutable y se corrija con una nueva versión. La v1.1 y `D-09` permiten editarlo directamente hasta `BALANCE_CERTIFICADO`. Además, RF-026 bloquea cambios retroactivos desde el pre-cierre, antes de ese estado.

**Recomendación.** Seguir la v1.1: se edita la misma fila, con motivo obligatorio y valores anterior y nuevo en auditoría. Si ya hay un *snapshot*, este no cambia y habrá que generar otra versión para usar el dato corregido. La edición se rechaza si está certificado el balance del día o el del día siguiente, que usa este certificado como apertura.

### B-02 — Espesador compartido entre circuitos

**Problema.** `prisma/seed.ts` asigna `ESP-CONC-01` a `CIR-FLOT-01` y también a `CIR-FLOT-02`. Al cubicar ambos circuitos, el mismo material se contaría dos veces.

**Recomendación.** Impedir que un espesador se certifique más de una vez por día de producción, mediante una restricción única en la base de datos. En los datos iniciales, dar a `CIR-FLOT-02` su propio espesador. Repartir un espesador entre circuitos queda fuera, porque ningún requisito define cómo hacerlo.

**Estado.** Datos corregidos en el incremento 2: cada espesador, también de relaves, pertenece a un único circuito (`ESP-CONC-02` y `ESP-REL-02`). La restricción única queda para el incremento 3.

### B-03 — Significado de `GG` en `CUB-ESP-YYYYMMDD-GG`

**Problema.** Ningún documento lo define. Podría venir de «guardia», pero la v1.1 ya no cubica por turno.

**Recomendación.** Usarlo como secuencia de dos dígitos por día (`01`, `02`…), de modo que dos circuitos no generen el mismo código.

### B-04 — Origen de la ley sugerida

**Problema.** La v1.1 pide sugerir la ley ponderada de concentrado. El contrato de `operations` ofrece dos fuentes con resultados distintos: los lotes del escenario dan 25.25 % Cu y la lectura de cierre del espesador, 25.00 %. Solo la segunda cuadra con el Anexo A. Esa lectura únicamente incluye Cu.

**Recomendación.** Para Cu, sugerir la ley de la lectura de cierre. Si falta, o para otro metal, usar el promedio de los lotes del día ponderado por TMS, cuando exista. Sin ninguna fuente, ACT-06 introduce la ley e indica su origen. No se amplía el contrato en este incremento.

### B-05 — Lecturas incoherentes en el escenario de referencia

**Problema.** Las lecturas de `ESP-CONC-01` en `mes-demo-scenario.ts` no producen las masas que declara el propio escenario con la fórmula de RF-025 y la geometría sembrada (D = 12 m, cono = 1.8 m):

| Caso | Lecturas actuales (cama, sólidos, densidad) | TMS declarada | TMS calculada |
|---|---|---:|---:|
| A | 1.20 m, 62 %, 1.65 g/cm³ | 40.0000 | 20.5686 |
| B | 1.45 m, 63 %, 1.68 g/cm³ | 50.0000 | 37.5439 |

**Recomendación.** Corregir solo las lecturas y conservar las masas, que sostienen el cuadre del Anexo A:

| Caso | Lecturas propuestas | TMS calculada |
|---|---|---:|
| A | 1.50 m, 61.14 %, 1.666 g/cm³ | 40.0000 |
| B | 1.60 m, 63.01 %, 1.665 g/cm³ | 50.0000 |

Es un archivo compartido, por lo que requiere un PR aparte con etiqueta `shared`.

**Estado.** Aplicado en el incremento 2; la columna «Lecturas actuales» describe la situación anterior.

### B-06 — Identificadores entre datos maestros y `operations`

**Problema.** `master-data` identifica circuitos y espesadores por UUID. El adaptador simulado de `operations` usa códigos (`CIR-FLOT-01`), así que consultarlo con el UUID no devuelve lecturas.

**Resolución (2026-12-27).** `circuitId` es el identificador interno; los espesadores se relacionan por `vesselCode`. La recomendación original que sigue queda sin efecto en lo relativo al código.

**Recomendación.** Relacionar los espesadores por `vesselCode`, que ya existe en el contrato, y acordar con S2 que el parámetro `circuitId` acepte UUID o código, también en el adaptador real. El adaptador simulado ya acepta el código. Requiere un `contract-request` a S2; no cambia la firma.

## 3. Reglas de cálculo

Con `r = D/2`, `h` = nivel de cama y `Hc` = altura del cono:

```text
h = 0         V = 0
0 < h ≤ Hc    V = (1/3)·π·(r·h/Hc)²·h
h > Hc        V = (1/3)·π·r²·Hc + π·r²·(h − Hc)

TMS     = V · densidad · (%sólidos / 100)
Metal (t)  = TMS · ley / 100     (ley en %)
Metal (kg) = TMS · ley / 1000    (ley en g/t, según RN-05)
ΔI(día) = TMS(día) − TMS(día anterior)
```

- Toda la aritmética usa `src/shared/decimal/decimal.ts`, con π como constante de al menos 40 dígitos. No se usa `Math.PI`.
- La TMS se redondea a 4 decimales al persistir. ΔI se calcula con esos valores persistidos, para que coincida con lo que muestran los certificados.
- **El metal fino y ΔI no se persisten; se derivan** de la masa y la ley guardadas. Así no pueden quedar desactualizados al editar un certificado. El metal se expresa en t o kg según RN-05.
- ΔI exige el certificado del día inmediatamente anterior. Si falta, como en la primera cubicación, se muestra «no disponible», nunca cero.
- Si falta la ley de un metal en un espesador con masa, solo la ΔI de ese metal queda no disponible (I-05).
- ΔI se calcula por espesador. Si un equipo aparece en un solo corte, ΔI queda no disponible y se identifica el equipo. RF-026 deberá definir cómo tratar una incorporación o baja.
- El cierre mensual reutiliza los certificados diarios: último día del mes menos último día del mes anterior. No existe un certificado mensual aparte.

**Validaciones que impiden guardar**

| Condición | Regla |
|---|---|
| Nivel de cama | `0 ≤ h ≤ maxBedHeightM`, sin superar además `cono + cilindro` |
| Sólidos | Entre 0 y 100 % |
| Densidad | Mayor que 1.0 g/cm³ cuando `h > 0` |
| Ley | No negativa y dentro del rango del elemento en RF-004; las leyes en % suman como máximo 100 (I-07) |
| Estado del equipo | Se omiten los `INACTIVO`; los `EN_MANTENIMIENTO` se miden (I-06) |
| Cobertura | Todos los espesadores aplicables del circuito, sin equipos ajenos |
| Metales | Al menos una ley cuando la cama tiene sólidos; el caso de uso debe entregar solo elementos `METAL_VALIOSO` |
| Período | Día de producción ya finalizado según la hora de corte y la zona de planta |

La regla de metales es un mínimo: los metales exigidos por circuito se comprobarán en RF-026 y RF-027. Tampoco se exige aquí que los turnos estén cerrados, porque RF-026 ya lo controla; la pantalla solo lo advierte.

## 4. Diseño

### Distribución de archivos (aprobada)

Cada capa se agrupa por capacidad. `holdup` corresponde a RF-025; RF-026 a RF-030 añadirán sus propias carpetas.

```text
src/modules/balance/
├── domain/holdup/
│   ├── bed-volume.ts            volumen: cono y cilindro
│   ├── dry-mass.ts              masa seca
│   ├── fine-metal.ts            metal fino en t o kg
│   ├── inventory-variation.ts   ΔI
│   ├── reading-validation.ts    límites físicos
│   └── holdup-certificate.ts    reglas del certificado
├── application/
│   ├── dto/holdup/
│   ├── errors/
│   └── use-cases/holdup/
│       ├── prepare-holdup.ts
│       ├── certify-holdup.ts
│       ├── update-holdup.ts
│       ├── get-holdup.ts
│       └── list-holdups.ts
├── ports/outbound/holdup/
│   └── holdup-certificate-repository.ts
└── adapters/outbound/holdup/
    ├── prisma-holdup-certificate-repository.ts
    └── holdup-certificate-mapper.ts
```

Las pruebas unitarias siguen la misma división en `tests/unit/balance/`: `domain/holdup/` y `application/holdup/`. Los archivos existentes de `balance` no se mueven.

**Límites de tamaño en `balance`**

- Código: máximo 200 líneas por archivo. Pruebas: máximo 300, separadas por tema.
- ESLint falla al superarlos. No se desactiva la regla para evitar el fallo.
- Al acercarse al límite, se divide por responsabilidad, no por número de líneas.

### Integración

- **Reutilización:** `MasterDataQueryService`, `OperationalConfigReader`, `OperationsQueryService`, `AuthorizationService`, `AuditWriter` y `PrismaTransactionRunner`.
- **Contratos:** no se modifica ninguna firma de los 8 puertos. RF-026 consultará los certificados dentro del propio módulo.
- **Selección de adaptador:** los certificados se guardan siempre con Prisma. `MES_ADAPTER_BALANCE` sigue controlando solo el estado del balance, simulado hasta RF-030.
- **Límite conocido:** hasta RF-030 no existe un balance certificado real. La regla de bloqueo se implementa y prueba con el servicio simulado; RF-030 deberá hacer atómica esa comprobación.

### Persistencia

Tablas nuevas en `prisma/schema/balance.prisma`:

| Tabla | Contenido principal |
|---|---|
| `holdup_certificates` | Código único, circuito, día de producción, instante de corte, estado, revisión de parámetros, usuario, fechas y `revision` |
| `holdup_vessel_measurements` | Espesador, geometría e `includeInDeltaI` congelados, lecturas, volumen y TMS |
| `holdup_vessel_grades` | Elemento, unidad congelada, ley, origen y referencia opcional del ensayo |

- Únicos: `(circuit_id, production_date)` y `(thickener_id, production_date)`. El segundo requiere repetir el día en la tabla de mediciones.
- Restricciones `CHECK` para nivel, sólidos, densidad, ley y masa no negativa.
- Referencias a otros módulos por ID escalar, sin claves foráneas (P2).
- `mes_app` no tiene permiso `DELETE`. La edición actualiza las mediciones y leyes existentes; un metal registrado puede corregirse, pero no quitarse.
- `revision` evita que dos ediciones simultáneas se sobrescriban; la segunda recibe un conflicto.
- La migración oficial la genera el guardián, según `docs/guides/working-agreement.md`.

### Seguridad y auditoría

- Certificar y editar: `balance.holdup.certify`, asignado solo a ACT-06. Consultar: `balance.records.view`. Ambos permisos ya existen.
- El servidor recalcula todo; no acepta volumen, TMS ni ΔI enviados por el navegador.
- Acciones `HOLDUP_CERTIFIED` y `HOLDUP_UPDATED`, categoría `OPERATIONAL_AND_METALLURGICAL`, en la misma transacción que el certificado. Si la auditoría falla, no se guarda nada.

### Interfaz

- `/balance/holdup`: listado por circuito y fecha.
- `/balance/holdup/new`: formulario con precarga y vista previa calculada en el servidor.
- `/balance/holdup/[id]`: detalle, ΔI y edición.

La subnavegación vive en `balance/layout.tsx`; no se toca `navigation.ts`.

## 5. Pruebas

**Valores de referencia** con la geometría de `ESP-CONC-01`:

| Nivel de cama | Tramo | Volumen (m³) |
|---:|---|---:|
| 0 | Vacío | 0.0000 |
| 1.2000 | Cono parcial | 20.1062 |
| 1.8000 | Límite del cono | 67.8584 |
| 2.5000 | Cono + cilindro (máximo) | 147.0265 |

| Nivel | Cobertura |
|---|---|
| Unitarias, dominio | Volúmenes, continuidad en el límite del cono, unidades (% y g/t), cada validación y ΔI positiva, negativa, nula y no disponible |
| Unitarias, aplicación | Permisos, precarga con y sin lecturas, filtro de equipos, conflicto de revisión y bloqueo por balance certificado |
| Integración | Restricciones, unicidad, reversión si falla la auditoría y no retroactividad al cambiar geometría o `includeInDeltaI` |
| E2E | ACT-06 certifica y edita; un rol sin permiso es rechazado |

**Criterio de aceptación numérico (Anexo A, con B-05):** apertura de 40 TMS; el caso A da ΔI = 0 y el caso B da ΔI = 10.0000 TMS y 2.5000 t de Cu.

## 6. Entrega por incrementos

| # | Incremento | Depende de | Estado al 2026-12-27 |
|---|---|---|---|
| 1 | Dominio, pruebas unitarias y límites de tamaño en ESLint | Autorización para programar | Hecho (`66597fc`) |
| 2 | Cambios compartidos (PR `shared`): datos de B-02 y B-05, y regla que impida al dominio importar otras capas de su módulo | Revisión del guardián | Hecho (`3c0e228`), sin PR |
| 3 | Esquema, repositorio e integración | 1 | Hecho; detalle en `BALANCE_RF025_INCREMENTO3_PERSISTENCIA.md` |
| 4 | Casos de uso y composición | 3, B-06 | Hecho; detalle en `BALANCE_RF025_INCREMENTO4_CASOS_DE_USO.md` |
| 5 | Interfaz y E2E | 2, 4 | Pendiente |

Cada incremento termina con `typecheck`, `lint`, `check:architecture` y las pruebas correspondientes, y espera revisión antes del siguiente.

**Condiciones previas**

- Antes del incremento 3: poner al día las bases locales. La de pruebas se creó antes de los esquemas actuales, y en la de desarrollo re-sembrar no retira las asignaciones antiguas.
- Dirigir los PR a `main` o ampliar la CI: el *workflow* no se ejecuta en PR hacia `develop`.

## 7. Riesgos

| Riesgo | Mitigación |
|---|---|
| El nivel de cama pesa mucho en el resultado: dentro del cono, el volumen crece con el cubo de `h`, y un error de 1 % en `h` supone cerca de 3 % en TMS | Mostrar la vista previa y ΔI antes de certificar |
| El modelo supone cama horizontal y densidad uniforme | Es el método único aprobado en la v1.1; limitación académica declarada (D2-5) |
| `operations` sigue siendo simulado | Captura manual completa; la precarga es solo una ayuda |
