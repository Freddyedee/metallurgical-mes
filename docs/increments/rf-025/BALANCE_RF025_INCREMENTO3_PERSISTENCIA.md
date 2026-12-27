# Propuesta técnica — RF-025, incremento 3: persistencia

- **Estado:** APROBADA (P-1 a P-5, 2026-12-27), IMPLEMENTADA y verificada localmente. Resultado en §8.
- **Fecha:** 2026-12-27
- **Especificación:** `docs/requirements/RF-025_ESPECIFICACION.md`
- **Propuesta base:** `BALANCE_RF025_TECHNICAL_PROPOSAL.md`, sección 4 «Persistencia». Este documento la detalla.
- **Convenciones:** `docs/guides/conventions.md` (tipos decimales, P2, P3, §4 y §5), `docs/guides/working-agreement.md` §3.

## 1. Alcance

**Dentro:** esquema Prisma de `balance`, migración, puerto y adaptador de repositorio, y pruebas de integración.

**Fuera:** casos de uso, permisos, auditoría de las operaciones, ley sugerida y bloqueo por balance certificado (incremento 4); pantallas (incremento 5).

## 2. Modelo lógico

Tres tablas en el esquema `balance`. Se guardan las **entradas** de cada medición y la masa certificada. El metal fino y ΔI no se guardan: se calculan a partir de ellas.

```mermaid
erDiagram
    holdup_certificates ||--|{ holdup_vessel_measurements : contiene
    holdup_vessel_measurements ||--o{ holdup_vessel_grades : registra

    holdup_certificates {
        uuid id PK
        string code UK
        date production_date
        int sequence
        uuid circuit_id "master_data, sin FK"
        string circuit_code
        timestamptz cut_at
        int parameters_revision
        enum status
        string certified_by_user_id "identity, sin FK"
        timestamptz certified_at
        string updated_by_user_id
        timestamptz updated_at
        int revision
    }
    holdup_vessel_measurements {
        uuid id PK
        uuid certificate_id FK
        date production_date FK
        uuid thickener_id "master_data, sin FK"
        string vessel_code
        enum vessel_status
        boolean include_in_delta_i
        decimal diameter_m
        decimal cylinder_height_m
        decimal cone_height_m
        decimal max_bed_height_m
        decimal bed_height_m
        decimal pulp_density
        decimal solids_pct
        decimal volume_m3
        decimal dry_mass_tms
    }
    holdup_vessel_grades {
        uuid id PK
        uuid measurement_id FK
        string element_symbol
        enum unit
        decimal grade
        enum source
        string assay_reference
    }
```

### Relaciones

| Relación | Cardinalidad | Cómo se garantiza |
|---|---|---|
| Certificado → mediciones | 1 a 1..n | Clave foránea compuesta `(certificate_id, production_date)`, `ON DELETE RESTRICT`. El mínimo de una medición lo garantiza el dominio |
| Medición → leyes | 1 a 0..n | Clave foránea `measurement_id`, `ON DELETE RESTRICT`. Cero leyes solo con cama sin sólidos |
| Circuito, espesador, usuario y elemento | Referencia | Valor escalar sin clave foránea entre esquemas (P2) |

La clave foránea compuesta impide que una medición tenga un día distinto al de su certificado. Ese día está repetido a propósito: permite la restricción contra el doble conteo.

Los códigos, el estado y la geometría se copian en el momento de certificar. Así un cambio posterior en RF-005 no altera el certificado (CA-10).

### Tipos

| Dato | Tipo | Origen de la convención |
|---|---|---|
| Geometría y nivel de cama | `Decimal(12,4)` | Igual que `master_data.thickeners` |
| Densidad | `Decimal(9,4)` | Propuesto: no hay tipo lógico definido |
| Sólidos | `Decimal(9,4)` | `PERCENT` |
| Volumen y masa seca | `Decimal(16,4)` | `MASS_T`; el volumen lo toma por analogía |
| Ley | `Decimal(14,6)` | `GRADE` |
| Instantes | `Timestamptz(3)` | Igual que el resto del esquema |

Enumeraciones nuevas, propias de `balance`: estado del certificado (`INVENTARIO_TRANSITO_CUBICADO`), estado del espesador, unidad de ley (`%`, `g/t`) y origen de la ley. No se reutilizan las de `master_data` porque P2 separa los esquemas.

## 3. Restricciones de integridad

| Restricción | Tipo | Criterio |
|---|---|---|
| `code` único | `UNIQUE` | CA-09 |
| `(production_date, sequence)` único; `sequence` de 1 a 99 | `UNIQUE`, `CHECK` | B-03 |
| `(circuit_id, production_date)` único | `UNIQUE` | CA-02 |
| `(thickener_id, production_date)` único | `UNIQUE` | CA-14 |
| `(certificate_id, thickener_id)` único | `UNIQUE` | Cobertura |
| `(measurement_id, element_symbol)` único | `UNIQUE` | Un metal una sola vez |
| Geometría mayor que cero | `CHECK` | RF-025.13 |
| Nivel entre 0 y el máximo, sin superar cono más cilindro | `CHECK` | CA-04 |
| Con cama: densidad > 1 y sólidos presentes; sólidos entre 0 y 100 | `CHECK` | CA-04, I-03 |
| Volumen y masa no negativos; ley no negativa y hasta 100 si es % | `CHECK` | CA-04 |

