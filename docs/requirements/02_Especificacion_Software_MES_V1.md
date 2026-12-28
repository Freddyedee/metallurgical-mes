# **DOCUMENTO 2: ESPECIFICACIÓN DE SOFTWARE MES — LÍNEA BASE MVP v1.1**

**Aviso de gobierno documental:** Este documento constituye la **única fuente de verdad vinculante** para el diseño técnico, desarrollo de código, pruebas y entrega del sistema MES. El Documento 1 (*Análisis del Dominio Industrial — Actividades 1 a 4*) queda congelado como referencia histórica del proceso físico de planta. Cualquier recorte, simplificación o contrato vigente se rige exclusivamente por esta línea base.

## **RESUMEN EJECUTIVO DE LÍNEA BASE Y ASIGNACIÓN DE SUBSISTEMAS**

### **Estado general de módulos y distribución para equipo de 4 desarrolladores**

| Bloque / Subsistema | Alcance RF (MVP) | RF Diferidos (Fase 2\) | Estado actual | Responsable sugerido |
| :---- | :---- | :---- | :---- | :---- |
| **Módulo 0.1** — Identidad y RBAC | RF-001, RF-002 | — | CERRADO\_M0.1 | Completado (Base común) |
| **Módulo 0.2 y 0.3** — Maestros, Parámetros y AuditLog | RF-003 a RF-007 (esquema \+ *seeds* \+ servicio AuditLog primero; UI CRUD en fase de cierre) | — | APROBADO\_MVP | Núcleo compartido (Sprint 0\) \+ UI por Dev 4 |
| **Subsistema 1 (S1)** — Recepción, Laboratorio y Stockpiles | RF-008, RF-009, RF-012, RF-015, RF-017 | — | APROBADO\_MVP | **Dev 1** |
| **Subsistema 2 (S2)** — Monitoreo de Turnos Operativos | RF-018, RF-019, RF-020, RF-021, RF-022, RF-023, RF-024 | — | APROBADO\_MVP | **Dev 2** |
| **Subsistema 3 (S3)** — Balance y Reconciliación Metalúrgica | RF-025, RF-026, RF-027, RF-028, RF-029, RF-030 | RF-031 | APROBADO\_MVP | **Dev 3** |
| **Subsistema 4 (S4)** — Despacho Comercial y Valorización | RF-032, RF-033, RF-034, RF-035, RF-036 | RF-037 | APROBADO\_MVP | **Dev 4** |
| **Transversal (Bloque 6\)** — Reportes, n8n e IA | RF-038, RF-039 | RF-040 | APROBADO\_MVP | Integración conjunta (Hito final) |

# 

# 

# 

# 

# **ACTIVIDAD 5: IDENTIFICACIÓN DE PROBLEMAS, NECESIDADES, OBJETIVOS E INDICADORES DE ÉXITO**

## **1\. Enfoque Metodológico y Naturaleza del Sistema**

**Naturaleza de la solución (Enfoque MES):** El sistema a construir corresponde a un **MES (*Manufacturing Execution System*)** especializado para plantas concentradoras de mineral (Au, Cu, Zn). Dentro de la pirámide de automatización industrial, este software se ubica en el **Nivel 3 (Supervisión y Ejecución de Operaciones)**: actúa como puente integrador entre los equipos de campo/control automático (Niveles 1 y 2: básculas, sensores, PLC/SCADA y analizadores de laboratorio) y la gestión financiera/comercial (Nivel 4: ERP y contratos internacionales). Su propósito central no es reemplazar la maquinaria física, sino **resolver cómo se captura, valida, almacena, reconcilia y distribuye la información** entre las distintas áreas operativas.

**Criterio de redacción del diagnóstico (Escenario *As-Is*):** Al tratarse de un proyecto *greenfield*, se establece una línea base operativa (*As-Is*) que representa una planta concentradora operando sin MES integrado (planillas Excel desconectadas, bitácoras en papel, radios y criterio individual).

## **2\. Problemas del Proceso Actual (*As-Is*)**

### **2.1 Problema Central Transversal**

En una planta concentradora sin plataforma MES unificada, el problema principal es la **fragmentación de datos en silos departamentales, alta latencia (*data lag*), duplicidad y vulnerabilidad al error humano**. La información se degrada en las fronteras entre áreas ($\text{Recepción}\rightarrow \text{Laboratorio}\rightarrow \text{Planta}\rightarrow \text{Metalurgia}\rightarrow \text{Comercial}$), haciendo inviable la trazabilidad confiable, la toma de decisiones oportuna y el cierre exacto del balance metalúrgico.

### **2.2 Diagnóstico por Subsistema**

* **PROB-01 — S1: Recepción y Laboratorio (PR-001 a PR-003):** Pérdida de trazabilidad inicial y "muestras huérfanas" por registro manual desarticulado entre báscula y laboratorio, arrastrando errores en el cálculo de Toneladas Métricas Secas ($\text{TMS}$).  
* **PROB-02 — S1: Homogeneización (PR-004):** *Stockpiles* gestionados como "caja negra" en Excel con promedios estáticos y *blending* subjetivo, generando alimentación inestable en ley e impurezas ($\text{As}$, $\text{Hg}$) e inventarios desactualizados.  
* **PROB-03 — S2: Molienda y Flotación (PR-005, PR-006, PR-008):** Operación reactiva ("a ciegas") por latencia de datos entre laboratorio y sala de control, provocando sobreconsumo de reactivos/energía y pérdida de metal valioso en relaves.  
* **PROB-04 — S2: Espesamiento y Control Bihorario (PR-007, PR-009):** Fatiga de registro manual ("data sucia") al levantar variables cada 2 horas en bitácoras físicas, generando huecos de información, omisión de paradas e inestabilidad en espesamiento/filtrado.  
* **PROB-05 — S3: Balance Metalúrgico (PR-010 a PR-013):** Descuadres de masa, "mineral fantasma" y ceguera del inventario en tránsito (WIP en espesadores) al consolidar planillas separadas, retrasando cierres y ocultando pérdidas no explicadas.  
* **PROB-06 — S4: Despacho y Comercialización (PR-014, PR-015):** Valorización inexacta bajo *Smelter Terms* en hojas de cálculo y riesgo de despachar lotes sin liberación de calidad o con penalidades evitables por $\text{As}/\text{Hg}$.  
* **PROB-07 — Transversal: Gestión Operacional y Turnos (PR-001 a PR-015):** Pérdida de memoria operacional entre guardias y ausencia de auditoría inmutable y control de permisos por rol.

## **3\. Necesidades del Negocio**

* **NEC-01 (Recepción y Laboratorio — PROB-01):** Centralizar y vincular bajo un identificador único los registros de origen, pesaje vehicular y resultados analíticos de leyes de cabeza e impurezas.  
* **NEC-02 (Homogeneización y Patios — PROB-02):** Conocer en todo momento la composición química ponderada, tonelaje seco y origen de cada *stockpile* para planificar mezclas (*blending*) controladas.  
* **NEC-03 (Operación de Planta — PROB-03):** Disponer de visibilidad oportuna sobre la calidad del mineral alimentado, recetas operativas (*setpoints*) y comportamiento de molienda, flotación y lixiviación.  
* **NEC-04 (Control de Procesos y Espesamiento — PROB-04):** Consolidar de forma estandarizada, validada y puntual las variables operativas cada dos horas (caudales, granulometría, reactivos, leyes en colas y espesamiento/filtrado).  
* **NEC-05 (Balance y Contabilidad Metalúrgica — PROB-05):** Consolidar automáticamente los datos certificados de entrada, producción, relaves e inventarios en tránsito en espesadores para ejecutar cierres y reconciliaciones matemáticas auditables.  
* **NEC-06 (Comercialización y Despacho — PROB-06):** Consultar únicamente inventarios liberados por calidad, simular mezclas comerciales (*blending*) y calcular con exactitud el valor pagable bajo *Smelter Terms*.  
* **NEC-07 (Gobierno de Datos y Gerencia — PROB-07):** Garantizar una fuente única de verdad con trazabilidad histórica, reglas de validación, control de accesos RBAC y reportes estandarizados por turno, día y mes.

## **4\. Objetivos del Proyecto**

### **4.1 Objetivo General**

Implementar un sistema MES centralizado que integre, valide y trace el flujo completo de información operativa, analítica y comercial de la planta concentradora —desde la recepción de mineral en báscula hasta la valorización de lotes exportables—, garantizando la conservación de masa, la reducción de latencia operativa y la confiabilidad del balance metalúrgico diario y mensual.

### **4.2 Objetivos Específicos**

* **OBJ-01 (Trazabilidad de entrada y *stockpiles*):** Asegurar la vinculación inequívoca entre origen minero, pesaje neto, ensayos de laboratorio y apilamiento ponderado en *stockpiles* para eliminar muestras huérfanas y estabilizar la alimentación al circuito.  
* **OBJ-02 (Visibilidad y estandarización operativa):** Centralizar y validar el registro sistemático de las variables de turno cada dos horas (molienda, flotación/lixiviación, reactivos, granulometría, leyes en colas y espesamiento) para habilitar respuestas tempranas ante desviaciones.  
* **OBJ-03 (Automatización y precisión del balance metalúrgico):** Estandarizar el cierre diario y mensual mediante algoritmos de reconciliación de masas (dos y tres productos) incorporando la variación de inventarios en tránsito en espesadores ($\Delta I$) y aislando pérdidas no explicadas.  
* **OBJ-04 (Exactitud financiera y cumplimiento comercial):** Garantizar que únicamente lotes certificados y liberados por calidad conformen los despachos comerciales, automatizando la evaluación de mezclas y la valorización bajo *Smelter Terms*.  
* **OBJ-05 (Integridad, auditoría y memoria operacional):** Establecer una base de datos única con inmutabilidad de cierres certificados, bitácora de auditoría y reportes estandarizados por turno, día y mes.

