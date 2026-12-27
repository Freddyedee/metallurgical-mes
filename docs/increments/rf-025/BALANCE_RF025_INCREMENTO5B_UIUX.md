# Diseño — RF-025, parte 5b: corrección, dibujo y experiencia de uso

- **Estado:** APROBADA (D5B-1 a D5B-3, 2026-12-27), IMPLEMENTADA. Resultado en §11.
- **Fecha:** 2026-12-27
- **Base:** `BALANCE_RF025_INCREMENTO5_INTERFAZ.md`, parte 5a (commit `62c76d3`)

## 1. Objetivo

Que una persona que no conoce el sistema sepa, en cada pantalla, **dónde está, qué hacer, para qué sirve cada botón y por qué no puede usarlo** cuando está desactivado.

## 2. Confirmado por el responsable humano

| Tema | Decisión |
|---|---|
| Orientación | Barra de pasos numerados y ayuda siempre visible |
| Corrección | Tabla «antes y después», motivo y confirmación |
| Dibujo | A escala: cono y cilindro, cama, nivel máximo, cotas y resultado |
| Alcance | Todas las pantallas de cubicación. Cabecera y menú comunes no se tocan |

## 3. Reglas de interfaz

Basadas en los principios de interacción de ISO 9241-110:2020 y en WCAG 2.2 AA (criterios aplicables). No se declara conformidad formal.

1. Cada pantalla empieza con un título y una frase que dice para qué sirve.
2. Cada botón dice la acción que hace («Calcular sin guardar», no «Aceptar»).
3. Un botón desactivado muestra al lado el motivo y cómo resolverlo.
4. Cada campo indica unidad, rango admitido y un ejemplo con coma.
5. Las siglas se explican donde aparecen: TMS (toneladas métricas secas), ΔI (variación de inventario).
6. Los avisos dicen si bloquean o no.
7. Una lista vacía explica por qué y ofrece el siguiente paso.
8. Ningún aviso depende solo del color.
9. Fechas en `dd/mm/aaaa` y estados en lenguaje corriente.

## 4. Pantallas

### Lista

```text
Cubicación de inventario en tránsito
Aquí se certifica cuánto concentrado quedó en los espesadores al cierre de cada día.

[+ Nueva cubicación]  Registrar las lecturas de un día que aún no tiene certificado

(sin resultados)
No hay certificados entre el 26/11/2026 y el 26/12/2026.
Cambie las fechas o pulse «Nueva cubicación».
```

### Nueva cubicación

```text
① Elegir corte ─ ② Lecturas ─ ③ Calcular ─ ④ Certificar
Paso 2 de 4: anote lo medido al cierre del día.

⚠ Hay turnos sin cerrar. Aviso informativo: puede continuar.

ESP-CONC-01
  Nivel de cama (m)  [1,6]     De 0 a 2,5. Altura del sólido asentado.

[Calcular sin guardar]   Muestra el resultado para revisarlo
[Certificar] (desactivado)  Primero pulse «Calcular sin guardar»
```

### Detalle

```text
CUB-ESP-20261220-01 · Certificado · revisión 1
Dibujo del espesador  |  Resultado  |  Lecturas y leyes

[Corregir certificado]  Cambiar un dato mal registrado. Pide motivo y queda auditado
```

### Corrección

```text
① Editar ─ ② Comparar ─ ③ Motivo y guardar

                   Certificado   Nuevo
Nivel de cama (m)      1,6        1,5     Cambiado
Masa seca (TMS)     50,0000    40,0000    Cambiado (−10,0000)
Ley Cu (%)             25         25      Igual

Motivo de la corrección (obligatorio) [                    ]
[Guardar corrección]   [Cancelar sin cambios]
```

Si el balance está certificado, «Corregir» aparece desactivado con su motivo. El rol de solo consulta no lo ve.

## 5. Dibujo del espesador

SVG generado en el servidor o en el navegador a partir de la geometría **guardada** en el certificado: diámetro, alturas de cono y cilindro, nivel máximo y nivel de cama. Las coordenadas se calculan con aritmética decimal (P3). Lleva texto alternativo con los mismos datos.

## 6. Cambios técnicos

| Elemento | Cambio |
|---|---|
| Caso de uso `PreviewCorrection` | Nuevo: recalcula sin guardar con la geometría congelada. Comparte el cálculo con `UpdateHoldup` |
| Ruta `balance/holdup/[id]/edit` | Nueva, con su acción de servidor |
| Componentes | `step-bar`, `page-intro`, `action-with-help`, `comparison-table`, `thickener-diagram` |
| `_lib` | `thickener-shape.ts` (proporciones), `messages.ts` (textos de ayuda en un solo lugar) |
| Contratos y base de datos | Sin cambios |

Máximo 200 líneas por archivo.

## 7. Pruebas

| Nivel | Cobertura |
|---|---|
| Unitarias | `PreviewCorrection` no guarda y coincide con `UpdateHoldup`; bloqueo por balance y permiso; proporciones del dibujo; diferencias de la tabla |
| Navegador (temporal) | Corregir un certificado y revisar las pantallas |
| Tuya | Que una persona sin contexto certifique y corrija sin ayuda; anotar dónde duda |

Las E2E permanentes siguen en 5c.

## 8. Entrega

| Commit | Contenido |
|---|---|
| 5b-1 | Guía y textos en lista, nueva y detalle |
| 5b-2 | Corrección con «antes y después» |
| 5b-3 | Dibujo del espesador |

## 9. Supuestos que necesitan tu confirmación

| ID | Supuesto |
|---|---|
| D5B-1 | La corrección no permite cambiar el circuito ni el día, solo lecturas y leyes |
| D5B-2 | No se puede guardar una corrección si nada cambió |
| D5B-3 | «Cancelar» vuelve al certificado sin pedir confirmación |

## 10. Pendiente fuera de alcance

La cabecera común muestra «Control de Identidad y Acceso» en todos los módulos.

## 11. Resultado

- Commits 5b-1, 5b-2 y 5b-3.
- Pruebas unitarias, integración, tipos, lint, arquitectura y compilación sin errores.
- Recorrido temporal en navegador, con `next dev` sobre una copia del proyecto y la base de pruebas: lista vacía, cálculo con dibujo, certificación, rechazo sin cambios, rechazo al quitar un metal, motivo obligatorio y corrección a revisión 2.
- Añadido no previsto: los botones de envío esperan a que la página sea interactiva; antes, un clic temprano recargaba la pantalla y perdía lo escrito.
- Sin hacer: la prueba con una persona sin contexto (§7).