La suma de leyes en % (I-07) y el rango de cada elemento (RF-004) dependen de varias filas o de otro módulo. Los valida el dominio, no la base.

**Privilegios.** `mes_app` recibe `SELECT`, `INSERT` y `UPDATE`, sin `DELETE`. No son tablas inmutables, porque B-01 permite editar, así que no llevan el *trigger* de inmutabilidad.

## 4. Repositorio

El puerto vive en `ports/outbound/holdup/` y el adaptador en `adapters/outbound/holdup/`.

| Operación | Uso |
|---|---|
| `findById` | Detalle y edición |
| `findByCircuitAndDate` | Evitar duplicados y obtener la apertura de ΔI (día anterior) |
| `list` | Listado por circuito y rango de fechas |
| `nextSequence` | Secuencia diaria para el código |
| `create` | Certificado, mediciones y leyes en una transacción |
| `update` | Solo si `revision` coincide con la leída |

- El adaptador usa `getActivePrismaClient`, de modo que el incremento 4 pueda guardar la auditoría en la misma transacción (RQ-03).
- Las violaciones de unicidad se traducen a errores propios: corte ya certificado, espesador ya certificado, secuencia tomada (el caso de uso reintentará) y conflicto de revisión.
- Las cantidades entran y salen como `DecimalString` (P3).

## 5. Pruebas

| Prueba de integración | Criterio |
|---|---|
| Guardar y leer un certificado sin perder precisión | RQ-01 |
| Rechazar el segundo certificado del mismo circuito y día | CA-02 |
| Rechazar el mismo espesador en otro certificado del día | CA-14 |
| Rechazar valores fuera de límites insertados sin pasar por el dominio | CA-04 |
| Cambiar la geometría maestra no altera el certificado | CA-10 |
| Dos ediciones simultáneas: la segunda recibe conflicto | RF-025.14 |
| Un fallo dentro de la transacción no deja filas parciales | RQ-03 |
| `mes_app` no puede borrar | Menor privilegio |

## 6. Migración

1. Declarar modelos en `prisma/schema/balance.prisma`.
2. Cerrar la migración con el paso del guardián (`conventions.md` §5.3): `git merge origin/main`, `prisma migrate dev --create-only`, y añadir a mano los `CHECK` y los privilegios.
3. Aplicarla a las bases locales y ejecutar las pruebas.

Las ramas de *feature* no versionan migraciones; el paso 2 es la excepción prevista para el guardián. **Requiere que el responsable humano actúe como guardián y lo autorice.**

**Condición previa:** recrear las bases locales. La de pruebas es anterior a los esquemas actuales y la de desarrollo conserva asignaciones antiguas al re-sembrar. Recrearlas borra sus datos.

**Observación:** `conventions.md` §4.1 ubica la función de inmutabilidad en `configuration`, pero la migración vigente la creó en `audit`. No afecta a este incremento.

## 7. Decisiones que se piden

| ID | Pregunta | Recomendación | Motivo |
|---|---|---|---|
| P-1 | ¿Existe un certificado mensual? | No. El cierre mensual usa el certificado del último día de cada mes | Evita duplicar datos y una columna de tipo de corte |
| P-2 | ¿Qué precisión admiten las entradas? | Rechazar más de 4 decimales en lecturas y más de 6 en leyes, en el dominio | Si la base redondea, recalcular desde lo guardado daría otro resultado (RN-15) |
| P-3 | ¿Se guarda el código o se deriva? | Guardar `code`, `production_date` y `sequence` | El código es el identificador oficial del documento |
| P-4 | ¿La edición puede cambiar los espesadores del certificado? | No. Corrige lecturas y leyes; permite añadir un metal, no quitarlo | `mes_app` no tiene `DELETE` |
| P-5 | ¿Quién genera la migración y se recrean las bases? | Sí a ambas, según §6 | Sin eso no se pueden probar las restricciones |

P-2 añade una validación pequeña al dominio del incremento 1, con su prueba y la actualización de la especificación.

B-06 (identificadores con S2) no condiciona estas tablas: guardan el identificador y el código del espesador.

## 8. Resultado

| Comprobación | Resultado |
|---|---|
| Migración `20261227150000_holdup_certificates` sobre bases vacías | Aplicada en desarrollo y pruebas |
| Sincronía migraciones–esquema (base *shadow* temporal) | Sin diferencias |
| Privilegios de `mes_app` | `SELECT`, `INSERT`, `UPDATE`; sin `DELETE` |
| Pruebas de integración | 53 de 53, con 19 nuevas |

**Desviaciones y notas**

- La migración crea el esquema `balance` si no existe; sin eso fallaba sobre la base *shadow*.
- La migración se generó con `prisma migrate diff`, porque `mes_migrator` no puede crear la base *shadow* de `migrate dev`.
- La edición no reescribe la geometría congelada. El incremento 4 debe recalcular con la geometría guardada, no con la maestra.
- Recrear la base de desarrollo eliminó sus usuarios y auditoría. Respaldo local fuera del repositorio.
