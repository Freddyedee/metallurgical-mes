# Plan técnico — RF-025, incremento 5: interfaz y pruebas E2E

- **Estado:** APROBADA con sus dos supuestos de circuitos (2026-12-27). Autorizadas 5a-0 y 5a.
- **Fecha:** 2026-12-27
- **Especificación:** `docs/requirements/RF-025_ESPECIFICACION.md` (CU-025)
- **Base:** casos de uso del incremento 4

## 1. Confirmado por el responsable humano (2026-12-27)

| Tema | Decisión |
|---|---|
| Navegación | Lista con filtros, formulario de nueva cubicación y página de detalle |
| Certificación | «Calcular» muestra resultados; «Certificar» se habilita si nada cambió después y pide confirmación |
| Corrección | Página propia, con el mismo formulario y motivo obligatorio |
| Extra | Dibujo del espesador, en la vista previa y en el detalle |
| Código | Convención de Usuarios: páginas por ruta, `_components` y `_actions` comunes |
| Fecha inicial | Último día de producción terminado |
| Usuario de desarrollo | Lo crea el responsable humano |
| D5-1 Números | Coma para decimales y punto para miles. En nivel, densidad y sólidos el punto se rechaza |
| D5-2 Metales | Se muestran todos los metales valiosos, también los vacíos, en el formulario y en el detalle |
| D5-3 Circuitos | Solo se cubican los `ACTIVO`. Los `EN_MANTENIMIENTO` aparecen deshabilitados |
| D5-3 Contrato | Autorizada una consulta nueva en datos maestros, sin cambiar las existentes |
| D5-4 Certificador | El detalle no muestra el nombre; queda en la auditoría |

## 2. Hueco del incremento 4

CU-025 (paso 4) muestra volumen, masa, metal y ΔI **antes** de confirmar. No hay caso de uso que calcule sin guardar. Se añaden dos:

| Caso de uso | Qué hace | Permiso |
|---|---|---|
| `PreviewHoldup` | Las mismas comprobaciones y cálculos que certificar, más ΔI. No guarda ni audita | `balance.holdup.certify` |
| `GetHoldupFormOptions` | Circuitos disponibles y último día terminado | `balance.records.view` |

`PreviewHoldup` y `CertifyHoldup` comparten el cálculo, para que la vista previa y el certificado no puedan diferir. Certificar vuelve a calcular en el servidor.

## 3. Pantallas

```text
/balance/holdup            Lista: circuito, desde, hasta. Código, día, TMS, revisión
/balance/holdup/new        Circuito + día → espesadores precargados
/balance/holdup/[id]       Certificado: lecturas, masa, metal, ΔI, dibujo
/balance/holdup/[id]/edit  Corrección con motivo
```

```text
Nueva cubicación        Circuito [CIR-FLOT-01 ▾]   Día [2026-12-20]  [Preparar]
                                  CIR-FLOT-0X (en mantenimiento, no disponible)
ESP-CONC-01  Activo
  Nivel de cama (m) [1,5000]  Densidad [1,6660]  Sólidos % [61,1400]
  Cu %    [25,000000]  Origen [Estimada]  Referencia [      ]
  Au g/t  [         ]  (sin registrar)
  Zn %    [         ]  (sin registrar)
[Calcular]
Resultados   Volumen · TMS · metal · ΔI            (dibujo del espesador)
[Certificar]
```

| Situación | Qué ve el usuario |
|---|---|
| Ya certificado | Enlace al certificado, sin formulario |
| Circuito en mantenimiento | Aparece en el selector, deshabilitado y con el motivo |
| Punto en una lectura | «Use coma para decimales» junto al campo |
| Metal sin ley | En el detalle, «No registrado» |
| Sin lectura de operación | Campos vacíos y aviso de captura manual |
| Turnos sin cerrar o ley estimada | Aviso; no bloquea |
| Balance certificado | Aviso y sin botones de certificar o corregir |
| Error de validación | Mensaje junto al campo del espesador |
| ΔI sin apertura | «No disponible», nunca cero |
| Rol de solo consulta | Lista y detalle, sin botones de acción |

## 4. Organización del código

```text
src/app/(authenticated)/balance/holdup/
├── page.tsx · new/page.tsx · [id]/page.tsx · [id]/edit/page.tsx
├── _components/
│   ├── holdup-filters.tsx     holdup-table.tsx
│   ├── holdup-form.tsx        vessel-fields.tsx     grade-fields.tsx
│   ├── results-panel.tsx      certificate-view.tsx
│   └── thickener-diagram.tsx
├── _actions/
│   └── preview-holdup.ts · certify-holdup.ts · update-holdup.ts
└── _lib/
    ├── number-format.ts       coma decimal y punto de miles, sin Number()
    ├── parse-holdup-form.ts   FormData → entrada del caso de uso
    └── thickener-shape.ts     proporciones del dibujo
```

**Reglas de diseño**

- Las páginas son componentes de servidor y solo invocan casos de uso; no acceden a la base.
- Los componentes de cliente se limitan al formulario. No calculan resultados.
- Ninguna cantidad pasa por `Number()` (P3), tampoco en el dibujo.
- Máximo 200 líneas por archivo. El límite de ESLint se amplía a estas carpetas y a `.tsx`.
- Antes de programar se leen las guías de `node_modules/next/dist/docs/`, como exige `AGENTS.md`.

