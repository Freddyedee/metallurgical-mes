# RF-025 — Informe de cierre: cubicación de inventario en tránsito

- **Estado:** CERRADO con el visto bueno del responsable humano (2026-12-27), con los límites de §6.
- **Fecha:** 2026-12-27 · **Rama:** `s3` · **Último cambio de código:** `0bcb220`
- **Especificación:** [RF-025_ESPECIFICACION.md](../../requirements/RF-025_ESPECIFICACION.md)

## 1. Qué hace y por qué

Al cierre de cada día de producción, el Ingeniero Metalurgista certifica cuánto concentrado y cuánto metal quedaron retenidos en los espesadores. Sin ese dato, el balance contaría como perdido el material que solo está en tránsito (PR-012).

## 2. Cómo funciona

```text
Elegir circuito y día → precarga de lecturas y ley → calcular sin guardar → certificar
Certificado → consultar (metal fino, ΔI, dibujo) → corregir con motivo, mientras el balance no esté certificado
```

El servidor obtiene la geometría y calcula todo; el certificado y su auditoría se guardan juntos.

## 3. Resultados esperados (verificables)

| Caso | Entrada | Resultado |
|---|---|---|
| Día 19/12/2026 | nivel 1,5 · densidad 1,666 · sólidos 61,14 · Cu 25 | 40 TMS, ΔI no disponible |
| Día 20/12/2026 | nivel 1,6 · densidad 1,665 · sólidos 63,01 · Cu 25 | 50 TMS, ΔI = +10 TMS |

## 4. Trazabilidad

| Nivel | Dónde está |
|---|---|
| Necesidad → requisito → criterio → diseño → prueba | Especificación, §11 |
| 18 requisitos derivados (RF-025.01 a .18), 4 de calidad | Especificación, §6 |
| 14 criterios de aceptación (CA-01 a CA-14) | Especificación, §9; los 14 están citados en pruebas |
| Decisiones e interpretaciones (B-01 a B-06, I-01 a I-13) | Especificación, §10; documentos de cada incremento |
| Entregas y commits | Tabla siguiente |

| Entrega | Contenido | Commit |
|---|---|---|
| 1 | Cálculo de dominio | `66597fc` |
| 2 | Datos de referencia | `3c0e228` |
| 3 | Tablas, migración y repositorio | `43fb709` |
| 4 | Casos de uso | `c0320cd` |
| 5a-0, 5a | Contrato de circuitos y pantallas | `73f0675`, `62c76d3` |
| 5b | Guía, corrección y dibujo | `f39e88c`, `6d803a8`, `de78031` |
| 5c | Pruebas E2E | `153684b` |
| Corrección | Identificador de circuito | `0bcb220` |

## 5. Verificación

| Control (local, 2026-12-27) | Resultado |
|---|---|
| Unitarias | 546 de 546 |
| Integración | 55 de 55 |
| E2E de cubicación | 5 de 5 |
| E2E anteriores (identidad) | 6 de 6, ejecutadas antes de la corrección del identificador |
| Tipos, lint, arquitectura, compilación | Sin errores |
| Integración continua en GitHub | **No ejecutada** |

**Validación por el usuario:** certificó en su entorno. La corrección y el dibujo aún no tienen su confirmación.

## 6. Límites declarados

| Límite | Se resuelve con |
|---|---|
| No funciona con `NODE_ENV=production`: operaciones y estado del balance son simulados (D-07) | Adaptadores reales de S2 y RF-030 |
| El bloqueo por balance certificado usa el simulador y no es atómico con el guardado | RF-030 |
| La fórmula geométrica no está validada con datos de planta (F-04) | Limitación académica aceptada |
| El detalle no muestra quién certificó; queda en la auditoría (D5-4) | Contrato de nombres de usuario |
| Sin prueba de usabilidad con una persona ajena al sistema | Sesión de prueba |
| La cabecera común dice «Control de Identidad y Acceso» en todos los módulos | Cambio compartido |
| `npm audit`: 4 vulnerabilidades altas en la cadena de `prisma`, sin analizar | Revisión aparte |

## 7. Antes de integrar en `main`

- `s3` está 14 commits por delante de `main` y ninguno por detrás: hoy no habría conflictos.
- La integración continua solo corre con un PR o un *push* a `main`; subir `s3` no la ejecuta.
- El acuerdo de trabajo pide PR pequeños; este es grande (127 archivos).
- Lleva cambios compartidos (etiqueta `shared`), un método nuevo en un contrato (`contract-change`) y una migración generada como guardián.
- Para ejecutar las E2E en el PR hace falta la etiqueta `run-e2e`.
- `RESUMEN_PARA_INSERTAR.md`, en la raíz, viene del primer commit de la rama y no pertenece a RF-025.

## 8. Siguiente requisito de S3

El orden de la línea base es RF-026 → RF-027 → RF-028 → RF-029 → RF-030 (RF-031 diferido).

**RF-026, pre-cierre y *snapshot*:** comprueba que el período esté completo (turnos cerrados, sin lotes pendientes de laboratorio, certificados de cubicación de apertura y cierre) y congela los datos sobre los que se calculará el balance. Consume RF-025 directamente y depende de datos de S1, S2 y S4, hoy disponibles como simulados.