## **5\. Indicadores de Éxito (KPIs)**

| ID | Indicador | Objetivo / Necesidades | Subsistema | Criterio de Verificación | Meta de Éxito |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **KPI-01** | Trazabilidad extremo a extremo de lotes | OBJ-01 / NEC-01, NEC-02 | S1 (PR-001–PR-004) | $(\text{Lotesconorigen,peso,ensayoystockpile}/\text{Totallotes})\times 100$ | \$100\\%\$ sin muestras huérfanas |
| **KPI-02** | Tasa de error de registro en recepción e inventario | OBJ-01 / NEC-01, NEC-02 | S1 (PR-002, PR-004) | Porcentaje de registros de báscula o *stockpile* con corrección manual posterior | Reducción \$\\ge 95\\%\$ (\$\< 0.5\\%\$ incidencias) |
| **KPI-03** | Cumplimiento y oportunidad de registros bihorarios | OBJ-02 / NEC-03, NEC-04 | S2 (PR-005–PR-009) | $(\text{Registrosbihorarioscompletossinhuecos}/\text{Registrosesperados})\times 100$ | \$\\ge 98\\%\$ completitud en turno |
| **KPI-04** | Tiempo de detección de desviaciones operativas | OBJ-02 / NEC-03, NEC-04 | S2 (PR-005, PR-006, PR-009) | Tiempo desde el registro fuera de tolerancia hasta emisión de alerta | $<5\text{min}$ tras ingreso del dato |
| **KPI-05** | Tiempo de ejecución del cierre metalúrgico | OBJ-03 / NEC-05 | S3 (PR-010–PR-013) | Tiempo desde última certificación hasta emisión del balance reconciliado | $<15\text{min}$ para cierre diario |
| **KPI-06** | Control de discrepancias y pérdidas no explicadas | OBJ-03 / NEC-05 | S3 (PR-011–PR-013) | Desbalance residual tras reconciliación (incluyendo $\Delta I$) y bloqueos auditados | \$\\le 1.5\\%\$–\$2.0\\%\$ y \$100\\%\$ excesos bloqueados |
| **KPI-07** | Integridad y exactitud de liquidaciones comerciales | OBJ-04 / NEC-06 | S4 (PR-014, PR-015) | Porcentaje de despachos solo con lotes LIBERADO\_PARA\_VENTA y \$0\\%\$ error aritmético | \$100\\%\$ cumplimiento |
| **KPI-08** | Disponibilidad de reportes estandarizados y auditoría | OBJ-05 / NEC-07 | Transversal | Porcentaje de cierres y certificados con registro inmutable en AuditLog | \$100\\%\$ operaciones críticas auditables |

# **ACTIVIDAD 6: DEFINICIÓN DE LOS LÍMITES DEL SISTEMA (SYSTEM BOUNDARY & SCOPE)**

## **1\. Declaración de Frontera y Alcance**

**Frontera del sistema:** El sistema se delimita funcionalmente al **Nivel 3 (MES)**. Captura, valida, procesa, concilia, audita y presenta información operativa, analítica y comercial sobre los cuatro subsistemas oficiales (S1 a S4) soportados por el Módulo 0\. No acciona maquinaria física ni sustituye sistemas PLC/SCADA (Niveles 1–2), LIMS internos de laboratorio, CMMS de mantenimiento ni ERP financiero/fiscal (Nivel 4).

**Política unificada de captura de datos (MVP v1.1):** En todos los subsistemas del MES (incluidos RF-017 y RF-025), el **ingreso manual validado mediante interfaz web** opera como flujo principal sin exigir telemetría ni banderas o etiquetas de contingencia. Futuras integraciones de campo o laboratorio quedan cubiertas exclusivamente por el RNF de Interoperabilidad (SUP-01).

## **2\. Matriz de Alcance y Exclusiones (Alineada a MVP v1.1)**

| Área funcional | Dentro del alcance (In-Scope MVP v1.1) | Fuera del alcance (Out-of-Scope / Fase 2\) |
| :---- | :---- | :---- |
| **Módulo 0 — Administración, Seguridad y Maestros** | Usuarios, autenticación y RBAC de 8 roles (RF-001, RF-002, ya cerrados). Catálogos maestros (minas/flota, elementos/minerales/reactivos, infraestructura: *stockpiles*, espesadores/tanques, almacenes y circuitos), parámetros globales y AuditLog inmutable. | Nómina, RR. HH., administración corporativa ajena al MES y banderas de contingencia artificiales para captura manual. |
| **S1 — Recepción y Homogeneización** | Contratos de suministro con cuota descontable y cierre automático a $0\text{TMS}$; recepción con pesaje consolidado (Bruto \+ Tara en un paso), control de tara irregular (EXC-02), cálculo de $\text{TMH}$ y generación de código MUE-XXX; laboratorio de entrada consolidado (humedad, leyes de cabeza e impurezas $\text{As}/\text{Hg}$, cálculo de $\text{TMS}$, alertas informativas y certificación inmutable); apilamiento en *stockpiles* con recálculo ponderado; simulador *what-if* de *blending* y consumo a molienda (${F}_{\text{TMS}}$). | Extracción minera, flotas y hardware de básculas/muestreadores; inventarios intermedios de patio distintos a *stockpiles*; doble pesaje en garita con tiques PDF; cuarentena bloqueante de entrada; re-ensayos de laboratorio de entrada; *rehandling* entre pilas y ajustes por topografía; optimización automática MILP. |
| **S2 — Monitoreo de Turnos Operativos** | Recetas operativas versionadas (*setpoints*) por circuito en serie/paralelo (`% pasante malla -200 Tyler` como única métrica de granulometría); apertura de turnos `1 turno = 1 circuito` con estados `ABIERTO`/`CERRADO`; captura manual validada bihoraria de molienda, reactivos, flotación/lixiviación y espesamiento; registro analítico bihorario (`% pasante malla -200 Tyler` y colas obligatorias, concentrado opcional); alertas `ACTIVA` → `RESUELTA` evaluadas al guardar/editar (n8n solo `CRITICA`); registro unificado de paradas (`PARADA`) y cierre controlado exclusivo de `ACT-04`; registro por evento de producción de concentrado filtrado hacia almacén. | Control físico PLC/SCADA, simulación físico-química, mantenimiento industrial (CMMS / órdenes de trabajo / repuestos), importador CSV/JSON en laboratorio y cola formal/versionado de re-ensayos. |
| **S3 — Balance y Reconciliación Metalúrgica** | Cubicación volumétrica geométrica exacta de *hold-up* / WIP en espesadores de corriente `CONCENTRADO` (`includeInDeltaI = true`); pre-cierre con compuerta de completitud, validación analítica bloqueante (`EXC-18`), ley `PROVISIONAL` de respaldo (`RF-021`) y *snapshot* inmutable; balance preliminar determinístico (2 y 3 productos); motor de reconciliación estadística WLS (`T_TMS` libre, estado único `BALANCE_RECONCILIADO`) con matriz de residuos; auditoría de pérdidas no explicadas (`EXC-17`) con bloqueo y Justificación Técnica Estructurada; aprobación/rechazo gerencial (`EXC-19`) y sellado inmutable (`BAL-MET`). | Gestión ambiental/geotécnica de presas de relaves, certificación instrumental de equipos, reapertura retroactiva en cascada de balances cerrados, gestor de archivos adjuntos/planes de acción y **notas de ajuste post-cierre (RF-031, diferido Fase 2\)**. |
| **S4 — Despacho y Valorización Comercial** | Certificación comercial y control de humedad (EXC-20) con liberación exclusiva por Calidad (LIBERADO\_PARA\_VENTA); administración de fundiciones, contratos *Smelter Terms* versionados y cotizaciones; simulador *what-if* de *blending* comercial con reserva atómica y bloqueo contractual (EXC-21); confirmación única de despacho por lote con descuento definitivo de almacén y comprobante operativo; cálculo y emisión de valorización comercial provisional (RF-036) con exportación PDF/CSV/JSON. | Facturación fiscal, contabilidad ERP, cobranzas, pagos bancarios, seguros, aduanas, puertos, GPS, portales para fundiciones, pesaje multi-camión en báscula de salida y **conciliación de resultados en destino (RF-037, diferido Fase 2\)**. |
| **Bloque 6 — Reportes, n8n e IA** | Tableros gerenciales de KPIs y reportes estandarizados (turno, día, mes y paquete ERP) exportables en PDF/CSV/JSON; despacho asíncrono no bloqueante de eventos críticos y reportes vía *webhooks* hacia n8n. | Constructor BI libre (*drag-and-drop* / OLAP), comandos de n8n hacia planta y **diagnóstico asistido por IA (RF-040, diferido Fase 2\)**. |

## **3\. Frontera de Interfaces y Sistemas Externos**

