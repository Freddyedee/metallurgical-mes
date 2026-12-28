# RF-025 — Especificación de requisito: cubicación de inventario en tránsito

| Campo | Valor |
|---|---|
| Estado | APROBADA por el responsable humano (2026-12-26). Cada incremento requiere autorización; los incrementos 1 a 5 están implementados (2026-12-27); informe en `docs/increments/rf-025/RF-025_CIERRE.md` |
| Fecha | 2026-12-26 |
| Subsistema | S3 — Balance y Reconciliación Metalúrgica |
| Fuente vigente | RF-025 en `docs/requirements/02_Especificacion_Software_MES_V1.md` (v1.1) y `D-09` |
| Fuente histórica | RF-025, PR-012, SUP-04 y reglas RN en el análisis integral de `docs/context/` |
| Diseño asociado | `docs/architecture/BALANCE_RF025_TECHNICAL_PROPOSAL.md` |

Este documento define **qué** debe hacer el sistema y cómo se comprobará. El **cómo** se construye pertenece a la propuesta técnica. Si difieren, prevalece esta especificación una vez aprobada.

Dos marcas señalan los puntos que las fuentes no resolvían. Se aprobaron el 2026-12-26, salvo I-05 a I-07 (2026-12-27):

- **[B-xx]**: decisión detallada en la propuesta técnica.
- **[I-xx]**: interpretación validada (sección 10).

## 1. Marco normativo

| Referencia | Uso en este documento |
|---|---|
| ISO/IEC/IEEE 29148:2018 | Especificación, calidad, verificación y trazabilidad de requisitos. Es la norma ya adoptada en el ensayo técnico |
| IEEE 830-1998 | Antecedente histórico: fue reemplazada por la 29148. No se usa como norma vigente |
| ISO/IEC 25010:2023 | Clasificación de los requisitos de calidad |
| UML | Casos de uso, secuencia y estados |
| Análisis estructurado | Diagramas de flujo de datos (DFD), que no forman parte de UML |

La adaptación es proporcional: se aplican los principios de la 29148 a un solo requisito. No se declara conformidad formal con la norma.

## 2. Problema y necesidad

El concentrado producido no llega de inmediato al almacén: una parte queda retenida en los espesadores. Si no se mide, el balance lo interpreta como mineral perdido.

**Ejemplo.** Entran 1000 t secas y salen 50.6 t de concentrado y 939.4 t de colas. Suman 990 t, así que parecen faltar 10 t. Si el espesador pasó de 40 a 50 t, esas 10 t siguen en la planta:

```text
Alimentación = Concentrado + Colas + ΔI
1000         = 50.6        + 939.4 + 10
```

| Nivel | Origen |
|---|---|
| Problema | PROB-05: descuadres y falta de visibilidad del inventario en espesadores |
| Necesidad | NEC-05: consolidar datos certificados para cierres auditables |
| Objetivo | OBJ-03 (precisión del balance) y OBJ-05 (integridad y auditoría) |
| Indicadores | KPI-05, KPI-06 y KPI-08 |
| Proceso | PR-012: control de inventarios en tránsito |

## 3. Alcance y actores

**Dentro:** espesadores de corriente `CONCENTRADO` con `includeInDeltaI = true` que no estén en estado `INACTIVO` **[I-06]**, corte diario o mensual, cálculo geométrico, ley, ΔI y certificado `CUB-ESP`.

**Fuera:** espesadores de relaves, tanques de filtro, factor de llenado, telemetría, alerta por antigüedad del ensayo, *snapshot* (RF-026), cálculo del balance (RF-027) y su aprobación (RF-030).

| Actor o sistema | Participación |
|---|---|
| ACT-06 Ingeniero Metalurgista | Actor principal: revisa, corrige, certifica y edita |
| S2 Operación de Planta | Proporciona lecturas de cierre, ley disponible y lotes |
| Datos maestros y configuración | Proporcionan geometría, elementos, hora de corte y zona horaria |
| Auditoría | Conserva el registro de cada operación |
| RF-026 Pre-cierre | Consume los certificados de apertura y cierre |

ACT-04 y ACT-05 no intervienen directamente: sus registros llegan a través de S2.

## 4. Información de entrada y salida

### Entradas