### Formato numérico (D5-1)

La interfaz convierte el texto al formato interno; el dominio no cambia.

| Campo | Se acepta | Se rechaza |
|---|---|---|
| Nivel, densidad, sólidos | `1,6660` | `1.6660` |
| Leyes | `25,5` · `1.500,25` | `1.5` · `15.00` (un punto de miles separa grupos de tres cifras) |

Todo lo que se muestra o se precarga usa el mismo formato.

### Circuitos (D5-3)

- Contrato: un método nuevo en `MasterDataQueryService` que lista todos los circuitos con su estado, con su prueba de contrato. Commit aparte marcado como cambio de contrato.
- Regla: certificar y previsualizar exigen circuito `ACTIVO`. Sustituye a D4-5 e **I-13**, que admitían `EN_MANTENIMIENTO`; la especificación, el código y su prueba se actualizan en 5a.
- Sin cambios para espesadores: uno en mantenimiento dentro de un circuito activo se sigue midiendo (I-06).
- Se asume que consultar y corregir un certificado existente sigue permitido aunque su circuito pase después a mantenimiento.
- Se asume que los circuitos `INACTIVO` no aparecen en el selector de nueva cubicación.

## 5. Calidad

| Referencia | Aplicación |
|---|---|
| ISO/IEC 25010:2023, capacidad de interacción | Errores junto al campo, confirmación antes de guardar, avisos visibles |
| WCAG 2.2 nivel AA (criterios aplicables) | Etiquetas en todos los campos, uso con teclado, avisos no basados solo en color, texto alternativo del dibujo |
| ISO/IEC/IEEE 29119 | Pruebas unitarias, de integración y E2E |

No se declara conformidad formal.

## 6. Pruebas

| Nivel | Cobertura |
|---|---|
| Unitarias | Formato numérico, lectura del formulario, proporciones del dibujo, `PreviewHoldup` (no guarda), circuito en mantenimiento rechazado |
| Contrato | La consulta nueva de circuitos, con el adaptador Prisma |
| E2E | ACT-06 certifica y corrige (CA-09, CA-11); error de validación visible (CA-04); rol de consulta sin botones y rol sin permiso rechazado (CA-12) |

Las E2E usan la base de pruebas y sus propios usuarios.

**Guion de demostración:** certificar el 2026-12-19 a mano (1,50 m, 61,14 %, 1,666) da 40 TMS; certificar el 2026-12-20 con 1,60 m, 63,01 % y 1,665 da 50 TMS y ΔI = +10.

## 7. Entrega

| Parte | Contenido |
|---|---|
| 5a-0 | Cambio de contrato de datos maestros y regla de circuito activo |
| 5a | `PreviewHoldup`, opciones, formato numérico, lista, nueva y detalle |
| 5b | Corrección y dibujo |
| 5c | E2E, guion de demostración y cierre de la trazabilidad |

Un commit por parte, con revisión tuya entre ellas.

## 8. Pendiente

- Autorización de 5b y 5c.

## 9. Resultado de 5a-0 y 5a

- Pruebas unitarias, integración, tipos, lint, arquitectura y compilación sin errores.
- Recorrido temporal en navegador, sobre la base de pruebas y con `next dev`: rechazo del punto en una lectura, cálculo, certificación de dos días, ΔI = +10 TMS, detalle y lista. No sustituye a las E2E de 5c.

**Hallazgo que condiciona 5c.** Con `NODE_ENV=production` (`next start`, que usan las E2E) la regla D-07 prohíbe los adaptadores simulados de operaciones y de estado del balance, y no existen los reales. Las pantallas de cubicación fallan en ese modo. La protección no se ha modificado; la forma de ejecutar las E2E está pendiente de decisión.

**Diferencia con el plan.** La navegación interna está en `balance/holdup/layout.tsx`: una prueba compartida exige que el diseño de `balance` no altere su contenido.

## 10. Parte 5c: pruebas E2E

**Decisiones del responsable humano (2026-12-27):** suite aparte sobre `next dev`, sin tocar D-07, y paso propio en la CI.

```powershell
npm run test:e2e:holdup
```

| Criterio | Escenario en `tests/e2e-holdup/holdup.spec.ts` |
|---|---|
| CA-03 | Captura vacía sin lectura y precarga con lectura |
| CA-04 | Punto en una lectura y nivel fuera de rango |
| CA-09 | Certificar dos días, ΔI = +10 TMS y auditoría |
| CA-10 | Corrección con comparación, motivo y revisión 2 |
| CA-11 | Segundo servidor con el balance certificado: no se corrige |
| CA-12 | Rol de consulta sin acciones; rol ajeno rechazado |

Resultado local: 5 de 5, y las 6 E2E existentes siguen pasando.

**Límites**

- No prueban el build de producción: las pantallas no funcionan en él mientras operaciones y el estado del balance sean simulados.
- CA-11 en E2E comprueba la corrección; el bloqueo de certificaciones nuevas queda cubierto por las unitarias.
- El paso de la CI no se ha ejecutado en GitHub.