| Entidad o sistema externo | Información recibida por el MES | Información proporcionada por el MES | Modalidad prevista (MVP) |
| :---- | :---- | :---- | :---- |
| **Mina de Origen (EXT-01)** | Guías de remisión, procedencia, mineral y leyes declaradas. | Comprobantes/registros de recepción. | Intercambio documental vía ACT-01. |
| **Instrumentación / PLC / SCADA** | Pesajes, caudales, densidades, dosificación y niveles de espesadores. | Ningún comando de control físico. | Captura manual validada \+ contrato API/JSON preparado. |
| **Laboratorio / LIMS** | Humedad, granulometría, leyes de cabeza, colas, concentrados e impurezas. | Códigos de muestra (MUE-XXX) y lotes pendientes. | Captura manual validada por ACT-02/ACT-05 \+ API preparada. |
| **Fundición Internacional (EXT-02)** | Condiciones *Smelter Terms* y reportes comerciales. | Comprobantes de despacho y proformas de valorización. | Intercambio documental vía ACT-08 (sin portal externo). |
| **Mercado de Metales (LME/LBMA)** | Cotizaciones de referencia por metal y fecha. | Ninguna. | Registro autorizado por ACT-08. |
| **ERP / Finanzas** | Ninguna confirmación bancaria requerida. | Reportes de balances certificados, producción y valorizaciones (PDF/CSV/JSON). | Exportación estructurada. |
| **Automatización (n8n)** | Ninguna entrada de negocio. | Eventos críticos (CRITICA, EXC-17, EXC-20) y cierres oficiales vía *webhook* JSON. | Integración activa asíncrona. |
| **Servicio externo de IA (Fase 2\)** | Diagnósticos explicativos no vinculantes. | Resumen JSON de turno o balance reconciliado. | Diferido a Fase 2 (RF-040). |

## **4\. Restricciones, Invariantes y Simplificaciones**

### **4.1 Restricciones Tecnológicas e Invariantes del Dominio**

* **Stack tecnológico:** Frontend en Next.js \+ Tailwind CSS; Backend en Supabase o Node.js con PostgreSQL; automatización con n8n; control de versiones en GitHub; despliegue en Vercel.  
* **Base seca obligatoria:** Todo balance opera en Toneladas Métricas Secas:

   \$\$\\text{TMS} \= \\text{TMH} \\times \\left(1 \- \\frac{\\%\\text{H}\_2\\text{O}}{100}\\right)\$\$  
* **Conservación de masa y metal fino:** $F=\sum\limits_{}^{}{C}_{k}+T+\Delta I$ y $F\cdot {f}_{i}=\sum\limits_{}^{}{C}_{k}\cdot {c}_{k,i}+T\cdot {t}_{i}+\Delta {M}_{I,i}$ para cada metal valioso ($\text{Au}$, $\text{Cu}$, $\text{Zn}$).  
* **Consistencia de leyes y cotas físicas:** Jerarquía $c>f>t\geq 0$ para el metal principal recuperado; recuperación acotada en \$0\\% \\le R \\le 100\\%\$ y razón de concentración $K\geq 1$.  
* **Ponderación másica en mezclas:** Toda consolidación de leyes en *stockpiles* o *blending* se calcula como promedio ponderado por $\text{TMS}$, nunca como promedio aritmético simple.  
* **Límites gravimétricos y composicionales:** Prohibidos valores negativos; en báscula $\text{PesoBruto}>\text{Tara}>0$; humedad en \$\[0\\%, 100\\%)\$; sumatoria de leyes porcentuales \$\\le 100\\%\$.  
* **Continuidad y cierre secuencial:** Prohibido cerrar períodos con turnos abiertos o ensayos obligatorios pendientes; en comercialización, ${M}_{\text{pagable}}\leq {M}_{\text{contenido}}$ y ningún lote sin estado LIBERADO\_PARA\_VENTA puede despacharse.  
* **Inmutabilidad y auditoría:** Todo cierre **diario o mensual** certificado (RF-030) y todo certificado analítico son inmutables; AuditLog opera en modo *append-only* sin borrado por ningún rol.  
* **Seguridad RBAC:** 8 roles oficiales, rol único activo por usuario, menor privilegio y separación estricta entre autoridad TI (ACT-09) y autoridad de negocio.

### **4.2 Supuestos Operativos Vigentes**

* **SUP-01 (Captura dual con foco manual en MVP):** El ingreso manual validado es el flujo principal en todos los subsistemas; las APIs REST/JSON comparten exactamente las mismas validaciones de negocio diferenciando origen: MANUAL \| TELEMETRIA.  
* **SUP-02 (Asíncrono de laboratorio):** Los lotes se reciben en estado PENDIENTE\_LAB y se certifican horas después sin bloquear báscula, exigiendo certificación antes de apilar o cerrar balance.  
* **SUP-03 (Configurabilidad):** Circuitos en serie/paralelo, modelos de 2 y 3 productos, turnos, umbrales y *Smelter Terms* son configurables por datos maestros y parámetros.  
* **SUP-04 (Cubicación volumétrica WIP):** El inventario en espesadores de corriente `CONCENTRADO` (`includeInDeltaI = true`) se calcula por un único método geométrico exacto (cono parcial / cono \+ cilindro, con caso borde `h = 0 => 0`) a partir de captura manual validada.

### **4.3 Simplificaciones Oficiales del MVP v1.1**

1. **Patio Modelo B sin *rehandling*:** El inventario oficial nace al apilar lotes certificados en *stockpiles* productivos (RF-015).  
2. **Operaciones atómicas consolidadas:** Pesaje Bruto+Tara en un formulario (RF-009), laboratorio de entrada en un formulario (RF-012) y confirmación de despacho comercial en un paso por lote (RF-035).  
3. **Simuladores *what-if* manuales:** Tanto en *blending* de entrada (RF-017) como comercial (RF-034), sin programación lineal MILP.  
4. **Maestros inicializados por *seeds*:** RF-003 a RF-006 inician con esquema y *seeds* productivos para desbloquear en paralelo a S1–S4; sus pantallas CRUD se completan en la fase de cierre.  
5. **Clasificación mineralógica directa:** Cada mineral se asocia a una ruta predominante (FLOTACION o LIXIVIACION), y la unidad base de cada elemento es inmutable con historial.

# **ACTIVIDAD 7: CATÁLOGO DE REQUISITOS FUNCIONALES (LÍNEA BASE MVP v1.1)**

## **Estado Oficial de la Línea Base v1.1 (RF-001 a RF-040)**

| Categoría | Cantidad | Requisitos incluidos |
| :---- | :---- | :---- |
| **Activo MVP v1.1** | 32 | `RF-001`–`RF-009`, `RF-012`, `RF-015`, `RF-017`–`RF-030`, `RF-032`–`RF-036`, `RF-038`, `RF-039` |
| **Eliminado / Fusionado** | 5 | `RF-010` (en `RF-009`), `RF-011` (en `RF-009`), `RF-013` (en `RF-012`), `RF-014` (diferido), `RF-016` (en `RF-015`) |
| **Diferido a Fase 2 / Backlog** | 3 | `RF-031` (prioridad Could), `RF-037` (prioridad Should/Could), `RF-040` (prioridad Should para fase final) |

## **Tabla de Trazabilidad de RF Eliminados o Fusionados (Sin Renumerar)**

| ID | Estado | Disposición y trazabilidad |
| :---- | :---- | :---- |
| **RF-010** | ELIMINADO | Clasificación tecnológica absorbida automáticamente por RF-009 desde RF-004. Se descartan inventario de tolvas, reservas en tránsito y EXC-08. |
| **RF-011** | ELIMINADO | Pesaje de tara consolidado junto con peso bruto en un único formulario atómico dentro de RF-009. |
| **RF-013** | ELIMINADO | Registro de leyes de cabeza, impurezas, metal teórico, alertas EXC-06/EXC-07 y descuento de contrato fusionados en RF-012. Re-ensayos de entrada diferidos. |
| **RF-014** | ELIMINADO | Cuarentena bloqueante de entrada y *override* gerencial diferidos; impurezas generan alerta informativa EXC-07 en RF-012. |
| **RF-016** | ELIMINADO | Apilamiento de lotes certificados integrado en RF-015. Se descartan *rehandling* entre pilas y ajustes por topografía. |

## **MÓDULO 0 — ADMINISTRACIÓN, SEGURIDAD Y DATOS MAESTROS**

### **RF-001 — Gestión de cuentas de usuario y asignación de rol único (RBAC)**

* **Estado:** CERRADO\_M0.1 \| **Prioridad:** Alta (Must) \| **Actor:** Administrador del Sistema (ACT-09)  
* **Descripción:** Permite crear, consultar, modificar y desactivar lógicamente (sin borrado físico) cuentas de usuario, asignando exactamente un único rol activo del catálogo oficial de 8 roles. Valida unicidad de identificador/correo e impide otorgar permisos transaccionales o de aprobación de negocio al rol ACT-09.  
* **Dependencias:** RF-002, RF-007.

### **RF-002 — Autenticación de usuarios y control de acceso basado en rol (RBAC)**

* **Estado:** CERRADO\_M0.1 \| **Prioridad:** Alta (Must) \| **Actor:** Todos los roles autenticados  
* **Descripción:** Exige autenticación con credenciales válidas sobre cuentas activas, soporta cierre de sesión explícito, aplica bloqueo temporal tras $N$ intentos fallidos configurables y hace cumplir estrictamente la matriz de permisos de los 8 roles tanto en interfaz como en backend (defensa a profundidad).  
* **Dependencias:** RF-001, RF-006, RF-007.

### **RF-003 — Administración del catálogo maestro de proveedores mineros y flota autorizada**

* **Estado:** APROBADO\_MVP *(Seed en Sprint 0 \+ CRUD en cierre)* \| **Prioridad:** Alta (Must) \| **Actor:** ACT-09  
* **Descripción:** Administra tres entidades interrelacionadas con estados ACTIVO, INACTIVO o SUSPENDIDO:  
  1. **Minas proveedoras:** código único, razón social, yacimiento/concesión y estado.  
  2. **Choferes autorizados:** documento único, nombre completo, mina activa asociada y estado.  
  3. **Vehículos mineros:** matrícula única, mina activa asociada, capacidad máxima legal ($>0$), tara histórica de referencia ($>0$) y estado. Prohíbe borrado físico con historial asociado e impide seleccionar entidades inactivas o suspendidas en nuevas operaciones.  
* **Dependencias:** RF-002, RF-007.