| Dato | Símbolo | Unidad | Origen | Condición |
|---|---|---|---|---|
| Circuito y día de producción | — | — | ACT-06 | Circuito existente; día finalizado **[I-01]** |
| Diámetro | D | m | RF-005 | > 0 |
| Altura del cono | Hc | m | RF-005 | > 0 |
| Altura del cilindro | Hcil | m | RF-005 | > 0 |
| Nivel máximo de cama | hmax | m | RF-005 | > 0 |
| Nivel de cama | h | m | RF-023 o ACT-06 | 0 ≤ h ≤ hmax, sin superar Hc + Hcil |
| Densidad de pulpa | ρ | g/cm³, equivalente a t/m³ | RF-023 o ACT-06 | > 1.0 cuando h > 0 |
| Sólidos | S | % | RF-023 o ACT-06 | 0 ≤ S ≤ 100 |
| Ley por metal | g | % o g/t | Sugerida o ACT-06 | Dentro del rango de RF-004; las leyes en % de un espesador suman como máximo 100 % **[I-07]**; al menos un metal valioso cuando la cama tiene sólidos; máximo 6 decimales **[I-08]** |
| Precisión de las lecturas | — | — | Sistema | Máximo 4 decimales en nivel, densidad y sólidos **[I-08]** |
| Estado del espesador | — | — | RF-005 | `ACTIVO` o `EN_MANTENIMIENTO` **[I-06]** |
| Origen de la ley | — | — | Sistema o ACT-06 | `ESTIMADA` o `ENSAYO_UNDERFLOW` |
| Certificado anterior | — | — | S3 | Para calcular ΔI |

### Salidas

| Dato | Unidad | Destino |
|---|---|---|
| Volumen de cama por espesador | m³ | Certificado |
| Masa seca retenida (TMS) | t | Certificado y RF-026 |
| Metal fino retenido | t para leyes en %; kg para leyes en g/t | Certificado y RF-026 |
| ΔI de masa y de metal | Mismas unidades | Certificado y RF-026 |
| Certificado `CUB-ESP-YYYYMMDD-GG` **[B-03]** | — | ACT-06 y RF-026 |
| Registro de auditoría | — | RF-007 |

## 5. Modelo matemático

Con `r = D / 2`:

| Paso | Condición | Fórmula |
|---|---|---|
| 1. Volumen | h = 0 | V = 0 |
| | 0 < h ≤ Hc | V = ⅓ · π · (r · h / Hc)² · h |
| | h > Hc | V = ⅓ · π · r² · Hc + π · r² · (h − Hc) |
| 2. Masa seca | — | TMS = V · ρ · S / 100 |
| 3. Metal fino | Ley en % | M (t) = TMS · g / 100 |
| | Ley en g/t | M (kg) = TMS · g / 1000 |
| 4. Variación | Existe certificado anterior | ΔI = TMS final − TMS inicial; ΔM = M final − M inicial |

**Coherencia de unidades (RN-24):** 1 g/cm³ = 1 t/m³; por eso m³ · t/m³ da toneladas sin factor de conversión.

**Signo de ΔI:** positivo si el espesador acumuló material, negativo si se vació y cero si no cambió.

### Ejemplo resuelto

Espesador con D = 12 m, Hc = 1.8 m y hmax = 2.5 m. Lecturas: h = 1.60 m, ρ = 1.665 g/cm³, S = 63.01 % y ley = 25 % Cu. Inventario inicial: 40 TMS con la misma ley.

| Paso | Operación | Resultado |
|---|---|---:|
| Tramo | 1.60 ≤ 1.80 | Cono parcial |
| Radio de la cama | 6 · 1.60 / 1.80 | 5.3333 m |
| Volumen | ⅓ · π · 5.3333² · 1.60 | 47.6591 m³ |
| Masa seca | 47.6591 · 1.665 · 0.6301 | 50.0000 TMS |
| Cobre fino | 50 · 25 / 100 | 12.5000 t |
| ΔI | 50 − 40 | +10.0000 TMS |
| ΔM | 12.5 − 10 | +2.5000 t Cu |

Estas lecturas son las de **[B-05]**, ya aplicadas al escenario de referencia (incremento 2).

## 6. Requisitos derivados

RF-025 reúne varias obligaciones en un párrafo. La 29148 recomienda que cada requisito exprese una sola, de modo que pueda verificarse por separado. Esta descomposición **no añade requisitos al catálogo**: conserva el identificador original.

Métodos de verificación: **P** prueba, **I** inspección, **D** demostración.