### **RF-004 — Administración del catálogo maestro de elementos químicos, tipos de mineral y reactivos**

* **Estado:** APROBADO\_MVP *(Seed en Sprint 0 \+ CRUD en cierre)* \| **Prioridad:** Alta (Must) \| **Actor:** ACT-09  
* **Descripción:** Administra tres entidades con estados ACTIVO o INACTIVO:  
  1. **Elementos químicos trazados:** símbolo único ($\text{Au}$, $\text{Cu}$, $\text{Zn}$, $\text{As}$, $\text{Hg}$), clasificación (METAL\_VALIOSO o IMPUREZA\_PENALIZABLE), unidad base oficial (%, g/t o ppm) y rango físico válido ($\min\limits_{}\geq 0$, $\max\limits_{}>\min\limits_{}$, porcentajes \$\\le 100\\%\$).  
  2. **Tipos de mineral:** código único, nombre, clasificación (SUPERFICIAL\_OXIDOS $\rightarrow$ LIXIVIACION; PROFUNDA\_SULFUROS $\rightarrow$ FLOTACION) y elementos activos trazados.  
  3. **Reactivos químicos autorizados:** código único, nombre, etapa aplicable (LIXIVIACION, FLOTACION, REGULACION\_PH, ESPESAMIENTO), unidad base (g/t, kg/h, L/min) y tope físico máximo. Prohíbe borrado físico y cambio de unidad base cuando exista historial asociado.  
* **Dependencias:** RF-002, RF-007.

### **RF-005 — Administración del catálogo maestro de infraestructura física y circuitos de planta**

* **Estado:** APROBADO\_MVP *(Seed en Sprint 0 \+ CRUD en cierre)* \| **Prioridad:** Alta (Must) \| **Actor:** ACT-09  
* **Descripción:** Administra los **cuatro** registros especializados de infraestructura de planta con estados ACTIVO, EN\_MANTENIMIENTO o INACTIVO:  
  1. **Pilas de homogeneización (*stockpiles*):** código único, zona en patio, ruta tecnológica (LIXIVIACION o FLOTACION) y capacidad máxima en $\text{TMS}$ ($>0$).  
  2. **Espesadores y tanques de proceso:** código único, nombre, corriente asignada (CONCENTRADO, FILTRO o RELAVES), indicador configurable incluir\_en\_delta\_I (por defecto true en concentrado/filtros y false en relaves), geometría real ($D$, ${h}_{\text{cilindro}}$, ${h}_{\text{cono}}>0$), altura máxima de cama ($>0$) y torque máximo (\$\\in (0\\%, 100\\%\]\$).  
  3. **Almacenes de concentrado seco:** código único, bodega, metal principal activo (RF-004) y capacidad máxima en $\text{TMS}$ ($>0$).  
  4. **Circuitos / Líneas de procesamiento:** código único, nombre, ruta tecnológica (FLOTACION o LIXIVIACION), modelo de balance (2\_PRODUCTOS o 3\_PRODUCTOS), topología de etapas/corrientes (serie/paralelo) y equipos/reactivos asociados. Impide reducir capacidad por debajo del saldo actual, inactivar unidades con saldo $>0$, asignar descargas a unidades EN\_MANTENIMIENTO o eliminar físicamente unidades con historial.  
* **Dependencias:** RF-002, RF-004, RF-007.

### **RF-006 — Administración segregada de parámetros globales de operación y seguridad**

* **Estado:** APROBADO\_MVP *(Seed en Sprint 0 \+ CRUD en cierre)* \| **Prioridad:** Alta (Must) \| **Actores:** ACT-07 (negocio) y ACT-09 (seguridad/integración)  
* **Descripción:** Segrega estrictamente la edición de parámetros globales en dos ámbitos:  
  * **Gerente de Operaciones (ACT-07):** esquema horario de turnos (24 h continuas sin huecos ni solapamientos), periodicidad bihoraria (base: $120\text{min}$), hora de corte diario, umbral de pérdidas no explicadas (base: \$2\\%\$), tolerancia de tara irregular (EXC-02), tolerancia de discrepancia de ley (EXC-06), antigüedad máxima de ensayo de *underflow*, límite de humedad comercial (base: \$9\\%\$), umbral referencial de impurezas y desviaciones estándar instrumentales (${\sigma }_{j}>0$) para WLS.  
  * **Administrador del Sistema (ACT-09):** intentos fallidos máximos de login, duración de bloqueo de cuenta y configuración técnica de *webhooks* y destinatarios hacia n8n. Exige motivo obligatorio en cambios sensibles y aplica **no retroactividad** (solo rige para turnos y cierres posteriores). *(Nota: se eliminan las banderas técnicas de contingencia manual al adoptarse el ingreso manual validado como flujo principal).*  
* **Dependencias:** RF-002, RF-007.

### **RF-007 — Registro automático, consulta segregada y exportación de la bitácora de auditoría inmutable (AuditLog)**

* **Estado:** APROBADO\_MVP *(Servicio backend en Sprint 0; UI consulta/exportación en cierre)* \| **Prioridad:** Alta (Must) \| **Actores:** ACT-07, ACT-09, ACT-06 (acotado)  
* **Descripción:** Registra automática e inmutablemente (modelo *append-only*, sin edición ni borrado por ningún rol) todos los eventos críticos clasificados en cuatro categorías: (1) seguridad y accesos, (2) gobierno técnico y maestros (RF-003–RF-006), (3) trazabilidad operativa y metalúrgica (pesajes/rechazos, certificaciones, *setpoints*, ajustes conciliados de planta, *stockpiles*, cubicaciones WIP y cierres de balance), y (4) eventos comerciales y *overrides* gerenciales. Almacena ID, marca temporal, usuario, rol, categoría, entidad, acción, valor anterior/nuevo y motivo. Habilita consulta filtrable de solo lectura y exportación CSV/PDF segregada: ACT-07 (integral de negocio y alertas críticas), ACT-09 (seguridad, maestros y técnico) y ACT-06 (exclusivamente trazabilidad operativa y metalúrgica).  
* **Dependencias:** RF-002 y todos los RF operativos.

## **SUBSISTEMA 1 (S1) — RECEPCIÓN, LABORATORIO DE ENTRADA Y STOCKPILES**

### **RF-008 — Registro y administración de contratos de suministro de mineral**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Responsable Comercial (ACT-08)  
* **Descripción:** Permite crear, consultar, actualizar y gestionar estados (VIGENTE, SUSPENDIDO, CERRADO, VENCIDO) de uno o múltiples contratos por mina proveedora activa (RF-003). Registra código único, vigencias ($\text{fin}>\text{inicio}$), cuota contratada en $\text{TMS}$ ($>0$) con descuento automático de saldo remanente, tipos de mineral autorizados (RF-004) y parámetros contractuales de referencia (ley mínima, humedad máxima y límites referenciales de $\text{As}/\text{Hg}$). Cambia automáticamente a VENCIDO al expirar la fecha y a CERRADO cuando el saldo remanente alcanza $0\text{TMS}$, bloqueando nuevos ingresos en RF-009. Al acumular o descontar cuotas contractuales (`accumulatedTms` / saldo remanente) desde RF-012, debe adquirirse bloqueo pesimista `SELECT ... FOR UPDATE` sobre el contrato dentro de la misma transacción para evitar condiciones de carrera y garantizar el cierre automático al alcanzar `0 TMS`. Prohíbe reducir la cuota contratada (`contractedQuotaTms`) por debajo de `accumulatedTms`, prohíbe borrado físico con lotes asociados y aplica cambios de calidad sin retroactividad.  
* **Dependencias:** RF-002, RF-003, RF-004, RF-007.

### **RF-009 — Control de acceso vehicular, recepción con pesaje consolidado ($\text{TMH}$), control de tara irregular y código de muestra**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Operador de Báscula (ACT-01)  
* **Descripción:** Registra en un único formulario atómico la recepción de un camión validando mina, vehículo y chofer activos de la misma mina (RF-003), contrato VIGENTE con saldo disponible (RF-008) y mineral autorizado (RF-004), asignando automáticamente la ruta tecnológica (LIXIVIACION o FLOTACION). Captura Guía de Remisión (sin duplicados por mina y fecha), ley declarada obligatoria dentro de rangos físicos, identificación de báscula y pesos medidos (**Peso Bruto** y **Tara** con 2 decimales, validando $\text{PesoBruto}>\text{Tara}>0$). Si la tara medida diverge de la tara histórica (RF-003) sobre la tolerancia de RF-006, dispara alerta EXC-02 exigiendo observación obligatoria. Al confirmar, calcula $\text{TMH}=\text{PesoBruto}-\text{Tara}$, crea el lote REC-YYYYMMDD-XXX en estado PENDIENTE\_LAB (sin *stockpile* asignado), genera el código único MUE-XXX y bloquea edición directa. Permite registrar rechazos formales en estado RECHAZADO con causa obligatoria.  
* **Dependencias:** RF-002, RF-003, RF-004, RF-006, RF-007, RF-008.