| ID | El sistema deberá… | Fuente | Verif. | Criterio |
|---|---|---|:---:|---|
| RF-025.01 | incluir únicamente espesadores `CONCENTRADO` del circuito con `includeInDeltaI = true`, en estado `ACTIVO` o `EN_MANTENIMIENTO` **[I-06]** | v1.1, SUP-04 | P | CA-01 |
| RF-025.02 | identificar cada cubicación por circuito y corte, diario o mensual | v1.1, PR-012 | P | CA-02 |
| RF-025.03 | precargar la geometría vigente y las lecturas de cierre disponibles | v1.1 | D | CA-03 |
| RF-025.04 | permitir a ACT-06 ingresar o corregir manualmente las lecturas | v1.1, SUP-01 | D | CA-03 |
| RF-025.05 | rechazar lecturas y leyes fuera de los límites de la sección 4 | v1.1, RN-03 | P | CA-04 |
| RF-025.06 | calcular el volumen con el método geométrico de la sección 5 | v1.1, SUP-04 | P | CA-05 |
| RF-025.07 | calcular la masa seca retenida | v1.1, RN-24 | P | CA-05 |
| RF-025.08 | sugerir una ley de concentrado con origen `ESTIMADA` **[B-04]** | v1.1 | P | CA-06 |
| RF-025.09 | permitir reemplazar la ley sugerida e identificarla como `ENSAYO_UNDERFLOW` | v1.1 | P | CA-06 |
| RF-025.10 | calcular el metal fino según la unidad oficial del elemento | v1.1, RN-05 | P | CA-07 |
| RF-025.11 | calcular ΔI de masa y metal respecto al corte anterior **[I-04] [I-05]** | v1.1, PR-012 | P | CA-08 |
| RF-025.12 | emitir un certificado único en estado `INVENTARIO_TRANSITO_CUBICADO` | v1.1 | P | CA-09 |
| RF-025.13 | congelar en el certificado la geometría e `includeInDeltaI` aplicados | v1.1 | P | CA-10 |
| RF-025.14 | permitir a ACT-06 editar el certificado mientras el balance no esté certificado **[B-01]** | v1.1, D-09 | P | CA-11 |
| RF-025.15 | rechazar la edición cuando esté en `BALANCE_CERTIFICADO` el balance del día o el del día siguiente, que lo usa como apertura **[B-01]** | v1.1, RN-17 | P | CA-11 |
| RF-025.16 | reservar la certificación y la edición a ACT-06 | v1.1, RF-002 | P | CA-12 |
| RF-025.17 | auditar cada certificación y edición con usuario, fecha, valores y motivo **[I-02]** | RF-007 | P, I | CA-13 |
| RF-025.18 | impedir que un mismo inventario se contabilice más de una vez **[B-02]** | PR-012 | P | CA-14 |

La geometría se congela junto con el indicador para que el cálculo pueda reproducirse después (RN-15 y OBJ-05); la v1.1 solo menciona el indicador.

### Requisitos de calidad

| ID | Característica ISO/IEC 25010 | Requisito | Verif. |
|---|---|---|:---:|
| RQ-01 | Adecuación funcional | Los resultados coincidirán con los valores de referencia a 4 decimales, sin redondeos intermedios (D-01) | P |
| RQ-02 | Seguridad | El servidor comprobará el permiso y recalculará los resultados; no aceptará totales enviados por el navegador | P |
| RQ-03 | Fiabilidad | Certificado y auditoría se guardarán juntos o no se guardará ninguno | P |
| RQ-04 | Mantenibilidad | El cálculo no dependerá de interfaz, base de datos ni servicios externos (DA-005) | I |

Las fuentes no fijan un tiempo de respuesta para RF-025. KPI-05 limita a 15 minutos el cierre diario completo; no se deriva de ahí un límite propio.

## 7. Caso de uso CU-025 — Certificar la cubicación

| Campo | Contenido |
|---|---|
| Actor principal | ACT-06 |
| Precondiciones | Sesión válida con permiso; circuito con espesadores aplicables |
| Disparador | Llega el corte diario o mensual |
| Postcondición | Certificado y auditoría guardados; disponible para RF-026 |
| Garantía ante fallo | No queda ningún certificado parcial |

**Flujo principal**

1. ACT-06 selecciona el circuito y el día de producción.
2. El sistema muestra los espesadores aplicables con su geometría, lecturas y ley sugerida.
3. ACT-06 revisa los datos y corrige los que correspondan.
4. El sistema valida y presenta volumen, masa seca, metal fino y ΔI.
5. ACT-06 confirma la certificación.
6. El sistema vuelve a validar y calcular, guarda el certificado y lo audita.
7. El sistema muestra el certificado emitido.

**Flujos alternativos y excepciones**

| Paso | Situación | Respuesta |
|---|---|---|
| 1 | Ya existe un certificado para ese corte | Mostrar el existente; no crear otro |
| 2 | No hay lecturas de cierre | Permitir la captura manual completa |
| 2 | No hay ley para sugerir | Solicitarla a ACT-06 con su origen |
| 3 | El espesador está vacío (h = 0) | Aceptar 0 TMS sin exigir densidad, sólidos ni ley **[I-03]** |
| 4 | Una lectura es físicamente imposible | Indicar equipo, campo y límite; no permitir certificar |
| 4 | No existe el certificado anterior | Mostrar ΔI como «no disponible», nunca como cero **[I-04]** |
| 6 | Otro usuario modificó el certificado a la vez | Rechazar y pedir que se revise la versión actual |
| 6 | Falla la auditoría o el guardado | Cancelar toda la operación |

**Variante: editar.** ACT-06 abre un certificado, cambia los datos, indica el motivo y confirma. El sistema comprueba que el balance no esté certificado y repite los pasos 4 a 7.

## 8. Modelos

Cada diagrama responde una pregunta distinta. No se incluye uno de actividades porque repetiría el flujo del caso de uso.

### 8.1 Contexto (DFD nivel 0): ¿con quién intercambia información?

```mermaid
flowchart LR
    ACT06["ACT-06 Ingeniero Metalurgista"]
    S2["S2 Operación de Planta"]
    DM["Datos maestros y configuración"]
    P0(("0. Cubicar inventario en tránsito"))
    RF26["RF-026 Pre-cierre"]
    AUD["RF-007 Auditoría"]

    ACT06 -->|"corte, lecturas, leyes, motivo"| P0
    S2 -->|"lecturas de cierre, leyes, lotes"| P0
    DM -->|"geometría, elementos, hora de corte"| P0
    P0 -->|"cálculo, errores, certificado"| ACT06
    P0 -->|"certificados de apertura y cierre"| RF26
    P0 -->|"evento auditable"| AUD
```

### 8.2 DFD nivel 1: ¿cómo se transforman los datos?

```mermaid
flowchart TB
    ACT06["ACT-06"]
    S2["S2 Operación"]
    DM["Datos maestros y configuración"]
    P1(("1. Preparar corte"))
    P2(("2. Validar datos"))
    P3(("3. Calcular volumen, TMS y metal"))
    P4(("4. Calcular ΔI"))
    P5(("5. Certificar"))
    D1[("D1 Certificados de cubicación")]
    AUD["RF-007 Auditoría"]
    RF26["RF-026 Pre-cierre"]

    ACT06 -->|"circuito y día"| P1
    DM -->|"geometría y elementos"| P1
    S2 -->|"lecturas y leyes"| P1
    P1 -->|"datos precargados"| P2
    ACT06 -->|"correcciones"| P2
    P2 -->|"errores"| ACT06
    P2 -->|"datos válidos"| P3
    P3 -->|"TMS y metal finales"| P4
    D1 -->|"TMS y metal iniciales"| P4
    P4 -->|"resultados"| P5
    ACT06 -->|"confirmación"| P5
    P5 -->|"certificado"| D1
    P5 -->|"evento"| AUD
    D1 -->|"apertura y cierre"| RF26
```

### 8.3 Secuencia: ¿en qué orden interactúan?

```mermaid
sequenceDiagram
    actor M as ACT-06
    participant B as S3 Balance
    participant D as Datos maestros
    participant O as S2 Operación
    participant A as Auditoría

    M->>B: Seleccionar circuito y día
    B->>B: Comprobar permiso
    B->>D: Solicitar geometría y configuración
    D-->>B: Espesadores aplicables
    B->>O: Solicitar lecturas de cierre y leyes
    O-->>B: Lecturas o sin datos
    B-->>M: Datos precargados
    M->>B: Enviar lecturas y leyes revisadas
    B->>B: Validar y calcular
    alt Datos inválidos
        B-->>M: Errores por equipo y campo
    else Datos válidos
        B-->>M: Volumen, TMS, metal y ΔI
        M->>B: Confirmar certificación
        B->>B: Comprobar permiso, validar y recalcular
        rect rgb(235, 240, 245)
            Note over B,A: Operación indivisible
            B->>B: Guardar certificado
            B->>A: Registrar evento
            A-->>B: Registrado
        end
        B-->>M: Certificado CUB-ESP
    end
```