### **RF-012 — Validación de muestra de entrada, registro consolidado de humedad/leyes/impurezas y certificación analítica**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Químico / Laboratorista de Entrada (ACT-02)  
* **Descripción:** Valida el código MUE-XXX de un lote en estado PENDIENTE\_LAB (rechazando códigos inexistentes o ya certificados bajo EXC-03) y provee un único formulario web validado (sin modificar $\text{TMH}$) para registrar humedad natural (\$\[0\\%, 100\\%)\$), leyes de cabeza e impurezas ($\text{As}$, $\text{Hg}$) en unidades de RF-004 (sumatoria porcentual \$\\le 100\\%\$). Al confirmar, ejecuta atómicamente:  
  1. Calcula \$\\text{TMS} \= \\text{TMH} \\times \\left(1 \- \\frac{\\%\\text{Humedad}}{100}\\right)\$.  
  2. Calcula el Metal Teórico de Entrada por metal valioso (\$\\text{TMS} \\times \\frac{\\%\\text{Ley}}{100}\$ en toneladas; $\text{TMS}\times \frac{\text{g/t}}{1000}$ en kg).  
  3. Evalúa alertas informativas no bloqueantes: EXC-05 (humedad sobre límite contractual), EXC-06 (discrepancia crítica contra ley declarada) y EXC-07 (impurezas sobre referencia contractual).  
  4. Congela el certificado como inmutable, cambia el lote a CERTIFICADO y descuenta sus $\text{TMS}$ del saldo del contrato (RF-008), cerrándolo automáticamente si llega a $0\text{TMS}$.  
* **Dependencias:** RF-002, RF-004, RF-006, RF-007, RF-008, RF-009.

### **RF-015 — Apilamiento de lotes certificados, consolidación de inventario oficial en *stockpiles* y recálculo ponderado**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actores:** Ingeniero Metalurgista (ACT-06) u Operador de Planta (ACT-04)  
* **Descripción:** Permite apilar lotes en estado CERTIFICADO (sin *stockpile* asignado) hacia un *stockpile* en estado ACTIVO (RF-005) con ruta tecnológica coincidente y capacidad libre suficiente. Al confirmar, vincula el lote, cambia su estado a APILADO (inmutable, sin doble conteo), suma sus $\text{TMS}$ al saldo oficial de la pila y recalcula automáticamente leyes, impurezas y humedad mediante promedio ponderado por masa seca:

* ${\text{Ley}}_{\text{nueva}}=\frac{{\text{TMS}}_{\text{actual}}\cdot {\text{Ley}}_{\text{actual}}+{\text{TMS}}_{\text{lote}}\cdot {\text{Ley}}_{\text{lote}}}{{\text{TMS}}_{\text{actual}}+{\text{TMS}}_{\text{lote}}}$  
* Mantiene vistas separadas para saldo oficial de *stockpiles*, bandeja CERTIFICADO (por apilar) y bandeja PENDIENTE\_LAB (informativa).  
* **Dependencias:** RF-002, RF-004, RF-005, RF-007, RF-012.

### **RF-017 — Simulación y autorización de *blending* de entrada y control de alimentación a molienda**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actores:** ACT-06 (simulación/orden), ACT-04 (consumo), ACT-07 (*override*)  
* **Descripción:** Provee a ACT-06 un simulador interactivo *what-if* sobre *stockpiles* en estado ACTIVO con saldo oficial consolidado (RF-015), filtrados por ruta tecnológica y excluyendo material PENDIENTE\_LAB o RECHAZADO. Recalcula en tiempo real la ley de cabeza proyectada (${f}_{\text{blend}}=\frac{\sum\limits_{}^{}{M}_{i}\cdot {f}_{i}}{\sum\limits_{}^{}{M}_{i}}$), humedad e impurezas ponderadas, validando que las proporciones sumen \$100\\%\$, no excedan saldos disponibles ni superen el techo operativo de $\text{As}/\text{Hg}$ (bloqueo duro, salvo *override* exclusivo de ACT-07 con motivo en AuditLog). Al confirmar, emite la **Orden de *Blending* Vigente**. Durante el turno, ACT-04 registra la alimentación efectiva (${F}_{\text{TMH}}$, captura manual validada como flujo principal, sin exigir telemetría ni bandera/etiqueta de contingencia; futuras integraciones de campo quedan cubiertas por el RNF de Interoperabilidad), calculando \$F\_{\\text{TMS}} \= F\_{\\text{TMH}} \\times \\left(1 \- \\frac{\\%\\text{Humedad}}{100}\\right)\$, descontando proporcionalmente los *stockpiles* sin saldos negativos, alertando agotamiento prematuro (EXC-11) y consolidando ${F}_{\text{TMS}}$ y $f$ oficiales para S2 y S3. Al registrar o editar `feedWetTonnageTmh` durante un turno `ABIERTO` (incluido el cambio a `0`, con `newFeedTms = 0`), el ajuste de *stockpiles* opera por delta atómico en una misma transacción: revierte el descuento proporcional de `previousFeedTms` y aplica el descuento proporcional de `newFeedTms` sobre cada *stockpile* origen según `proportionPct / 100`, revirtiendo la transacción y bloqueando ante cualquier saldo negativo (`EXC-11`). **Invariante física:** el consumo homogéneo reduce el saldo disponible en $\text{TMS}$ sin alterar las leyes, impurezas ni humedad ponderadas de la pila.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-006, RF-007, RF-015.

## **SUBSISTEMA 2 (S2) — MONITOREO DE TURNOS OPERATIVOS**

### **RF-018 — Definición y publicación versionada de receta metalúrgica (*setpoints*) por circuito**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** Permite crear, publicar y versionar la Receta Operativa por circuito activo (RF-005) con referencia opcional a la Orden de *Blending* (RF-017), definiendo bandas ($\min\limits_{}\leq \text{objetivo}\leq \max\limits_{}$) para tasa de alimentación ($\text{t/h}$), densidad de pulpa (${\text{g/cm}}^{3}$), \$\\%\$ sólidos, granulometría con única métrica oficial **`% pasante malla -200 Tyler`** acotada en `[0%, 100%]`, $\text{pH}$, dosificación específica de reactivos ($\text{g/t}$), espesamiento (\$\\%\$ sólidos *underflow* y torque) y límite máximo de ley en colas. Cada modificación exige motivo técnico, incrementa versión sin retroactividad y se publica en solo lectura para ACT-04 y ACT-05.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-007, RF-017.

### **RF-019 — Apertura explícita y gestión de turnos operativos por circuito**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Operador de Planta (ACT-04)  
* **Descripción:** Permite abrir explícitamente un turno operativo en estado `ABIERTO` bajo el modelo simplificado **1 turno = 1 circuito/línea activa** (`circuitId`), según la franja horaria de RF-006 y sobre un circuito `ACTIVO` (RF-005) con receta vigente (RF-018). Hereda su receta vigente y la Orden de *Blending* (RF-017), y genera la grilla de ventanas bihorarias (base: cada $120\text{min}$) iniciando con sub-estados `PENDIENTE_OPERACION` y `PENDIENTE_CALIDAD`. La regla de no solapamiento aplica por `(circuitId, franja horaria)`: permite turnos paralelos en circuitos distintos y abrir la siguiente franja del mismo circuito aunque el turno previo siga `ABIERTO`, impidiendo dos turnos en la misma franja para el mismo circuito. El ciclo de vida del turno consta únicamente de **2 estados: `ABIERTO` y `CERRADO`**.  
* **Dependencias:** RF-002, RF-005, RF-006, RF-007, RF-017, RF-018.

### **RF-020 — Captura bihoraria de variables operativas de molienda, reactivos, flotación/lixiviación y espesamiento**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Operador de Planta (ACT-04)  
* **Descripción:** Captura al corte de cada ventana bihoraria (mediante formulario web de **captura manual validada como flujo principal**, sin bloqueo SCADA ni bandera/etiqueta de contingencia; futuras integraciones de campo quedan cubiertas por el RNF de Interoperabilidad) el bloque operativo de:  
  * **Molienda:** caudal de pulpa, flujo de agua, densidad, \$\\%\$ sólidos y amperaje de molino.  
  * **Reactivos:** consumo acumulado del intervalo por reactivo activo, calculando la dosificación teórica proporcional ${\text{Caudal}}_{\text{kg/h}}=\frac{{F}_{\text{seco}}\times {\text{Setpoint}}_{\text{g/t}}}{1000}$.  
  * **Flotación/Lixiviación:** $\text{pH}$ ($\in [0,14]$), flujo de aire y condición operativa.  
  * **Espesamiento:** nivel de cama ($\text{m}$), densidad y \$\\%\$ sólidos en *underflow*, torque (\$\\%\$), *overflow* y humedad de torta. Rechaza valores físicamente imposibles frente a RF-004/RF-005. **Frontera hexagonal con S1:** el descuento físico atómico de *stockpiles* permanece exclusivamente en RF-017 (S1); RF-020 consume la alimentación y la Orden de *Blending* vigente de RF-017 únicamente para calcular el consumo teórico de reactivos y evaluar RF-022. Al guardar, pasa el sub-estado operativo de `PENDIENTE_OPERACION` a `OPERACION_CAPTURADA` (independiente del sub-estado de calidad RF-021) y dispara RF-022. Permite a `ACT-04` editar sus propios registros mientras el turno siga `ABIERTO` (recalculando reactivos teóricos y reevaluando RF-022); al pasar el turno a `CERRADO`, los registros quedan congelados como inmutables.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-006, RF-007, RF-017, RF-018, RF-019.

### **RF-021 — Registro analítico bihorario de granulometría, leyes en colas y ley de control de concentrado**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Analista de Control de Calidad (ACT-05)  
* **Descripción:** Permite a `ACT-05` registrar mediante formulario web de captura manual validada (sin importador CSV/JSON en v1.1) un **guardado único atómico** por ventana bihoraria de un turno `ABIERTO`: (1) granulometría fija obligatoria **`% pasante malla -200 Tyler`** acotada en `[0%, 100%]`, (2) leyes en colas obligatorias en unidades de RF-004, y (3) ley de control de concentrado en proceso opcional (1 o 2 corrientes). Rechaza valores físicamente imposibles, cambia el sub-estado de `PENDIENTE_CALIDAD` a `CALIDAD_CERTIFICADA` y dispara RF-022 de inmediato. Permite a `ACT-05` corregir sus propios registros mientras el turno siga `ABIERTO` (reevaluando RF-022); al pasar el turno a `CERRADO`, los registros quedan congelados como inmutables (la cola formal de solicitudes y versionado de re-ensayos se difiere fuera de v1.1).  
* **Dependencias:** RF-002, RF-004, RF-007, RF-018, RF-019.