### 8.4 Estados: ¿qué puede ocurrir con el certificado?

```mermaid
stateDiagram-v2
    direction LR
    state "Editable" as Editable
    state "Bloqueado" as Bloqueado
    [*] --> Editable: certificar
    Editable --> Editable: editar con motivo
    Editable --> Bloqueado: balance certificado
```

En ambos casos el certificado conserva el estado oficial `INVENTARIO_TRANSITO_CUBICADO`. «Editable» y «Bloqueado» son condiciones que dependen del balance, no literales nuevos.

### 8.5 Información: ¿qué datos se conservan y cómo se relacionan?

```mermaid
erDiagram
    CIRCUITO ||--o{ CERTIFICADO : "se cubica en"
    CERTIFICADO ||--|{ MEDICION : contiene
    ESPESADOR ||--o{ MEDICION : "se mide en"
    MEDICION ||--o{ LEY : registra
    ELEMENTO ||--o{ LEY : identifica

    CERTIFICADO {
        string codigo
        date dia_produccion
        string estado
        string usuario
        datetime certificado_en
    }
    MEDICION {
        decimal diametro_m
        decimal altura_cono_m
        boolean incluye_delta_i
        decimal nivel_cama_m
        decimal densidad
        decimal solidos_pct
        decimal tms
    }
    LEY {
        decimal valor
        string unidad
        string origen
    }
```

Es un modelo conceptual. Las tablas y restricciones pertenecen a la propuesta técnica.

## 9. Criterios de aceptación

Salvo indicación contraria, se usa el espesador de la sección 5.

| ID | Dado | Cuando | Entonces |
|---|---|---|---|
| CA-01 | Un circuito con espesadores de concentrado activo, en mantenimiento, inactivo y excluido de ΔI, y uno de relaves | se prepara el corte | aparecen solo el activo y el que está en mantenimiento |
| CA-02 | Un corte ya certificado | se intenta certificar otra vez | no se crea un segundo certificado |
| CA-03 | Un corte con lecturas y otro sin ellas | se preparan | el primero aparece precargado y editable; el segundo permite captura manual |
| CA-04 | h = −0.01, h = 2.51, S = −1, S = 101, ρ = 1.0 con h > 0, o leyes en % que suman 100.01 | se valida cada caso | se rechaza e identifica el campo |
| CA-05 | Los niveles de la tabla siguiente | se calcula | coinciden volumen y TMS |
| CA-06 | Una ley sugerida | ACT-06 la reemplaza por un ensayo | el origen pasa de `ESTIMADA` a `ENSAYO_UNDERFLOW` |
| CA-07 | 50 TMS con 25 % Cu y 30 g/t Au | se calcula el metal | resultan 12.5000 t Cu y 1.5000 kg Au |
| CA-08 | Apertura de 40 TMS y cierres de 50, 40 y 30 TMS | se calcula ΔI | resultan +10, 0 y −10 TMS; sin apertura, «no disponible»; si falta la ley de un metal en un espesador con masa, solo la variación de ese metal queda «no disponible» |
| CA-09 | Datos válidos | ACT-06 certifica | se emite un código único en el estado oficial |
| CA-10 | Un certificado emitido | cambia la geometría o el indicador en RF-005 | sus datos y resultados no cambian |
| CA-11 | Un balance sin certificar y otro certificado | ACT-06 edita la cubicación | se acepta en el primero y se rechaza en el segundo |
| CA-12 | Un usuario con otro rol | intenta certificar o editar | se deniega y no hay cambios |
| CA-13 | Un fallo al registrar la auditoría | se certifica | no se guarda el certificado |
| CA-14 | Un espesador ya certificado ese día en otro circuito | se intenta incluir de nuevo | se rechaza por doble conteo |

**Valores de referencia para CA-05**, con ρ = 1.665 g/cm³ y S = 63.01 %:

| h (m) | Tramo | Volumen (m³) | TMS |
|---:|---|---:|---:|
| 0 | Vacío | 0.0000 | 0.0000 |
| 1.60 | Cono parcial | 47.6591 | 50.0000 |
| 1.80 | Límite del cono | 67.8584 | 71.1914 |
| 2.50 | Cono + cilindro | 147.0265 | 154.2480 |