### **RF-022 — Detección en línea de desviaciones operativas, gestión de alertas tempranas y disparo hacia n8n**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actores:** ACT-04, ACT-06 (gestión); ACT-05 (lectura)  
* **Descripción:** Evalúa desviaciones frente a la receta vigente (RF-018) y límites físicos de RF-005 **únicamente al guardar o editar registros en RF-020 o RF-021** (utilizando **`% pasante malla -200 Tyler`** para la regla `EXC-10`, sin alertas por turbidez de rebose ni por reloj de ventana vencida). Clasifica en `ADVERTENCIA` (solo tablero interno) o `CRITICA` (tablero \+ despacho externo asíncrono hacia n8n en $<5\text{min}$ vía RF-039 exclusivamente para severidad `CRITICA`). Reduce el ciclo de vida de las alertas a **2 estados: `ACTIVA` → `RESUELTA`** (con acción correctiva obligatoria). Aplica antiduplicación estricta en estado `ACTIVA` por clave `(windowId, variableName)`, reevaluando y actualizando la alerta existente cuando se edite el dato subyacente en RF-020 o RF-021 dentro de un turno `ABIERTO`. Prohíbe borrado físico.  
* **Dependencias:** RF-002, RF-005, RF-006, RF-007, RF-018 a RF-021, RF-039.

### **RF-023 — Registro de paradas operativas (*downtime*) y cierre controlado de turno**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Operador de Planta (ACT-04)  
* **Descripción:** Registra eventos bajo un único tipo unificado **`PARADA`** para el circuito del turno con causa, inicio/fin válidos acotados estrictamente a la franja horaria del turno (`endedAt > startedAt` y sin solapamiento estricto con otras paradas del mismo turno) y observación técnica (sin CMMS ni herencia entre guardias). Una `PARADA` que cubra íntegramente una ventana bihoraria la marca como `JUSTIFICADA_PARADA`. La compuerta de cierre definitivo (`ABIERTO` → `CERRADO`), exclusiva de `ACT-04`, exige: todas las ventanas completas (`OPERACION_CAPTURADA` + `CALIDAD_CERTIFICADA`) o `JUSTIFICADA_PARADA`, paradas cerradas, notas de relevo y **bloqueo duro si existe cualquier alerta `CRITICA` en estado `ACTIVA`**. Al cerrar, congela el turno y consolida el resumen oficial del circuito (horas operativas, disponibilidad, reactivos, colas y lecturas de cierre de espesadores).  
* **Dependencias:** RF-002, RF-006, RF-007, RF-019 a RF-022.

### **RF-024 — Registro por evento de producción de concentrado filtrado e ingreso a almacén de concentrado seco**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Operador de Planta (ACT-04)  
* **Descripción:** Registra por evento/tanda durante un turno `ABIERTO` (captura manual validada como flujo principal, sin exigir telemetría ni bandera/etiqueta de contingencia; futuras integraciones cubiertas por el RNF de Interoperabilidad) la producción de concentrado filtrado (1 corriente en 2 productos; 2 corrientes en 3 productos) hacia un almacén `ACTIVO` compatible (RF-005). Captura ${C}_{\text{TMH}}>0$ y humedad operativa provisional (\$\[0\\%, 100\\%)\$), calcula \$C\_{\\text{TMS}} \= C\_{\\text{TMH}} \\times \\left(1 \- \\frac{\\%\\text{Humedad}}{100}\\right)\$, valida capacidad de almacén, genera lote `LOT-CON-YYYYMMDD-XXX` en estado `PENDIENTE_CERTIFICACION` (visible para S3, bloqueado para venta en S4 hasta RF-032) y actualiza el saldo del almacén. Permite a `ACT-04` editar el registro mientras el turno esté `ABIERTO` (con ajuste atómico por delta sobre el almacén validando capacidad y no negatividad); al pasar a `CERRADO`, queda congelado. Conforme a la regla **D-05**, al certificarse la humedad oficial en RF-032 fuera de un balance `BALANCE_CERTIFICADO` y sin reservas/despachos, se recalcula atómicamente ${C}_{\text{TMS}}$ definitiva vía `ConcentrateLotCommandService` (`SELECT ... FOR UPDATE` + movimiento `AJUSTE` por delta en `WarehouseMovement`), conservando la humedad operativa provisional como referencia.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-006, RF-007, RF-019.

## **SUBSISTEMA 3 (S3) — BALANCE Y RECONCILIACIÓN METALÚRGICA**

### **RF-025 — Cubicación volumétrica y certificación de inventario en tránsito (*hold-up* / WIP)**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** Cubica el inventario retenido exclusivamente en espesadores de corriente `CONCENTRADO` con `includeInDeltaI = true` (RF-005, sin cambios al esquema de BD) al corte diario o mensual, congelando el indicador `includeInDeltaI` vigente en el corte. Precarga geometría de RF-005 y lecturas de cierre de RF-023 mediante captura manual validada como flujo principal (sin exigir telemetría ni bandera/etiqueta de contingencia; futuras integraciones cubiertas por el RNF de Interoperabilidad). Aplica un **único método geométrico exacto** ($r = D/2$): (a) **cono parcial** ($h \le H_{\text{cono}}$) con radio proporcional, $V_{\text{cama}} = \frac{1}{3}\pi \left(r \cdot \frac{h}{H_{\text{cono}}}\right)^2 h$; y (b) **cono + cilindro** ($h > H_{\text{cono}}$), $V_{\text{cama}} = \frac{1}{3}\pi r^2 H_{\text{cono}} + \pi r^2 (h - H_{\text{cono}})$. Validaciones físicas obligatorias: rechazar $h < 0$, $h > h_{\max}$, `%` sólidos fuera de $[0, 100]$ y $\rho_{\text{pulpa}} \le 1.0\text{ g/cm}^3$ cuando $h > 0$; admite el caso borde $h = 0 \implies \text{TMS}_{\text{hold-up}} = 0$. Calcula:

   \$\$\\text{TMS}\_{\\text{hold-up}} \= V\_{\\text{cama}} \\times \\rho\_{\\text{pulpa}} \\times \\frac{\\%\\text{Sólidos}}{100}\$\$  
   Sugiere la ley promedio ponderada de concentrado (`ESTIMADA`), sobrescribible manualmente a `ENSAYO_UNDERFLOW` (sin alertas de antigüedad de ensayo), calculando $\Delta I={I}_{\text{final}}-{I}_{\text{inicial}}$ en $\text{TMS}$ y metal fino. Emite el certificado `CUB-ESP-YYYYMMDD-GG` en estado `INVENTARIO_TRANSITO_CUBICADO`, editable directamente por `ACT-06` hasta que el balance del período pase a `BALANCE_CERTIFICADO`.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-006, RF-007, RF-020, RF-021, RF-023, RF-024.

### **RF-026 — Pre-cierre de período, validación analítica (EXC-18) y congelamiento de corte (*snapshot*)**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** Inicia el pre-cierre diario o mensual (sin huecos ni solapamientos) verificando completitud secuencial: todos los turnos en `CERRADO` (RF-023), ningún lote alimentado en `PENDIENTE_LAB` (RF-012), órdenes de alimentación consolidadas (RF-017), certificados `CUB-ESP` de apertura y cierre (RF-025) y en cierres mensuales todos los cierres diarios completos. Para las leyes de concentrado —tanto en cierre diario como mensual— prioriza la certificación oficial de RF-032 si ya existe, o utiliza la ley ponderada de control de RF-021 etiquetada como `PROVISIONAL`, **sin bloquear S3 por pendientes de S4**. Verifica consistencia analítica ($c_i > f_i > t_i \ge 0$ exclusivamente sobre el metal principal recuperado de cada corriente de concentrado en circuitos con $F_{\text{TMS}} > 0$, **excluyendo explícitamente las impurezas penalizables $\text{As}/\text{Hg}$ y los metales secundarios**, p. ej. en circuitos de 3 productos; en parada total $F=0$, exime la desigualdad y etiqueta `SIN_ALIMENTACION`). Ante anomalía `EXC-18`, bloquea en `EN_REVISION_ANALITICA` indicando explícitamente la corriente y la ley inconsistente (sin gestionar cola formal de re-ensayos). Superadas las validaciones, congela un *snapshot* inmutable y versionado (`PRECIERRE_CONGELADO`) encapsulando $F$, $C$, $T$, $\Delta I$, consumos de reactivos y parámetros de RF-006, bloqueando transacciones retroactivas en la ventana del período.  
* **Dependencias:** RF-002, RF-004, RF-006, RF-007, RF-012, RF-015, RF-017, RF-020, RF-021, RF-023, RF-024, RF-025, RF-032.