## 10. Decisiones, interpretaciones y defectos

### Decisiones aprobadas (2026-12-26)

| ID | Pregunta | Decisión |
|---|---|---|
| B-01 | ¿El certificado se edita o se versiona? | Editar con motivo y auditoría |
| B-02 | ¿Puede un espesador pertenecer a dos circuitos? | Cada espesador pertenece a un único circuito (revisado el 2026-12-27) y se certifica una sola vez por día |
| B-03 | ¿Qué significa `GG`? | Secuencia diaria |
| B-04 | ¿Qué ley se sugiere? | La lectura de cierre; si falta, los lotes ponderados |
| B-05 | ¿Se corrigen las lecturas del escenario de referencia? | Sí, conservando las masas |

El detalle está en la propuesta técnica. B-06 trata de la integración con S2 y se resolvió el 2026-12-27: se pide por el identificador interno del circuito (corregida el 2026-12-27); los cruces de espesadores usan `vesselCode`.

La regla de un circuito por espesador se cumple hoy en los datos iniciales de una base vacía; el catálogo de RF-005 todavía permite compartirlo. La garantía contra el doble conteo será la restricción única por espesador y día (incremento 3).

### Interpretaciones validadas (I-01 a I-04: 2026-12-26; I-05 a I-13: 2026-12-27)

| ID | Interpretación | Motivo |
|---|---|---|
| I-01 | Solo se certifica un día de producción ya finalizado | Antes del corte no existe la lectura final |
| I-02 | El motivo es obligatorio al editar, no al certificar | RF-007 registra motivo; la v1.1 no indica cuándo se exige |
| I-03 | Con cama vacía no se exigen densidad, sólidos ni ley | No influyen en el resultado |
| I-04 | Sin certificado anterior, ΔI no está disponible | Mostrar cero afirmaría que no hubo variación |
| I-05 | Si falta la ley de un metal en un espesador con masa, la variación de ese metal no está disponible; la de masa sí | Tratarla como cero inventaría una variación. Un espesador vacío sí contiene cero metal |
| I-06 | Se cubican los espesadores `ACTIVO` y `EN_MANTENIMIENTO`, no los `INACTIVO`. Uno en mantenimiento siempre se mide; si está vacío, se registra h = 0 | La v1.1 no lo precisa; el análisis integral incluye los que están en mantenimiento con remanente. Medirlo evita omitir material |
| I-07 | Las leyes en % de un espesador suman como máximo 100 %. Las leyes en g/t no entran en la suma | Invariante composicional de la v1.1 |
| I-08 | Las lecturas admiten hasta 4 decimales y las leyes hasta 6 | Es la precisión que se conserva; recalcular desde lo guardado debe dar lo mismo (RN-15) |
| I-09 | No hay certificado mensual: el cierre mensual usa los certificados diarios del último día de cada mes | Evita duplicar datos |
| I-10 | La edición corrige lecturas y leyes; no cambia de espesadores ni quita metales | La aplicación no tiene permiso de borrado |
| I-11 | No se certifica ni se edita si está certificado el balance del día o el del siguiente | El siguiente usa este certificado como apertura |
| I-12 | Solo admiten ley los metales valiosos activos en `%` o `g/t`. Al editar se conserva la unidad guardada | El cálculo de metal fino solo define esas unidades |
| I-13 | Solo se cubican circuitos `ACTIVO`; los que están en mantenimiento se muestran como no disponibles (revisada el 2026-12-27) | Decisión del responsable humano |

### Defectos encontrados en las fuentes

No se han modificado los documentos originales.

| ID | Defecto | Tratamiento aquí |
|---|---|---|
| F-01 | El análisis cita PR-013 como proceso de RF-025, pero PR-013 investiga pérdidas; el inventario en tránsito es PR-012 | Se traza a PR-012 |
| F-02 | El análisis cita RN-14 para la masa retenida, pero en el catálogo consolidado RN-14 trata del monitoreo de alimentación | Se traza a RN-05, RN-15 y RN-24 |
| F-03 | RN-09 exige certificados inmutables y la v1.1 permite editar el `CUB-ESP` | Resuelto en B-01 |
| F-04 | SUP-04 pide validar el modelo geométrico con el dominio; no consta esa validación | Limitación académica declarada (D2-5, 2026-12-27): no validado con datos de planta; se verifica solo contra los valores de referencia |