### **RF-027 — Cálculo determinístico del balance metalúrgico preliminar (2 y 3 productos)**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** A partir de un *snapshot* `PRECIERRE_CONGELADO` (RF-026), ejecuta con aritmética decimal exacta el balance preliminar por circuito y consolidado global:  
  * **Balance Real (*Check-in / Check-out*):** calcula finos de $F$, ${C}_{k}$, $\Delta I$ y $T$ (obteniendo $T_{\text{TMS}} = F_{\text{TMS}} - \sum C_{k,\text{TMS}} - \Delta I_{\text{TMS}}$ como `DIFERENCIA_MASA` si no hay medición instrumental, **bloqueando si $T_{\text{TMS}} < 0$**), distinguiendo entre **recuperación real ajustada** $R_{\text{real},i} = \frac{\sum M_{C_k,i} + \Delta M_{I,i}}{M_{F,i}} \times 100\%$ y **recuperación neta** $R_{\text{neta},i} = \frac{\sum M_{C_k,i}}{M_{F,i}} \times 100\%$, pérdida en colas $P_{T,i} = \frac{M_{T,i}}{M_{F,i}} \times 100\%$ y desbalance crudo ${D}_{i}={M}_{F,i}-(\sum\limits_{}^{}{M}_{{C}_{k},i}+{M}_{T,i}+\Delta {M}_{I,i})$.  
  * **Balance Teórico por Leyes:** en 2 productos aplica ${C}_{\text{teór}}=F\cdot \frac{f-t}{c-t}$ y $R_{\text{teór}} = \frac{c(f - t)}{f(c - t)} \times 100\%$ (caso oráculo de verificación **CA-01**: `100 TMS, f = 4%, c = 10%, t = 2% -> C = 25 TMS, T = 75 TMS, R = 62.5%`); en 3 productos (dos metales principales $A, B$) resuelve el sistema lineal $2\times 2$: $C_1(c_{1A} - t_A) + C_2(c_{2A} - t_A) = F(f_A - t_A)$ y $C_1(c_{1B} - t_B) + C_2(c_{2B} - t_B) = F(f_B - t_B)$, bloqueando si el determinante es `0` o si $C_1 < 0$, $C_2 < 0$ o $T_{\text{teór}} < 0$. Calcula *Call Factor* y consumo específico de reactivos ($\text{g/t}$).  
  * **Parada total (`SIN_ALIMENTACION`):** omite divisiones por cero (asigna N/A) y evalúa el cuadre físico entre $C$ y $\Delta I$. Persiste en estado `BALANCE_PRELIMINAR_CALCULADO`.  
* **Dependencias:** RF-002, RF-004, RF-006, RF-007, RF-023 a RF-026.

### **RF-028 — Motor matemático de reconciliación estadística de masas y matriz de residuos**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** Ejecuta sobre `BALANCE_PRELIMINAR_CALCULADO` (RF-027) el algoritmo iterativo de **Mínimos Cuadrados Ponderados (WLS) con Multiplicadores de Lagrange** minimizando:

* $J=\sum\limits_{j}^{}{\left({\frac{{x}_{j}-{\hat{x}}_{j}}{{\sigma }_{j}}}\right)}^{2}$  
* sujeto a conservación exacta de masa seca ($\hat{F}=\sum\limits_{}^{}{\hat{C}}_{k}+\hat{T}+\Delta \hat{I}$) y metal fino ($\hat{F}{\hat{f}}_{i}=\sum\limits_{}^{}{\hat{C}}_{k}{\hat{c}}_{k,i}+\hat{T}{\hat{t}}_{i}+\Delta {\hat{M}}_{I,i}$), usando en solo lectura las ${\sigma }_{j}$ congeladas en RF-026 (prohibida su edición manual) y tratando **`T_TMS` siempre como variable libre (no medida)**. Opera con un **único estado de salida `BALANCE_RECONCILIADO`**: en `SIN_ALIMENTACION` omite las iteraciones WLS preservando el cuadre físico de drenaje/inventario en `BALANCE_RECONCILIADO`. Persiste en paralelo valores medidos, conciliados y matriz de residuos (${r}_{j}={\hat{x}}_{j}-{x}_{j}$, \$\\%\$ y residuo estandarizado ${z}_{j}=\frac{|{\hat{x}}_{j}-{x}_{j}|}{{\sigma }_{j}}$) en $<15\text{s}$. Si el algoritmo no converge o viola límites físicos, devuelve error técnico manteniendo el estado `BALANCE_PRELIMINAR_CALCULADO`.  
* **Dependencias:** RF-002, RF-004, RF-006, RF-007, RF-026, RF-027.

### **RF-029 — Detección de pérdidas no explicadas (EXC-17), bloqueo de cierre y justificación técnica**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Ingeniero Metalurgista (ACT-06)  
* **Descripción:** Audita automáticamente el balance tras RF-028 evaluando bilateralmente \$\|D\_{\\%,i}\| \\le \\text{Umbral}\_{\\text{RF-006}}\$ (base: \$2.0\\%\$), cotas físicas (\$0\\% \\le \\hat{R}\_i \\le 100\\%\$, $\hat{K}\geq 1$), residuos ${z}_{j}$ y cuadre físico en `SIN_ALIMENTACION`. Si cumple, pasa a `LISTO_PARA_APROBACION`. Si falla, activa `EXC-17`, bloquea en `BLOQUEADO_EXC17` (clasificando `PERDIDA_NO_EXPLICADA`, `SOBRECIERRE_APARENTE` o `ERROR_SISTEMATICO_INSTRUMENTAL`), emite `AlertaDesbalanceCriticoEvent` vía n8n (RF-039) y **prohíbe el levantamiento unilateral del bloqueo por `ACT-06`**. Habilita a `ACT-06` una **Justificación Técnica Estructurada** obligatoria (categoría de causa raíz, diagnóstico técnico obligatorio y referencia textual de evidencia; sin gestor de archivos adjuntos ni sub-módulo de planes de acción) con dos rutas exclusivas: (1) corrección en origen (p. ej., re-cubicación RF-025 \+ nuevo *snapshot* RF-026) o (2) elevación a `PENDIENTE_APROBACION_EXCEPCIONAL` para decisión de `ACT-07` en RF-030.  
* **Dependencias:** RF-002, RF-004, RF-006, RF-007, RF-025 a RF-028, RF-039.

### **RF-030 — Revisión, aprobación o rechazo gerencial (EXC-19) y sellado inmutable de cierres de balance**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Gerente de Operaciones (ACT-07)  
* **Descripción:** Presenta a ACT-07 en solo lectura todos los respaldos del balance (LISTO\_PARA\_APROBACION o PENDIENTE\_APROBACION\_EXCEPCIONAL) y habilita dos acciones excluyentes:  
  * **Rechazar (EXC-19):** exige observaciones obligatorias, pasa a RECHAZADO\_GERENCIA y devuelve a ACT-06.  
  * **Aprobar y sellar (BALANCE\_CERTIFICADO):** exige justificación adicional si es excepcional, emite el Acta Oficial inmutable (BAL-MET-YYYYMMDD o BAL-MET-YYYYMM), bloquea toda alteración retroactiva sobre el período cerrado y emite BalanceMetalurgicoCertificadoEvent (sin liberar lotes comerciales ni mover existencias de S4).  
* **Dependencias:** RF-002, RF-006, RF-007, RF-024 a RF-029, RF-039.

### **RF-031 — Registro, aprobación gerencial y trazabilidad de notas de ajuste contable-metalúrgico post-cierre**

* **Estado:** DIFERIDO\_FASE2 \| **Prioridad:** Baja (Could) \| **Actores:** ACT-06 (propuesta), ACT-07 (aprobación/rechazo)  
* **Descripción:** Permite someter y aprobar notas de ajuste (NAJ-BAL) vinculadas a actas BALANCE\_CERTIFICADO (RF-030) para documentar correcciones tardías sin alterar el acta original ni reabrir cierres en cascada. Implementable solo si sobra tiempo tras integrar el núcleo MVP.

## **SUBSISTEMA 4 (S4) — DESPACHO COMERCIAL Y VALORIZACIÓN**

### **RF-032 — Certificación analítica comercial, control de humedad (EXC-20) y liberación de productos recuperados**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Analista de Control de Calidad (ACT-05)  
* **Descripción:** Permite a ACT-05 certificar mediante formulario web validado (carga CSV/JSON opcional/diferida) cada lote en estado PENDIENTE\_CERTIFICACION (proveniente de RF-024 en flotación o filtrado de lixiviación), capturando código de muestra, humedad oficial definitiva, leyes definitivas e impurezas ($\text{As}$, $\text{Hg}$). Si la humedad excede el límite configurado en RF-006 (base: \$9\\%\$) o existe defecto físico, activa EXC-20 y bloquea en EN\_CUARENTENA\_COMERCIAL. Si es conforme, emite certificado inmutable CERT-PROD-YYYYMMDD-XXX, cambia a LIBERADO\_PARA\_VENTA, calcula metal fino certificado y añade la marca ALTA\_IMPUREZA\_REQUIERE\_BLENDING si aplica. El recálculo automático de ${C}_{\text{TMS}}$ está condicionado a que el balance del período **no esté certificado** (`RF-030`, distinto de `BALANCE_CERTIFICADO`) y a que el lote no tenga reservas activas en `commercial` ni despachos; conforme al modelo *append-only* `D-05`, se ejecuta atómicamente mediante el contrato inbound `ConcentrateLotCommandService` de `operations`, adquiriendo `SELECT ... FOR UPDATE` sobre `ConcentrateLot` en `operations` y registrando un movimiento `AJUSTE` por delta en el libro *append-only* `WarehouseMovement` de `operations` (validando capacidad, no negatividad y conservando la humedad operativa como referencia). Si el balance ya está `BALANCE_CERTIFICADO` (RF-030), deja intacto el balance y registra la masa certificada en `commercial`. Solo ACT-05 puede emitir nueva versión por re-ensayo mientras el lote no esté reservado ni despachado.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-006, RF-007, RF-024, RF-030, RF-039.

### **RF-033 — Administración de contratos de venta (*Smelter Terms*), fundiciones compradoras y cotizaciones**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Responsable Comercial (ACT-08)  
* **Descripción:** Administra: (1) **Fundiciones compradoras** (EXT-02, sin portal externo), (2) **Contratos *Smelter Terms* versionados** (vigencias, producto cubierto, moneda USD, \$\\%\$ liquidación provisional, reglas de metal pagable, deducción unitaria mínima, ley mínima, tarifas TC/RC y cargos fijos, límite de humedad y escalas de penalidad con *franchise*, incremento, tarifa y límite de rechazo EXC-21), y (3) **Cotizaciones de referencia** (LME/LBMA/COMEX por metal, fecha y unidad). Marca automáticamente contratos expirados como VENCIDO y prohíbe edición retroactiva de versiones referenciadas por despachos/valorizaciones (exige nueva versión trazable).  
* **Dependencias:** RF-002, RF-004, RF-007.

### **RF-034 — Simulación de *blending* comercial, conformación de lotes de despacho y autorización de orden (EXC-21)**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Responsable Comercial (ACT-08)  
* **Descripción:** Provee un simulador *what-if* exclusivamente sobre lotes LIBERADO\_PARA\_VENTA (RF-032) con saldo disponible positivo (${\text{TMS}}_{\text{cert}}-{\text{TMS}}_{\text{reservadas}}>0$), excluyendo PENDIENTE\_CERTIFICACION y EN\_CUARENTENA\_COMERCIAL. Al seleccionar un contrato VIGENTE (RF-033) y lotes compatibles, calcula en tiempo real $\sum\limits_{}^{}{\text{TMS}}_{i}$ y leyes/humedad/impurezas ponderadas, evaluando semáforo contractual: bloqueo duro por humedad (EXC-20) o límite de rechazo de impurezas (EXC-21), y advertencia no bloqueante en zona de penalidad sobre *franchise*. Al confirmar, crea el lote LOT-DESP-YYYYMMDD-XXX vinculado a la versión exacta del contrato, **reserva atómicamente** las $\text{TMS}$ coordinando en una misma transacción bloqueos `SELECT ... FOR UPDATE` sobre los lotes origen (`ConcentrateLot` en `operations`) y las reservas de `commercial` (calculando disponibilidad bajo el modelo *append-only* `D-05` como saldo vigente del libro `WarehouseMovement` en `operations` menos reservas activas en `commercial`), y emite la Orden de Despacho en estado AUTORIZADA\_PARA\_DESPACHO lista para su confirmación por ACT-08 en RF-035. Permite editar o cancelar (liberando reservas bajo la misma coordinación transaccional) únicamente antes de confirmarse el despacho en RF-035.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-007, RF-032, RF-033.

### **RF-035 — Confirmación de despacho comercial, descuento definitivo de almacén y comprobante de salida**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Responsable Comercial (ACT-08)  
* **Descripción:** Permite a ACT-08 confirmar la salida de un lote AUTORIZADA\_PARA\_DESPACHO (RF-034) en un único registro por lote (precargando destino, contrato y composición certificada), capturando marca temporal del servidor, referencia logística básica (transporte/guía/precinto) y peso final despachado ($>0$ y $\leq$ saldo físico disponible, recalculando $\text{TMS}/\text{TMH}$ con la humedad certificada). Al confirmar, ejecuta atómicamente dentro de una misma transacción (adquiriendo `SELECT ... FOR UPDATE` sobre la orden/reservas en `commercial` y los `ConcentrateLot` origen en `operations`): (1) conversión de la reserva de RF-034 en movimientos `SALIDA` proporcionales en el libro *append-only* `WarehouseMovement` de `operations` mediante `ConcentrateLotCommandService` (conforme a `D-05`, liberando remanentes no despachados en `commercial` sin saldos negativos), (2) transición inmutable a DESPACHADO, y (3) emisión del Comprobante Operativo de Despacho DESP-YYYYMMDD-XXX exportable en PDF (sin facturación fiscal, aduanas ni GPS).  
* **Dependencias:** RF-002, RF-005, RF-007, RF-032, RF-034.

### **RF-036 — Cálculo y emisión de valorización comercial provisional bajo *Smelter Terms***

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actor:** Responsable Comercial (ACT-08)  
* **Descripción:** Genera y emite la Valorización Comercial Provisional (VAL-PROV-YYYYMMDD-XXX) estrictamente técnico-documental (sin facturación fiscal ni cobranza) para lotes en estado DESPACHADO (RF-035), recuperando $\text{TMS}$ despachadas, leyes certificadas, versión congelada del contrato (RF-033) y cotizaciones vigentes (bloqueando si falta alguna cotización). Calcula con precisión decimal exacta —fijando las constantes `1 t = 2204.62262185 lb`, `1 kg = 32.1507465686 oz_troy` y `1 oz_troy = 31.1034768 g`—: (1) metal contenido y metal pagable bajo la **regla de deducción más restrictiva** (`0` si `grade < minPayableGrade`; en otro caso `payableGrade = min(grade * payablePct / 100, max(0, grade - minUnitDeduction))`, garantizando ${M}_{\text{pagable}}\leq {M}_{\text{contenido}}$), (2) valor bruto comercial, (3) cargos TC/RC y fijos, (4) penalidades escalonadas por cada contaminante con `grade > franchise`: `((grade - franchise) / stepIncrement) * penaltyPerStep * TMS` (con `stepIncrement > 0`), y (5) Valor Neto Pagable ($\text{Neto} = \text{Bruto} - \text{TC} - \text{RC} - \text{Fijos} - \text{Penalidades}$, emitiendo **alerta explícita si $\text{Neto} \le 0$**) e Importe Provisional ($\text{Neto} \times \frac{\text{provisionalPaymentPct}}{100}$). Congela una instantánea inmutable, transiciona a VALORIZACION\_PROVISIONAL\_EMITIDA y habilita exportación en **PDF, CSV y JSON**. Permite anulación con motivo y reemisión versionada exclusivamente por ACT-08.  
* **Dependencias:** RF-002, RF-004, RF-007, RF-033, RF-034, RF-035.

### **RF-037 — Conciliación de resultados de destino, control de discrepancias (EXC-22, EXC-23) y cierre definitivo**

* **Estado:** DIFERIDO\_FASE2 \| **Prioridad:** Media/Baja (Should $\rightarrow$ Could) \| **Actor:** ACT-08  
* **Descripción:** Registra pesos y ensayos reportados por fundición destino sobre lotes VALORIZACION\_PROVISIONAL\_EMITIDA, detecta discrepancias de peso (EXC-22) o *splitting limits* (EXC-23) y calcula la Valorización Comercial Definitiva y saldo de ajuste. Diferido a Fase 2 dado que RF-036 cubre íntegramente *Smelter Terms* y KPI-07.

## **BLOQUE 6 (TRANSVERSAL) — REPORTES, AUTOMATIZACIÓN (n8n) E INTELIGENCIA OPERATIVA**

### **RF-038 — Tableros gerenciales de KPIs, reportes operativos estandarizados y exportación para ERP**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actores:** ACT-07 (global), ACT-06 (S1–S3), ACT-08 (S4)  
* **Descripción:** Provee tableros de solo lectura y reportes oficiales predefinidos (**Turno**, **Diario de Planta y Balance**, **Mensual Consolidado** y **Paquete ERP**) filtrables por fecha, granularidad, circuito y metal, consolidando KPIs de S1 (*stockpiles*, cuotas y lotes PENDIENTE\_LAB), S2 (cumplimiento bihorario, disponibilidad, `% pasante malla -200 Tyler`, colas, reactivos y alertas), S3 ($F$, $C$, $\Delta I$, recuperación real vs. teórica y desbalance residual) y S4 (LIBERADO\_PARA\_VENTA, cuarentenas EXC-20, despachos y valorizaciones). Exporta en **PDF, CSV y JSON** estampando usuario, fecha y estado oficial (provisional vs. certificado), con visibilidad estrictamente segmentada por rol.  
* **Dependencias:** RF-002, RF-004, RF-005, RF-007 y datos de S1–S4.

### **RF-039 — Emisión de eventos críticos y despacho automatizado de reportes vía *webhooks* hacia n8n**

* **Estado:** APROBADO\_MVP \| **Prioridad:** Alta (Must) \| **Actores:** Sistema (automático); ACT-09 y ACT-07 (consulta historial); ACT-09 (reenvío manual)  
* **Descripción:** Emite de forma **asíncrona y no bloqueante** (nunca revierte transacciones del MES ante caída de n8n) cargas JSON con event\_id único (idempotencia) en $<5\text{min}$ hacia los *webhooks* configurados en RF-006 ante:  
  1. Alertas críticas de calidad: alerta de impurezas en entrada EXC-07 (RF-012) y cuarentena comercial EXC-20 (RF-032).  
  2. Alertas operativas de planta exclusivamente en severidad CRITICA (RF-022).  
  3. Bloqueo de balance por pérdidas no explicadas EXC-17 (RF-029).  
  4. Hitos de cierre oficial: turno CERRADO (RF-023) y balance BALANCE\_CERTIFICADO (RF-030) para distribución de reportes de RF-038. Registra estado de entrega (ENVIADO, REINTENTANDO, FALLIDO), soporta reintentos automáticos y nunca envía comandos hacia planta.  
* **Dependencias:** RF-002, RF-006, RF-007, RF-012, RF-022, RF-023, RF-029, RF-030, RF-032, RF-038.

### **RF-040 — Diagnóstico explicativo de desviaciones de turno y residuos de balance asistido por IA (solo lectura)**

* **Estado:** DIFERIDO\_FASE2 \| **Prioridad:** Media (Should — fase final) \| **Actores:** ACT-06, ACT-07  
* **Descripción:** Envía un resumen JSON de solo lectura de un turno (RF-020–RF-023) o balance reconciliado (RF-028–RF-030) a la API de un LLM para devolver un diagnóstico orientativo no vinculante, registrando *prompt*, respuesta y consumo de *tokens* con degradación elegante ante fallos. Planificado exclusivamente para el cierre final tras integrar el núcleo operativo.