## 11. Trazabilidad

| Origen | Requisitos | Criterios | Código | Prueba |
|---|---|---|---|---|
| PR-012, SUP-04 | RF-025.01 | CA-01 | `holdup-certificate.ts` | `holdup-certificate.test.ts` |
| PR-012, SUP-04 | RF-025.02 | CA-02 | `certify-holdup.ts`, restricción única | `certify-holdup.test.ts`, `holdup-certificate-repository.integration.test.ts` |
| v1.1, SUP-01 | RF-025.03, .04 | CA-03 | `prepare-holdup.ts`, `balance/holdup/new` | `update-and-query.test.ts`, `holdup-form.test.ts`, `holdup.spec.ts` (E2E) |
| RN-03 | RF-025.05 | CA-04 | `reading-validation.ts`, `holdup-certificate.ts` | `reading-validation.test.ts`, `holdup-certificate.test.ts` |
| SUP-04, RN-24 | RF-025.06, .07, RQ-01 | CA-05 | `bed-volume.ts`, `dry-mass.ts` | `calculations.test.ts`, `demo-scenario.test.ts` |
| v1.1 | RF-025.08, .09 | CA-06 | `prepare-holdup.ts`, `holdup-calculation.ts` | `update-and-query.test.ts` |
| RN-05 | RF-025.10 | CA-07 | `fine-metal.ts` | `calculations.test.ts` |
| RN-15, PR-012 | RF-025.11 | CA-08 | `inventory-variation.ts` | `inventory-variation.test.ts`, `demo-scenario.test.ts` |
| DA-005 | RQ-04 | — | Todo `domain/holdup/`, `scripts/check-architecture.ts` | `check-architecture.test.ts` (R1_DOMAIN_INTERNAL) |
| RN-09, RN-17, D-09 | RF-025.12, .14, .15 | CA-09, CA-11 | `certify-holdup.ts`, `update-holdup.ts` | `certify-holdup.test.ts`, `update-and-query.test.ts`, `holdup-use-cases.integration.test.ts` |
| RN-15 | RF-025.13 | CA-10 | `holdup-certificate.ts`, migración `holdup_certificates`, repositorio | `holdup-certificate.test.ts`, `holdup-certificate-repository.integration.test.ts` |
| NEC-07, RF-002, RF-007 | RF-025.16, .17, RQ-02, RQ-03 | CA-12, CA-13 | Casos de uso de `holdup/` | `certify-holdup.test.ts`, `update-and-query.test.ts`, `holdup-use-cases.integration.test.ts` |
| PR-012 (sin doble conteo) | RF-025.18 | CA-14 | Restricción única en base de datos, `prisma/seed.ts` | `holdup-certificate-repository.integration.test.ts`, `e2e-db-reset.integration.test.ts` |

El código está en `src/modules/balance/domain/holdup/` y las pruebas en `tests/unit/balance/domain/holdup/`. Corresponden al incremento 1, implementado y verificado localmente, y aprobado por el responsable humano el 2026-12-27 junto con I-05 a I-07. El incremento 2 (datos de referencia y regla de dominio) se implementó y verificó localmente el 2026-12-27. El incremento 3 (tablas, migración y repositorio) se implementó y verificó localmente el 2026-12-27. El incremento 4 (casos de uso) se implementó y verificó localmente el 2026-12-27. Las partes 5a y 5b (lista, nueva cubicación, detalle, corrección y dibujo) se implementaron el 2026-12-27. Las pruebas E2E (5c) cubren CA-03, CA-04 y CA-09 a CA-12 en `tests/e2e-holdup/holdup.spec.ts`.

### Reglas para los agentes que implementen

1. Implementar solo requisitos aprobados; no resolver por cuenta propia un elemento **[B-xx]** o **[I-xx]** abierto.
2. Citar en cada prueba el criterio que verifica, por ejemplo `CA-05`.
3. Completar las columnas Código y Prueba al entregar.
4. Si el código necesita un comportamiento no descrito, detenerse y proponer un cambio a este documento.
5. No modificar un valor de referencia para que una prueba pase.

### Condición para aprobar la especificación

- [x] B-01 a B-05 decididas.
- [x] I-01 a I-13 validadas.
- [x] Ejemplo resuelto revisado por el responsable humano.
- [x] Autorización de RF-025 registrada en `docs/management/PROJECT_STATUS.md` (incrementos 1 a 5).
