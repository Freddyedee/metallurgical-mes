# ACTIVIDAD 1

Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable. El primer subsistema registra la recepción en tolvas de mineral grueso: controla las pesadas de camiones mineros, el muestreo automático de leyes de cabeza (porcentaje de metal valioso e impurezas penalizables como arsénico o mercurio) y el apilamiento en pilas de homogeneización (stockpiles) para lograr una mezcla estable de entrada al molino.  

#### **A. Contexto general y recepción del mineral**

| ID | Fragmento o referencia | Categoría | Interpretación inicial | Explicación / análisis |
| ----- | ----- | ----- | ----- | ----- |
| DOC-001 | Plantas concentradoras de mineral | TÉRMINO | Instalaciones industriales donde se procesa mineral. | Explícito Es el entorno operativo del sistema. |
| DOC-002 | Oro, cobre y zinc | TÉRMINO / DATO | Metales que aparecen como ejemplos de minerales de interés. | Explícito No se especifica si una planta procesa uno o varios simultáneamente. |
| DOC-003 | Roca extraída de distintas minas | DATO / OBJETO DE DOMINIO  | El material procede de más de una mina. | Explícito Se reconoce el origen como información relevante. |
| DOC-004 | Recepción en tolvas de mineral grueso | PROCESO / TÉRMINO | Existe una etapa de recepción y almacenamiento inicial del mineral. | Explícito Se menciona la tolva como lugar o instalación de recepción; su funcionamiento no está descrito. |
| DOC-005 | Pesadas de camiones mineros | PROCESO / DATO | Se realizan operaciones de pesaje asociadas al transporte de mineral. | Explícito No se indica cómo se determina el peso neto, ni qué registros acompañan al pesaje. |
| DOC-006 | Muestreo automático | PROCESO / TÉRMINO | Se obtienen muestras del material mediante un mecanismo automático. | Explícito No se identifica el equipo, el momento del muestreo ni el procedimiento de análisis. |
| DOC-007 | Leyes de cabeza | TÉRMINO / DATO | Se mide la concentración del metal valioso en el mineral que alimenta el proceso. | Explícito El texto la relaciona con el porcentaje de metal valioso e impurezas penalizables. |
| DOC-008 | Impurezas penalizables: arsénico o mercurio | TÉRMINO / DATO | Se consideran elementos cuya presencia puede generar penalizaciones. | Explícito No se indican límites, unidades, métodos de análisis ni condiciones contractuales. |
| DOC-009 | Apilamiento en pilas de homogeneización (stockpiles) | PROCESO / TÉRMINO | El mineral recibido se acumula en pilas destinadas a homogeneizar el material. | Explícito No se describe cómo se forman, identifican, mezclan o consumen esas pilas. |
| DOC-010 | Mezcla estable de entrada al molino | NECESIDAD / REGLA | Se busca estabilizar las características del material que alimenta la molienda. | Explícito La condición de estabilidad y los criterios para alcanzarla no están definidos. |

B. Operación y monitoreo de planta 

#### **B. Operación y monitoreo de planta**

| ID | Fragmento o referencia | Categoría | Interpretación inicial | Explicación / análisis |
| ----- | ----- | ----- | ----- | ----- |
| DOC-011 | Turnos operativos | TÉRMINO / DATO | La operación se organiza en períodos de trabajo denominados turnos. | Explícito No se indican duración, horarios ni responsables. |
| DOC-012 | Molienda | PROCESO / TÉRMINO | Etapa de procesamiento del mineral. | Explícito No se detallan equipos, parámetros ni resultados específicos. |
| DOC-013 | Flotación | PROCESO / TÉRMINO | Proceso de tratamiento mencionado como parte de la operación. | Explícito Su relación exacta con los demás procesos requiere confirmación. |
| DOC-014 | Espesamiento | PROCESO / TÉRMINO | Etapa operativa que forma parte del monitoreo de planta. | Explícito Más adelante también se menciona inventario en tránsito dentro de espesadores. |
| DOC-015 | Caudales de pulpa | DATO / TÉRMINO | Se registran mediciones de flujo de una mezcla denominada pulpa. | Explícito Faltan unidades, puntos de medición y método de captura. |
| DOC-016 | Dosificación de reactivos químicos | PROCESO / DATO | Se controla la cantidad de reactivos incorporados al proceso. | Explícito No se especifican cantidades, frecuencia ni reglas de dosificación. |
| DOC-017 | Cianuro, xantatos y cal | TÉRMINO / DATO | Sustancias químicas mencionadas como reactivos del proceso. | Explícito No se establece qué reactivo corresponde a cada circuito o mineral. |
| DOC-018 | Granulometría | TÉRMINO / DATO | Característica del tamaño de las partículas del material. | Explícito No se indica cómo se mide ni qué valores se consideran aceptables. |
| DOC-019 | Leyes en colas | TÉRMINO / DATO | Se registran concentraciones de metal en el material descartado. | Explícito Es información relevante para comprender el metal que permanece en el descarte. |
| DOC-020 | Descarte final | TÉRMINO / DATO | El documento identifica las colas como material de descarte final. | Explícito La ruta física y el tratamiento posterior no se detallan. |
| DOC-021 | Cada dos horas | REGLA / RESTRICCIÓN | Se establece una periodicidad de registro para los datos mencionados en este subsistema. | Explícito Debe confirmarse si aplica a todos los parámetros o solo a las leyes en colas; la redacción actual permite más de una lectura. |

#### **C. Cierre y reconciliación del balance metalúrgico**

#### **C. Cierre y reconciliación del balance metalúrgico**

| ID | Fragmento o referencia | Categoría | Interpretación inicial | Explicación / análisis |
| ----- | ----- | ----- | ----- | ----- |
| DOC-022 | Cierre del balance metalúrgico diario y mensual | PROCESO / TÉRMINO | Se realizan cierres del balance en dos períodos temporales. | Explícito No se indican fechas de corte, responsables ni reglas de cierre. |
| DOC-023 | Reconciliación del balance metalúrgico | PROCESO / CÁLCULO | Se comparan y ajustan resultados para tratar discrepancias entre mediciones y resultados. | Interpretación inicial El método concreto de reconciliación no está descrito. |
| DOC-024 | Algoritmos de conciliación de masas | CÁLCULO / TÉRMINO | Se requieren procedimientos matemáticos para conciliar cantidades de material. | Explícito No se proporciona ningún algoritmo ni criterio de aceptación. |
| DOC-025 | Discrepancias | DATO / NECESIDAD | Existen diferencias entre valores teóricos y resultados reales que deben tratarse. | Explícito No se indican tolerancias ni causas aceptables. |
| DOC-026 | Metal teórico que entró según báscula/laboratorio | DATO / CÁLCULO | Se determina una cantidad teórica de metal contenido en la alimentación usando información de báscula y laboratorio. | Interpretación inicial Falta conocer qué mediciones se combinan y cómo se calcula. |
| DOC-027 | Metal real recuperado en los concentrados secos | DATO / TÉRMINO | Se considera el metal contenido en los concentrados secos como parte del resultado de recuperación. | Explícito No se define el procedimiento de determinación ni qué significa exactamente «real» en este contexto. |
| DOC-028 | Metal enviado a la presa de relaves | DATO / TÉRMINO | Se menciona el metal asociado al material que llega a la presa de relaves. | Pendiente La redacción debe aclararse: no queda completamente definida la relación entre el metal recuperado en concentrados y el metal que termina en relaves. |
| DOC-029 | Balance metalúrgico de dos y tres productos | CÁLCULO / TÉRMINO | Se contemplan balances con dos y tres productos. | Explícito Es uno de los puntos matemáticos de mayor importancia. Faltan las definiciones de productos y las ecuaciones aplicables. |
| DOC-030 | Detección de pérdidas no explicadas | NECESIDAD / REQUISITO | Se busca detectar diferencias de metal o masa que no queden justificadas por los resultados del balance. |  |

#### 

#### 

#### 

#### 

#### 

#### 

#### **D. Despacho comercial y valorización**

| ID | Fragmento o referencia | Categoría | Interpretación inicial | Explicación / análisis |
| ----- | ----- | ----- | ----- | ----- |
| DOC-031 | Lotes de despacho comercial | PROCESO / TÉRMINO | El despacho se organiza mediante lotes comerciales. | Explícito No se describe cómo se conforman ni identifican los lotes. |
| DOC-032 | Fundiciones internacionales | ACTOR / ENTIDAD | Entidades externas que reciben material despachado. | Explícito No se indican nombres, contratos ni mecanismos de intercambio de información. |
| DOC-033 | Valor pagable del lote | CÁLCULO / DATO | Se determina un valor económico asociado al lote. | Explícito No se proporciona la fórmula de valorización. |
| DOC-034 | Deducciones metalúrgicas | TÉRMINO / CÁLCULO | Conceptos que reducen o ajustan el valor del lote. | Interpretación inicial Se desconocen sus componentes y reglas. |
| DOC-035 | Maquilas de refinación | TÉRMINO / DATO | Cargos relacionados con el tratamiento o refinación del material. | Interpretación inicial No se especifican tarifas, unidades ni condiciones. |
| DOC-036 | Penalidades por elementos contaminantes | REGLA / CÁLCULO | Se aplican penalizaciones económicas vinculadas a determinados elementos. | Explícito No se identifican todos los elementos, límites ni fórmulas contractuales. |
| DOC-037 | Smelter terms | TÉRMINO / REGLA / CÁLCULO | Condiciones comerciales y metalúrgicas asociadas a la venta y tratamiento del concentrado. | Explícito Se presenta como un componente complejo de la valorización; falta conocer su estructura contractual concreta. |

#### **E. Desafíos transversales de ingeniería**

| ID | Fragmento o referencia | Categoría | Interpretación inicial | Explicación / análisis |
| ----- | ----- | ----- | ----- | ----- |
| DOC-038 | Flujos continuos de masa | TÉRMINO / DATO | El sistema debe considerar movimiento continuo de material. | Explícito Requiere comprender cómo se miden y relacionan las cantidades a través de la operación. |
| DOC-039 | Leyes químicas | TÉRMINO / DATO | Se consideran las concentraciones de componentes químicos en los materiales. | Explícito Debe aclararse qué elementos se miden en cada etapa. |
| DOC-040 | Circuitos industriales en serie/paralelo | TÉRMINO / RESTRICCIÓN | Los flujos atraviesan configuraciones de procesos conectados en serie o paralelo. | Explícito No se proporciona el diagrama real de los circuitos. |
| DOC-041 | Inventarios en tránsito dentro de espesadores | TÉRMINO / DATO / NECESIDAD | Se requiere controlar material que permanece dentro de los espesadores durante la operación. | Pendiente Es necesario aclarar qué magnitud constituye el inventario y cómo se determina. |
| DOC-042 | Valorización compleja de contratos mineros | CÁLCULO / NECESIDAD | Se requiere calcular valores económicos bajo condiciones comerciales mineras. | Explícito El documento no aporta modelos contractuales ni ejemplos de cálculo  |

### **F. Registro de ambigüedades y preguntas pendientes**

**Objetivo:** identificar y documentar los aspectos del documento de origen que presentan ambigüedades con el propósito de establecer preguntas concretas que permitan comprender correctamente los procesos y definir posteriormente los requisitos del sistema.

**Criterio de registro:** cada ambigüedad se relaciona con uno o varios registros de la matriz de análisis documental de las secciones A–E. Las preguntas planteadas no representan decisiones definitivas; son puntos que deberán investigarse y validarse mediante fuentes técnicas, documentación especializada o consultas a personas con conocimiento del dominio metalúrgico.

**Estado inicial:** todos los registros se encuentran pendientes de investigación y validación.

#### **A. Contexto general y recepción del mineral**

| ID | Referencia DOC | Fragmento o tema | Ambigüedad o información pendiente | Preguntas que debemos resolver | Estado |
| ----- | ----- | ----- | ----- | ----- | ----- |
| AMB-001 | DOC-004 | Recepción en tolvas de mineral grueso | No se describe cómo se realiza la recepción ni qué controles se aplican al ingreso del mineral. | ¿Qué información se registra al recibir un camión? ¿Quién autoriza la descarga? ¿Cómo se identifica el material recibido? | Pendiente    |
| AMB-002 | DOC-005 | Pesaje de camiones mineros | No se especifica cómo se determina el peso neto ni qué registros acompañan al pesaje. | ¿Se registra el peso bruto, la tara y el peso neto? ¿Cómo se determina la tara? ¿Se identifica el camión y el origen del mineral? | Pendiente    |
| AMB-003 | DOC-006 | Muestreo automático | No se identifica el equipo, el momento del muestreo ni el procedimiento de análisis. | ¿En qué punto del proceso se toma la muestra? ¿Qué equipo realiza el muestreo? ¿Cómo se identifica y analiza cada muestra? | Pendiente    |
| AMB-004 | DOC-007 | Leyes de cabeza | No se especifican las unidades, el método de análisis ni la relación entre los resultados de laboratorio y el registro de recepción. | ¿Qué metales se analizan? ¿Las leyes se expresan en porcentaje, g/t u otra unidad? ¿Cómo se relaciona cada resultado con el lote de mineral recibido? | Pendiente    |
| AMB-005 | DOC-008 | Impurezas penalizables: arsénico y mercurio | No se indican límites, unidades, métodos de análisis ni condiciones contractuales asociadas a estas impurezas. | ¿Qué elementos se consideran penalizables? ¿Qué unidades se utilizan? ¿Cuáles son los límites permitidos y de dónde se obtienen? | Pendiente    |
| AMB-006 | DOC-009 | Apilamiento en pilas de homogeneización (stockpiles) | No se describe cómo se forman, identifican, mezclan o consumen las pilas de mineral. | ¿Cómo se identifica cada stockpile? ¿Qué criterios determinan qué mineral se incorpora? ¿Cómo se registra la entrada y salida de material? | Pendiente    |
| AMB-007 | DOC-010 | Mezcla estable de entrada al molino | No se define qué significa que la mezcla sea estable ni cuáles son los criterios para alcanzarla. | ¿Qué características del mineral deben mantenerse estables? ¿Cómo se determina la proporción de mezcla? ¿Quién establece y valida los criterios de estabilidad? | Pendiente    |

#### **B. Operación y monitoreo de planta**

| ID | Referencia DOC | Fragmento o tema | Ambigüedad o información pendiente | Preguntas que debemos resolver | Estado |
| ----- | ----- | ----- | ----- | ----- | ----- |
| AMB-008 | DOC-011 | Turnos operativos | **No se indican la duración,** los horarios ni los responsables de cada turno. FALSE | ¿Cuántos turnos existen? ¿Cuál es su duración? ¿Qué información debe registrar cada turno y quién es responsable de hacerlo? | Pendiente    |
| AMB-009 | DOC-012 a DOC-014 | Molienda, flotación y espesamiento | Se mencionan las etapas de procesamiento, pero no se describe completamente su secuencia ni la relación entre ellas. | ¿Cuál es la secuencia real de las operaciones? ¿Qué productos o corrientes genera cada etapa? ¿Existen circuitos alternativos? | Pendiente    |
| AMB-010 | DOC-015 | Caudales de pulpa | No se especifican las unidades, los puntos de medición ni el método de captura de los caudales. | ¿En qué puntos se mide el caudal? ¿Se expresa en m³/h, t/h u otra unidad? ¿La medición es manual o automática? | Pendiente    |
| AMB-011 | DOC-016 y DOC-017 | Dosificación de reactivos químicos | No se establecen las cantidades, la frecuencia ni la correspondencia entre reactivos y circuitos de procesamiento. | ¿Qué reactivos se utilizan en cada etapa? ¿Cómo se determina la dosificación? ¿En qué unidades se registra y con qué frecuencia? | Pendiente    |
| AMB-012 | DOC-018 | Granulometría | No se indica cómo se mide el tamaño de las partículas ni cuáles son los rangos de referencia. | ¿Qué método se utiliza para medir la granulometría? ¿En qué puntos del proceso se controla? ¿Qué parámetros o rangos deben registrarse? | Pendiente    |
| AMB-013 | DOC-019 y DOC-020 | Leyes en colas y descarte final | No se describe completamente la ruta física de las colas ni cómo se determina la cantidad de metal que permanece en ellas. | ¿En qué puntos se toman las muestras de colas? ¿Cómo se determina su ley? ¿Cómo se registra el flujo de material hacia su destino final? | Pendiente    |
| AMB-014 | DOC-021 | Periodicidad de cada dos horas | No queda claro si la frecuencia de dos horas aplica a todos los parámetros de operación o únicamente a determinados registros. | ¿Qué variables deben registrarse cada dos horas? ¿La frecuencia es obligatoria para todos los turnos? ¿Qué sucede si una medición no se realiza en el horario previsto? | Pendiente    |

#### **C. Cierre y reconciliación del balance metalúrgico**

| ID | Referencia DOC | Fragmento o tema | Ambigüedad o información pendiente | Preguntas que debemos resolver | Estado |
| ----- | ----- | ----- | ----- | ----- | ----- |
| AMB-015 | DOC-022 | Cierre del balance metalúrgico diario y mensual | No se indican las fechas y horas de corte, los responsables ni las reglas aplicables a cada cierre. | ¿Cuándo comienza y termina cada período? ¿Quién realiza el cierre? ¿Cómo se tratan los datos pendientes al momento de cerrar? | Pendiente    |
| AMB-016 | DOC-023 y DOC-024 | Reconciliación y algoritmos de conciliación de masas | No se especifica el método matemático utilizado para conciliar las mediciones ni el procedimiento de ajuste. | ¿Qué método de reconciliación se utilizará? ¿Qué variables intervienen? ¿Qué criterios determinan que un balance está conciliado? | Pendiente    |
| AMB-017 | DOC-025 | Discrepancias entre valores teóricos y reales | No se definen las tolerancias aceptables ni las condiciones que justifican una diferencia entre resultados. | ¿Qué diferencia se considera aceptable? ¿Cómo se calcula la desviación? ¿Quién revisa y autoriza una discrepancia? | Pendiente    |
| AMB-018 | DOC-026 | Metal teórico que entró según báscula/laboratorio | No se especifica cómo se combinan los datos de peso y ley para determinar la cantidad teórica de metal contenido. | ¿Qué peso se utiliza en el cálculo? ¿Qué ley se toma como referencia? ¿Qué fórmula y unidades se aplican para calcular el metal contenido? | Pendiente    |
| AMB-019 | DOC-027 | Metal recuperado en concentrados secos | No se describe el procedimiento para determinar el metal contenido en los concentrados ni el significado exacto de «real». | ¿Cómo se determina el peso seco del concentrado? ¿Qué análisis de laboratorio se utiliza? ¿Cómo se calcula el metal contenido en el concentrado? | Pendiente    |
| AMB-020 | DOC-028 | Metal enviado a la presa de relaves | No queda completamente definida la relación entre el metal que permanece en los relaves y el metal recuperado en concentrados. | ¿Qué cantidad de material se envía a relaves? ¿Cómo se determina su ley? ¿Cómo se calcula el metal contenido en esa corriente? | Pendiente    |
| AMB-021 | DOC-029 y DOC-030 | Balance de dos y tres productos y detección de pérdidas no explicadas | No se definen los productos que intervienen en cada balance, las ecuaciones aplicables ni el criterio para identificar pérdidas no explicadas. | ¿Cuáles son los productos de cada balance? ¿Qué ecuaciones corresponden a cada caso? ¿Cómo se determina y clasifica una pérdida no explicada? | Pendiente    |

#### **D. Despacho comercial y valorización**

| ID | Referencia DOC | Fragmento o tema | Ambigüedad o información pendiente | Preguntas que debemos resolver | Estado |
| ----- | ----- | ----- | ----- | ----- | ----- |
| AMB-022 | DOC-031 | Lotes de despacho comercial | No se describe cómo se conforman, identifican y relacionan los lotes con la producción de la planta. | ¿Qué condiciones permiten conformar un lote? ¿Qué identificador utiliza? ¿Cómo se relaciona con los registros de producción y laboratorio? | Pendiente    |
| AMB-023 | DOC-032 | Fundiciones internacionales | No se identifican las entidades receptoras ni los mecanismos de intercambio de información comercial. | ¿Qué información se intercambia con las fundiciones? ¿Qué documentos acompañan el despacho? ¿Cómo se registran los datos de cada destinatario? | Pendiente    |
| AMB-024 | DOC-033 | Valor pagable del lote | No se proporciona la fórmula para calcular el valor pagable ni los datos que intervienen en su determinación. | ¿Qué metales se pagan? ¿Qué cantidades y precios se utilizan? ¿Cómo se determina la cantidad pagable según las condiciones comerciales? | Pendiente    |
| AMB-025 | DOC-034 y DOC-035 | Deducciones metalúrgicas y maquilas de refinación | No se especifican los conceptos, las tarifas, las unidades ni las condiciones que determinan estos cargos. | ¿Qué deducciones se aplican? ¿Cómo se calculan las maquilas? ¿Las tarifas dependen del metal, del peso o de las condiciones del contrato? | Pendiente    |
| AMB-026 | DOC-036 y DOC-037 | Penalidades y *smelter terms* | No se identifican todos los elementos penalizables ni las fórmulas y condiciones contractuales utilizadas para determinar las penalidades. | ¿Qué contaminantes generan penalidades? ¿Cuáles son los límites y tarifas? ¿Dónde se documentan las condiciones contractuales aplicables a cada lote? | Pendiente    |

#### **E. Desafíos transversales de ingeniería**

| ID | Referencia DOC | Fragmento o tema | Ambigüedad o información pendiente | Preguntas que debemos resolver | Estado |
| ----- | ----- | ----- | ----- | ----- | ----- |
| AMB-027 | DOC-038 y DOC-039 | Flujos continuos de masa y leyes químicas | No se especifica cómo se miden y relacionan las cantidades de material y sus concentraciones químicas a lo largo de las distintas etapas. | ¿Qué variables deben medirse en cada etapa? ¿Cómo se relacionan los datos de flujo y ley? ¿Qué unidades y métodos de medición se utilizarán? | Pendiente    |
| AMB-028 | DOC-040 | Circuitos industriales en serie y paralelo | No se proporciona un diagrama que permita conocer la configuración real de los circuitos y las conexiones entre las etapas. | ¿Qué equipos y etapas están conectados en serie? ¿Cuáles operan en paralelo? ¿Cómo se representan las divisiones y uniones de corrientes? | Pendiente    |
| AMB-029 | DOC-041 | Inventarios en tránsito dentro de espesadores | No se define qué magnitud representa el inventario ni cómo se determina durante la operación. | ¿Se controla masa de sólidos, volumen de pulpa o ambas magnitudes? ¿Cómo se calcula el inventario? ¿Con qué frecuencia se actualiza? | Pendiente    |
| AMB-030 | DOC-042 | Valorización y contratos comerciales | No se proporcionan modelos ni ejemplos de cálculo que permitan comprender cómo se relacionan las condiciones contractuales con la valorización final. | ¿Qué datos contractuales se necesitan? ¿Cómo se aplican las condiciones comerciales al cálculo? ¿Se utilizarán contratos diferentes según el cliente o el tipo de concentrado? | Pendiente    |

# 

# 

# 

# 

# 

# 

# **LISTA INICIAL DE TÉRMINOS INDUSTRIALES**

# **Esta lista se deriva de la matriz. No estamos construyendo todavía el Glosario Ubicuo de la Actividad 3: únicamente estamos identificando el vocabulario que aparece en la fuente.**

| Grupo | Términos identificados |
| ----- | ----- |
| Instalaciones y almacenamiento | Planta concentradora, tolva de mineral grueso, stockpile, espesador, presa de relaves. |
| Materiales y productos | Mineral, roca, pulpa, concentrado seco, colas, relaves. |
| Caracterización del mineral | Ley de cabeza, ley química, granulometría, metal valioso, impurezas penalizables. |
| Operaciones | Recepción, pesaje, muestreo, apilamiento, homogeneización, molienda, flotación, lixiviación, espesamiento, despacho. |
| Mediciones y control | Caudal, dosificación, pesada, muestreo, análisis de laboratorio, inventario en tránsito. |
| Metalurgia y cálculos | Balance metalúrgico, conciliación de masas, balance de dos productos, balance de tres productos, recuperación, pérdidas no explicadas. |
| Comercialización | Lote de despacho, valor pagable, deducciones metalúrgicas, maquilas de refinación, penalidades, smelter terms. |
| Reactivos | Cianuro, xantatos, cal. |
| Elementos penalizables mencionados | Arsénico, mercurio. |

# 

# 

# 

# 

# 

# 

# 

# 

# 

# 

# 

# **LISTA DE PROCESOS IDENTIFICADOS**

## Estos son los procesos que podemos reconocer a partir del texto. No estamos modelando todavía sus actividades internas ni sus secuencias detalladas.

| ID | Proceso identificado | Evidencia en el documento |
| ----- | ----- | ----- |
| PR-001 | Recepción de mineral | Recepción en tolvas de mineral grueso. |
| PR-002 | Pesaje de camiones | Control de pesadas de camiones mineros. |
| PR-003 | Muestreo y determinación de leyes de cabeza | Muestreo automático. |
| PR-004 | Homogeneización del mineral | Apilamiento en stockpiles para obtener una mezcla estable. |
| PR-005 | Molienda | Monitoreo de turnos operativos de molienda. |
| PR-006 | Flotación | Monitoreo de turnos operativos de flotación. |
| PR-007 | Espesamiento | Monitoreo de turnos operativos de espesamiento. |
| PR-008 | Dosificación de reactivos | Registro de dosificación de sustancias químicas. |
| PR-009 | Control de parámetros operativos | Registro de caudales, granulometría y leyes en colas. |
| PR-010 | Cierre del balance metalúrgico | Cierre diario y mensual. |
| PR-011 | Reconciliación metalúrgica | Conciliación de discrepancias entre entradas y resultados. |
| PR-012 | Control de inventarios en espesadores | Control de inventarios en tránsito. |
| PR-013 | Detección de pérdidas no explicadas | Identificación de diferencias no justificadas. |
| PR-014 | Gestión de lotes de despacho | Gestión de lotes enviados a fundiciones. |
| PR-015 | Valorización comercial | Cálculo del valor pagable y aplicación de ajustes. |

## Una precisión importante: el enunciado menciona tanto flotación como lixiviación en la descripción general, pero el segundo subsistema enumera molienda, flotación y espesamiento. No debemos asumir todavía que ambos métodos se implementarán en una misma planta, ni que todos los procesos se ejecutan siempre en secuencia.

# 

# ENTREGABLE 5\. LISTA DE ACTORES CONOCIDOS

# Aquí debemos ser estrictos: el documento no identifica expresamente cargos ni personas responsables.

| Elemento mencionado | Clasificación inicial | Observación |
| ----- | ----- | ----- |
| Minas de origen | Entidad externa | Proporcionan el mineral. |
| Camiones mineros | Medio de transporte | Participan en la recepción y el pesaje; no se identifica al conductor. |
| Planta concentradora | Organización / instalación | Es el entorno donde se realizan los procesos. |
| Fundiciones internacionales | Entidad externa | Reciben los lotes de despacho comercial. |

# No agregaremos operadores de báscula, laboratoristas, metalurgistas, supervisores ni administradores del sistema como actores confirmados. Esos perfiles podrían existir, pero no aparecen identificados en el enunciado.

# 

# 

# 

# ENTREGABLE 6\. REGISTRO DE DUDAS Y CONTRADICCIONES

# Esta es la parte donde conviene invertir más tiempo. No todas las preguntas tienen el mismo impacto, así que las clasificaremos por prioridad.

* # P1 — Crítica    Su respuesta puede cambiar cálculos fundamentales, interpretación del proceso o información que debe gestionar el sistema.

* # P2 — Importante    Afecta la operación o el alcance, pero puede investigarse después de resolver las cuestiones críticas.

* # P3 — Secundaria    Es información que conviene obtener, pero no justifica detener ahora el análisis.

#### P1 — Cuestiones que debemos investigar con profundidad

| ID | Duda detectada | Por qué importa |
| ----- | ----- | ----- |
| DU-001 | ¿Qué significa exactamente ley de cabeza y cómo se determina? | Es una referencia fundamental para calcular el contenido metálico de la alimentación. |
| DU-002 | ¿Cómo se determina el peso del mineral recibido: peso bruto, tara y peso neto? | Una diferencia en las cantidades de entrada afecta los balances posteriores. |
| DU-003 | ¿Cómo se obtiene y analiza la muestra automática? | La representatividad de la muestra condiciona la confiabilidad de la ley calculada. |
| DU-004 | ¿Cómo se forman y gestionan las pilas de homogeneización? | Puede afectar la trazabilidad y la composición del material que alimenta el molino. |
| DU-005 | ¿Qué circuitos se utilizan y cómo se relacionan molienda, flotación y lixiviación? | Determina qué procesos existen y cómo circula el material. |
| DU-006 | ¿Qué representan exactamente los balances de dos y tres productos? | Sin identificar entradas, salidas y componentes no podemos comprender ni verificar los algoritmos. |
| DU-007 | ¿Cómo se calcula el metal teórico de entrada y el metal recuperado? | Son magnitudes centrales para la conciliación. |
| DU-008 | ¿Cómo se representa el metal contenido en las colas y en los relaves? | Es necesario comprender qué metal no se recupera y cómo se contabiliza. |
| DU-009 | ¿Qué se considera una pérdida no explicada y qué tolerancias se permiten? | Es fundamental para interpretar los resultados y detectar discrepancias relevantes. |
| DU-010 | ¿Cómo se determina el inventario en tránsito dentro de un espesador? | Puede afectar el cierre de balances cuando existe material que todavía permanece dentro del proceso. |
| DU-011 | ¿Cómo se calcula el valor pagable de un lote y qué condiciones contractuales intervienen? | Una fórmula incorrecta puede generar una valorización comercial equivocada. |

#### 

#### 

#### 

#### P2 — Cuestiones importantes

| ID | Duda detectada | Por qué importa |
| ----- | ----- | ----- |
| DU-012 | ¿Qué elementos contaminantes, además de arsénico y mercurio, se consideran? | Afecta los análisis y las penalizaciones. |
| DU-013 | ¿Qué reactivos se utilizan en cada proceso y cómo se determina su dosificación? | Permite comprender qué información operativa se debe registrar. |
| DU-014 | ¿Qué unidades se utilizan para caudales, leyes, pesos y granulometría? | Es indispensable para interpretar y comparar mediciones correctamente. |
| DU-015 | ¿Los registros cada dos horas aplican a todos los parámetros o sólo a determinados controles? | Evita definir una periodicidad equivocada. |
| DU-016 | ¿Cómo se organizan los turnos y los cierres diarios y mensuales? | Afecta la agrupación temporal de los datos. |
| DU-017 | ¿Cómo se identifican los lotes de despacho y cómo se relacionan con la producción? | Es importante para mantener la trazabilidad comercial. |
| DU-018 | ¿Las deducciones, maquilas y penalidades dependen de contratos diferentes por fundición? | Puede implicar reglas de valorización variables. |

#### 

#### 

#### P3 — Cuestiones secundarias

| ID | Duda detectada | Por qué importa |
| ----- | ----- | ----- |
| DU-019 | ¿Qué nombres y tipos de instalaciones concretas se utilizan en la planta? | Ayuda a precisar el vocabulario del dominio. |
| DU-020 | ¿Qué identificación se asigna a cada camión y a cada mina? | Será útil para organizar registros y trazabilidad. |
| DU-021 | ¿Qué formatos de informes se utilizan para los cierres? | Puede influir en la presentación posterior de información. |
| DU-022 | ¿Qué entidades externas intercambian información con la planta y mediante qué mecanismos? | Permitirá reconocer posibles interfaces, si existen. |

# Importante: estas son preguntas de investigación derivadas del enunciado, no afirmaciones de que la planta necesariamente tenga esos problemas o utilice determinados procedimientos.

### 8\. Contradicciones y ambigüedades textuales

# Hay tres puntos que merecen atención especial:

# 1\. Flotación y lixiviación

# El documento menciona ambos métodos en la descripción general, pero el subsistema operativo solo enumera flotación. No sabemos si la lixiviación forma parte del alcance funcional, si es una alternativa de procesamiento o si se trata de una descripción general de distintas plantas.

# 2\. Metal recuperado y metal enviado a relaves

# La oración del tercer subsistema relaciona el metal recuperado en concentrados secos con el enviado a la presa de relaves. La redacción no permite determinar con total claridad cómo se presentan ambas magnitudes ni qué papel desempeña cada una en el balance. Necesitamos confirmar esa relación antes de construir cualquier explicación matemática.

# 3\. Frecuencia de dos horas

# La frase «granulometría y leyes en colas cada dos horas» aparece al final de una enumeración que también incluye caudales y dosificación de reactivos. No podemos afirmar con seguridad que todos los parámetros se registren cada dos horas.

# Estas tres cuestiones quedan registradas como ambigüedades de la fuente, no como errores técnicos demostrados.

# 

# 

# 

# 

# 

# ENTREGABLE 7\. PRIMERA IDENTIFICACIÓN DE INFORMACIÓN IMPORTANTE PARA EL SISTEMA

### Información importante para el futuro sistema

## Esta sección identifica información que parece relevante para gestionar la operación. No es todavía un modelo de datos ni una especificación de requisitos.

| Área | Información identificada |
| ----- | ----- |
| Recepción | Origen del mineral, pesadas de camiones, muestras y leyes de cabeza. |
| Homogeneización | Material acumulado en stockpiles y características de la mezcla. |
| Operación | Turnos, caudales de pulpa, dosificación de reactivos, granulometría y leyes en colas. |
| Balance | Cantidades de entrada, metal teórico, metal recuperado, metal en relaves y discrepancias. |
| Inventarios | Material en tránsito dentro de espesadores. |
| Despacho | Lotes comerciales, concentrados, deducciones, maquilas, penalidades y valor pagable. |
| Temporalidad | Registros cada dos horas y cierres diarios y mensuales. |

## Todavía no podemos establecer campos, tipos de datos, unidades, relaciones ni identificadores. Eso requerirá información adicional.

## Información que todavía debe investigarse

A partir de la identificación anterior, se establecen los siguientes asuntos que no pueden definirse correctamente con el documento de origen disponible.

### Recepción de mineral

1. ¿Cómo se realiza exactamente el pesaje de los camiones?  
2. ¿Qué valores se registran: peso bruto, tara y peso neto?  
3. ¿Cómo se identifica cada muestra?  
4. ¿Qué unidades se utilizan para las leyes y las impurezas?  
5. ¿Cómo se asigna el mineral a un stockpile?  
6. ¿Cómo se registra la mezcla u homogeneización?

### Operación y monitoreo

1. ¿Qué variables se registran por turno?  
2. ¿En qué puntos de la planta se realizan las mediciones?  
3. ¿Qué unidades corresponden a cada variable?  
4. ¿Qué equipos generan los datos?  
5. ¿La frecuencia de dos horas se aplica solamente a las leyes de colas?  
6. ¿Qué procedimiento se utiliza cuando falta una medición?

### Balance metalúrgico

1. ¿Cuáles son las corrientes de entrada y salida que forman parte del balance?  
2. ¿Qué fórmulas se utilizan para calcular el metal contenido?  
3. ¿Cómo se determina el metal recuperado?  
4. ¿Qué tratamiento reciben los inventarios de material en proceso?  
5. ¿Cómo se realiza el cierre diario y cómo se consolida el mensual?  
6. ¿Qué tolerancias se permiten en las diferencias?  
7. ¿Quién valida y aprueba el balance?

### Despacho comercial

1. ¿Cómo se identifica y conforma cada lote?  
2. ¿Qué análisis se requieren para su valorización?  
3. ¿Cómo se determina el metal pagable?  
4. ¿Qué condiciones determinan las deducciones y penalidades?  
5. ¿Cómo se calculan las maquilas?  
6. ¿El sistema debe gestionar contratos o solamente registrar sus resultados?

### 

### Aspectos transversales

1. ¿Qué personas o cargos participan en cada operación?  
2. ¿Qué información debe poder consultar cada participante?  
3. ¿Qué registros requieren aprobación?  
4. ¿Qué sistemas o equipos externos existen?  
5. ¿Cómo se corrigen registros erróneos?  
6. ¿Qué información debe conservarse y durante cuánto tiempo?

# **Actividad 2**

Objetivo: identificar quién participa en los procesos y qué responsabilidad, necesidad o expectativa tiene cada participante.

podriamos ver a los actores como la gente que va a interactuar con las diferentes “terminales” de este software. En este caso en la realidad, en el proceso de esta planta de procesamiento de minerales se necesitan varios trabajadores para cada subsistema.

para organizar la estructura vamos a organizar los actores por subsistemas.

SUBSISTEMA 1 RECEPCION DEL MINERAL.

**1\. Mapeo de Hipótesis de Actores por Subsistema** 

| ID Hipotético | Nombre del Actor / Rol | Tipo | Subsistema Principal Asociado |
| ----- | ----- | ----- | ----- |
| **ACT-01** | Operador de Báscula / Recepción | Interno | Subsistema 1 (Recepción y Pesaje) |
| **ACT-02** | Químico / Laboratorista de Entrada | Interno | Subsistema 1 (Muestreo de Cabeza) |
| **ACT-03** | Operador de Patio / Stockpiles | Interno | Subsistema 1 (Homogeneización) |
| **ACT-04** | Operador de Planta (Molienda/Flotación) | Interno | Subsistema 2 (Operación y Reactivos) |
| **ACT-05** | Analista de Control de Calidad / Colas | Interno | Subsistema 2 (Leyes en Colas) |
| **ACT-06** | Ingeniero Metalurgista | Interno | Subsistema 3 (Balance y Reconciliación) |
| **ACT-07** | Gerente de Operaciones | Interno (Autoridad) | Subsistema 3 (Aprobación de Cierres) |
| **ACT-08** | Responsable Comercial / Despacho | Interno | Subsistema 4 (Despacho y Valorización) |
| **ACT-09** | Administrador del Sistema | Interno | Transversal (Seguridad y Configuración) |
| **EXT-01** | Mina de Origen | Externo | Subsistema 1 (Proveedor de Mineral) |
| **EXT-02** | Fundición Internacional | Externo | Subsistema 4 (Cliente Comercial) |

#### **Paso 2\. Investigar las responsabilidades**

Para cada actor, deben contestar:

1. ¿Qué actividades realiza?  
2. ¿Qué información recibe?  
3. ¿Qué información genera?  
4. ¿Qué información puede modificar?  
5. ¿Qué decisiones puede tomar?  
6. ¿Qué restricciones tiene?  
7. ¿Con quién intercambia información?  
8. ¿Qué problemas experimenta durante su trabajo?

**Investigar las responsabilidades**

##### Operador de Báscula / Recepción

Actor Principal

Meta principal: "Registrar con exactitud, validar y autorizar el ingreso físico del mineral a la planta, garantizando la trazabilidad inicial del lote (peso neto y procedencia) para habilitar el balance metalúrgico posterior."

1\.    ¿Qué actividades realiza?

Controla registros de entrada y revisa los datos de pesaje,

realiza informes diarios de despacho, valida contratos o guías de

remisión de **mineral**, reportar

hallazgos de seguridad, manipulación de equipos de bascula, pesaje de vehículos,

verificación de placas, guía de trafico y otras funciones.  
el operador de báscula es el **registrador principal del material entrante**. Es el actor que ingresa y valida los datos de los camiones (carga y metadatos) y da el visto bueno (commit) para registrar esta entrada en el sistema.  
   
·  **Interacción con Hardware (Física):**

* **Indicador digital de peso:** Lectura del visor de las celdas de carga.  
* **Periféricos y comunicación:** Uso de lectores de código de barras/QR (si aplica), cámaras de seguridad, e impresoras de tickets, conectados vía RS232/Ethernet.

·  **Interacción con Software (Visual / HMI):**

* **Identificación y validación documental:** Verifica la identidad del conductor, datos del camión, empresa de transporte y el mineral declarado.  
* **Gestión del pesaje:** Captura del peso bruto (entrada) y tara (salida) para que el sistema calcule el neto.  
* **Auditoría y control:** Auditoría visual del camión, registro de datos manuales en la pantalla, control de excepciones y emisión del ticket de pesaje final (que se integra al ERP).  
  2\.    ¿Qué información recibe?

**La llegada (Datos Documentales):**

* Documentos legales (Guía de remisión).  
* Origen (concesión o mina de la que proviene).  
* Empresa proveedora y empresa de transporte.  
* Matrículas (placas del tracto y remolque) y DNI del conductor.  
* Tipo de mineral declarado.  
* Estado de Contratos/Órdenes (el sistema le informa si están vigentes).  
* Instrucciones de Destino (el sistema le indica hacia dónde debe ir el camión).

**El proceso (Datos Físicos):**

* Peso bruto inicial.  
* Peso tara (camión vacío).

**Datos del Sistema (Para validación):**

* Registro de Taras Históricas del camión (para comparar y evitar fraudes).  
  3\.    ¿Qué información genera?

Genera el registro base que

detona el resto de los módulos de la planta:

* **Identificador de Lote (Batch ID):** El código único de esa carga.  
* **Tonelaje Neto:** El peso real del mineral calculado por el sistema.  
* **Destino Asignado:** A qué tolva o *stockpile* se dirigió el mineral.  
* **Tipo de mineral** asociado a ese lote.  
* **Ticket de Báscula:** Comprobante físico/digital para el transportista.

 

4\.	¿Qué información puede modificar?

·  **Modificaciones permitidas:** Solo puede corregir los

datos tipográficos que introduce manualmente (como equivocarse en una letra de

la placa o nombre del chofer) *antes* de confirmar el pesaje. También realiza el

"seteo a cero" (encerado) físico de la balanza.

·  **Modificaciones restringidas:** No puede editar los valores de peso capturados por la máquina ni modificar un registro una vez guardado. Para corregir un error post-registro, debe solicitar una **anulación** autorizada por un supervisor.

 

5\.	¿Qué decisiones puede tomar?

·  **Decisiones de Admisión y**

**Rechazo (Go / No-Go):** Decide denegar el ingreso/salida y registrar un

estado de RECHAZADO si:

* La guía de remisión física no coincide con los datos del camión.  
* El contrato del proveedor está vencido/suspendido.  
* Incumplimientos de seguridad en la plataforma.

·  **Decisiones de Auditoría y Alertas (Flagging):** El operador decide registrar observaciones manuales en el sistema, tales como:

* **Alerta de Tara Irregular:** Si el camión pesa más vacío de lo normal (posible robo o mineral pegado).  
* **Observaciones visuales:** Registrar si el mineral viene muy húmedo o con chatarra.

   
 

6\.	¿Qué restricciones tiene?

El operador funciona bajo un modelo de permisos muy acotado ("tipo cajero"): solo registra datos, no altera catálogos ni pesos. Sus restricciones se programan en el sistema como validaciones:

* **Restricción de Captura:** No puede digitar el peso; el sistema exige leerlo directo del hardware.  
* **Restricción Matemática:** Prohibido guardar transacciones con Tara Negativa o pesos absurdos.  
* **Restricción de Secuencia (Flujo):** No puede registrar la salida (Tara) de un camión si el sistema no tiene registrado primero su ingreso (Bruto) con estado "En Planta".  
* **Restricción Normativa:** Bloqueo del sistema ante Proveedores no Autorizados o recepción de Material No Declarado en planta.

   
 

7\.	¿Con quién intercambia información?

·  **Módulo 2: Muestreo y Laboratorio:**

* *Entrega:* El ID de Recepción, tonelaje neto, proveedor y tipo de mineral. El laboratorio usa esto para asociar los resultados químicos de la *ley de cabeza* a ese tonelaje específico.

·  **Módulo 3: Balance Metalúrgico:**

* *Entrega:* El input inicial absoluto. Todo el cálculo matemático para saber cuánto oro o cobre entró a la planta se basa en el tonelaje neto que el operador validó.

·  **Módulo de Inventarios (Bodegas/Stockpiles):**

* *Entrega:* Incrementos de volumen. Cuando el operador asigna el destino "Stockpile A", el sistema suma automáticamente esas toneladas netas al inventario general de esa ubicación.

·  **Módulo de Administración / Finanzas (ERP):**

* *Entrega:* Transacciones cerradas (Tickets). Finanzas utiliza esta data para pagar al proveedor minero por el material entregado y a la empresa de transporte por el flete.  
* *Recibe:* Los catálogos maestros actualizados (quiénes son los proveedores válidos, qué contratos están activos, etc.).

 

8\.   

¿Qué problemas experimenta durante su trabajo?

·  **Congestión vehicular (Cuellos de botella):** En horas pico, la acumulación de camiones genera presión por rapidez, lo que eleva el riesgo de errores al transcribir datos manuales (placas, DNI).

·  **Problemas físicos (Clima e inestabilidad):** Fuertes lluvias o acumulación de barro en la báscula descalibran la tara. Vibraciones del motor o vientos fuertes impiden que el sensor marque un peso "estable" para capturarlo.

·  **Documentación errónea:** Choferes que traen guías de remisión manchadas, ilegibles o con datos que no cuadran con el sistema, obligando a detener la fila.

·  **Caídas de red (Sistemas):** Si el servidor ERP o el WiFi de la planta se cae, el operador no puede validar contratos, paralizando el ingreso de camiones (lo que exige que el software tenga capacidad *offline*).

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

 

##### Químico / Laboratorista de Entrada

**1\. ¿Qué actividades realiza?** Desde un punto de vista de software, el Laboratorista es el **certificador de la materia prima**. Su función principal en el sistema es ingresar los resultados de los ensayos químicos y asociarlos al identificador del camión (lote) que generó la báscula.

Sus actividades se dividen en dos frentes:

* **Interacción con Hardware y Entorno (Física):**  
  * **Toma y preparación de muestra:** Extrae una fracción de roca del camión o tolva, la tritura y la pulveriza (cuarteo).  
  * **Análisis instrumental:** Utiliza equipos de laboratorio (espectrómetros, absorción atómica, balanzas de humedad, rayos X) para descubrir la composición química exacta de la roca.  
* **Interacción con Software (Visual / HMI \- Sistema LIMS):**  
  * **Ingreso de resultados (Data Entry):** Registra manualmente (o captura automáticamente desde los equipos) los porcentajes de metal valioso y penalizable.  
  * **Certificación:** Valida que los resultados tengan sentido químico y emite el "Certificado de Ensayo" o "Reporte de Leyes", cerrando el registro de calidad de ese lote en la base de datos.

**2\. ¿Qué información recibe?**

* **El Identificador de Lote (Batch ID):** Generado previamente por el Operador de Báscula. Sin este ID, la muestra física es "huérfana" y no se puede ingresar al sistema.  
* **La Muestra Física:** El material en sí mismo (roca pulverizada).  
* **Datos de Referencia del Contrato:** El sistema le muestra qué mineral *se supone* que trae ese lote (ej. "Contrato Mina X: Espera 2.5% de Cobre") para que tenga un marco de comparación.  
* **Lecturas de Equipos Analíticos:** Archivos o datos crudos exportados por las máquinas de laboratorio (ej. espectrogramas).

**3\. ¿Qué información genera?** Genera el conjunto de datos cualitativos (Quality Output) del Módulo 2, que son:

* **Ley de Cabeza (Head Grade):** El porcentaje (%) o gramos por tonelada (g/t) del metal principal (ej. Cobre, Oro, Zinc).  
* **Humedad (%):** Dato crítico, ya que el agua pesa. Si un camión pesó 100 toneladas netas y el laboratorista registra 10% de humedad, el sistema calculará que solo entraron 90 toneladas de mineral seco.  
* **Impurezas / Penalizables:** Porcentajes de elementos que bajan el valor del mineral (ej. Arsénico, Bismuto, Plomo).  
* **Estado de la Muestra:** Un flag en el sistema (En proceso, Completado, Rechazado por contaminación).

**4\. ¿Qué información puede modificar?** Al igual que el operador de báscula, sus modificaciones son restringidas a la fase de borrador:

* **Modificaciones permitidas:** Puede editar y corregir los valores químicos ingresados manualmente antes de presionar "Aprobar/Certificar Resultados".  
* **Modificaciones restringidas:**  
  * No puede modificar el Peso Neto, el Destino, ni el Proveedor (eso es jurisdicción de la báscula).  
  * Una vez que certifica y guarda los resultados químicos, el registro se bloquea. Si descubre un error de calibración posterior, debe solicitar una **Anulación de Ensayo** (dejando rastro de auditoría) e ingresar una nueva lectura.

**5\. ¿Qué decisiones puede tomar?**

* **Decisiones de Discrepancia (Flagging por Baja Ley):** Si el contrato del camión declara que trae mineral con 5% de Cobre, pero el laboratorio arroja solo 1.2% (posible estafa o envío de desmonte), el laboratorista decide marcar una "Alerta de Discrepancia Comercial" en el sistema.  
* **Decisión de Re-Ensayo (Re-Test):** Si los números de los equipos no tienen sentido o la muestra se contaminó en la preparación, decide invalidar esa prueba en el sistema y ordenar un "Re-ensayo" o solicitar una nueva muestra física ("Contra-muestra").  
* **Aprobación Analítica:** Decide cuándo los datos son lo suficientemente confiables para dar el "Visto Bueno" final que libera la información hacia los demás módulos de la planta.

**6\. ¿Qué restricciones tiene?** Estas restricciones se traducen en validaciones (if/else) en el backend de tu sistema:

* **Restricción de Sumatoria de Masa:** El sistema no le permitirá guardar un resultado donde la suma de porcentajes químicos supere el 100%.  
* **Restricción de Integridad Referencial:** No puede registrar leyes químicas para un ID de camión/lote que no existe o cuyo peso aún no ha sido cerrado por la báscula (dependencia de secuencia).  
* **Restricción de Rango (Out of bounds):** Si intenta teclear un valor lógicamente imposible (ej. 150% de humedad o 99% de oro puro en una roca), el software debe bloquear la entrada asumiendo un "error de dedo".

**7\. ¿Con quién intercambia información?**

* **Módulo 1 (Recepción/Báscula):**  
  * *Recibe:* El ID del lote y la confirmación de que el camión ya está en planta listo para ser muestreado.  
* **Módulo 3 (Balance Metalúrgico):**  
  * *Entrega:* La Ley de Cabeza y la Humedad. (Balance tomará el tonelaje de Báscula y la ley del Laboratorio para calcular: Toneladas \* Ley \= Metal Fino Entrante).  
* **Módulo 4 (Despacho / Comercial):**  
  * *Entrega:* Las alertas de baja ley o altas impurezas. Finanzas usará esta data para aplicar "penalidades" económicas al proveedor y pagarle menos por el camión.  
* **Jefatura de Operaciones (Planta):**  
  * *Entrega:* La calidad del mineral que se está descargando en la tolva, para que el Jefe de Guardia sepa cuántos químicos (cianuro, xantatos) debe dosificar para procesar esa roca.

**8\. ¿Qué problemas experimenta durante su trabajo?**

* **Muestras Huérfanas:** Llega la bolsa con roca al laboratorio, pero la etiqueta con el ID de Lote se borró, se rompió o el operador de báscula olvidó imprimirla. El laboratorista tiene el dato químico, pero el software no le deja ingresarlo porque no sabe a qué camión pertenece.  
* **Cuellos de Botella Analíticos:** Los camiones entran cada 10 minutos, pero el análisis químico tarda 2 horas. Esto genera un desfase en el sistema: la planta ya está moliendo mineral cuya ley de cabeza el sistema aún "no conoce". (El software debe saber manejar inventarios con "leyes estimadas" hasta que llegue la real).  
* **Errores de Transcripción:** Al pasar los números de la pantalla del espectrómetro al sistema de la planta manualmente, hay alta probabilidad de omitir decimales críticos (ej. escribir 0.5% en lugar de 0.05%).  
* **Equipos Descalibrados:** Fallos en el hardware de laboratorio que obligan a anular lotes de datos enteros en el sistema.

 

 

 

 

 

 

 

 

##### ¿Por qué el Operador de Patio aporta poco al software?

1. **Es un ejecutor físico, no digital:** El Operador de Báscula le asigna un destino al camión en el sistema (ej. "Stockpile A"). El Operador de Patio (el "paletero" o vigía de campo) simplemente se para en el Stockpile A y con señas manuales le dice al chofer "estaciona aquí y levanta la tolva". Su trabajo es asegurar que el camión no choque, no registrar datos.  
2. **No genera información nueva:** La transacción de inventario ya se generó en la báscula. El patio solo ejecuta el movimiento físico.  
3. **Ambiente hostil para el software:** Estos operadores están llenos de polvo, con guantes gruesos, a la intemperie. No es práctico que lleven una tablet para hacer clic en "Camión descargado con éxito". En la vida real, informan por radio (walkie-talkie) a la báscula o a la sala de control, y un operador en cabina hace el clic en el sistema.

*Excepción (Cuándo SÍ aporta al software):* Solo se convierte en un actor de software en plantas con un nivel de automatización altísimo (Industria 4.0), donde usan tablets robustas (PDA) para escanear un código QR del camión y confirmar la descarga exacta, o si es él quien maneja el tractor (Cargador Frontal) y su máquina tiene un software conectado al sistema para registrar cuántas paladas echó a la tolva.

Pero para el alcance de tu proyecto, **puedes justificar dejarlo fuera como actor principal del sistema de información.**

 

##### Operador de Planta (Molienda/Flotación)

Actor Principal

**Meta:** Mantener la estabilidad operativa del circuito de procesamiento (chancadoras, molinos, celdas de flotación), controlando la granulometría y dosificando los reactivos químicos correctos (cianuro, xantatos, cal) para maximizar la recuperación del metal y minimizar el consumo de insumos.

**1\. ¿Qué actividades realiza?**

* **Interacción con Hardware y Entorno (Física / SCADA):**  
  * **Control de equipos:** Arranca y detiene fajas transportadoras, chancadoras y molinos desde el panel de control.  
  * **Ajuste de variables operativas:** Modifica flujos de agua, velocidades de giro (RPM) de los molinos, y el flujo de aire en las celdas de flotación.  
  * **Dosificación física:** Ajusta las válvulas o bombas dosificadoras de reactivos (cal para pH, espumantes, colectores) según la receta metalúrgica.  
* **Interacción con Software (Visual / Sistema de Monitoreo):**  
  * **Registro de parámetros (Data Entry):** Ingresa periódicamente (ej. cada 2 horas) lecturas de consumos de reactivos, amperaje de motores, densidad de pulpa y pH en el sistema de información de la planta.  
  * **Registro de paradas (Downtime):** Documenta en el software cualquier detención de la planta (ej. falla eléctrica, mantenimiento), ingresando la hora de inicio, hora de fin y el motivo de la falla.

**2\. ¿Qué información recibe?**

* **La Receta Metalúrgica (Setpoints):** Recibe del Jefe de Metalurgia los parámetros objetivo a los que debe operar (ej. "Mantener el pH en 10.5", "Dosificar 50 gramos de Xantato por tonelada").  
* **Ley de Cabeza (Estimada o Real):** El sistema (o el laboratorio) le informa qué tipo de mineral y con qué ley está alimentando la tolva, para que ajuste los reactivos.  
* **Telemetría del SCADA:** Lecturas en tiempo real de los sensores de la planta (tonelaje por hora en la faja, densidad, niveles de tanques, amperaje).  
* **Resultados de laboratorio en línea:** En plantas modernas, recibe datos cada pocas horas sobre la ley de las "colas" (relaves) y concentrados para saber si está perdiendo metal.

**3\. ¿Qué información genera?** Genera los datos operativos de **Consumo y Tiempos** (Operational Output) que alimentan los costos de tu Módulo 3:

* **Registros de Dosificación (Consumos):** Cantidad de reactivos (cianuro, cal, etc.) consumidos por turno o por hora.  
* **Bitácora de Eventos (Log de Operación):** Registro de paradas de planta, tiempos muertos (downtime) y alarmas críticas.  
* **Lecturas de variables operativas:** Histórico manual (si no está automatizado) de densidades, pH, granulometrías de molienda y flujos de agua procesada.

**4\. ¿Qué información puede modificar?**

* **Modificaciones permitidas (Fase de borrador):** Durante su turno, puede editar las lecturas operativas o consumos de reactivos que él mismo haya ingresado al sistema, para corregir errores de tipeo.  
* **Modificaciones restringidas:**  
  * No puede modificar las lecturas automatizadas que el sistema extrae directamente del SCADA o los PLCs.  
  * Al finalizar su guardia (Shift), debe "Cerrar Turno". Una vez cerrado, no puede alterar el reporte de producción ni consumos. Cualquier cambio requiere la anulación o ajuste por parte de un Supervisor de Planta.  
  * No puede alterar la receta metalúrgica (Setpoints) impuesta por la gerencia, solo opera dentro de sus límites.

**5\. ¿Qué decisiones puede tomar?**

* **Decisión de Ajuste de Reactivos:** Si nota que el mineral viene más "duro" o con más arcilla, decide aumentar o disminuir el agua o los reactivos (dentro del rango permitido) para mantener la recuperación.  
* **Decisión de Parada de Emergencia (No-Go):** Tiene la autoridad absoluta para detener una chancadora, faja o molino si detecta una condición insegura (falla mecánica, sobrecarga, o atoros de roca). Esto genera un evento crítico en el software.  
* **Decisión de Cambio de Circuito:** Si una celda de flotación falla, puede decidir usar válvulas para by-pasearla (saltársela) y continuar operando a menor capacidad, debiendo registrar este estado degradado en el sistema.

**6\. ¿Qué restricciones tiene?** Estas se convierten en validaciones de negocio en tu Módulo 2:

* **Restricción de Límites Operativos (Out of Range):** El software le bloqueará el registro si intenta ingresar un consumo de reactivos irreal (ej. 5,000 kg de cal en una hora cuando el tanque solo hace 500 kg).  
* **Restricción de Flujo Secuencial (Dependencia de Stock):** El sistema debe alertar o impedir que la faja alimentadora marque que está procesando mineral si el inventario de la tolva (registrado por la báscula) está en cero.  
* **Restricción de Cierre de Turno:** No puede cerrar su turno en el sistema si existen "huecos" en los registros obligatorios (ej. si el sistema exige un registro de pH cada 2 horas y le falta uno).

**7\. ¿Con quién intercambia información?**

* **Módulo 1 (Inventarios/Báscula):**  
  * *Recibe:* El nivel de llenado de las tolvas de gruesos y finos.  
* **Módulo 2 (Laboratorio/Muestreo):**  
  * *Recibe:* Las leyes químicas cada 2 horas (ley de cabeza y ley de colas) para saber si su configuración de la planta está funcionando bien o si está perdiendo oro/cobre.  
  * *Entrega:* (Físicamente) Toma muestras rápidas en planta para que el laboratorio las analice.  
* **Módulo 3 (Balance Metalúrgico):**  
  * *Entrega:* Los tonelajes molidos (TMS procesadas), los inventarios en proceso (Work In Progress) y el consumo total de reactivos del turno. Estos datos son obligatorios para cerrar el balance diario.  
* **Área de Mantenimiento:**  
  * *Entrega:* Reportes de fallas mecánicas (Órdenes de Trabajo) cuando un equipo se detiene.

**8\. ¿Qué problemas experimenta durante su trabajo?**

* **Falta de visibilidad (Data Lag):** A menudo, los resultados del laboratorio tardan horas en llegar. El operador está "manejando a ciegas" la dosificación de reactivos, asumiendo una ley de cabeza que podría haber cambiado, lo que genera sobreconsumo químico o pérdida de mineral.  
* **Sobrecarga de ingresos manuales:** Si el software no está bien integrado con los PLCs (SCADA), el operador pierde mucho tiempo digitando números (amperajes, pH, densidades) de las pantallas de control hacia el sistema de base de datos.  
* **Alarmas fatiga (Nuisance alarms):** El sistema le arroja demasiadas advertencias poco importantes, provocando que ignore alarmas críticas (esto es un problema clásico de diseño de interfaz HMI).  
* **Variabilidad del mineral:** El camión descargó rocas muy duras mezcladas con rocas blandas. La planta se desestabiliza constantemente, obligándolo a tomar decisiones rápidas para evitar que los molinos se sobrecarguen.

##### Analista de Control de Calidad / Colas

Actor principal

**Meta:** Certificar la calidad química (leyes) y física (humedad) del **Concentrado** (producto final) para su venta, y medir la **Ley de Colas** (relaves) para cuantificar cuánto metal se está perdiendo en la basura, cerrando así el Balance Metalúrgico.

 

IMPORTANTE:

**1\. La Decisión Automatizada (El Motor de Reglas del Sistema)** El sistema es el que ejecuta la decisión de "Go / No-Go" basándose en los parámetros de calidad (Contratos Comerciales). El flujo funciona así:

* El Analista ingresa los resultados crudos: *Cobre: 28%, Arsénico: 0.8%, Humedad: 11%*.  
* El caso de uso en tu capa de Dominio (ej. CertifyBatchUseCase) evalúa estos datos contra los límites preestablecidos en el sistema (*Límite máximo de Arsénico: 0.5%*).  
* **El sistema toma la decisión:** Falla la validación y cambia automáticamente el estado del lote a EN\_CUARENTENA, bloqueando cualquier intento del Módulo 4 de despacharlo.

**2\. La Verdadera "Decisión" del Analista (Excepciones y Mitigación)** Si el algoritmo hace el filtro principal, las decisiones que toma el humano se reducen a dos escenarios que el software no puede predecir:

* **Cuarentena Física / Visual (Override Manual):** El algoritmo dice que los números químicos están perfectos, pero el analista vio físicamente que el lote se contaminó con aceite hidráulico de un tractor, o que la bolsa (Big Bag) está rota. El analista toma la decisión de **forzar la cuarentena** en el sistema de forma manual, ingresando un motivo de texto obligatorio (ej. "Contaminación por hidrocarburos").  
* **Decisión de Mitigación (Blending/Mezcla):** Una vez que el sistema puso el lote en cuarentena, la decisión del analista es *qué hacer para salvarlo*. Decide tomar 10 toneladas de ese lote contaminado y mezclarlas en el sistema con 50 toneladas de un lote "muy limpio" para que el promedio matemático del arsénico baje a 0.4%, logrando que el sistema evalúe la nueva mezcla y la marque como LIBERADA.

#####  Ingeniero Metalurgista

Actor Principal

**Meta:** Cuadrar la ecuación de conservación de masa de la planta (Balance Metalúrgico) para determinar exactamente cuánto metal fino (oro, cobre) entró, cuánto se recuperó en el producto final, cuánto se perdió en la basura (relaves) y definir la "Receta Operativa" para maximizar la eficiencia.

**1\. ¿Qué actividades realiza?**

·         **A nivel de análisis y control (Física/Operativa):**

> > > o	Diseña y ajusta la "Receta Metalúrgica": cuánto reactivo (cianuro, cal) y qué pH se necesita para tratar el mineral específico que está entrando hoy.

> > > o	Supervisa los inventarios físicos que están en proceso dentro de los tanques y molinos (Work In Process \- WIP).

·         **A nivel de software (Data Analysis & Conciliación):**

> > > o	**Ejecución del Balance:** Detona el algoritmo matemático del sistema (diario o mensual) que cruza las toneladas que entraron vs. las toneladas de concentrado producidas.

> > > o	**Gestión de Setpoints:** Ingresa en el sistema los parámetros objetivo (setpoints) que el Operador de Planta deberá seguir en su pantalla.

> > > o	**Ajuste de Inventarios:** Realiza la "conciliación" en el software cuando los números teóricos no cuadran con la medición física de las tolvas.

**2\. ¿Qué información recibe?** Prácticamente consume los *Outputs* de los Módulos 1 y 2:

·         **Del Módulo 1 (Báscula):** Tonelajes netos ingresados por proveedor.

·         **Del Módulo 2 (Laboratorio y Operación):** Leyes de cabeza (entrada), leyes de concentrado (producto final) y leyes de colas (pérdidas). También recibe los consumos de reactivos reportados por el Operador de Planta.

·         **Del sistema (Inventarios):** Saldos actuales de rocas en los *Stockpiles* y tolvas.

**3\. ¿Qué información genera?** Genera la información gerencial y financiera más crítica de la planta:

·         **Reporte de Balance Metalúrgico Oficial:** El documento (Dashboard/PDF) que detalla el % de Recuperación de Planta, Ratio de Concentración y Metal Fino Producido.

·         **Leyes Conciliadas:** A veces, el laboratorio tiene un margen de error. El algoritmo matemático genera una "ley recalculada" o conciliada que es la verdadera verdad financiera.

·         **Receta Operativa (Setpoints):** Los límites de operación en el software que el Operador de Planta tendrá que acatar.

**4\. ¿Qué información puede modificar?** A diferencia de los operadores transaccionales, este usuario tiene un perfil de **Analista/Supervisor**, lo que le da permisos de edición de alto nivel, pero bajo reglas estrictas:

·         **Modificaciones permitidas:** Es el único autorizado para ingresar "Ajustes de Inventario" al final de mes. Si el sistema dice que hay 100 toneladas en la tolva, pero él mide físicamente que hay 90, ejecuta un "Ajuste por Topografía" para sincerar el software. Puede editar las recetas y parámetros de la planta.

·         **Modificaciones restringidas:** No puede modificar un Balance Metalúrgico de un mes pasado que ya fue auditado y enviado a Gerencia y Finanzas.

**5\. ¿Qué decisiones puede tomar? (Algoritmo vs. Humano)** Al igual que con Calidad, aquí hay una división hermosa para tu diseño de software:

·         **Decisión Automatizada (El Algoritmo de Balance):** El ingeniero no debe sacar su calculadora para ver si hubo pérdidas. El caso de uso en el software toma la Ley de Cabeza ($f$), Ley de Concentrado ($c$) y Ley de Colas ($t$) y ejecuta la fórmula de conservación de masas automáticamente. El sistema decide y levanta una alerta gráfica (rojo) si el *Descuadre Metalúrgico* es mayor al 2% (ej. falta mineral que no está ni en la salida ni en la basura).

·         **Decisión de Ajuste (Humano):** Si el sistema muestra ese descuadre, el algoritmo no sabe qué pasó en el mundo real. El ingeniero toma la decisión analítica de investigar y define en el sistema cómo absorber esa pérdida (ej. "El mineral tenía más humedad de la calculada, ingresaré un factor de corrección de humedad del 3% para que el sistema recalcule el balance").

·         **Decisión de Optimización (Humano):** Si la Recuperación cayó al 80%, toma la decisión en el sistema de cambiar el *Setpoint* de los reactivos (ej. de 50g/t a 70g/t) para el siguiente turno.

**6\. ¿Qué restricciones tiene?** Estas son las **Invariantes Matemáticas** de tu Capa de Dominio:

·         **Restricción de Cierre Secuencial:** El software restringe el botón de "Calcular Balance Diario" si es que el Laboratorio todavía tiene lotes de ese día sin certificar (estado pendiente). No se puede cuadrar a ciegas.

·         **Restricción de Conservación de Masa:** El sistema le restringe cerrar un balance donde la cantidad de toneladas netas de metal que salieron sea mayor a las que entraron (no se puede crear materia de la nada). Si la ecuación $F=C+T$ arroja un delta irreal, el sistema bloquea la emisión del reporte.

**7\. ¿Con quién intercambia información?**

·         **Módulo 1 y 2 (Entradas):** Consume toda su data transaccional.

·         **Operador de Planta:** Le entrega los parámetros y setpoints a través del sistema.

·         **Módulo 4 (Comercial / ERP Gerencial):**

> > > o	*Entrega:* El Metal Fino real producido (no las rocas, sino el oro/cobre puro equivalente). Finanzas usa este número de metalurgista para proyectar los ingresos de la empresa y hacer los asientos contables de costos.

**8\. ¿Qué problemas experimenta durante su trabajo?**

·         **Mineral "Fantasma" (Descuadres):** Su mayor dolor de cabeza es cuando la báscula pesó 1,000 toneladas, el laboratorio midió excelente ley, pero al final del día no hay suficiente concentrado producido. El software a menudo falla en rastrear qué pasó en el medio.

·         **Basura/Data Sucia:** Si los operadores anteriores ingresaron mal los datos (ej. el Operador de Planta se olvidó de registrar una parada de 3 horas), el algoritmo matemático del Metalurgista colapsa y arroja resultados negativos o ilógicos. (Tu software debe prevenir esto con validaciones fuertes en los módulos 1 y 2).

·         **Falta de Trazabilidad del WIP:** Le cuesta mucho calcular cuánto mineral se quedó atascado "en proceso" dentro de los molinos y tanques al momento de hacer el corte a la medianoche.

 

##### Gerente de Operaciones

El Gerente de Operaciones se considera un *Stakeholder* (Interesado) del sistema, pero no un Actor Principal. El sistema debe exportar los *Outputs* (Reportes de Balance y Despacho) para su consumo, pero este usuario no interactúa directamente con los Casos de Uso core de la Arquitectura Hexagonal. Sus necesidades de información serán cubiertas mediante la generación automatizada de reportes detonada por el Ingeniero Metalurgista.

 

##### Responsable Comercial / Despacho:

Actor Principal

**Meta:** Gestionar el inventario de producto terminado, asignar lotes de concentrado a contratos de venta específicos y ejecutar el despacho físico/sistémico, minimizando los descuentos por penalidades (impurezas) y garantizando la trazabilidad hacia el cliente final.

**1\. ¿Qué actividades realiza?**

* **A nivel físico (Logística de Salida):**  
  * Coordina la llegada de los camiones de los clientes (o de exportación) para recoger las sacas (Big Bags) o el granel de concentrado.  
* **A nivel de software (Logística y Contratos):**  
  * **Gestión de Contratos de Venta:** Ingresa y administra en el sistema las reglas comerciales de los compradores (las famosas "maquilas": cuánto le van a pagar por % de cobre y cuánto le van a descontar por % de arsénico).  
  * **Asignación de Lotes (Allocation):** Selecciona en el sistema qué lotes de concentrado específicos (ya aprobados por Control de Calidad) se enviarán a qué cliente.  
  * **Simulación Comercial (Blending Virtual):** Utiliza las funciones del sistema para armar cargamentos virtuales, mezclando lotes con altas impurezas con lotes muy limpios para cumplir con los límites del contrato y evitar penalidades.  
  * **Emisión de Guías de Salida (Despacho):** Registra el peso de salida (usualmente interactuando de nuevo con la báscula) y genera el documento legal (Guía de Remisión/Manifiesto Comercial) que acompaña al camión hacia el puerto o fundición.

**2\. ¿Qué información recibe?**

* **Del Laboratorio (Calidad):** Recibe el estado de los lotes. Solo puede visualizar y seleccionar aquellos lotes cuyo estado sea LIBERADO\_PARA\_VENTA y consume sus leyes químicas reales y humedad.  
* **Del Módulo de Inventario:** Volumen físico de producto terminado disponible en los almacenes.  
* **Del Cliente (Externo):** Condiciones de compra, límites de penalización (ej. "Penalidad de \$5 por cada 0.1% de Bismuto por encima del límite de 1%") y órdenes de carga.

**3\. ¿Qué información genera?** Genera la transacción final de salida:

* **Orden de Despacho (Shipping Order):** El registro en la base de datos de qué lotes salieron de la planta, en qué camiones y en qué fecha.  
* **Valorización Estimada (Proforma):** Basado en las leyes del lote y el contrato ingresado, el sistema genera una estimación de ingresos y penalidades para enviarla a Finanzas.  
* **Actualización de Inventario (Descargo):** Al emitir el despacho, el sistema resta automáticamente esas toneladas del inventario de producto terminado.

**4\. ¿Qué información puede modificar?**

* **Modificaciones permitidas:** Puede crear y editar contratos de venta, tarifas comerciales, límites de penalidad y parámetros de facturación. Puede modificar la asociación Lote-Cliente antes de que el camión salga de la planta.  
* **Modificaciones restringidas:**  
  * No puede editar las leyes químicas ni la humedad de los lotes (son intocables y heredadas del Laboratorio).  
  * No puede dar salida a un lote que esté en estado de CUARENTENA.  
  * Una vez que el camión cruza la puerta y el despacho se marca como EN\_TRÁNSITO, no puede alterar la Orden de Despacho sin una autorización superior.

**5\. ¿Qué decisiones puede tomar? (Algoritmo vs. Humano)**

* **Decisión Automatizada (Cálculo de Penalidades):** El sistema calcula automáticamente la valorización comercial. Toma las leyes del laboratorio, las compara con el contrato y decide mostrar una alerta: *“Este despacho incurre en una penalidad de \$15,000 por exceso de Arsénico”*.  
* **Decisión Estratégica (Armado de Mezclas / Blending):** El algoritmo le avisa del problema, pero **el Comercial toma la decisión humana** de cómo resolverlo. Decide no enviar ese lote solo, sino agruparlo en el software con tres lotes más limpios para que el promedio del camión evite la penalidad. Esta es su mayor aportación de valor al negocio.

**6\. ¿Qué restricciones tiene?** Estas son las validaciones de tu Dominio Comercial:

* **Restricción de Estado (State Rule):** Prohibición sistémica de asociar un lote a un despacho si su estado no es LIBERADO\_PARA\_VENTA.  
* **Restricción de Límite de Peso (Capacity Rule):** El sistema impide asignar lotes a un despacho si la sumatoria de sus pesos excede la capacidad legal del camión asignado.  
* **Restricción de Venta en Descubierto:** No puede crear una orden de despacho por 50 toneladas si el sistema marca que solo hay 30 toneladas en el inventario.

**7\. ¿Con quién intercambia información?**

* **Módulo 1 (Báscula):**  
  * *Recibe:* El pesaje del camión vacío y cargado (Tara y Bruto) de salida para confirmar el tonelaje neto exacto que se está llevando el cliente.  
* **Laboratorio de Salida (Analista de Calidad):**  
  * *Recibe:* La liberación de los lotes y sus leyes. (Si el cliente reclama una ley distinta en destino, el Comercial le pide al laboratorio que revise las "muestras testigo").  
* **Gerencia / ERP Financiero:**  
  * *Entrega:* Los reportes de despacho (Ton enviadas y estimación de venta) para que contabilidad emita la Factura Comercial y cobre el dinero.

**8\. ¿Qué problemas experimenta durante su trabajo?**

* **Discrepancias Comerciales en Destino:** El camión sale de la planta con una ley de 28% de Cobre (según tu laboratorio), pero cuando llega al puerto del cliente, el cliente dice que tiene 27% de Cobre. Esta fricción requiere trazabilidad perfecta en el software para demostrar que los datos de salida eran correctos.  
* **Inventario "Fantasma":** El sistema dice que hay 40 toneladas liberadas, coordina los camiones del cliente, pero cuando van a cargar físicamente, falta mineral porque hubo un derrame no reportado.  
* **Lotes "Hueso":** Lotes con impurezas tan altas que ningún cliente los acepta enteros. El Comercial sufre para encontrar con qué lotes limpios mezclarlos sin afectar la rentabilidad general.

**¿Se puede automatizar este "rompecabezas"?** Sí, es completamente posible. Resolver cómo mezclar materias primas para cumplir restricciones y maximizar ganancias no es un problema de simple lógica condicional (if/else), sino un problema clásico de **Investigación de Operaciones**.

**¿Qué tan complicado sería programarlo?** A nivel de código, requiere implementar un algoritmo de optimización matemática, específicamente un modelo de **Programación Lineal** (muy similar al Problema de la Mochila o el Problema de la Dieta). Si decides automatizarlo, tu capa de Dominio tendría que estructurar la ecuación de esta manera:

1. **Variables de decisión:** Qué cantidad (toneladas) de cada lote disponible en inventario se va a seleccionar.  
2. **Restricciones (Constraints):**  
   * La suma de arsénico de los lotes elegidos debe ser \$\\le 0.5\\%\$.  
   * El peso total del envío debe ser exactamente $30$ toneladas (capacidad del camión).  
   * No se puede usar más peso del que tiene cada lote físicamente.  
3. **Función Objetivo:** Maximizar el ingreso total (o minimizar la penalidad en dólares).

El algoritmo iteraría sobre todas las combinaciones posibles de lotes en el inventario para arrojarle al usuario la "mezcla perfecta". Existen librerías matemáticas en TypeScript/JavaScript (como glpk.js o javascript-lp-solver) que resuelven estas matrices, pero integrarlo añade una capa de complejidad algorítmica alta a tu Módulo 4\.

**Recomendación para tu Arquitectura de Software** Para acotar el alcance (Scope) de tu proyecto y mantenerlo realista, el estándar en la industria es crear un **Simulador de Blending (Mezcla Virtual)** en lugar de un algoritmo de optimización autónomo.

El flujo funcionaría así:

* El sistema le muestra al usuario una tabla con todos los lotes disponibles (LIBERADOS) y otra con los Contratos.  
* El usuario selecciona manualmente (haciendo clic en *checkboxes*) los lotes 1, 4 y 7\.  
* El software calcula al instante el promedio ponderado de la mezcla y le muestra un panel interactivo: *"Mezcla actual: 27% Cobre, 0.6% Arsénico. Multa estimada: \$5,000"*.  
* El usuario saca el lote 7, mete el lote 9, y el software recalcula en tiempo real hasta que el usuario esté satisfecho y presione "Generar Orden de Despacho".

Este enfoque te permite demostrar un sistema de apoyo a la toma de decisiones (Decision Support System) potente, sin tener que programar un motor de inteligencia artificial o programación lineal desde cero.

 

 

 

 

Para el programa:

##### Administrador del Sistema

Actor Principal

**Meta:** Garantizar la disponibilidad, integridad y seguridad de la plataforma, gestionando los accesos de los usuarios (RBAC), manteniendo actualizados los catálogos maestros y auditando el correcto funcionamiento del software sin interferir en la operación metalúrgica.

**1\. ¿Qué actividades realiza?**

* **Gestión de Accesos (Identity & Access Management):** Crea, edita y da de baja cuentas de usuario. Asigna los roles específicos (ej. "Tú eres Operador de Báscula", "Tú eres Gerente").  
* **Mantenimiento de Catálogos Maestros (CRUD):** Es el responsable de alimentar las tablas base del sistema antes de que la planta opere. Ingresa nuevas Empresas de Transporte, registra Proveedores Mineros, Choferes, y Tipos de Minerales permitidos.  
* **Auditoría y Monitoreo (System Health):** Revisa los "Logs" (bitácoras del sistema) para detectar errores de código (bugs), lentitud en la base de datos o intentos de acceso no autorizados.  
* **Soporte de Excepciones (Data Patching):** Si un error gravísimo corrompe un dato que los usuarios normales no pueden anular por sistema, el administrador ejecuta la corrección a nivel de base de datos bajo estricta solicitud formal (Ticket de soporte).

**2\. ¿Qué información recibe?**

* **Solicitudes de Soporte (Tickets):** Peticiones de los usuarios (ej. "Olvidé mi contraseña", "El sistema no me deja anular este pesaje", "Agreguen al proveedor Minera XYZ porque el camión está esperando afuera").  
* **Logs del Sistema:** Información técnica autogenerada por el software (trazas de error, IPs de conexión, tiempos de respuesta).  
* **Documentación de Negocio:** Contratos o listados oficiales de la gerencia para cargar masivamente en la base de datos (ej. un Excel con 500 placas de camiones autorizados).

**3\. ¿Qué información genera?**

* **Credenciales de Acceso:** Usuarios, contraseñas y tokens de seguridad.  
* **Registros Maestros Activos:** La data base (Master Data) que consumen los módulos 1, 2, 3 y 4 (ej. sin un proveedor creado por el Admin, la báscula no puede pesar nada).  
* **Reportes de Auditoría de Sistemas:** Informes técnicos para la gerencia sobre quién anuló qué tickets, o cuántas caídas de red hubo en el mes.

**4\. ¿Qué información puede modificar?** Es el actor con más poder técnico, pero sujeto a reglas de auditoría estrictas:

* **Modificaciones permitidas:** Tiene control total (CRUD \- Create, Read, Update, Delete) sobre las tablas maestras, parámetros de configuración global de la aplicación y perfiles de usuario.  
* **Modificaciones restringidas (La Regla de Oro del Admin):** A nivel de interfaz gráfica, el Admin **no debe** poder modificar datos transaccionales de negocio. No puede editar la ley de cabeza de un mineral, ni cambiar el peso de un camión. Si hay que hacerlo por un fallo técnico, lo hace mediante un *script* en la base de datos, el cual deja una huella inborrable.

**5\. ¿Qué decisiones puede tomar?** Sus decisiones son informáticas, no metalúrgicas:

* **Decisión de Habilitación de Excepciones (Modo Manual):** Si el hardware de la báscula se quema y no envía datos por el puerto serial, el Admin toma la decisión (autorizada por gerencia) de activar una "Bandera" (Flag) en el sistema llamada ALLOW\_MANUAL\_WEIGHT. Esto deshabilita la restricción de hardware y permite al Operador de Báscula digitar el peso a mano temporalmente.  
* **Decisión de Bloqueo de Seguridad:** Si detecta que un usuario está intentando hacer múltiples anulaciones sospechosas a las 3:00 AM, decide suspender temporalmente la cuenta.

**6\. ¿Qué restricciones tiene?** Estas son vitales para tu Arquitectura de Software (Seguridad):

* **Restricción de Suplantación (No Impersonation):** El sistema le prohíbe realizar flujos de negocio a nombre de otro usuario. El Admin no puede hacer clic en "Aprobar Balance Metalúrgico". Para el software, su rol es ADMIN, no METALLURGIST, por lo que el Caso de Uso de balance lo rechaza por falta de permisos de dominio.  
* **Trazabilidad Inviolable:** Absolutamente todo lo que el Administrador borra o modifica queda guardado en una tabla llamada AuditLog. Ni siquiera él mismo puede ejecutar un DELETE sobre esa tabla de auditoría.

**7\. ¿Con quién intercambia información?**

* **Con TODOS los Actores (Módulos 1, 2, 3 y 4):** Actúa como el soporte técnico transversal. Recibe sus quejas o solicitudes de configuración y les entrega un sistema funcional y catálogos actualizados.  
* **Con los Sistemas Físicos (Hardware):** Configura los adaptadores en el software para que el sistema "escuche" a las balanzas o a los PLCs (SCADA) del Operador de Planta.

**8\. ¿Qué problemas experimenta durante su trabajo?**

* **Dependencia del "Cuello de Botella":** Los operadores lo llaman a las 2:00 AM porque un camión nuevo llegó a la puerta y no puede ingresar porque la empresa transportista no existe en el sistema. El Admin tiene que conectarse de madrugada a crear el registro maestro. (Esto justifica requerimientos como: "Permitir que la Báscula cree proveedores en estado 'Temporal' sujetos a revisión").  
* **Hardware Obsoleto:** Lidiar con las conexiones de la balanza electrónica. A veces el cable serial se afloja, el sistema no lee el peso, y el operador culpa al software ("El sistema no sirve"), cuando en realidad es un problema físico de infraestructura.  
* **Usuarios "Destructivos":** Usuarios que cometen errores graves, guardan la información, y luego exigen que el Admin "se meta a la base de datos a borrarlo para que el jefe no lo vea".

 

 

##### Mina de Origen

Actor Externo

**Meta:** Extraer el mineral de la concesión y despacharlo hacia la planta concentradora, cumpliendo con las cuotas de volumen (tonelajes) y los parámetros de calidad (leyes) acordados en el contrato de compra-venta, buscando maximizar su rentabilidad.

·  **Detonador de Eventos:** Su actividad principal es "Enviar un camión", lo cual es el evento del mundo real que detona el Caso de Uso RegistrarIngresoVehiculo en la báscula de tu planta.

·  **Consulta (Si existe Portal B2B):** Ingresa a una página web de la planta para descargar sus tickets de pesaje, ver los resultados de laboratorio de sus envíos y consultar su estado de cuenta.

Se podría ver para hacer que el detonador de eventos sea a través de una pag web pero no es necesario

"La **Mina de Origen** y el **Conductor del Camión** son modelados como Entidades Externas (Actores Externos). No interactúan directamente con los Casos de Uso del sistema central (Core Domain), pero son la fuente de datos primigenia (Input) del Módulo de Recepción”

 

##### Fundición Internacional

Actor Externo

**Meta:** Comprar el Concentrado de mineral producido por tu planta para fundirlo y refinarlo en metal puro (ej. cátodos de cobre al 99.99%), buscando que el concentrado tenga la mayor ley posible y la menor cantidad de impurezas, aplicando multas (maquilas/penalidades) según el contrato si la planta no cumple los estándares.

·  D**etonador de Reglas:** Sus requerimientos documentados detonan la creación de un "Contrato Comercial" en el Módulo 4 de tu sistema.

·  **Interacción Digital (Si existe Portal B2B o EDI):** Recibe notificaciones automáticas de tu software ("El lote 105 ha sido despachado") y descarga facturas proforma y certificados de calidad emitidos por tu planta.

 

 

 

 

 

####  **Paso 3\. Identificar quién tiene autoridad sobre las decisiones**

### **Nivel 1: Autoridad Estratégica (El "Visto Bueno" Final)**

**Gerente de Operaciones (Stakeholder/Usuario Ejecutivo)**

* **Autoridad sobre el Negocio:** Tiene la máxima autoridad financiera y productiva.  
* **Decisiones exclusivas:**  
  * Es el único que puede hacer clic en "Aprobar Balance Mensual" o "Aprobar Cierre Contable".  
  * Puede autorizar una venta de concentrado que incumple los límites de calidad (excepción comercial) asumiendo la multa financiera.  
* **Poder de Override:** En el sistema, puede desbloquear transacciones que hayan sido detenidas por reglas de validación estandarizadas, asumiendo la responsabilidad en la bitácora de auditoría. Ejerce autoridad sobre el Metalurgista y el Comercial.

### **Nivel 2: Autoridad Táctica y Analítica (Los "Dueños" de los Datos)**

**1\. Ingeniero Metalurgista (Dueño del Módulo 3: Balance)**

* **Autoridad sobre la Operación:** Dicta cómo se debe procesar el mineral. El sistema impone sus reglas a la planta.  
* **Decisiones exclusivas:**  
  * Ingresar Ajustes de Inventario (WIP) cuando los números teóricos no cuadran con el terreno.  
  * Cambiar los "Setpoints" (receta metalúrgica).  
* **Poder de Override:** Tiene autoridad sobre el **Operador de Planta**. Si el Operador dice "consumí 100 kg de cianuro", pero el Metalurgista sabe que el sensor falló, tiene la autoridad en el sistema para editar y conciliar ese dato antes de cerrar el balance diario.

**2\. Responsable Comercial / Despacho (Dueño del Módulo 4: Salidas)**

* **Autoridad sobre el Inventario Final:** Decide qué se vende, a quién y cómo se mezcla (Blending).  
* **Decisiones exclusivas:**  
  * Crear y modificar los contratos y penalidades en el sistema.  
  * Asignar Lotes a Órdenes de Despacho.  
* **Límite de Autoridad:** No tiene autoridad sobre el Analista de Calidad. Si Calidad dice que el lote está en CUARENTENA, el Comercial no puede forzar su salida en el software.

### **Nivel 3: Autoridad de Calidad (El Veto de Seguridad / "Stop-Gate")**

**Analistas y Laboratoristas (Dueños del Módulo 2 y 3 \- Calidad)**

* **Autoridad sobre la Certificación:** Tienen el poder de "Veto". Ellos deciden si un dato químico es válido o no.  
* **Decisiones exclusivas:**  
  * Declarar un lote en cuarentena (Analista de Salida) o marcar una discrepancia de ley de entrada (Laboratorista).  
* **Poder de Override:** En el sistema, su autoridad es inquebrantable a nivel transaccional. Ni el Comercial ni el Operador de Báscula pueden modificar las leyes químicas que ellos ingresan. Si ellos bloquean un lote, solo una orden documentada de la Gerencia puede desbloquearlo.

### **Nivel 4: Autoridad Operativa (La Ejecución en Tiempo Real)**

**1\. Operador de Báscula (Recepción)**

* **Autoridad de Ingreso:** Tiene control absoluto sobre la puerta de la planta (física y lógica).  
* **Decisiones exclusivas:** Rechazar un camión o proveedor si no cumple los requisitos físicos o documentales en el instante.  
* **Límite de Autoridad:** No tiene autoridad para ingresar camiones de proveedores no autorizados por el sistema central; depende de que Administración haya habilitado los contratos.

**2\. Operador de Planta (Molienda/Flotación)**

* **Autoridad de Seguridad Industrial:** Tiene el poder absoluto para detener físicamente la planta y registrar eventos de Parada de Emergencia en el sistema si la seguridad física está comprometida.  
* **Límite de Autoridad:** Está subordinado a la receta del Metalurgista. El sistema le pedirá justificaciones si sus registros de dosificación se salen de los Setpoints establecidos.

**3\. Operador de Patio (Actor Secundario / Físico)**

* **Autoridad de Posicionamiento:** Tiene la última palabra sobre dónde se descarga físicamente el camión. Si la Báscula manda un camión a la Tolva 1, pero el Operador de Patio ve un derrame, él tiene la autoridad de desviar el camión al Patio B (obligando a que el sistema se actualice).

### **Nivel 5: Autoridad Técnica (El Soporte)**

**Administrador del Sistema (SysAdmin)**

* **Autoridad de Infraestructura:** Control total sobre *quién* entra al sistema y qué módulos puede ver.  
* **Decisiones exclusivas:** Dar de baja usuarios, asignar permisos RBAC, habilitar excepciones de hardware (ej. "Permitir peso manual temporal").  
* **Límite de Autoridad (Bloqueo Estricto):** Cero autoridad sobre las decisiones metalúrgicas o comerciales. El software debe estar diseñado para que el Admin no pueda aprobar un balance, certificar una ley química, o emitir un despacho comercial. Su poder es técnico, no de negocio.

#### **Paso 4\. Construir una matriz de stakeholders**

| Nivel de Poder / Interés | Bajo Interés | Alto Interés |
| :---- | :---- | :---- |
| **Alto Poder** | **Mantener Satisfechos (Cuadrante A)** | **Gestionar de Cerca (Cuadrante B \- Jugadores Clave)** |
| **Bajo Poder** | **Monitorear (Cuadrante C)** | **Mantener Informados (Cuadrante D)** |

#### **Cuadrante B: Gestionar de Cerca (Alto Poder \+ Alto Interés)**

***Estos son los verdaderos "dueños" del sistema. Sus requerimientos definen el éxito o fracaso del proyecto. Debes tener reuniones constantes con ellos.***

* **Gerente de Operaciones: Tiene el poder de aprobar presupuestos y cancelar el proyecto. Su interés es altísimo porque el software le dará los Dashboards de rentabilidad de la planta.**  
* **Ingeniero Metalurgista: Tiene un interés crítico en el software, ya que el Módulo de Balance Metalúrgico le resolverá su dolor de cabeza principal (cuadrar inventarios). Tiene alto poder técnico para definir cómo deben funcionar las fórmulas en el código.**  
* **Responsable Comercial / Despacho: Su interés es máximo porque el Módulo Comercial será su herramienta de trabajo diario para armar las mezclas y emitir los despachos hacia los clientes.**

#### **Cuadrante A: Mantener Satisfechos (Alto Poder \+ Bajo Interés)**

***No operarán el sistema todo el día ni les apasionan los detalles técnicos, pero tienen el poder legal o corporativo de bloquear tu software si incumples sus reglas.***

* **Fundición Internacional (Cliente Final): No les interesa cómo programes el sistema, pero tienen muchísimo poder comercial. Si tu software emite Certificados de Calidad con formatos incorrectos o calcula mal sus penalidades, bloquearán el pago. Debes asegurarte de que el Módulo 4 cumpla estrictamente con sus Términos de Fundición.**  
* **Administrador del Sistema (SysAdmin / TI): No le interesan las fórmulas metalúrgicas, pero tiene el poder de rechazar el despliegue del software si no cumple con las políticas de seguridad (RBAC) y auditoría de la empresa.**

#### **Cuadrante D: Mantener Informados (Bajo Poder \+ Alto Interés)**

***Son los usuarios operativos de los Módulos 1 y 2\. Usarán el software todos los días y les impacta directamente en su carga laboral, pero no toman decisiones estratégicas. Sus requerimientos suelen enfocarse en la "usabilidad" (que la pantalla sea rápida y fácil).***

* **Operador de Báscula: Muy interesado en que la interfaz capture el peso rápido y no se cuelgue, pero no tiene poder para exigir cambios en la arquitectura.**  
* **Laboratorista / Analista de Calidad: Su interés es que el sistema de ingreso de datos sea ágil y no le obligue a tipear datos redundantes (ej. evitar el problema de las muestras huérfanas).**  
* **Operador de Planta: Le interesa que el Módulo de Monitoreo Operativo se integre bien con el SCADA para no tener que transcribir tantos consumos de reactivos a mano.**  
* **Mina de Origen (Proveedor): Tienen altísimo interés en que tu sistema les pague lo justo (peso y ley correctos), pero tienen bajo poder corporativo dentro de tu planta. (Se les mantiene informados con el Ticket de Pesaje o el Portal de Proveedores).**

#### **Cuadrante C: Monitorear (Bajo Poder \+ Bajo Interés)**

***Su interacción con el software es nula o periférica. No gastes mucho tiempo levantando requisitos con ellos.***

* **Operador de Patio (Vigía): Como ya establecimos, su labor es física. Su interés en el software es nulo y no tiene poder de decisión. Solo debes monitorear que sus reportes radiales sobre el estado físico de los Stockpiles puedan ser transcritos fácilmente por el Operador de Báscula o Sala de Control.**

**"El análisis de Stakeholders determina que los esfuerzos de ingeniería de requisitos y diseño de Casos de Uso (Arquitectura Hexagonal) deben priorizar las especificaciones del Ingeniero Metalurgista y el Responsable Comercial (Cuadrante B), asegurando que la arquitectura base cumpla con las normativas de auditoría exigidas por la Gerencia y el SysAdmin (Cuadrante A). Los requerimientos de los operadores (Cuadrante D) se enfocarán en el diseño de interfaces de usuario (UI/UX) eficientes para minimizar errores de captura."** 

# ***Actividad 3\.*** 

Entregable 3: Glosario Ubicuo validado y mapa inicial de conceptos relacionados. 

# ***1\.  Recopilación y Categorización Detallada de Términos Industriales***

este primer paso consiste en estructurar exhaustivamente el vocabulario industrial extraído del documento fuente 

## Categoría 1\. Instalaciones, Unidades de Almacenamiento y Confinamiento. 

Conceptos que representan recintos físicos, depósitos o infraestructuras donde se recibe, almacena o deposita material dentro o fuera de la planta concentradora 

| ID Término | Término Oficial | Contexto / Ubicación | Rol y relevancia en el Dominio  | Ambigüedad / Duda Asociada |
| :---- | :---- | :---- | :---- | :---- |
| TERM-001 | Plan concentradora de mineral | Entorno Industrial | instalación industrial de procesamiento de roca. Se recibe la roca y se busca su concentrado de exportación y relaves | Alcance y Delimitación fÍsica |
| TERM-002 | Tolva de mineral grueso  | Recepción (Subsistema 1\)  | Estructura de recepción inicial donde los camiones mineros descargan la roca extraída  | Capacidad física y control de descarga  |
| TERM-003 | Pila de homogeneización (Stockpile)  | Homogeneización (Subsistema 1\)  | Pila de almacenamiento temporal diseñada para mezclar minerales de diversas minas y estabilizar la ley de cabeza  | Reglas de apilamiento y consumo |
| TERM-04 | Espesador (Thickener)  | Separación sólida/líquida (Subsistema 2 y 3\)  | Tanque industrial de sedimentación donde la pulpa se densifica y donde se retiene mineral en tránsito  | Medición de inventario en tránsito  |
| TERM-05 | Presa de relaves (Tailings Dam)  | Disposición final de residuos  | Embalse de confinamiento ambiental donde se descarga de forma definitiva el descarte (colas) de la planta  | Medición y aforo de flujo descartado  |

## Categoría 2\. Materiales, Corrientes Físicas y Productos.

Flujos de masa y fases materiales que circulan a lo largo de las distintas etapas del circuito 

| ID Término | Término Oficial | Contexto / Circuito | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- |
| TERM-006 | Roca mineralizada bruta | Entrada / Recepción | Material rocoso extraído de diversas minas que contiene mineral valioso disperso en ganga2. | Variabilidad entre orígenes (DU-020)10. |
| TERM-007 | Pulpa mineral (*Slurry*) | Molienda, Flotación y Espesamiento | Mezcla bifásica fluida de mineral finamente molido y agua que circula por tuberías y canaletas212. | Densidad y porcentaje de sólidos (AMB-010, DU-014)710. |
| TERM-008 | Concentrado seco | Producto final / Despacho | Producto enriquecido en metal valioso comercializable, resultante del secado tras la flotación y espesamiento212. | Corrección por humedad (% ${H}_{2}O$) (AMB-019, DU-007)810. |
| TERM-009 | Colas / Relaves (*Tailings*) | Descarte final (Subsistema 2\) | Corriente residual del proceso compuesta por ganga y una fracción no recuperada de metal valioso212. | Determinación de masa de colas (AMB-013, DU-008)710. |

## Categoría 3: Procesos de Transformación Física y Metalúrgica

Operaciones unitarias industriales donde el mineral cambia su estado físico o composición

| Término | Término Oficial | Etapa / Subsistema | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- |
| **TERM-010** | Trituración / Chancado | Preparación mecánica de mineral | Reducción mecánica primaria/secundaria del tamaño de la roca antes del apilamiento o molienda. | No detallada en el texto (AMB-009). |
| **TERM-011** | Homogeneización de mineral | Preparación (Subsistema 1\) | Procedimiento de mezcla controlada en stockpiles para alimentar al molino con una ley y dureza constante. | Criterios de mezcla estable (AMB-007, DU-004). |
| **TERM-012** | Molienda | Reducción fina (Subsistema 2\) | Proceso de reducción dimensional en molinos de barras/bolas hasta alcanzar la liberación del grano de metal. | Curva granulométrica objetivo (AMB-012). |
| **TERM-013** | Flotación espumante | Separación físico-química | Separación hidrodinámica donde las partículas valiosas hidrofobizadas se adhieren a burbujas de aire y suben como espuma. | Configuración de celdas (serie/paralelo) (AMB-028). |
| **TERM-014** | Lixiviación | Proceso hidrometalúrgico | Disolución química selectiva del metal valioso mediante reactivos en pilas o tanques agitados. | Ambigüedad: ¿aplica o es alternativo? (DU-005). |
| **TERM-015** | Espesamiento | Separación líquido-sólido | Sedimentación continua para aumentar la densidad de la pulpa antes de filtración o descarte. | Tiempo de residencia e inventario (AMB-029). |

## Categoría 4: Mediciones Físicas, Análisis Químicos y Caracterización

Parámetros medidos instrumentalmente o determinados mediante ensayos de laboratorio

| ID Término | Término Oficial | Tipo de Medición | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- |
| **TERM-016** | Pesada de camión (Bruto/Tara/Neto) | Medición gravimétrica | Registro del peso bruto y la tara del vehículo en báscula para obtener el peso neto de roca húmeda. | Método de tara y pesaje neto (AMB-002, DU-002)610. |
| **TERM-017** | Muestreo automático | Mecánica de muestreo | Captura mecanizada y representativa de incrementos de mineral en fajas transportadoras o tuberías. | Puntos y frecuencia de muestreo (AMB-003, DU-003)610. |
| **TERM-018** | Ley de cabeza | Caracterización química inicial | Concentración o porcentaje en peso del metal valioso contenido en el mineral que ingresa a la planta. | Unidades (% vs. g/t) y relación con lotes (AMB-004, DU-001)610. |
| **TERM-019** | Caudal de pulpa | Parámetro hidrodinámico | Volumen o masa de mezcla fluida que atraviesa una sección del circuito por unidad de tiempo. | Unidades (${m}^{3}/h$ o $t/h$) y puntos (AMB-010, DU-014)710. |
| **TERM-020** | Granulometría | Caracterización granulométrica | Distribución y porcentaje de paso de partículas de mineral bajó un tamaño de malla específico  | Método de ensayo y rango objetivo (AMB-012, DU-014)710. |
| **TERM-021** | Leyes en colas | Caracterización química de descarte | Concentración residual de metal valioso que no logró ser recuperada y se pierde en el descarte final. | Representatividad y frecuencia (AMB-013, DU-008)710. |

## Categoría 5: Elementos Químicos de Interés e Impurezas Penalizables

Sustancias químicas minerales sujetas a valorización o penalización económica

| ID Término | Término Oficial | Ref. Origen | Clasificación Química | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **TERM-022** | Metales valiosos (Oro, Cobre, Zinc) | DOC-002 | Elementos económicos pagables | Elementos metálicos de interés principal extraídos de la roca cuyo contenido comercializa la planta. | ¿Se procesan de forma polimetálica o en plantas dedicadas? (DOC-002). |
| **TERM-023** | Arsénico (As) | DOC-008 | Impureza penalizable | Metalóide volátil y contaminante que perjudica los hornos de fundición y detona deducciones económicas. | Umbrales de penalidad contractual (AMB-005, DU-012). |
| **TERM-024** | Mercurio (Hg) | DOC-008 | Impureza penalizable crítica | Elemento tóxico de alto riesgo ambiental penalizado severamente o sujeto a rechazo en fundiciones. | Límites máximos de aceptación (AMB-005, DU-012). |

## Categoría 6: Reactivos Químicos e Insumos Industriales

Compuestos añadidos deliberadamente para modificar las propiedades físico-químicas del mineral y la pulpa

| ID Término | Término Oficial | Función Química en Planta  | Rol y Relevancia en el Dominio  | Ambigüedad / Duda Asociada  |
| :---- | :---- | :---- | :---- | :---- |
| **TERM-025**  | Dosificación de reactivos  | Proceso de control químico  | Adición controlada de sustancias químicas en proporción precisa a las toneladas tratadas  | Algoritmos y curvas de consumo  |
| **TERM-026**  | Cal ($Ca(OH{)}_{2}$ / $CaO$)  | Modificador de pH y depresor  | Regulador de alcalinidad del medio para asegurar la selectividad en celdas de flotación  | Puntos de inyección y setpoints  |
| **TERM-027**  | Xantatos  | Colectores aniónicos  | Reactivos tensoactivos que hidrofobizan la superficie del mineral sulfurado para que flote  | Variedad de xantatos utilizados  |
| **TERM-028**  | Cianuro ($NaCN$)  | Agente lixiviante / Depresor  | Reactivo químico de alta toxicidad empleado en lixiviación de oro o como depresor de piritas  | Protocolos de seguridad y circuito exacto  |

## Categoría 7: Balances de Masa, Conciliación Metalúrgica y Cálculos

Modelos matemáticos para verificar el principio de conservación de la materia e inventarios en planta.

| ID Término | Término Oficial | Ámbito de Modelado | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- |
| **TERM-029** | Balance metalúrgico | Contabilidad metalúrgica | Cuantificación formal de las masas y contenidos de metal fino que entraron, se recuperaron y se descartaron | Fórmulas y periodicidad de cierre  |
| **TERM-030** | Algoritmos de conciliación de masas | Optimización matemática | Ajuste estadístico de flujos y leyes para minimizar errores de medición respetando la conservación de masa | Algoritmo específico exigido  |
| **TERM-031** | Metal teórico de entrada | Entrada teórica al balance | Cantidad teórica de metal fino alimentado ($F\times f$), calculada multiplicando el tonelaje por la ley de cabeza | Corrección por humedad y muestreo  |
| **TERM-032** | Metal real recuperado | Salida pagable de planta | Cantidad de metal fino contenido en el concentrado seco ($C\times c$) obtenido y validado | Determinación de peso seco oficial  |
| **TERM-033** | Balance de dos productos | Modelo estándar de 1 concentrado | Sistema de ecuaciones para 1 entrada ($F$) y 2 salidas: 1 concentrado ($C$) y 1 cola ($T$)13. | Ecuaciones matemáticas y grados de libertad  |
| **TERM-034** | Balance de tres productos | Modelo polimetálico | Sistema de ecuaciones para 1 entrada ($F$) que produce 2 concentrados diferentes (${C}_{1},{C}_{2}$) y 1 cola ($T$)13. | Ecuaciones multivariables y desbalance  |
| **TERM-035** | Pérdidas no explicadas | Discrepancia del balance | Diferencia de metal fino no explicada por concentrados, colas o inventarios en tránsito | Umbrales de tolerancia permitida ( |
| **TERM-036** | Inventario en tránsito en espesadores | Masa en proceso (*Hold-up*) | Cantidad de pulpa y metal retenida temporalmente en el cono del espesador durante los cierres | Modelo de cubicación y densidad . |

## Categoría 8: Comercialización, Valorización y Términos Contractuales (Smelter Terms)

Parámetros económicos y deducciones aplicadas a la liquidación de concentrados exportable

| ID Término | Término Oficial | Ref. Origen | Nivel de Liquidación | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **TERM-037** | Lote de despacho comercial | DOC-031 | Unidad de venta | Agrupación homogénea de concentrado seco con peso y leyes certificadas para una entrega contractual. | Tamaño y trazabilidad de lotes (AMB-022, DU-017). |
| **TERM-038** | Valor pagable del lote | DOC-033 | Importe económico final | Monto monetario resultante tras deducir pérdidas metalúrgicas, costos de maquila y penalidades al metal fino. | Modelo de fórmula contractual (AMB-024, DU-011). |
| **TERM-039** | Deducciones metalúrgicas | DOC-034 | Descuento de metal fino | Porcentaje o unidades fijas de metal que la fundición deduce del total contenido debido a pérdidas en fundición. | Tipo de deducción (fija vs. porcentual) (AMB-025, DU-018). |
| **TERM-040** | Maquilas de refinación (TC/RC) | DOC-035 | Costo por tratamiento industrial | Tarifas cobradas por la fundición: Treatment Charge (por tonelada) y Refining Charge (por onza/libra). | Moneda, unidades y escaladores (AMB-025, DU-018). |
| **TERM-041** | Penalidades por contaminantes | DOC-036 | Descuentos punitivos | Cargos monetarios aplicados cuando elementos como As o Hg superan los umbrales máximos acordados. | Rangos y penalidad por cada 0.1% excedente (AMB-026, DU-012). |
| **TERM-042** | Smelter terms (Condiciones de fundición) | DOC-037 | Marco legal-contractual | Conjunto de reglas y fórmulas financieras acordadas con la fundición internacional para valorizar el concentrado. | Estructura de contratos en el sistema (AMB-026, AMB-030, DU-018). |

### 

### 

### 

### 

### 

### 

### 

### 

### 

### 

### 

## Categoría 9: Temporalidad, Frecuencias y Organización del Trabajo

Conceptos que definen el ritmo operativo y los hitos temporales de consolidación contable.

| ID Término | Término Oficial | Horizonte Temporal | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| :---- | :---- | :---- | :---- | :---- |
| **TERM-043** | Turnos operativos | Jornada laboral operativa | Intervalo de trabajo (típicamente 8 o 12 horas) en el que se ejecuta la producción y relevo en planta. | Cantidad y horarios de relevo (AMB-008, DU-016). |
| **TERM-044** | Frecuencia de dos horas | Periodicidad de control | Ventana fija cada 120 minutos para la toma de muestras, medición de reactivos, pulpa y leyes en colas. | ¿Aplica a todos o solo a colas? (AMB-014, DU-015). |
| **TERM-045** | Cierre metalúrgico diario | Consolidación diaria (24 h) | Balance preliminar oficial ejecutado a una hora de corte establecida para evaluar la operación del día. | Hora de corte y tratamiento de rezagos (AMB-015, DU-016). |
| **TERM-046** | Cierre metalúrgico mensual | Consolidación contable mensual | Reconciliación oficial auditada de producción, concentrados despachados, inventarios en tránsito y pagos. | Protocolo de aprobación ejecutiva (AMB-015, DU-016). |

## Categoría 10: Entidades Externas y Trazabilidad de Origen/Destino

Organizaciones y agentes externos que interactúan con las corrientes de entrada y salida.

| ID Término | Término Oficial | Ref. Origen | Tipo de Entidad | Rol y Relevancia en el Dominio | Ambigüedad / Duda Asociada |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **TERM-047** | Minas de origen | DOC-003 | Proveedor externo | Yacimientos mineros de donde proviene la roca; cada mina presenta leyes de cabeza e impurezas distintas. | Mecanismos de identificación (DU-020). |
| **TERM-048** | Camiones mineros | DOC-005 | Transporte de entrada | Flota de transporte pesado encargada de trasladar el mineral bruto desde las minas hasta las tolvas de la planta. | Asignación de placas y guías (DU-020). |
| **TERM-049** | Fundiciones internacionales | DOC-032 | Cliente externo / Receptor | Complejos metalúrgicos que compran el concentrado seco para fundir y refinar el metal puro. | Canales de intercambio de certificados (AMB-023, DU-022). |

# *2\. Investigar a fondo cada concepto (Las 8 preguntas del dominio)* 

* \*\*¿Qué significa?\*\*  
* \*\*¿Qué representa físicamente?\*\*  
* \*\*¿Dónde aparece dentro del proceso?\*\*  
* \*\*¿Para qué se utiliza?\*\*  
* **¿Qué características tiene?** (unidades, rango, condiciones)  
* \*\*¿Con qué otros conceptos se relaciona?\*\*  
* \*\*¿Qué reglas industriales lo afectan?\*\*  
* \*\*¿Qué información permite conocerlo o medirlo?\*\*

## *1\.  Ley de cabeza (TERM-018):* 

Base de todo el metal teórico y la variabilidad por minas de origen. 

### 1.1 Definición. 

Concentración promedio del metal o mineral valioso presente en el material que sale de la mina y entra a la planta de procesamiento. 

“Cabeza” es el mineral de **alimentación** de una planta concentradora o proceso metalúrgico. La **ley de cabeza** —también llamada *head grade*— es la concentración del elemento de interés en ese alimento. 

### 1.2 Representación Física. 

Representa la proporción de metal útil contenido en la masa de mineral que ingresa al proceso.

Por ejemplo, si una planta recibe 1 000 t de mineral con una ley de cabeza de 0,5% Cu, el material contiene aproximadamente 5 t de cobre:

Metal contenido=tonelaje×ley  
1 000 t (tonelaje )× 0,005 (ley)  \=5 t de Cu1 \<- metal contenido. 

El contenido metálico se obtiene multiplicando el tonelaje por la ley correspondiente.

### 1.3 ¿Dónde aparece en el proceso?

La ley de cabeza se mide en el **punto de entrada a la planta**, después de la extracción minera y normalmente antes o al inicio de las etapas de chancado, molienda, lixiviación, flotación u otro proceso de concentración.

Mina → Mineral extraído → Alimentación a planta → Proceso → Concentrado \+ Relave

                           			  	 ↑

                        			LEY DE CABEZA

En una planta de flotación, la “cabeza” puede ser el mineral finamente molido y mezclado con agua, formando una pulpa con una determinada ley de metal valioso 

### **1.4 ¿Para qué se utiliza?**

Sirve para planificar, controlar y evaluar la operación metalúrgica. La ley de cabeza, junto con la ley de concentrado y la ley de relave, permite calcular la recuperación y elaborar el balance metalúrgico

Se usa para:

* Estimar la cantidad de metal que entra a la planta.  
* Calcular la recuperación metalúrgica.  
* Controlar la calidad del mineral alimentado.  
* Ajustar reactivos, tiempos de proceso, densidad de pulpa y condiciones de flotación o lixiviación.  
* Preparar reportes de producción y contabilidad metalúrgica.  
* Evaluar si la operación es económicamente rentable.

### 1.5 Características y unidades

La unidad depende del metal o mineral:

| Tipo de elemento | Unidad habitual | Ejemplo |
| :---- | :---- | :---- |
| Cobre, zinc, plomo, níquel | % | 0,8% Cu |
| Oro, plata | g/t | 2,5 g Au/t |
| Óxidos de hierro, alúmina | % | 55% Fe |
| Minerales industriales | % o ppm | Depende del producto |

### 1.6 Fórmulas esenciales

Para una planta con un concentrado y un relave:

F=C+T

Donde F es la alimentación o cabeza, C el concentrado y T el relave

El balance de metal es:

F×f=C×c+T×t 

Donde:

* F: tonelaje de cabeza o alimentación.  
* f: ley de cabeza.  
* C: tonelaje de concentrado.  
* c: ley de concentrado.  
* T: tonelaje de relave.  
* t: ley de relave

La recuperación se calcula como:

R=C×c / F×f×100

Esta expresión permite calcular la recuperación a partir de la ley de cabeza, la ley de concentrado y la ley de relave. 

### 1.7 Reglas industriales

El principio industrial central es la **conservación de la masa y del metal**: el metal que entra a la planta debe aparecer, dentro de los errores de medición, en los productos de salida o en inventarios.

Por ello, en operación se exige:

* Muestrear de forma representativa la alimentación, el concentrado y el relave.  
* Pesar o estimar correctamente los tonelajes mediante balanzas de cinta, densímetros y controles de flujo.  
* Analizar las muestras en laboratorio o mediante instrumentación en línea.  
* Cerrar el balance metalúrgico, identificando diferencias entre metal calculado y metal medido.  
* Mantener trazabilidad de las muestras, análisis y tonelajes.

La ley de cabeza medida puede diferir de la ley calculada por errores de muestreo, análisis, pesaje, humedad, inventarios o pérdidas no contabilizadas.

### 1.8 ¿Cómo se conoce o mide?

La ley de cabeza se determina combinando dos tipos de información:

1. **Tonelaje alimentado**: obtenido con balanzas de cinta, básculas, medición de densidad y caudal, o cálculo volumétrico.  
2. **Ley del material**: obtenida por muestreo y análisis químico, por ejemplo ensayos de laboratorio, análisis por absorción atómica, espectrometría o analizadores en línea.

En la práctica, se calcula una **ley de cabeza medida** a partir de las muestras de alimentación y una **ley de cabeza calculada** a partir de los productos de salida. Si ambas difieren demasiado, se investigan errores de muestreo, pesaje, análisis o inventario.

#### En síntesis: la **ley de cabeza es el punto de partida del control metalúrgico**. Indica cuánto valor entra a la planta, permite calcular la recuperación y sirve para decidir cómo operar el proceso de manera más eficiente y rentable. 

#### Aclaración Importante  Sobre las leyes en la minería. 

| Concepto | ¿Dónde ocurre? | Qué representa |
| :---- | :---- | :---- |
| **Ley de mina** | Al extraer el mineral | Contenido promedio del mineral producido por la mina. scribd+1 |
| **Ley de cabeza** | A la entrada de la planta | Contenido promedio del material que realmente alimenta el proceso de concentración.  |
| **Ley de concentrado** | A la salida del proceso | Contenido del producto enriquecido, destinado normalmente a fundición o venta.  |
| **Ley de relave o cola** | A la salida del proceso | Contenido del metal que no se recuperó y queda en el material descartado.  |

Por lo tanto el flujo es el siguiente: 

Yacimiento ──────► Ley Geológica (Modelo de bloques / estimación)  
     │  
     ▼  
Mina / Camión ───► Ley de Mina (Lo que se extrae y transporta por lote/camión)  
     │  
     ▼  
\[Patio de Acopio / Blending\] ◄── (Aquí se mezclan camiones de distintas leyes)  
     │  
     ▼  
Entrada a Planta ─► LEY DE CABEZA (El promedio real que entra al molino)  
     │  
     ▼  
Proceso de Concentración (Molienda / Flotación)  
     ├───► Concentrado ──► LEY DE CONCENTRADO (Producto valioso a fundición)  
     └───► Relave ───────► LEY DE RELAVE / COLAS (Descarte sin valor económico)

#### Idea clave

Piensa así:

* **Ley de mina:** lo que salió de la mina.  
* **Ley de cabeza:** lo que entró a la planta.  
* **Ley de concentrado:** lo que quedó enriquecido y saldrá a venta o fundición.  
* **Ley de relave:** lo que no se recuperó y se descartó.

![][image1]

## *2\. Balance metalúrgico (TERM-029):* 

El núcleo contable del sistema (conservación de masa): El **balance metalúrgico** es el sistema contable que verifica que la masa y el metal valioso que entran a una planta se distribuyen coherentemente entre sus productos de salida —normalmente concentrado y relave—. Su regla central es la conservación de la masa: **lo que entra debe ser igual a lo que sale**, considerando inventarios y acumulaciones. 

### 2.1 Qué significa? 

Es un conjunto de cálculos que relaciona tonelajes, leyes y contenidos metálicos de las corrientes de un proceso minero. Permite saber cuánto metal entró, cuánto se recuperó en concentrado, cuánto quedó en relave y si existen pérdidas, errores de medición o inventarios no conciliados. 

### 2.2 ¿Dónde aparece en el proceso?

Aparece en todas las fronteras donde se mide material y metal: recepción, stockpiles, chancado, molienda, flotación, lixiviación, espesamiento, filtrado, despacho y relaves.

### 2.3 ¿Para qué se utiliza?

Se utiliza para:

* Calcular la producción de metal contenida en concentrado.  
* Calcular la recuperación metalúrgica.  
* Detectar pérdidas de metal o material.  
* Conciliar la ley declarada por la mina con la ley medida en planta.  
* Controlar inventarios de stockpile, pulpa, concentrado y relave.  
* Detectar errores de pesaje, muestreo o análisis.  
* Generar reportes diarios, semanales, mensuales y anuales.  
* Evaluar el desempeño económico y operativo de la planta.

### 2.4 Características

| Característica | Descripción |
| :---- | :---- |
| **Base física** | Conservación de la masa y del metal. millops |
| **Variables principales** | Tonelajes, leyes, humedad, densidad y contenido metálico.  |
| **Unidades de masa** | Toneladas, toneladas por hora o kilogramos por hora. millops. |
| **Unidades de ley** | % para cobre o zinc; g/t para oro o plata. |
| **Periodo** | Turno, día, semana, mes o campaña. scielo.org+1 |
| **Estado operativo** | En estado estacionario, entrada igual a salida; con inventarios, entrada menos salida es igual a acumulación.  |
| **Salidas típicas** | Concentrado, relave, producto intermedio o inventario.  |

### 2.5  Regla Industrial 

La regla industrial esencial es:

Entrada=Salida+Acumulación.

### 2.6 Cómo se mide? 

### El balance metalúrgico se mide combinando tres tipos de información:

1. ### **Tonelajes**: mediante balanzas de cinta, romanas de camión, básculas, caudalímetros o cálculo volumétrico.

2. ### **Leyes**: mediante muestreo automático y análisis químico de laboratorio o instrumentación en línea.

3. ### **Inventarios**: mediante aforo de stockpiles, tanques, pulpas y productos intermedios.

### El sistema debe registrar masa y metal en cada corriente relevante, y luego reconciliar los datos para que entrada y salida sean coherentes.

### 2.7 Cómo se conoce o se calcula

### Puedes conocer el balance de dos maneras:

* ### **Balance medido:** usas tonelajes y leyes reales de todas las corrientes.

* ### **Balance calculado:** usas algunas variables conocidas para estimar las desconocidas, por ejemplo calcular el tonelaje de concentrado a partir de las tres leyes.

### En ambos casos, el principio es el mismo: conservación de masa y conservación de metal.

### 2.8 Fórmulas Esenciales. 

![][image2]

## 3\. TERM-030: Algoritmos de Conciliación de Masas 

### 3.1. ¿Qué significa?

 Métodos matemáticos y estadísticos de optimización (comúnmente basados en mínimos cuadrados ponderados o multiplicadores de Lagrange) que ajustan de forma coherente las mediciones redundantes e inciertas de flujos y leyes para satisfacer rigurosamente las leyes de conservación física.

### 3.2. ¿Qué representa físicamente?

 La corrección racional de los errores aleatorios inevitables en básculas, medidores de flujo másico y ensayos químicos de laboratorio para obtener un conjunto único y coherente de datos operativos de la planta.

### 3.3 ¿Dónde aparece dentro del proceso? 

En el motor de cálculo del balance metalúrgico diario y mensual (Subsistema 3).

### 3.4. ¿Para qué se utiliza? 

Para resolver y conciliar las discrepancias inevitables entre el metal teórico calculado al ingreso de tolvas y el metal real recuperado en concentrados y descartado en relaves.

### 3.5. ¿Qué características tiene?

Parámetros requeridos: Matriz de varianzas/desviaciones estándar de cada instrumento de medición (pesos y leyes tienen distintas precisiones).

Salida: Valores reconciliados o ajustados de tonelajes y leyes con su respectivo vector de residuos o desbalances.

### 3.6. ¿Con qué otros conceptos se relaciona? 

Resuelve las Discrepancias (DOC-025) entre Metal Teórico (TERM-031) y Metal Real Recuperado (TERM-032); aísla las Pérdidas No Explicadas (TERM-035).

### 3.7. ¿Qué reglas industriales lo afectan?

 Los ajustes no deben superar los límites de incertidumbre instrumental; no se permite manipular manualmente las ponderaciones para ocultar pérdidas reales de metal.

### 3.8. ¿Qué información permite conocerlo o medirlo? 

Mediciones brutas instrumentales, desviaciones estándar asociadas a cada medidor, ecuaciones de balance del circuito y factores de corrección aplicados

## 4\. TERM-042: Smelter Terms (Condiciones de Fundición y Valorización)

Smelter Terms son las condiciones comerciales y metalúrgicas pactadas entre la minera y la fundición para vender un concentrado. Determinan cuánto metal se paga, qué descuentos y cargos se aplican, y qué penalidades surgen por humedad o impurezas; el resultado es el valor neto pagable del lote. 

### 4.1. ¿Qué significa?

Es el conjunto de cláusulas contractuales que definen cómo la fundición valora y paga un concentrado. Incluye el porcentaje de metal pagable, las deducciones metalúrgicas, las tarifas de tratamiento y refinación, las penalidades por impurezas y las reglas de humedad, peso y liquidación.imf+2

No es un análisis de laboratorio ni una ley física: es un contrato comercial que convierte las características del concentrado en un pago económico.

### 4.2. ¿Qué representa físicamente?

Representa el acuerdo económico que rige la transferencia del concentrado desde la minera hacia la fundición o refinería. Físicamente, el concentrado seco se despacha en contenedores, camiones, vagones o buques; comercialmente, se liquida según las condiciones pactadas y las cotizaciones de mercado.imf+2

El contrato define qué parte del metal contenido se considera pagable y qué parte queda como deducción, porque la fundición inevitablemente pierde una fracción del metal en escorias, polvos y subproductos durante la fundición.

### 4.3. ¿Dónde aparece dentro del proceso? 

Aparece después de que el concentrado ha sido producido, espesado, filtrado y preparado para exportación. En tu arquitectura, pertenece al Subsistema 4: despacho comercial y valorización de lotes. 

4.4. ¿Para qué se utiliza? 

Se utiliza para calcular el valor pagable del lote, es decir, el ingreso bruto menos las deducciones y penalidades acordadas con la fundición.imf+2

Permite:

* Determinar cuánto metal se paga.  
* Calcular maquilas de tratamiento y refinación.  
* Aplicar penalidades por impurezas.  
* Ajustar el valor por humedad.  
* Estimar ingresos y rentabilidad.  
* Comparar ofertas de distintas fundiciones.  
* Controlar la calidad del concentrado antes de exportarlo.

### 4.5. ¿Qué características tiene?

* 

| Componente | Descripción | Unidad típica |
| :---- | :---- | :---- |
| **Metal pagable** | Porcentaje del metal contenido que la fundición acepta pagar | % |
| **Deducción metalúrgica** | Unidades o porcentaje que se descuenta de la ley antes de pagar | Unidades o % |
| **TC** | Tarifa de tratamiento por fundir el concentrado | USD/t seca |
| **RC** | Tarifa de refinación por refinar el metal pagable | USD/lb, USD/oz o centavos/lb |
| **Penalidad** | Cargo por impurezas que elevan costos de procesamiento | USD/t o USD por unidad |
| **Humedad** | Descuento o ajuste por agua presente en el concentrado | % |
| **Precio de referencia** | Cotización bursátil usada para valorar el metal | USD/lb, USD/oz, USD/t |

* 

### 4.6. ¿Con qué otros conceptos se relaciona? 

Afecta directamente al Lote de Despacho Comercial (TERM-037), las Impurezas Penalizables (TERM-023/024) y el Concentrado Seco (TERM-008).

### 4.7. ¿Qué reglas industriales lo afectan? 

El peso facturado debe ser estrictamente en Toneladas Métricas Secas (TMS), descontando la merma de humedad. Si es un elemento penalizable (ej. As \> 0.5% o Hg \> 50 ppm) supera el límite crítico contractual, la fundición puede aplicar una penalidad punitiva o rechazar el lote íntegro en puerto de destino.

### 4.8. ¿Qué información permite conocerlo o medirlo?

 Certificado de peso y humedad del lote, leyes analíticas de canje/arbitraje, tabla de cotizaciones bursátiles (LME/COMEX) y condiciones contractuales asociadas al cliente

### 4.9 Penalidades 

Las penalidades se aplican cuando el concentrado contiene elementos que dificultan la fundición, generan emisiones, contaminan subproductos o exigen tratamientos especiales.

Elementos penalizables comunes incluyen:

* Arsénico (As).  
* Mercurio (Hg).  
* Antimonio (Sb).  
* Bismuto (Bi).  
* Plomo (Pb).  
* Zinc (Zn).  
* Flúor (F).  
* Cadmio (Cd).  
* Selenio y telurio.preprints+3

Para arsénico, por ejemplo, una referencia indica penalidades de 2 a 3 USD por cada 0,1% adicional hasta 0,5%, y de 5 a 8 USD por cada 0,1% adicional entre 0,5% y 1%.

# Glosario Ubicuo.

*“El modelo debe centrarse en los requerimientos que sean visibles dentro del problema o dentro del dominio del negocio. El nivel de abstracción debe ser relativamente elevado. No se empantane en los detalles técnicos de implementación prematura (como bases de datos o código) ni cree artefactos burocráticos que no aporten valor al entendimiento del problema"* 

A continuación se presenta la estructura para construir el **Documento 04: Glosario Ubicuo**, dividida en 3 bloques de términos organizados según el flujo físico de la planta: 

## Bloque 1: Recepción, Muestreo y Homogeneización (Entrada)

**Bloque 1: Recepción, Muestreo y Homogeneización (Entrada)**

| ID | Término Oficial Autorizado | Categoría / Contexto | Definición Operativa del Negocio | Unidad / Formato | Regla de Desambiguación (No confundir con) |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **GLO-001** | **Roca mineralizada bruta** | Material / Recepción | Material pétreo extraído de las minas proveedoras que contiene mineral valioso disperso en ganga. | Toneladas métricas húmedas (TMH) | **No es mineral procesado ni concentrado.** Su peso incluye humedad natural que debe descontarse en el balance. |
| **GLO-002** | **Pesaje de báscula** | Medición / Recepción | Determinación gravimétrica del peso bruto del camión minero al ingresar y su tara al salir para obtener el peso neto. | Toneladas (t) con 2 decimales | **NO es el peso seco.** Es una medición física bruta sujeta a merma por humedad. |
| **GLO-003** | **Ley de cabeza** | Caracterización / Entrada | Concentración media de metal valioso e impurezas en el mineral que ingresa a la planta, determinada por ensayo químico de laboratorio sobre muestras automáticas. | % Cu, % Zn (metales base); g/t Au (metales preciosos) | **NO es la ley de concentrado ni la ley instantánea del molino.** Varía según la mina de origen y se homogeniza en los stockpiles. |
| **GLO-004** | **Impurezas penalizables** | Química / Recepción y Venta | Elementos volátiles y contaminantes (específicamente Arsénico \[As\] y Mercurio \[Hg\]) que dañan los hornos y provocan deducciones económicas. | % en peso (As), partes por millón / ppm (Hg) | **NO son pérdidas operativas.** Son penalidades contractuales aplicadas por la fundición. |
| **GLO-005** | **Pila de homogeneización (Stockpile)** | Instalación / Preparación | Pila de acopio dinámico diseñada para mezclar minerales de diversas minas y estabilizar las leyes y dureza de alimentación al molino. | Toneladas Métricas Secas (TMS) | **NO es un almacén estático de descarte.** Es un amortiguador operativo activo de mezcla |

## Bloque 2: Operación de Planta, Reactivos y Separación (Transformación)

| ID | Término Oficial Autorizado | Categoría / Contexto | Definición Operativa del Negocio | Unidad / Formato | Regla de Desambiguación (*No confundir con*) |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **GLO-006** | **Pulpa mineral (Slurry)** | Corriente física / Molienda y Flotación | Mezcla bifásica fluida de mineral finamente molido y agua de proceso que fluye por canaletas y tuberías5. | Caudal en ${m}^{3}/h$, Densidad en $g/c{m}^{3}$, % sólidos | **NO es agua de desecho ni roca seca.** Requiere control continuo de densidad y pH5. |
| **GLO-007** | **Granulometría** | Parámetro físico / Molienda | Distribución del tamaño de partículas de la pulpa que garantiza la liberación física del grano de metal valioso. | % pasante malla \-200 (Tyler) | **NO es la capacidad de molienda en toneladas.** Es una medida dimensional de calidad física. |
| **GLO-008** | **Reactivos químicos** | Insumo / Flotación y Lixiviación | Compuestos añadidos dosificadamente: Cal (modificador de pH), Xantatos (colector aniónico) y Cianuro (agente lixiviante o depresor)57. | g/t (gramos por tonelada tratada) o kg/h5 | **NO usar genéricamente "químicos".** Cada reactivo cumple una función físico-química distinta y no intercambiable |
| **GLO-009** | **Colas / Relaves (Tailings)** | Corriente de descarte / Flotación | Fracción de mineral no flotado (ganga y metal no recuperado) que se bombea hacia la presa de relaves. | TMS, caudal (${m}^{3}/h$)5 | **NO es efluente líquido puro.** Es residuo sólido suspendido con impacto ambiental y ley residual. |
| **GLO-010** | **Leyes en colas** | Medición / Control de calidad | Concentración de metal valioso que se pierde en el descarte final, ensayada cada dos horas para medir la ineficiencia del circuito. | % metal o g/t5 | **NO confundir con ley de cabeza.** Mide el metal que la planta no logró capturar. |
| **GLO-011** | **Espesador (Thickener)** | Equipo / Separación | Tanque de sedimentación continua para clarificar agua y concentrar pulpa antes del filtrado o bombeo. | Nivel de cama (m), Torque (%), ${m}^{3}/h$ | **NO es solo una tubería de paso.** Actúa como zona de acumulación de inventario en tránsito |

## Bloque 3: Contabilidad Metalúrgica y Comercialización (Cierre y Despacho)

| ID | Término Oficial Autorizado | Categoría / Contexto | Definición Operativa del Negocio | Unidad / Formato | Regla de Desambiguación (*No confundir con*) |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **GLO-012** | **Concentrado seco** | Producto final / Despacho5 | Polvo mineral purificado resultante de la flotación, espesamiento y secado, listo para ser exportado5. | Toneladas Métricas Secas (TMS), % ${H}_{2}O$5 | **NO es metal puro.** Es un compuesto sulfurado con leyes comerciales (ej. 25-30% Cu, no 100% Cu)57. |
| **GLO-013** | **Balance metalúrgico** | Cálculo / Contabilidad5 | Cuantificación contable de entradas, salidas e inventarios aplicando la ley de conservación de masa: \$F \= C \+ T \+ \\Delta\\text{Inv}\$5. | TMS y Toneladas Métricas Finas (TMF)5 | **NO es un balance financiero en dinero.** Es una auditoría cuantitativa de masas físicas y metales5. |
| **GLO-014** | **Metal teórico de entrada** | Medición contable / Balance5 | Masa de metal fino calculada al inicio multiplicando el tonelaje seco alimentado por la ley de cabeza ($F\cdot f$)5. | TMF (cobre/zinc) u onzas troy / kg (oro) | **NO es el metal que saldrá a la venta.** No descuenta las pérdidas en relaves ni en tránsito5. |
| **GLO-015** | **Metal real recuperado** | Producto comercial / Balance5 | Masa de metal fino efectivamente obtenida en el concentrado seco comercializable ($C\cdot c$)5. | TMF u onzas troy finas5 | **NO es el total alimentado.** Es la porción pagable neta que la planta logró capturar5. |
| **GLO-016** | **Conciliación de masas** | Algoritmo / Optimización5 | Ajuste estadístico de flujos y leyes medidos con error instrumental para forzar el cierre físico estricto del balance5. | Vector de residuos y factores de ajuste5 | **NO es una alteración fraudulenta de datos.** Es un método matemático normado de ajuste de errores aleatorios5. |
| **GLO-017** | **Pérdidas no explicadas** | Discrepancia / Auditoría5 | Diferencia residual de metal fino entre lo alimentado y lo contabilizado (concentrado \+ colas \+ espesadores)5. | TMF y % respecto al metal teórico5 | **NO son colas normales.** Es metal extraviado por derrames, errores de aforo o fugas que exige auditoría5. |
| **GLO-018** | **Inventario en espesadores** | Material en proceso / Balance5 | Masa de mineral y metal fino retenida temporalmente en el cono del espesador durante el instante del corte contable5. | TMS e inventario metálico (TMF)5 | **NO es inventario comercializable.** Es masa en tránsito que afecta el balance diario y mensual5. |
| **GLO-019** | **Smelter terms** | Comercialización / Contratos5 | Cláusulas de compraventa acordadas con fundiciones internacionales (deducciones, maquilas *TC/RC* y penalidades)5. | Texto contractual y fórmulas de cálculo5 | **NO es el precio libre de bolsa (LME).** Son las condiciones particulares de liquidación comercial5. |
| **GLO-020** | **Valor pagable del lote** | Liquidación / Despacho5 | Monto neto a cobrar tras aplicar al valor bruto del metal las deducciones metalúrgicas, costos de maquila y castigos por As/Hg5. | USD (\$) por lote de concentrado | **NO es el valor bruto del metal contenido.** Representa el ingreso financiero real de la operación5. |

# Actividad 4\. 

# Organización 

## 1\_ Objetivo

El objetivo central de la **Actividad 4: Modelado de los procesos del negocio (Business Process Modeling)** es **comprender y representar cómo funciona la operación real de la planta**, independientemente de cómo se imagine o programe el software más adelante.  
El propósito es capturar de forma rigurosa:

* Quiénes participan en cada tarea (responsables).  
* Qué materiales físicos y qué datos ingresan y salen.  
* Cuáles son las reglas de negocio y los puntos de decisión.  
* Qué excepciones o situaciones anómalas pueden ocurrir en el día a día

## 2\_ Entregables Oficiales de la Actividad 4

Todos los resultados de esta actividad se consolidan en el Documento 06: Modelado de Procesos de la Fase 15, el cual se compone de 7 productos de trabajo específicos6:

1. Mapa general de procesos: Visión macro del ciclo de vida operativo, articulando los 15 procesos (PR-001 a PR-015) en una cadena de valor continua67.  
2. Diagramas detallados de los procesos relevantes: Descomposición paso a paso de las actividades de los procesos de mayor impacto6.  
3. Diagrama del flujo físico de materiales: Representación exclusiva del movimiento físico de la masa: recepción en tolvas $\rightarrow$ trituración/molienda $\rightarrow$ pulpa en celdas de flotación $\rightarrow$ espesadores $\rightarrow$ concentrado seco en sacas y colas hacia la presa de relaves3.  
4. Diagrama del flujo de información: Representación de cómo se originan, transmiten y consumen los datos: tiques de pesaje, reportes analíticos de laboratorio, lecturas de pulpa cada 2 horas, reportes de cierre diario/mensual y valorizaciones de lotes3.  
5. Flujo de responsabilidades (Diagramas de canal / Swimlanes): Diagramas de actividad que asignan cada tarea a su carril correspondiente según los roles de la Actividad 2 (*Operador de báscula, Laboratorista, Operador de planta, Metalurgista, Responsable comercial*)2.  
6. Registro de excepciones: Catálogo formal de las situaciones donde la operación se desvía del flujo normal (muestras huérfanas, camiones con leyes anómalas, paradas no programadas, desbalances de masa no permitidos o lotes de concentrado con exceso de arsénico/mercurio)2more\_horiz.  
7. Matriz de dependencias entre procesos: Tabla que establece qué proceso requiere que otro haya concluido o emitido información para poder ejecutarse

   ## 3\_ Orientación de la Actividad 4 según Roger Pressman 

     
   Para no empantanarse en diagramas infinitos y mantener el nivel de abstracción correcto, aplicamos las reglas fundamentales de Pressman:  
* Separar las tres dimensiones (Regla de las 3 representaciones): Pressman y la metodología advierten que intentar meter materiales, datos y personas en un solo diagrama genera un gráfico ilegible. Por ello, se aíslan:  
  * El flujo de materiales (la roca, la pulpa y el concentrado).  
  * El flujo de información (los datos que viajarán en el software).  
  * El flujo de carriles (swimlanes) para ver las transferencias de custodia y aprobaciones

## 4\_ Plan de Acción Propuesto para Desarrollar la Actividad 4

Podemos abordar el trabajo en 4 etapas ejecutivas:

* Etapa 1: Construir el Mapa General de Procesos conectando los 15 procesos en sus 4 subsistemas industriales.  
* Etapa 2: Diseñar los dos diagramas de flujo base: el Flujo Físico de Materiales y el Flujo Lógico de Información.  
* Etapa 3: Modelar con diagramas de carriles (swimlanes) los 3 flujos críticos de responsabilidad (Recepción con Báscula y Laboratorio; Operación y Cierre de Balance Metalúrgico; Despacho y Valorización Comercial).  
* Etapa 4: Consolidar el Registro de Excepciones y la Matriz de Dependencias entre Procesos para cerrar el Documento 06

# Procesos definidos por bloques.

Bloques lógicos de los cuales se pretende extraer la lógica de los procesos.

## Bloque 1: entrada y caracterización Inicial. 

![][image3]

**PR-001: Recepción en tolvas de mineral grueso**

* **¿Qué ocurre físicamente?** El camión minero llega a la instalación y descarga la roca mineralizada bruta directamente en las tolvas de recepción de gruesos.  
*   
* **Actor responsable:** Operador de báscula / Operador de recepción (asistido por el conductor del camión).  
*   
* **Entradas:** Camión minero con roca bruta y su guía de remisión de la mina de origen.  
*   
* **Salidas:** Autorización de descarga en tolva y lote físico recibido en planta.  
* **Punto clave / Regla de negocio:** No se debe mezclar físicamente mineral de orígenes no identificados sin verificar previamente la procedencia en la guía de transporte.  
* 

**2\. PR-002: Pesaje de camiones mineros**

* **¿Qué ocurre físicamente?** El camión se posiciona en la báscula de plataforma a la entrada para registrar el **peso bruto** y, tras descargar en la tolva, vuelve a pesarse para registrar la **tara**. La diferencia determina el **peso neto** de roca húmeda.  
*   
* **Actor responsable:** Operador de báscula.  
*   
* **Entradas:** Señal gravimétrica de la celda de carga de la báscula y código de identificación del camión.  
*   
* **Salidas:** Tique de pesaje oficial y registro en el sistema con: fecha/hora, mina de origen, peso bruto, tara y peso neto.  
*   
* **Punto clave / Regla de negocio:** El peso capturado es en **toneladas húmedas**. Para la contabilidad metalúrgica posterior, este valor deberá ajustarse descontando el porcentaje de humedad determinado en laboratorio.

**3\. PR-003: Muestreo y determinación de leyes de cabeza**

* **¿Qué ocurre físicamente?** A medida que la roca descargada sale de las tolvas hacia las fajas transportadoras, un cortador mecánico toma incrementos de muestra de forma automática. Esta muestra compuesta se envía al laboratorio químico para su preparación, secado y ensayo analítico.  
*   
* **Actor responsable:** Químico / Laboratorista de muestreo de entrada.  
*   
* **Entradas:** Muestra física representativa de mineral y lote de recepción asociado.  
*   
* **Salidas:** Reporte analítico certificado con:  
  * Ley de cabeza de metales valiosos (% Cu, % Zn o g/t Au).  
  * Concentración de impurezas penalizables (As en % y Hg en ppm).  
  * Porcentaje de humedad natural del mineral.

* **Punto clave / Regla de negocio:** **Este proceso genera el dato más crítico para el futuro balance metalúrgico.** Multiplicando el peso neto seco (de PR-002) por la ley de cabeza obtenida aquí (PR-003), se obtiene el **Metal Teórico de Entrada** (la cantidad de metal por la que la planta debe responder contablemente).

**Conexión entre estos 3 procesos entre sí**

* **PR-001** asegura que la roca entre ordenadamente a la instalación.  
* **PR-002** le pone **número a la masa física** (¿cuántas toneladas entraron?).  
* **PR-003** le pone **número a la calidad química** (¿cuánto metal fino y cuántas impurezas vienen en esas toneladas?).

Sin estos tres pasos completados y sincronizados, la planta no puede arrancar formalmente su contabilidad metalúrgica ni planificar la molienda.

## Bloque 2 (PR-004, PR-005 y PR-006) 

representa el corazón físico y químico de la planta: la etapa de **preparación mecánica y concentración del mineral**.

Aquí la roca bruta recibida y muestreada en el Bloque 1 se transforma en una mezcla homogénea, se reduce de tamaño hasta liberar las partículas microscópicas de metal y se separa mediante flotación espumante.

![][image4]

**1\. PR-004: Homogeneización del mineral en pilas (Stockpiles)**

* **¿Qué ocurre en la planta?** Los minerales procedentes de diferentes minas presentan leyes y durezas muy dispares. Si se alimentara el molino directamente con camiones individuales, las variaciones de ley y de dureza desestabilizarían el proceso químico. Por ello, el mineral triturado se apila en capas longitudinales (stockpiles) y se recupera transversalmente para lograr una mezcla uniforme.  
*   
* **Actor responsable:** Operador de patio / Stockpiles (en coordinación con el Ingeniero Metalurgista).  
*   
* **Entradas:** Mineral triturado clasificado en tolvas, reportes de leyes de cabeza y de impurezas (As, Hg) de cada origen (PR-003).  
*   
* **Salidas:** Pila de acopio conformada con tonelaje conocido y una ley promedio estabilizada, lista para alimentar al molino.  
*   
* **Regla de negocio / Punto clave:** **Regla de mezcla controlada.** No se puede alimentar al molino mineral que supere el umbral máximo permitido de impurezas (As o Hg); si una mina entrega mineral muy contaminado, debe mezclarse en una proporción calculada con mineral limpio para que la ley de entrada combinada sea procesable sin penalizaciones críticas.

**2\. PR-005: Molienda y preparación de la pulpa (Slurry)**

* **¿Qué ocurre en la planta?** El mineral homogeneizado entra a los molinos (SAG, barras o bolas) junto con agua de proceso. El objetivo no es solo pulverizar la roca, sino alcanzar el tamaño de partícula óptimo que permita la **liberación física del grano metálico** de la roca estéril (ganga). Al salir del molino y de los hidrociclones de clasificación, el material se convierte en una **pulpa mineral (slurry)** con densidad y porcentaje de sólidos controlados.  
* **Actor responsable:** Operador de planta (área de molienda).  
* **Entradas:** Mineral proveniente del *stockpile*, agua de proceso y medios de molienda (bolas de acero).  
* **Salidas:** Pulpa mineral clasificada con caudal medido (${m}^{3}/h$ o $t/h$) y control granulométrico (% pasante por malla Tyler, ej. % \-malla 200).  
* **Regla de negocio / Punto clave:** **Control granulométrico estricto.** Si la molienda queda muy gruesa, el grano de metal no se libera y se perderá en los relaves; si se sobremuele (lamas ultra finas), el metal no flotará bien y aumentará el consumo de energía y agua.

**3\. PR-006: Flotación espumante y separación de fases**

* **¿Qué ocurre en la planta?** La pulpa ingresa a las celdas de flotación mecánicas o neumáticas, donde se inyectan burbujas de aire y reactivos químicos (que veremos en detalle en el Bloque 3: colectores y espumantes). Las partículas de metal valioso (hidrofobizadas) se adhieren a las burbujas y ascienden formando una espuma enriquecida en la superficie, mientras que la roca estéril permanece en el fondo.  
* **Actor responsable:** Operador de planta (área de flotación) y Analista de control de calidad.  
* **Entradas:** Pulpa mineral acondicionada desde molienda, aire presurizado y reactivos químicos dosificados.  
* **Salidas físicas (Bifurcación del flujo):**  
  * **Concentrado húmedo (espumas):** Corriente enriquecida en cobre, zinc u oro que se rebasa hacia la canaleta de concentrado (se dirige al espesamiento PR-007).  
  * **Colas o Relaves (tailings):** Corriente residual del fondo de la celda compuesta por ganga y metal no recuperado (se descarga hacia la presa de relaves).  
* **Regla de negocio / Punto clave:** **Bifurcación de masas.** En este proceso se materializa físicamente la separación entre el valor económico y el residuo ambiental. Es la base de las mediciones de recuperación metalúrgica posteriores.

**¿Cómo se articulan lógicamente estos 3 procesos?**

* **PR-004 amortigua la variabilidad:** Convierte un flujo caótico de camiones con diferentes procedencias en una alimentación predecible y uniforme.  
* **PR-005 prepara la física del mineral:** Asegura que el tamaño de grano sea el adecuado para que los reactivos y las burbujas puedan interactuar con el metal.  
* **PR-006 ejecuta la química de separación:** Divide la masa en dos caminos físicos que condicionarán el resto de la planta (el producto valioso y el descarte).

## Bloque 3\. Espesamiento, Dosificación de reactivos químicos y Control de parámetros operativos cada dos horas. 

Este trío de procesos opera de manera paralela e iterativa mientras la planta está en marcha para garantizar la estabilidad química del circuito y alimentar las mediciones periódicas 

![][image5]

**1\. PR-007: Espesamiento y separación sólido-líquido**

* **¿Qué ocurre físicamente en la planta?** Tanto la pulpa de concentrado espumado como la pulpa de colas contienen demasiada agua (baja densidad). En los tanques espesadores (thickeners), los sólidos sedimentan hacia el fondo cónico formando una pulpa densa, mientras que el agua clarificada rebasa por la superficie para recircularse al proceso.

* **Actor responsable:** Operador de planta (área de espesamiento y filtrado).  
* **Entradas:** Pulpa diluida desde flotación y floculantes/coagulantes para acelerar la sedimentación.  
* **Salidas:**  
  * Pulpa densificada hacia los filtros para obtener concentrado seco.  
  * Agua recuperada para reutilización en molienda.  
  * **Inventario en tránsito (hold-up):** Masa retenida dentro del cono del espesador.  
* **Regla de negocio / Punto clave:** **El espesador actúa como un acumulador dinámico.** La cantidad de metal dentro del espesador no se evacúa de golpe; su volumen y densidad varían continuamente y representan masa en proceso que debe medirse para no distorsionar el balance.

**2\. PR-008: Dosificación de reactivos químicos**

* **¿Qué ocurre físicamente en la planta?** Los reactivos químicos se preparan y dosifican en puntos exactos del circuito (molienda, acondicionadores y celdas de flotación) en función del tonelaje procesado y la mineralogía.  
* **Actor responsable:** Operador de planta (preparación y dosificación de reactivos).  
* **Entradas:** Consignas de dosificación (setpoints), reactivos puros (cal, xantatos, cianuro) y agua de dilución.  
* **Salidas:** Flujos continuos dosificados hacia los cajones de alimentación y registro de consumo de reactivos.  
* **Regla de negocio / Punto clave:** **Diferenciación estricta de funciones y seguridad.**  
  * Cal: Regula la alcalinidad (pH) del medio para deprimir piritas no deseadas.  
  * Xantatos: Actúan como colectores para hidrofobizar el sulfuro de cobre/zinc y permitir que flote.  
  * Cianuro: Agente lixiviante para oro o depresor selectivo; requiere protocolos estrictos de custodia y registro de consumo por su alta toxicidad.

**3\. PR-009: Control de parámetros operativos y leyes en colas (cada 2 horas)**

* **¿Qué ocurre físicamente en la planta?** Cada 120 minutos de forma continua, el personal operativo y de laboratorio registra las variables de pulpa (caudal, densidad y granulometría) y analiza muestras del descarte final (colas) que sale hacia la presa de relaves.  
* **Actor responsable:** Operador de planta y Analista de control de calidad.  
* **Entradas:** Mediciones instrumentales en línea (densímetros nucleares, flujómetros electromagnéticos) y muestras físicas de colas.  
* **Salidas:** Registro bidiario formal con:  
  * Caudal y densidad de pulpa.  
  * Granulometría (% pasante).  
  * **Leyes en colas:** Porcentaje de metal valioso que se está perdiendo en el descarte en esa ventana de tiempo.  
* **Regla de negocio / Punto clave:** **Alerta temprana de ineficiencia.** Si el análisis de colas cada dos horas revela una subida repentina en el contenido de metal, se detecta que el circuito de flotación está fallando y se deben ajustar reactivos o tiempos de residencia antes de que se pierda metal irrecuperable en la presa de relaves.

**¿Cómo se articulan lógicamente estos 3 procesos?**

* **PR-008** suministra la química necesaria para que ocurra la separación.  
* **PR-007** recibe las fases separadas, retira el exceso de agua y retiene masa en tránsito.  
* **PR-009** monitorea el desempeño cada dos horas para detectar desviaciones operativas y registrar las pérdidas de metal antes del cierre contable.

## Bloque 4\. Cierre y Reconciliación del Balance Metalúrgico, Control de Pérdidas e Inventario en Espesadores. 

Aquí es donde los datos físicos y químicos recolectados en los bloques anteriores se consolidan formalmente para verificar la conservación de la materia 

![][image6]

**1\. PR-010: Cierre del balance metalúrgico (diario y mensual)**

* **¿Qué ocurre en la planta?** A una hora de corte estricta (por ejemplo, fin de jornada operativa de 24 horas o fin de mes), el sistema congela las lecturas acumuladas de tonelaje alimentado, la producción de concentrado seco y las leyes analizadas en laboratorio. Se ejecuta la contabilidad para cuadrar la masa y el contenido de metal fino entrante frente al saliente.  
* **Actor responsable:** **Ingeniero Metalurgista / Jefe de Balance**.  
* **Entradas:** Tonelajes secos de mineral alimentado, leyes de cabeza promedio ponderadas, toneladas métricas secas (TMS) de concentrado producido, leyes de concentrado y leyes promedio de colas.  
* **Salidas:** Informe oficial de balance preliminar que cuantifica la **Recuperación Metalúrgica Teórica y Real**.  
* **Regla de negocio / Punto clave:** **Corte temporal congelado.** No se pueden ingresar nuevos pesajes ni análisis con marcas de tiempo posteriores a la hora de corte oficial sin una reapertura autorizada de período.

**2\. PR-011: Reconciliación metalúrgica y algoritmos de conciliación de masas**

* **¿Qué ocurre en la planta?** En la realidad física, las balanzas, medidores de flujo y ensayos químicos presentan errores de medición aleatorios. Como consecuencia, la masa que entra nunca coincide exactamente al miligramo con la masa que sale. Este proceso aplica algoritmos estadísticos (como mínimos cuadrados ponderados o multiplicadores de Lagrange) para **conciliar las masas** en modelos de dos productos (concentrado y colas) o tres productos (dos concentrados distintos y colas) y forzar el cierre físico del balance.  
* **Actor responsable:** **Ingeniero Metalurgista / Jefe de Balance**.  
* **Entradas:** Datos preliminares del cierre (PR-010) y varianzas o precisiones instrumentales de los sensores y equipos de pesaje.  
* **Salidas:** Balance reconciliado con flujos ajustados estadísticamente y matriz de residuos.  
* **Regla de negocio / Punto clave:** **Límites de ajuste.** Los algoritmos de conciliación solo pueden absorber desviaciones estadísticas normales asociadas a la incertidumbre del instrumental; no pueden utilizarse para esconder faltantes sistemáticos de mineral.

**3\. PR-012: Control y seguimiento de pérdidas no explicadas**

* **¿Qué ocurre en la planta?** Una vez ajustados los errores aleatorios con la conciliación, si persiste una discrepancia entre el metal teórico alimentado y la suma del metal recuperado en concentrados, perdido en colas y retenido en inventario, esa diferencia se aísla como una **pérdida no explicada**.  
* **Actor responsable:** **Ingeniero Metalurgista** y **Gerente de Operaciones**.  
* **Entradas:** Discrepancia residual resultante de la conciliación de masas.  
* **Salidas:** Registro formal de desbalance y **Alerta de Auditoría Metalúrgica** si la pérdida supera el umbral de tolerancia porcentual permitido.  
* **Regla de negocio / Punto clave:** **Bloqueo de aprobación.** Si las pérdidas no explicadas superan la tolerancia corporativa (por ejemplo, más del 1.5% o 2% del metal fino alimentado), el balance mensual no puede ser aprobado formalmente hasta que se realice una investigación técnica (revisión de aforos, fugas o derrames).

**4\. PR-013: Medición y estimación de inventario en tránsito en espesadores**

* **¿Qué ocurre en la planta?** Durante el instante del corte, existe pulpa retenida en el lecho y cono de los espesadores que contiene metal valioso en proceso (*hold-up*). Para evitar balances ficticios (donde parecería que se perdió metal cuando en realidad está acumulado en el cono), se realiza una cubicación física y estimación por densidad de la masa retenida.  
* **Actor responsable:** **Operador de Planta** (área de espesamiento) e **Ingeniero Metalurgista**.  
* **Entradas:** Nivel de cama de sólidos en el espesador, densidad de pulpa y torque del rastrillo.  
* **Salidas:** Toneladas Métricas Secas (TMS) y contenido fino de metal estimado en tránsito para el período.  
* **Regla de negocio / Punto clave:** **Aporte al balance neto.** La variación del inventario ($\Delta Inv=InventarioFinal-InventarioInicial$) entra directamente en las ecuaciones de balance de masa: \\\[ F \= C \+ T \+ \\Delta \\text{Inv} \\\] Si no se mide con precisión, distorsiona tanto la recuperación calculada como las pérdidas no explicadas.

**¿Cómo se articulan estos 4 procesos?**

1. **PR-010** ejecuta el corte temporal y la suma de datos crudos.  
2. **PR-013** aporta la masa en tránsito que está dentro de los equipos para no falsear los inventarios.  
3. **PR-011** aplica las matemáticas de conciliación estadística para cuadrar las leyes de conservación física.  
4. **PR-012** audita las discrepancias restantes y lanza alertas si el metal extraviado excede los límites tolerados.

## Bloque 5: PR-014: Gestión de lotes de despacho y PR-015: Valorización comercial 

![][image7]

**1\. PR-014: Gestión y conformación de lotes de despacho comercial**

* **¿Qué ocurre físicamente en la planta?** El concentrado seco que sale de los filtros y secadores se almacena en naves de producto terminado a granel o se envasa en sacas industriales (Big Bags). Para poder despachar hacia los buques o camiones de exportación, el mineral se agrupa en **lotes homogéneos**. Cada lote se somete a un pesaje oficial de salida (báscula de camiones para determinar tara y peso bruto) y a un muestreo de humedad y leyes.  
* **Actor responsable:** Responsable Comercial / Despacho (ACT-08).  
* **Entradas:** Concentrado seco disponible en almacén, certificados de ensayo químico de calidad (humedad, leyes de Cu/Au/Zn e impurezas de As/Hg) emitidos por el laboratorio y contratos activos con fundiciones.  
* **Salidas:** **Lote de despacho conformado** con código único de trazabilidad, Toneladas Métricas Secas (TMS) oficiales certificadas y orden de carga autorizada.  
* **Regla de negocio / Punto clave:** **Regla de estado y mezcla (Blending virtual).** Un lote no puede asociarse a una orden de despacho si el Analista de Calidad no ha cambiado su estado a LIBERADO\_PARA\_VENTA. Si un lote individual excede el límite contractual de arsénico o mercurio, el Responsable Comercial ejecuta una mezcla física o sistémica (blending) combinando fracciones de lotes de baja ley de impurezas para que el promedio ponderado del cargamento entre en el rango permitido y evite el rechazo en destino.

**2\. PR-015: Valorización comercial y liquidación bajo Smelter Terms**

* **¿Qué ocurre comercialmente?** El concentrado de mineral **no es metal puro** (un concentrado de cobre suele tener entre 25% y 30% Cu, no 100% Cu). Por ello, las fundiciones internacionales no pagan el valor bursátil plano de la roca, sino que aplican la liquidación contractual de compraventa (Smelter Terms). Este proceso traduce las leyes analíticas y los tonelajes secos en dinero real mediante fórmulas financieras.  
* **Actor responsable:** **Responsable Comercial / Despacho (ACT-08)** (en coordinación con Finanzas/Gerencia de Operaciones).  
* **Entradas:** Lote de despacho cerrado (PR-014), cotizaciones bursátiles oficiales de mercado (LME/COMEX) y las cláusulas del contrato de compraventa con la \*\*Fundición Internacional (EXT-02)\*\*.  
* **Salidas:** **Factura comercial o liquidación proforma** con el desglose del **Valor Pagable del Lote** (\$ USD).  
* **Regla de negocio / Estructura de cálculo:** La liquidación económica debe aplicar rigurosamente la fórmula contractual de deducciones en cascada.  
* **Deducción metalúrgica:** Descuento de unidades o porcentaje de metal fino que la fundición resta debido a sus propias pérdidas metalúrgicas en los hornos.  
  * **Maquilas (TC/RC):** Cargos cobrados por la fundición: Treatment Charge (TC, tarifa fija en USD por tonelada métrica seca tratada) y Refining Charge (RC, tarifa en centavos de dólar por libra u onza de metal refinado).  
  * **Penalidades por impurezas:** Descuentos monetarios punitivos automáticos si el lote contiene arsénico (As), mercurio (Hg) u otros elementos por encima del umbral acordado (ej. penalidad de 2 a 5 USD por tonelada por cada 0.1% de As en exceso).

**Cierre de este bloque con el ciclo completo de la planta?**  
Con este bloque se completa la trazabilidad de extremo a extremo exigida por la metodología:

* **La entrada (Bloques 1 y 2):** Determinó cuánta roca física entró por báscula y cuánta masa metálica teórica contenía (PR-001 a PR-006).  
* **El control y cierre (Bloques 3 y 4):** Monitorear las variables operativas y cuadró la conservación de la materia, deduciendo colas e inventarios en espesadores (PR-007 a PR-013).  
* **La salida (Bloque 5):** Transforma el metal físico recuperado en concentrado seco en flujo de caja neto para la operación (PR-014 y PR-015).


## Resumen de la Cadena de Valor (15 Procesos en 5 Bloques Lógicos):

* **Bloque 1:** Recepción, Pesaje y Muestreo de Entrada (PR-001, PR-002, PR-003).  
* **Bloque 2:** Homogeneización, Molienda y Flotación (PR-004, PR-005, PR-006).  
* **Bloque 3:** Espesamiento, Reactivos y Control cada 2 horas (PR-007, PR-008, PR-009).  
* **Bloque 4:** Cierre de Balance, Conciliación de Masas, Pérdidas e Inventario en Espesadores (PR-010, PR-011, PR-012, PR-013).  
* **Bloque 5:** Lotes de Despacho y Valorización Comercial (PR-014, PR-015).

# Flujo Lógico de Información 

**centrarse en el ciclo de vida de los datos, sus transformaciones y sus almacenes lógicos en el dominio del negocio**, abstrayéndose de bases de datos físicas (SQL/NoSQL), redes o código.

A diferencia del flujo físico de materiales (que sigue a la roca, la pulpa y el concentrado en tuberías y tolvas), el **flujo lógico de información** responde a cuatro preguntas clave:

* **¿Qué dato se genera?** (Origen/Entrada de datos)  
* **¿Quién o qué instrumento lo captura?** (Proceso capturador)  
* **¿Dónde se retiene o acumula lógicamente?** (Depósito o almacén de datos conceptual)  
* **¿Quién lo consume y para qué decisión o cálculo sirve?** (Destino/Consumidor)

## 1\. Recepción y Pesaje

\[Mina Proveedora\]  
       │  
       │  Manifiesto / Guía de remisión  
       │  (Física o EDI)  
       ▼  
\[Paso 1: Control de Acceso y Garita\]  
       │──► Valida: Contrato activo, mina autorizada,  
       │             tipo de mineral, documento de transporte  
       │  
       │    └─► ¿Válido? NO ──► Evento: Rechazo / Retención  
       ▼ SÍ  
\[Paso 2: Báscula de Entrada\]  
       │──► Captura: Peso Bruto Cargado (t),  
       │             ID Camión, Placa, Chofer,  
       │             Fecha y hora, Báscula utilizada  
       │──► Asigna: Lote de Recepción Temporal  
       │             REC-YYYYMMDD-XXX  
       ▼  
\[Paso 3: Sistema de Enrutamiento / Reglas de Tolva\]  
       │──► Evalúa: Tipo de mineral, ley declarada,  
       │             capacidad disponible, destino operativo  
       │  
       │    └─► Emite orden: Descarga en Tolva N° /  
       │                      Stockpile asignado  
       ▼  
\[Paso 4: Báscula de Salida\]  
       │──► Captura: Peso Bruto Vacío / Tara del Vehículo (t)  
       │──► Calcula: Peso Neto Húmedo (TMH)  
       │             \= Peso Bruto Cargado \- Peso Bruto Vacío  
       │──► Persiste: Tique Oficial de Pesaje  
       ▼  
\[Paso 5: Activador de Muestreo Automático\]  
       │──► Genera: ID Muestra Física vinculada al Lote  
       │             MUE-XXX  
       │──► Registra: Tipo de muestra, punto de muestreo,  
       │              fecha, hora y responsable  
       ▼  
\[Paso 6: Determinación de Humedad\]  
       │──► Captura: Humedad (%)  
       │──► Calcula: Peso Neto Seco (TMS)  
       │             \= TMH × (1 \- Humedad)  
       ▼

## 2\. Laboratorio Químico. 

\[Almacén de Datos: Lotes Pendientes de Ensayo\]  
                 │  
                 │  Consume: ID\_Lote\_Recepcion,  
                 │  ID\_Muestra (MUE-XXX),  
                 │  Peso Neto Húmedo (TMH),  
                 │  Datos de muestreo y cadena de custodia  
                 ▼  
\[Paso 1: Recepción y Validación de Muestra Física\]  
                 │──► Escaneo: Código de barras / QR  
                 │──► Verifica: Muestra vinculada a lote y pesaje válido  
                 │──► Registra: Fecha, hora, analista, condición física  
                 │  
                 │    └─► ¿Válida? NO ──► Evento: Muestra huérfana /  
                 │                         rechazo / bloqueo  
                 ▼ SÍ  
\[Paso 2: Preparación y Determinación de Humedad\]  
                 │──► Preparación: Homogenización, cuarteo,  
                 │                  pulverización, digestión  
                 │──► Determina: Humedad (%)  
                 │──► Calcula: Peso Neto Seco (TMS)  
                 │             TMS \= TMH × (1 \- Humedad)  
                 ▼  
\[Paso 3: Ensayos Físico-Químicos\]  
                 │──► Análisis de leyes e impurezas:  
                 │      • Absorción Atómica / ICP / Ensayo al Fuego  
                 │──► Ejecuta controles de calidad:  
                 │      • Duplicados, blancos, patrones certificados  
                 ▼  
\[Paso 4: Captura de Resultados Analíticos\]  
                 │──► Captura metales pagables:  
                 │      • Ley de Cobre (% Cu)  
                 │      • Ley de Zinc (% Zn)  
                 │      • Ley de Oro (g/t Au)  
                 │──► Captura impurezas penalizables:  
                 │      • Arsénico (ppm As)  
                 │      • Mercurio (ppm Hg)  
                 │──► Registra metadatos:  
                 │      • Equipo, método, fecha, hora, analista,  
                 │        lote de reactivos, observaciones  
                 ▼  
\[Paso 5: Validación de Reglas de Negocio\]  
                 │──► Valida:  
                 │      1\. Rangos físicos y químicos válidos  
                 │      2\. Humedad dentro de rango permitido  
                 │      3\. Discrepancia vs. ley declarada por la mina  
                 │      4\. Umbrales críticos de As y Hg  
                 │      5\. Conformidad de controles de calidad  
                 │  
                 │    └─► ¿Falla? ──► Evento: Re-ensayo /  
                 │                     investigación / no conformidad  
                 ▼ VÁLIDO  
\[Paso 6: Certificación y Firma del Ensayo\]  
                 │──► Químico Jefe certifica y congela resultados  
                 │──► Estado: CERTIFICADO\_VALIDADO  
                 ▼  
\[Paso 7: Cálculo Automático del Contenido Metálico\]  
                 │──► Calcula metal contenido:  
                 │      • Cobre (t Cu) \= TMS × (% Cu / 100\)  
                 │      • Zinc (t Zn) \= TMS × (% Zn / 100\)  
                 │      • Oro (kg Au) \= TMS × (g/t Au / 1000\)  
                 ▼  
\[Paso 8: Cierre Analítico del Lote\]  
                 │──► Consolida: TMH, humedad, TMS, leyes,  
                 │              impurezas, observaciones y certificado  
                 │──► Define estado: Aceptado / Rechazado /  
                 │                   En reclamo / Re-ensayo  
                 ▼  
\[Emisión de Eventos / Persistencia\]  
                 ├────────────────────────────────────────┐  
                 ▼                                        ▼  
\[Almacén: Libro Oficial de Ensayos\]      \[Notificación a Consumidores\]  
(Registro histórico inmutable)             ├─► Módulo Stockpiles (PR-004)  
                                           ├─► Motor de Balance (PR-010)  
                                           └─► Módulo de Liquidación /  
                                               Reclamos al Proveedor

* **Paso 1: Recepción y Validación de Muestra Física**  
  * **Entrada:** Escaneo del identificador físico (MUE-XXX) adherido a la bolsa proveniente del muestreador automático.  
  * **Regla de negocio:** Si la muestra no se encuentra en la cola de lotes pendientes o no cuenta con el peso neto seco (TMS) cerrado en el Paso 6 de recepción, el sistema rechaza el inicio del análisis bajo la excepción de **Muestra Huérfana**.  
* **Paso 2: Ensayos Físico-Químicos**  
  * Corresponde a la manipulación física y ejecución técnica en los equipos analíticos (espectrometría, absorción atómica, ensayo al fuego para metales preciosos).  
* **Paso 3: Captura de Resultados Analíticos**  
  * Registro estructurado de las concentraciones químicas elementales: metales valiosos base (% Cu, % Zn), metales preciosos (g/t Au) e impurezas críticas (% As, ppm Hg). Se asocian el ID del equipo y el identificador del laboratorista para auditoría.  
* **Paso 4: Validación de Reglas de Negocio e Invariantes**  
  * **Invariantes matemáticas:** Ningún valor puede ser negativo ni exceder el 100%.  
  * **Control de dispersión:** Si el ensayo arroja una desviación crítica frente a la ley estimada que declaró la mina en la guía de transporte, el sistema dispara una alerta de **Discrepancia Analítica** y sugiere un duplicado analítico (re-ensayo).  
  * **Alerta de penalidad:** Si el arsénico o el mercurio superan los umbrales de seguridad contractuales de la planta, se genera un flag preventivo para el apilamiento en stockpiles.  
* **Paso 5: Certificación y Firma del Ensayo**  
  * El Químico Jefe valida y firma digitalmente el informe. A partir de este momento, los valores quedan en modo **solo lectura** (inmutables) para garantizar la confiabilidad de la contabilidad metalúrgica.  
* **Paso 6: Cálculo Automático del Metal Teórico de Entrada**  
  * El sistema cruza la masa sólida con la ley química certificada:

![][image8]

## 3\. **las tolvas de almacenamiento, los stockpiles de homogeneización y la dosificación de alimentación al molino** 

\[Entrada de Recepción Certificada\]  
│  TMS, TMH, Humedad,  
│  Ley Cu / Zn / Au,  
│  ppm As / Hg,  
│  Estado: Aceptado  
▼

\[Paso 1: Asignación y Descarga en Pila\]  
│──► Identifica: Stockpile destino  
│    • Pila A: Alta ley  
│    • Pila B: Baja ley / Alto As  
│──► Registra: Coordenadas, capa y fecha de apilamiento  
│──► Actualiza:  
│    • Masa asignada acumulada (TMS)  
│    • Masa húmeda acumulada (TMH)  
│    • Contenido metálico acumulado  
│    • Inventario de impurezas  
▼

\[Paso 2: Modelo Dinámico de Mezcla\]  
│──► Calcula ley promedio ponderada:  
│    Ley\_Promedio \= Σ(TMS\_i × Ley\_i) / Σ(TMS\_i)  
│──► Calcula contenido metálico acumulado  
│──► Monitorea As y Hg  
│  
│    └─► ¿As o Hg superan límite?  
│            SÍ ──► Bloquea alimentación directa /  
│                   exige mezcla con mineral limpio  
│            NO ──► Autoriza extracción  
▼

\[Paso 3: Recuperación y Alimentación a Tolvas de Finos\]  
│──► Opera: Reclaimer / cargador frontal  
│──► Mide: Weightometer en continuo (t/h húmedas)  
│──► Convierte: Caudal seco \= Caudal húmedo × (1 \- Humedad)  
│──► Registra: Pila origen, proporción extraída,  
│              ID de mezcla, fecha, hora y operador  
│──► Actualiza: Inventario disponible de cada pila  
▼

\[Paso 4: Control de Nivel en Tolvas de Alimentación\]  
│──► Captura: Nivel ultrasónico / radar (0–100 %)  
│──► Alertas:  
│    • Nivel \< 20 % ──► Riesgo de parada por falta de carga  
│    • Nivel \> 90 % ──► Riesgo de sobrellenado /  
│                        detener faja de alimentación  
▼

\[Paso 5: Dosificación y Alimentación al Molino\]  
│──► Controla: Alimentador de banda / VFD  
│──► Fija: Setpoint de alimentación seca (t/h)  
│──► Registra: Tonelaje seco acumulado al circuito (F\_tms)  
│──► Registra: Desviación entre caudal real y setpoint  
▼

\[Almacén de Datos: Registro de Alimentación a Molienda\]  
│  
└─► Alimenta formalmente la variable F del Balance Metalúrgico

Este diagrama muestra cómo el sistema transforma los lotes certificados por el laboratorio en inventario físico y químico dentro de los stockpiles. Cada lote se asigna a una pila según su ley e impurezas; el sistema calcula la ley promedio ponderada y controla los límites de arsénico y mercurio. Luego, mediante reclaimers y básculas de faja, se extrae y mezcla el material, se controla el nivel de las tolvas y se dosifica una alimentación seca estable al molino. Esa alimentación constituye la variable F del balance metalúrgico. 

## 4\. Operación y control de planta

\[Entradas del Balance Metalúrgico\]  
│  
├─► Alimentación a molienda (F)  
│    • TMS, TMH, humedad  
│    • Ley de Cu, Zn y Au  
│    • Contenido metálico teórico  
│  
├─► Producción de concentrado (C)  
│    • Masa de concentrado  
│    • Ley de Cu, Zn y Au  
│    • Humedad y contenido metálico  
│  
├─► Colas o relaves (T)  
│    • Masa de colas  
│    • Ley de Cu, Zn y Au  
│    • Pérdida metálica  
│  
└─► Inventarios en proceso  
     • Tolvas, espesadores, tanques y stockpiles  
     • Material retenido y metal retenido  
▼

\[Paso 1: Consolidación de Datos del Período\]  
│──► Define período: turno, día, semana o mes  
│──► Consolida registros de alimentación,  
│    producción, colas, inventarios y ensayos  
▼

\[Paso 2: Cálculo del Balance por Metal\]  
│──► Calcula metal en alimentación  
│──► Calcula metal en concentrado  
│──► Calcula metal en colas  
│──► Calcula variación de inventarios  
│──► Calcula diferencia o pérdida no explicada  
▼

\[Paso 3: Validación de Cierre\]  
│──► Compara balance teórico vs. balance real  
│──► Evalúa tolerancia de cierre  
│──► Identifica causas de diferencia:  
│    • Error de pesaje  
│    • Error de muestreo o ensayo  
│    • Inventario mal estimado  
│    • Pérdidas físicas  
│    • Mezclas no registradas  
│  
│    └─► ¿Cierre aceptable? NO ──► Investigación / ajuste / re-ensayo  
▼ SÍ

\[Paso 4: Reconciliación y Ajuste Oficial\]  
│──► Asigna ajustes justificados  
│──► Certifica balance del período  
│──► Actualiza inventarios oficiales  
▼

\[Paso 5: Emisión de Resultados\]  
│──► Genera reporte de producción  
│──► Calcula recuperación metalúrgica  
│──► Actualiza liquidación a proveedor  
│──► Notifica a gerencia, planta, comercial y almacén  
▼

\[Almacén de Datos: Balance Metalúrgico Oficial\]

Información indispensable

| Grupo | Información |
| :---- | :---- |
| Alimentación | TMS, TMH, humedad, leyes, metal contenido, origen |
| Concentrado | Masa, humedad, leyes, metal contenido, destino |
| Colas | Masa, humedad, leyes, metal perdido, destino |
| Inventarios | Stockpiles, tolvas, espesadores, tanques, material y metal retenido |
| Calidad | Ensayos certificados, duplicados, controles y re-ensayos |
| Ajustes | Causa, responsable, monto, justificación y aprobación |
| Resultados | Recuperación, ley de concentrado, pérdidas, cierre y rentabilidad |

El cierre y la reconciliación del balance metalúrgico consolidan toda la información generada en recepción, laboratorio, stockpiles y planta. El sistema compara el metal contenido en la alimentación con el metal recuperado en concentrado, el metal perdido en colas y la variación de los inventarios. Si existe una diferencia fuera de tolerancia, se investiga y ajusta; si el cierre es aceptable, se certifica el balance, se actualizan los inventarios oficiales y se alimenta la liquidación y los reportes de producción. 

## 5\. Cierre y Reconciliación del Balance Metalúrgico

Este módulo consolida la información de recepción, laboratorio, stockpiles, alimentación a molienda, producción de concentrado, colas e inventarios en proceso, para determinar si el metal quedó correctamente contabilizado. 

\[Entradas de Datos del Período\]  
│  
├─► \[Alimentación a Molienda: F\]  
│    • TMS alimentado  
│    • TMH alimentado  
│    • Humedad  
│    • Ley Cu / Zn / Au  
│    • Contenido metálico teórico  
│  
├─► \[Producción de Concentrado: C\]  
│    • Masa de concentrado  
│    • Humedad  
│    • TMS de concentrado  
│    • Ley Cu / Zn / Au  
│    • Contenido metálico producido  
│  
├─► \[Colas / Relaves: T\]  
│    • Masa de colas  
│    • Humedad  
│    • TMS de colas  
│    • Ley Cu / Zn / Au  
│    • Contenido metálico en colas  
│  
└─► \[Inventarios en Proceso\]  
     • Stockpiles  
     • Tolvas  
     • Espesadores  
     • Tanques  
     • Material y metal retenido  
▼

\[Paso 1: Definición y Consolidación del Período\]  
│──► Define período: Turno / Día / Semana / Mes  
│──► Consolida registros de:  
│    • Alimentación  
│    • Concentrado  
│    • Colas  
│    • Ensayos certificados  
│    • Movimientos de inventario  
│──► Valida integridad de registros:  
│    • Sin lotes pendientes  
│    • Sin ensayos faltantes  
│    • Sin pesajes incompletos  
│  
│    └─► ¿Datos incompletos? SÍ ──► Evento: Bloqueo de cierre /  
│                                    solicitud de complementación  
▼ VÁLIDO

\[Paso 2: Cálculo del Balance por Metal\]  
│──► Calcula metal en alimentación:  
│    M\_F(Cu) \= F\_TMS × (% Cu / 100\)  
│    M\_F(Zn) \= F\_TMS × (% Zn / 100\)  
│    M\_F(Au) \= F\_TMS × (g/t Au / 1000\)  
│  
│──► Calcula metal en concentrado:  
│    M\_C(Cu) \= C\_TMS × (% Cu / 100\)  
│    M\_C(Zn) \= C\_TMS × (% Zn / 100\)  
│    M\_C(Au) \= C\_TMS × (g/t Au / 1000\)  
│  
│──► Calcula metal en colas:  
│    M\_T(Cu) \= T\_TMS × (% Cu / 100\)  
│    M\_T(Zn) \= T\_TMS × (% Zn / 100\)  
│    M\_T(Au) \= T\_TMS × (g/t Au / 1000\)  
│  
│──► Calcula variación de inventarios:  
│    ΔI \= Inventario final \- Inventario inicial  
▼

\[Paso 3: Cálculo de la Diferencia de Cierre\]  
│──► Calcula diferencia por metal:  
│  
│    Diferencia \= M\_F \- (M\_C \+ M\_T \+ ΔI)  
│  
│──► Calcula diferencia relativa:  
│  
│    Diferencia (%) \=  
│    \[Diferencia / M\_F\] × 100  
│  
│──► Clasifica diferencia:  
│    • Dentro de tolerancia  
│    • Requiere investigación  
│    • Pérdida no explicada  
│    • Sobrecierre / duplicidad  
▼

\[Paso 4: Validación de Reglas de Cierre\]  
│──► Valida:  
│    1\. Diferencia dentro de tolerancia permitida  
│    2\. Masas y leyes dentro de rangos físicos  
│    3\. Consistencia entre ensayos certificados  
│    4\. Inventarios inicial y final correctamente declarados  
│    5\. Ausencia de lotes, muestras o pesajes pendientes  
│    6\. Controles de calidad del laboratorio aprobados  
│  
│    └─► ¿Cierre válido? NO ──► Evento: Investigación /  
│                                re-ensayo / ajuste pendiente  
▼ SÍ

\[Paso 5: Reconciliación y Asignación de Ajustes\]  
│──► Identifica causa de diferencia:  
│    • Error de pesaje  
│    • Error de muestreo o ensayo  
│    • Inventario mal estimado  
│    • Material no registrado  
│    • Pérdida física  
│    • Mezcla no conciliada  
│──► Asigna ajuste justificado a:  
│    • Inventario  
│    • Pérdida operacional  
│    • Diferencia de laboratorio  
│    • Ajuste de pesaje  
│──► Registra: Causa, monto, responsable,  
│              justificación y aprobación  
▼

\[Paso 6: Certificación del Balance Oficial\]  
│──► Supervisor de Balance / Metalurgia certifica cierre  
│──► Congela registros del período  
│──► Estado: BALANCE\_CERTIFICADO  
│──► Actualiza inventarios oficiales  
▼

\[Paso 7: Cálculo de Indicadores Metalúrgicos\]  
│──► Calcula recuperación metalúrgica:  
│  
│    Recuperación (%) \=  
│    \[M\_C / M\_F\] × 100  
│  
│──► Calcula pérdida en colas:  
│  
│    Pérdida (%) \=  
│    \[M\_T / M\_F\] × 100  
│  
│──► Calcula consumo específico de reactivos  
│──► Calcula ley de concentrado y calidad del producto  
▼

\[Emisión de Eventos / Persistencia\]  
│  
├──────────────────────────────────────────────┐  
▼                                              ▼  
\[Almacén: Balance Metalúrgico Oficial\]   \[Notificación a Consumidores\]  
│                                         ├─► Módulo de Liquidación  
│                                         ├─► Reportes de Producción  
│                                         ├─► Gerencia / Planificación  
│                                         └─► Motor de Balance siguiente  
│                                             período (PR-010)  
▼  
\[Registro histórico inmutable del cierre\]

| Grupo | Campos |
| :---- | :---- |
| Identificación | ID balance, período, planta, circuito, fecha de cierre, responsable |
| Alimentación | F\_TMS, F\_TMH, humedad, leyes, metal contenido, lotes incluidos |
| Concentrado | Masa, TMS, humedad, leyes, metal contenido, destino |
| Colas | Masa, TMS, humedad, leyes, metal contenido, destino |
| Inventarios | Inventario inicial, final, variación, ubicación y metal retenido |
| Calidad | Ensayos certificados, duplicados, controles, re-ensayos |
| Conciliación | Diferencia absoluta, diferencia porcentual, causa, ajuste y aprobación |
| Indicadores | Recuperación, pérdida, ley de concentrado, consumo específico |
| Estado | Abierto, en validación, en investigación, certificado, anulado |

El cierre y la reconciliación del balance metalúrgico consolidan la información de alimentación, concentrado, colas e inventarios en proceso. Para cada metal, el sistema compara el metal que ingresó al circuito con el metal recuperado, el metal perdido y la variación de inventarios. Si la diferencia está dentro de la tolerancia, se certifica el balance; si no, se investiga la causa y se registra un ajuste justificado. Finalmente, el sistema calcula la recuperación, actualiza los inventarios oficiales y alimenta la liquidación y los reportes de producción. 

## 6\. Liquidación, Reportes y Decisiones. 

\[Balance Metalúrgico Certificado\]  
│  
├─► TMS aceptado por lote  
├─► Humedad y TMS  
├─► Ley real de Cu / Zn / Au  
├─► Impurezas: As / Hg  
├─► Recuperación metalúrgica  
├─► Pérdidas en colas  
└─► Ajustes conciliados  
▼

\[Paso 1: Validación de Base de Liquidación\]  
│──► Verifica: Lote aceptado y balance certificado  
│──► Verifica: Contrato vigente y condiciones comerciales  
│──► Verifica: TMS, leyes, impurezas y deducciones autorizadas  
│  
│    └─► ¿Base válida? NO ──► Evento: Liquidación bloqueada /  
│                              reclamo / revisión contractual  
▼ SÍ

\[Paso 2: Cálculo Comercial de la Liquidación\]  
│──► Determina metal pagable:  
│    • Cobre pagable  
│    • Zinc pagable  
│    • Oro pagable  
│──► Aplica reglas contractuales:  
│    • Ley mínima garantizada  
│    • Escalones de precio  
│    • Deducciones por humedad  
│    • Penalidades por As / Hg  
│    • Descuentos por impurezas  
│──► Calcula valor bruto y valor neto  
▼

\[Paso 3: Determinación de Diferencias Comerciales\]  
│──► Compara:  
│    • Ley declarada vs. ley real  
│    • Peso declarado vs. peso certificado  
│    • Metal esperado vs. metal pagable  
│──► Calcula diferencia económica  
│  
│    └─► ¿Diferencia relevante? SÍ ──► Genera reclamo,  
│                                       ajuste o nota de crédito  
▼

\[Paso 4: Emisión y Aprobación de Liquidación\]  
│──► Genera liquidación preliminar  
│──► Valida cálculos y documentos de soporte  
│──► Aprueba: Comercial / Finanzas / Metalurgia  
│──► Emite liquidación oficial al proveedor  
│──► Registra estado: LIQUIDADO / EN RECLAMO / ANULADO  
▼

\[Paso 5: Generación de Reportes Operativos\]  
│──► Reporte de recepción y pesaje  
│──► Reporte de calidad y laboratorio  
│──► Reporte de inventario de stockpiles  
│──► Reporte de producción y recuperación  
│──► Reporte de balance metalúrgico  
│──► Reporte de pérdidas y desviaciones  
▼

\[Paso 6: Generación de Indicadores de Gestión\]  
│──► Calcula KPI:  
│    • Toneladas recibidas y procesadas  
│    • Ley promedio de alimentación  
│    • Recuperación metalúrgica  
│    • Pérdida en colas  
│    • Contenido metálico producido  
│    • Cumplimiento de contratos  
│    • Costo y consumo de reactivos  
│    • Disponibilidad de stockpiles  
▼

\[Paso 7: Soporte a Decisiones\]  
│──► Evalúa escenarios:  
│    • Aceptar o rechazar futuros lotes  
│    • Mezclar mineral de alta y baja ley  
│    • Bloquear proveedor por impurezas  
│    • Ajustar estrategia de stockpiles  
│    • Optimizar alimentación a planta  
│    • Investigar pérdidas metalúrgicas  
│──► Emite alertas y recomendaciones  
▼

\[Emisión de Eventos / Persistencia\]  
│  
├───────────────────────────────────────────┐  
▼                                           ▼  
\[Almacén: Liquidaciones y Reportes\]   \[Notificación a Consumidores\]  
(Registro histórico inmutable)         ├─► Gerencia General  
                                       ├─► Comercial / Compras  
                                       ├─► Finanzas / Tesorería  
                                       ├─► Producción / Metalurgia  
                                       └─► Proveedor / Mina

| Grupo | Información |
| :---- | :---- |
| Base de liquidación | ID lote, proveedor, contrato, TMS, TMH, humedad, leyes, impurezas |
| Metal pagable | Cu, Zn y Au pagables; porcentajes aplicables |
| Precios | Precio de referencia, fecha de cotización, moneda, tipo de cambio |
| Deducciones | Costos de tratamiento, refinación, transporte, seguros y comisiones |
| Penalidades | Arsénico, mercurio, humedad excesiva, ley inferior a la mínima |
| Reclamos | Diferencia de peso, ley, calidad o documentación |
| Aprobaciones | Analista, supervisor, comercial, finanzas y gerencia |
| Estado | Pendiente, preliminar, aprobada, liquidada, en reclamo, anulada |

La liquidación, los reportes y las decisiones constituyen la etapa final del circuito de información. A partir del balance metalúrgico certificado, el sistema determina el metal pagable, aplica las condiciones contractuales y calcula el valor neto a pagar al proveedor. Al mismo tiempo, genera reportes e indicadores de producción, calidad, inventario y recuperación metalúrgica. Esta información permite a la gerencia, comercial, finanzas y planta tomar decisiones sobre aceptación de lotes, mezclas, reclamos, inventarios y optimización del proceso. 

# **Diagrama del Flujo Físico de Materiales (De Mina a Exportación / Relave)** 

![][image9]

### 

### 

### Recorrido Físico Detallado por Estaciones de Proceso

**Estación 1: Recepción y Almacenamiento Primario (Masa Gruesa)**

* **Estado físico:** Sólido granular grueso (roca mineralizada con fragmentos de diversos tamaños y humedad natural de mina, \$5\\% \- 8\\%\$).  
* **Movimiento físico:**  
  1. Los camiones descargan por gravedad en las **Tolvas de Gruesos**.  
  2. Alimentadores vibratorios transfieren la roca a fajas transportadoras.  
  3. Fajas apiladoras (*stackers*) descargan el mineral en los **Stockpiles**, conformando pilas longitudinales para mezclar orígenes de diferente dureza y ley.

**Estación 2: Conminución y Liberación (Paso de Sólido a Pulpa)**

* **Estado físico:** Transición de sólido seco a fluido bifásico (**Pulpa mineral o Slurry**).  
* **Movimiento físico:**  
  1. Fajas recuperadoras subterráneas extraen mineral del *stockpile* hacia las tolvas del molino.  
  2. En el **Molino (SAG / Bolas)** se inyecta **agua de proceso** y medios de molienda (bolas de acero). La fricción y el impacto pulverizan la roca.  
  3. La mezcla sale como pulpa y es bombeada a **hidrociclones**, que separan por fuerza centrífuga:  
     * *Gruesos:* Retornan al molino.  
     * *Finos liberados:* Pulpa con granulometría adecuada (% pasante malla \-200) que avanza al circuito químico.

**Estación 3: Separación de Fases (Flotación Espumante)**

* **Estado físico:** Pulpa acondicionada químicamente con burbujas de gas (sistema trifásico: sólido, líquido, gas).  
* **Movimiento físico:**  
  1. La pulpa ingresa a baterías de **Celdas de Flotación**, donde se inyecta aire y reactivos (cal para pH, xantatos como colectores hidrofóbicos).  
  2. **Bifurcación física de la masa:**  
     * **Fase Ascendente (Concentrado):** Las partículas ricas en metales valiosos se adhieren a las burbujas, suben a la superficie como espuma mineralizada y rebasan mecánicamente por canaletas.  
     * **Fase Descendente (Colas/Relaves):** La roca estéril (ganga desprovista de metal) no flota, se hunde y es evacuada por el fondo hacia el canal de relaves.

**Estación 4: Desaguado y Manejo de Residuos (Espesamiento y Filtrado)**

* **Estado físico:** Separación sólido-líquido para recuperar agua y compactar sólidos.  
* **Movimiento físico:**  
  * **Circuito de Concentrado:**  
    1. La espuma húmeda cae a **Espesadores de Concentrado**, donde sedimenta formando un lodo denso en el cono inferior (*inventario en tránsito o hold-up*). El agua clara rebasa y se recircula a molienda.  
    2. La pulpa densa pasa a **Filtros de Prensa o Cerámicos**, donde se extrae la mayor parte del agua hasta obtener una torta sólida de **Concentrado Seco** (humedad final de transporte entre \$7\\%\$ y \$9\\%\$).  
  * **Circuito de Colas:**  
    1. Las colas van al **Espesador de Relaves** para recuperar agua de proceso.  
    2. La pulpa espesada de descarte es bombeada por acueductos hacia la **Presa de Relaves (Tailings Dam)**, donde queda confinada ambientalmente.

**Estación 5: Empaque, Almacenamiento y Salida de Concentrado**

* **Estado físico:** Polvo mineral concentrado seco de alto valor específico (denso y quebradizo).  
* **Movimiento físico:**  
  1. El concentrado seco se traslada por faja cerrada a la **Nave de Almacenamiento de Concentrados**.  
  2. Se despacha a granel en tolvas de camión herméticas o se envasa en sacas de alta resistencia (**Big Bags** de 1 a 2 toneladas).  
  3. Se carga en camiones o vagones de tren, se precintan y se transportan hacia el puerto o fundición de destino.

---

**3\. Puntos Críticos de Acoplamiento Físico con el Sistema de Software**  
Para el futuro diseño del software, este flujo físico impone reglas inquebrantables de la física que el código debe respetar:

1. **Principio de Continuidad y Acumulación:**  
   * La masa no desaparece entre la tolva y el filtro. Toda la roca seca que entró ($F$) debe estar en el concentrado ($C$), en las colas ($T$) o retenida dentro de los espesadores (\$\\Delta\\text{Inv}\$).  
2. **Tiempos de Residencia:**  
   * El mineral que ingresa por la báscula a las 08:00 hrs no sale como concentrado en el filtro a las 08:05 hrs. El material tarda varias horas en atravesar molienda, flotación y espesamiento. Por eso el balance metalúrgico se calcula por ventanas temporales consolidadas (turnos/días/meses).  
3. **Puntos de Medición de Pérdida Física:**  
   * Los relaves conducidos a la presa representan una masa que jamás volverá al proceso; cualquier metal fino que viaje allí constituye una pérdida económica irrecuperable.

# Diagramas de Canal o Responsabilidades (Swimlanes) 

## *Swimline 1\.  Recepción, Pesaje y Homogeneización Inicial de Mineral*

| \# | Elemento | Definición y especificación de ingeniería de software |
| :---- | :---- | :---- |
| 1 | **Identificación** | **SWL-01: Recepción, Pesaje y Homogeneización Inicial de Mineral.** Proceso crítico de trazabilidad inicial que vincula el ingreso físico del mineral con su pesaje oficial, muestreo, análisis de laboratorio y asignación a stockpile. |
| 2 | **Objetivo** | Controlar el ingreso físico de roca bruta, determinar de forma trazable y no manipulable el tonelaje húmedo y seco, tipificar las leyes químicas de cabeza y las impurezas críticas —As y Hg—, y asignar el mineral a pilas de acopio para garantizar la estabilidad de la alimentación a molienda y la integridad del balance metalúrgico. |
| 3 | **Alcance** | **Incluye:** PR-001 Recepción y control de acceso; PR-002 Pesaje vehicular de entrada y salida; PR-003 Muestreo automático, determinación de humedad y análisis de laboratorio; PR-004 Homogeneización y asignación a stockpiles. **Excluye:** PR-005 Molienda física, concentración, despacho, liquidación y etapas posteriores del proceso. |
| 4 | **Actores** | **Mina de Origen (EXT-01):** proveedor y conductor externo; presenta camión, guía de remisión, manifiesto y ley declarada. **Operador de Báscula (ACT-01):** ejecuta el control de acceso, registra pesajes y emite el tique oficial. **Químico / Laboratorista de Entrada (ACT-02):** recibe la muestra, determina humedad, ensaya y certifica resultados. **Operador de Patio / Stockpiles (ACT-03):** asigna ubicación provisional, apila el material y confirma la asignación definitiva. **Ingeniero Metalurgista (ACT-04):** autoriza cuarentena, mezcla o reclasificación por calidad. **Sistema Central (Software Core):** valida contratos, asigna identificadores, calcula TMH, TMS y metal contenido, controla invariantes, detecta excepciones y actualiza inventarios. |
| 5 | **Disparador** | Arribo físico de un camión minero cargado a la garita o báscula de entrada, con documentación de transporte y manifiesto de carga. |
| 6 | **Precondiciones** | Mina de origen registrada y habilitada en el catálogo maestro. Contrato comercial vigente y no suspendido. Tipo de mineral autorizado para recepción. Transportista y chofer habilitados. Báscula calibrada, con lectura a cero estable y comunicación activa con el sistema. Cortador automático de muestras operativo. Punto de descarga o stockpile temporal disponible. Catálogo vigente de métodos analíticos, límites de impurezas y tolerancias operativas. |
| 7 | **Flujo principal** | Validación de acceso → pesaje bruto de entrada → generación de lote temporal e información de ruta al conductor  → **recepción y habilitación física por el Operador de Patio** → descarga y muestreo automático → pesaje de tara vehicular en báscula de salida → cálculo del TMH → emisión del tique oficial → transferencia de muestra al laboratorio → determinación de humedad y cálculo del TMS → ensayo analítico → validación de resultados → emisión del certificado analítico → asignación definitiva o reclasificación del stockpile → actualización del inventario físico y químico. |
| 8 | **Decisiones** | ¿El contrato está activo y la mina está habilitada? ¿El tipo de mineral y el transportista están autorizados? ¿La báscula y el cortador están operativos? ¿La muestra está vinculada a un lote y pesaje válido? ¿La humedad está dentro del rango admisible? ¿Las leyes están dentro de rangos físicos y químicos? ¿Las impurezas As o Hg superan el umbral crítico? ¿El stockpile destino tiene capacidad disponible? ¿El lote requiere cuarentena, mezcla, rechazo o aceptación definitiva? |
| 9 | **Reglas de negocio** | **RN-01 Captura directa:** el peso vehicular debe adquirirse automáticamente desde la báscula por puerto serial, Ethernet u otro canal integrado; la digitación manual requiere privilegios especiales, justificación y auditoría. **RN-02 Invariante de masa:** TMH \= Peso bruto cargado \- Peso bruto vacío (tara vehicular); el peso bruto vacío debe ser mayor que cero y el TMH debe ser mayor que cero. **RN-03 Consistencia analítica:** las leyes de Cu y Zn deben estar dentro de los rangos físicos y químicos definidos en el catálogo del mineral; el Au debe expresarse en g/t; As y Hg deben expresarse en ppm o % según el contrato. **RN-04 Cálculo de peso seco:** TMS \= TMH × (1 \- Humedad / 100\). **RN-05 Contenido metálico:** Cu (t) \= TMS × (% Cu / 100\); Zn (t) \= TMS × (% Zn / 100\); Au (kg) \= TMS × (g/t Au / 1000\). **RN-06 Control de impurezas:** si el As o el Hg superan el límite contractual o ambiental, el lote no puede alimentarse directamente al molino; debe enviarse a cuarentena, mezcla controlada o reclamo. **RN-07 Control de duplicidad:** un camión no puede generar más de un lote activo para la misma guía de remisión y fecha de ingreso. **RN-08 Inmutabilidad del pesaje:** el tique oficial es inmutable después de su emisión; toda corrección requiere anulación justificada, aprobación autorizada y generación de un nuevo registro. **RN-09 Inmutabilidad del certificado:** un certificado certificado no puede modificarse; las correcciones requieren re-ensayo y emisión de una nueva versión trazable. **RN-10 Actualización condicionada:** el inventario físico y químico del stockpile solo puede actualizarse después de un certificado analítico válido o mediante una excepción aprobada. |
| 10 | **Excepciones** | **EXC-01 Camión retenido:** documentación ilegible, contrato suspendido, mina no autorizada o tipo de mineral no permitido. **EXC-02 Tara irregular o presuntamente adulterada:** desviación relevante frente al peso histórico del vehículo. **EXC-03 Muestra huérfana:** código de muestra sin vínculo válido con un lote o pesaje. **EXC-04 Muestra insuficiente, dañada o contaminada:** no apta para análisis confiable. **EXC-05 Humedad fuera de rango:** valor físico o contractualmente inválido. **EXC-06 Discrepancia crítica de ley:** diferencia relevante entre ley declarada y ley ensayada. **EXC-07 Exceso de impurezas:** As o Hg por encima del límite contractual, ambiental o operativo. **EXC-08 Stockpile sin capacidad o atoro en descarga:** no existe ubicación disponible para recibir el material. **EXC-09 Falla de integración:** pérdida de comunicación con báscula, cortador automático o sistema central. Cada excepción debe registrar detector, acción inmediata, responsable de resolución, evidencia y estado resultante. |
| 11 | **Datos** | **Capturados:** guía de remisión, manifiesto, contrato, placa, conductor, transportista, tipo de mineral, ley declarada, peso bruto cargado, peso bruto vacío, ID de báscula, fecha y hora de pesaje, ID de muestra, punto de muestreo, responsable de muestreo, precinto o sello, condición física de la muestra, humedad, coordenadas de apilamiento, ID de stockpile y observaciones. **Calculados:** TMH, TMS, contenido de Cu, Zn y Au, diferencia entre ley declarada y ley real, promedio ponderado de leyes del stockpile e inventario disponible. **Consultados:** contrato, catálogo de minas, límites de impurezas, capacidad de stockpiles, historial de tara vehicular y métodos analíticos vigentes. |
| 12 | **Evidencias** | Tique oficial de pesaje inmutable, con timestamp, identificación de báscula, operador y hash o firma digital. Registro de recepción con timestamp, usuario, vehículo y documento de transporte. Registro de cadena de custodia de la muestra. Certificado analítico firmado digitalmente por el Químico Jefe. Registro de asignación provisional y definitiva al stockpile. Registro de excepciones, acciones correctivas y aprobaciones. |
| 13 | **Estados** | **Ciclo de vida del lote:** RECIBIDO → PESADO → MUESTREADO → EN\_ANALISIS → CERTIFICADO → ASIGNADO\_STOCKPILE; rutas alternativas: RETENIDO, RECHAZADO, EN\_CUARENTENA, EN\_INVESTIGACION. **Ciclo de vida de la muestra:** RECIBIDA → EN\_PREPARACION → EN\_ANALISIS → VALIDADA → CERTIFICADA; rutas alternativas: RE\_ENSAYO, RECHAZADA, EN\_INVESTIGACION. **Ciclo de vida del pesaje:** EN\_PROCESO → REGISTRADO → CERTIFICADO → ANULADO. |
| 14 | **Traspasos de custodia** | **Mina → Garita/Báscula:** entrega del camión, manifiesto y custodia física del mineral. **Garita/Báscula → Patio:** Patio: creación del lote temporal en sistema, asignación de la ruta/tolva e **información de tránsito** al conductor. El traspaso físico ocurre cuando el Operador de Patio recibe el camión en la zona de tolvas y asume el control de la maniobra de descarga. **Muestreador → Laboratorio:** entrega de muestra compuesta precintada y cadena de custodia. **Laboratorio → Sistema Central:** certificado analítico y resultados certificados. **Sistema Central → Patio:** clasificación definitiva del lote y autorización de asignación. **Patio → Stockpile:** custodia física del material apilado. |
| 15 | **Aprobaciones** | **Autorización de ingreso vehicular:** Operador de Báscula, con validación automática del Sistema Central. ***Autorización de ingreso y enrutamiento**:* Operador de Báscula (con validación automática del Sistema Central de que hay capacidad). ***Habilitación física de descarga**:* Operador de Patio / Stockpiles, quien valida visualmente la posición del camión y el estado de la tolva asignada antes del vertido.  **Validación y congelamiento de resultados químicos:** Químico Jefe. **Reclasificación, levantamiento de cuarentena o autorización de mezcla:** Ingeniero Metalurgista. **Anulación o corrección de pesaje:** usuario autorizado con privilegios de auditoría, dejando evidencia del motivo y aprobación. |
| 16 | **Eventos emitidos** | **LoteRecepcionadoEvent:** se emite tras la validación de acceso, creación del lote temporal y habilitación de descarga; consumidores: patio, laboratorio y trazabilidad. **MuestraGeneradaEvent:** se emite al crear y vincular la muestra al lote; consumidores: laboratorio y trazabilidad. **PesajeOficialRegistradoEvent:** se emite tras el cálculo y persistencia del TMH; consumidores: inventario, trazabilidad y balance. **CertificadoAnaliticoEmitidoEvent:** se emite tras la certificación del ensayo; consumidores: stockpiles, balance, comercial y trazabilidad. **LoteCuarentenaEvent:** se emite cuando una regla de impurezas, humedad o calidad bloquea el lote; consumidores: patio, metalurgia y comercial. **StockpileActualizadoEvent:** se emite tras la asignación definitiva y actualización del inventario; consumidores: molienda, balance y planificación. **DescargaFisicaCompletadaEvent**: Este evento lo puede disparar el Operador de Patio (en su tablet o radio) o un sensor en la tolva, cambiando el estado del camión de "En tránsito interno" a "Descargado, en ruta a tara**"**  |
| 17 | **Criterio de cierre** | El flujo concluye exitosamente cuando el lote alcanza el estado ASIGNADO\_STOCKPILE, con TMH, humedad, TMS, leyes, impurezas, certificado analítico, contenido metálico e inventario físico y químico persistidos en el registro oficial. El flujo también puede cerrar de forma controlada en RETENIDO, RECHAZADO, EN\_CUARENTENA o EN\_INVESTIGACION, siempre con causa, responsable y evidencia registrada. |
| 18 | **Indicadores** | Tiempo de ciclo en báscula por camión; meta sugerida: menor a 15 minutos. Tiempo de respuesta analítica del laboratorio o *turnaround time*. Índice de discrepancia de ley: (Ley medida \- Ley declarada) / Ley declarada × 100. Frecuencia mensual de muestras huérfanas. Porcentaje de camiones retenidos o rechazados. Porcentaje de lotes en cuarentena por As o Hg. Número de re-ensayos requeridos. Desviación entre inventario teórico y material efectivamente apilado. Disponibilidad de básculas y cortador automático. |
| 19 | **Requisitos no funcionales** | **Disponibilidad:** la báscula y el cortador deben poder almacenar temporalmente lecturas ante fallos o latencia de comunicación con el sistema central. **Integridad:** los tiques y certificados deben contar con timestamp, hash o firma digital. **Seguridad:** solo roles autorizados pueden anular, corregir, liberar o reclasificar registros. **Trazabilidad:** cada creación, modificación, anulación o aprobación debe conservar usuario, fecha, hora, valor anterior, valor nuevo, motivo y aprobación. **Concurrencia:** el sistema debe impedir que dos operadores registren el mismo camión, generen el mismo lote o asignen el mismo stockpile simultáneamente. **Configurabilidad:** los límites de humedad, As, Hg, tolerancias de ley y reglas de mezcla deben ser parámetros configurables, no valores fijos en el código. |

Diagrama Swimline 1\.

![][image10]  
**Segregación de responsabilidades y frontera de custodia (*human-in-the-loop*):** El diagrama separa estrictamente al proveedor externo (`EXT-01`) de los controles internos de pesaje (`ACT-01`), patio (`ACT-03`), laboratorio (`ACT-02`) y metalurgia (`ACT-04`). El *Software Core* elimina el error o fraude humano capturando pesos directo de la báscula (`RN-01`) y validando invariantes (`RN-02` a `RN-07`), mientras los humanos conservan las compuertas físicas y legales: habilitación visual de descarga, firma del certificado químico y autorización de cuarentena por As/Hg.

**Ritmo transaccional con desacoplamiento asíncrono:** A diferencia de los flujos continuos de planta, SWL-01 opera **transacción por transacción (camión a camión)**. Su diseño desacopla el ciclo físico rápido (pesaje y descarga en menos de 15 min) del ciclo químico lento (ensayo de laboratorio) mediante lotes temporales y eventos de dominio (`PesajeOficialRegistradoEvent` vs. `CertificadoAnaliticoEmitidoEvent`). Así se evitan colas de camiones en garita sin violar la regla de que el inventario oficial del stockpile solo se actualiza tras la certificación analítica (`RN-10`).

**Integridad en el origen e inmutabilidad contable:** Al ser la puerta de entrada de todo el balance metalúrgico, cualquier dato adulterado aquí corrompe los diagramas posteriores. Por ello se modela con registros inmutables firmados (`RN-08`, `RN-09`), bloqueo de concurrencia para impedir lotes duplicados (`RN-07`) y almacenamiento temporal ante fallas de red con báscula o cortador (`EXC-09`).

##


## *Swimline 2\. Análisis de calidad y asignación de stockpile.* 

Ficha Técnica (SWL-02)

| Elemento | Especificación Técnica (SWL-02) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-02: Análisis de Calidad y Asignación a Stockpile** (PR-003, PR-004). Determinar la humedad, leyes de cabeza (Cu, Zn, Au) e impurezas críticas (As, Hg) de las muestras recepcionadas, certificar el tonelaje seco (TMS) y asignar definitivamente el lote al stockpile correspondiente o a cuarentena. *(Excluye pesaje vehicular en garita SWL-01 y alimentación a molienda SWL-03).* |
| **2\. Actores (Carriles)** | • **Químico / Laboratorista (ACT-02):** Recibe muestras precintadas, ejecuta ensayos de humedad y leyes, y firma el certificado analítico. • **Sistema Central (Software Core):** Valida vínculos de muestra, calcula TMS y metal fino, evalúa umbrales de impurezas y actualiza inventarios ponderados. • **Ingeniero Metalurgista (ACT-06):** Evalúa lotes fuera de especificación y autoriza cuarentena, mezcla controlada (*blending*) o reclasificación. • **Operador de Patio / Stockpiles (ACT-03):** Ejecuta el apilamiento o reubicación física del mineral y confirma la asignación definitiva en patio. |
| **3\. Disparador y Entradas** | **Disparador:** Eventos MuestraGeneradaEvent y PesajeOficialRegistradoEvent provenientes de SWL-01. **Entradas obligatorias:** Muestra compuesta precintada con cadena de custodia, tique oficial de TMH, ley declarada por mina y catálogo vigente de límites de impurezas y capacidad de stockpiles. |
| **4\. Reglas de Negocio** | • **RN-03 (Consistencia Analítica):** Leyes de Cu y Zn en %, Au en g/t, As y Hg en ppm o % dentro de rangos físicos válidos. • **RN-04 (Peso Seco):** \$\\text{TMS} \= \\text{TMH} \\times \\left(1 \- \\frac{\\%\\text{Humedad}}{100}\\right)\$. • **RN-05 (Contenido Metálico):** \$\\text{Cu (t)} \= \\text{TMS} \\times \\frac{\\%\\text{Cu}}{100}\$; \$\\text{Zn (t)} \= \\text{TMS} \\times \\frac{\\%\\text{Zn}}{100}\$; $Au(kg)=TMS\times \frac{g/tAu}{1000}$. • **RN-06 (Control de Impurezas):** Si As o Hg superan el límite contractual/operativo, el sistema bloquea el envío directo a molienda y deriva a cuarentena o mezcla. • **RN-09 (Inmutabilidad del Certificado):** Un certificado firmado no puede editarse; toda corrección exige re-ensayo y nueva versión trazable. • **RN-10 (Actualización Condicionada):** El inventario químico del stockpile solo se actualiza tras emitir un certificado válido o excepción aprobada. |
| **5\. Excepciones Críticas** | • **EXC-03 / EXC-04:** Muestra huérfana (sin lote/pesaje) o muestra dañada/insuficiente (exige remuestreo). • **EXC-05 / EXC-06:** Humedad fuera de rango admisible o discrepancia crítica entre ley declarada y ensayada. • **EXC-07:** Exceso de As o Hg sobre el umbral crítico (dispara bloqueo y revisión metalúrgica). • **EXC-08:** Stockpile destino sin capacidad disponible (exige reasignación). |
| **6\. Salidas y Cierre** | • **Evidencias:** Certificado analítico firmado digitalmente, registro de cadena de custodia y acta de asignación/cuarentena. • **Datos consolidados:** TMS, contenido metálico fino (Cu, Zn, Au) y ley promedio ponderada actualizada del stockpile. • **Cierre y Eventos:** Estado final ASIGNADO\_STOCKPILE (o cierre controlado en EN\_CUARENTENA / RECHAZADO). Emite CertificadoAnaliticoEmitidoEvent, LoteCuarentenaEvent (si aplica) y StockpileActualizadoEvent (hacia SWL-03). |
| **7\. Indicadores (KPIs)** | • Tiempo de respuesta analítica del laboratorio (*turnaround time*). • Porcentaje de lotes derivados a cuarentena por As o Hg. • Índice de discrepancia de ley: $\frac{Leymedida-Leydeclarada}{Leydeclarada}\times 100$. |

Diagrama SW-02: 

![][image11]

Fundamento Metodológico del Swimlane

* **Segregación y control (*human-in-the-loop*):** El *Software Core* automatiza el cálculo de masa seca (`RN-04`), metal contenido (`RN-05`) y detección de excesos de impurezas (`RN-06`), pero delega tres compuertas críticas a humanos: el Químico (`ACT-02`) certifica la validez analítica, el Metalurgista (`ACT-06`) decide el destino de lotes contaminados y el Operador de Patio (`ACT-03`) confirma la ubicación física real.  
* **Desacoplamiento asíncrono respecto a SWL-01:** Separar este proceso en su propio Swimlane responde a la diferencia de tiempos operativos: mientras el pesaje en garita toma minutos, el secado y ensayo químico toma horas. Al iniciarse por eventos (`MuestraGeneradaEvent`), el laboratorio procesa lotes de forma independiente sin frenar el flujo de camiones.  
* **Integridad química antes de entrar a planta:** La regla `RN-10` impide que mineral sin certificar contamine el inventario contable de los stockpiles. Al congelar el certificado (`RN-09`) y recalcular el promedio ponderado solo al cierre, se garantiza que la alimentación que luego tomará molienda (`SWL-03`) tenga trazabilidad exacta de leyes e impurezas.

## 

## 

## 

## *Swimline 3\. Stockpile y Alimentación de Molienda*

1\. Ficha Técnica (SWL-03)

| Elemento | Especificación Técnica (SWL-03) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-03: Gestión de Stockpiles, Blending y Alimentación a Molienda** (PR-005). Planificar la mezcla de mineral desde las pilas de acopio (*blending*), ejecutar el carguío hacia la tolva de gruesos, medir de forma continua el tonelaje alimentado en faja y consolidar la masa seca oficial de entrada (${F}_{TMS}$) y ley de cabeza ($f$). *(Excluye recepción/ensayo inicial SWL-01/SWL-02 y molienda/flotación SWL-04).* |
| **2\. Actores (Carriles)** | • **Ingeniero Metalurgista (ACT-06):** Define la receta de *blending* (proporciones por pila) para estabilizar la ley de cabeza y diluir impurezas. • **Operador de Patio / Stockpiles (ACT-03):** Ejecuta el acarreo y carguío físico desde las pilas asignadas hacia la tolva de alimentación. • **Operador de Planta (ACT-04):** Monitorea alimentadores, faja transportadora y tasa de tonelaje hacia el molino; interviene ante atoros. • **SCADA / Sistema Central (Core):** Integra lecturas continuas de balanza de faja (t/h), calcula ${F}_{TMH}$ y ${F}_{TMS}$, descuenta inventario de pilas y emite alertas de flujo. |
| **3\. Disparador y Entradas** | **Disparador:** Evento StockpileActualizadoEvent (SWL-02) o inicio de programa diario de alimentación a planta. **Entradas obligatorias:** Inventario físico y químico actualizado por stockpile (leyes ponderadas de Cu, Zn, Au, As, Hg y humedad), capacidad nominal del molino (t/h) y estado de calibración de balanza de faja. |
| **4\. Reglas de Negocio** | • **RN-11 (Ley Ponderada de Blending):** ${f}_{blend}=\frac{\sum\limits_{}^{}({M}_{i}\cdot {f}_{i})}{\sum\limits_{}^{}{M}_{i}}$, respetando el techo operativo de impurezas (As, Hg) antes de molienda. • **RN-12 (Totalización de Alimentación Seca):** ${F}_{TMH}=\int\limits_{}^{}Flujo(t)dt$ y \$F\_{\\text{TMS}} \= F\_{\\text{TMH}} \\times \\left(1 \- \\frac{\\%\\text{Humedad}}{100}\\right)\$. • **RN-13 (Descuento de Inventario):** Todo tonelaje registrado en balanza de faja descuenta automáticamente el saldo del stockpile origen bajo criterio promedio ponderado. • **RN-14 (Rango Operativo de Faja):** El flujo instantáneo (t/h) debe mantenerse dentro de la banda mínima/máxima del molino; caídas a cero por más de $N$ minutos disparan evento de parada. |
| **5\. Excepciones Críticas** | • **EXC-10:** Atoro en tolva o detención de faja transportadora (interrupción de alimentación). • **EXC-11:** Desviación de receta de *blending* o agotamiento prematuro de pila asignada (exige replanificación por ACT-06). • **EXC-12:** Pérdida de señal o descalibración crítica de la balanza de faja (obliga a registro de contingencia auditable). |
| **6\. Salidas y Cierre** | • **Evidencias:** Orden de *blending* ejecutada, registro histórico de totalizador de faja y reporte de consumo de stockpiles. • **Datos consolidados:** Tonelaje seco alimentado oficial (${F}_{TMS}$) y ley de cabeza ponderada ($f$) por turno. • **Cierre y Eventos:** Estado de orden ALIMENTACION\_CONSOLIDADA. Emite AlimentacionMoliendaRegistradaEvent (alimenta a SWL-04 y fija la variable $F$ para el balance en SWL-06). |
| **7\. Indicadores (KPIs)** | • Cumplimiento de tonelaje programado a molienda (meta: \$\\ge 95\\%\$). • Desviación entre ley de cabeza planificada (*blending*) vs. ley real alimentada. • Disponibilidad operativa de faja y balanza integradora (meta: \$\\ge 98\\%\$). |

Diagrama Sw-03

![][image12]

2\. Fundamento Metodológico del Swimlane:

* Transición de ritmo discreto a continuo: Este Swimlane es la bisagra arquitectónica de toda la planta. Conecta un inventario discreto por lotes y pilas (SWL-02) con un flujo continuo 24/7 medido en toneladas por hora (t/h) por la balanza de faja, preparando la entrada estable que requiere la molienda y flotación (SWL-04).  
    
* Segregación entre planificación, ejecución física y telemetría: El Metalurgista (ACT-06) fija la mezcla objetivo, Patio (ACT-03) mueve el material, Planta (ACT-04) resguarda la continuidad mecánica y el SCADA/Core totaliza el peso sin intervención manual para evitar sesgos en la variable $F$ (alimentación).  
    
* Trazabilidad directa hacia el Balance Metalúrgico: Al acoplar el descuento de stockpiles (RN-13) con la lectura certificada de la balanza de faja (RN-12), el sistema asegura que la masa seca ${F}_{TMS}$ y la ley $f$ emitidas en AlimentacionMoliendaRegistradaEvent sirvan como base inmutable de entrada para la ecuación \$F \= C \+ T \+ \\Delta\\text{Inv}\$ en SWL

##  

## 

## 

## Swimline 4\. Operación de Molienda, Acondicionamiento de Reactivos y Separación por Flotación (Procesos PR-005, PR-006 y PR-008) 

1\. Ficha Técnica (SWL-04)

| Elemento | Especificación Técnica (SWL-04) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-04: Conminución Fina, Dosificación Estequiométrica de Reactivos y Separación Trifásica por Flotación** (PR-005, PR-006, PR-008). Transformar la roca seca en pulpa mineral (*slurry*), asegurar la liberación del grano metálico mediante control granulométrico, dosificar reactivos según receta metalúrgica y gobernar la bifurcación física entre concentrado espumado y colas. *(Excluye espesamiento PR-007, control bihorario de colas PR-009 y balance PR-010).* |
| **2\. Actores (Carriles)** | • **Operador de Planta (ACT-04):** Monitorea molinos, ajusta bombas dosificadoras, gobierna celdas de flotación y autoriza paradas o *bypass*. • **Analista de Control de Calidad (ACT-05):** Muestrea la descarga de hidrociclones y certifica la curva granulométrica. • **Sistema Central / SCADA Core:** Lee telemetría de faja, calcula dosificación estequiométrica de reactivos y controla invariantes de flujo y pH. • **Ingeniero Metalurgista (ACT-06):** Define, ajusta y autoriza la receta operativa y los *setpoints* químicos. |
| **3\. Disparador y Entradas** | **Disparador:** Evento AlimentacionMoliendaRegistradaEvent (SWL-03) con caudal másico seco ($t/h$), tonelaje acumulado ($F$) y ley de cabeza ponderada ($f$). **Entradas obligatorias:** Faja en marcha, receta operativa vigente (RECETA-OPERATIVA-VIGENTE), stock mínimo de reactivos en tanques y compresores/celdas energizados. |
| **4\. Reglas de Negocio** | • **RN-07 (Invariante Hidrodinámica):** $PulpaTotal({m}^{3}/h)=MasaSecaAlimentada(F)+AguadeProcesoInyectada$. • **RN-08 (Liberación de Grano):** Mínimo \$80\\%\$ pasante malla $-200$ Tyler para autorizar flotación; prohíbe flotar mineral grueso sin liberar. • **RN-09 (Dosificación Proporcional):** $CaudalReactivo(kg/h)=\frac{{F}_{seco}(t/h)\times Setpoint(g/t)}{1000}$. • **RN-10 (Bifurcación de Masas):** La pulpa se divide estrictamente en dos corrientes físicas continuas: Concentrado Húmedo (${C}_{húmedo}$) y Colas (${T}_{húmedo}$). |
| **5\. Excepciones Críticas** | • **EXC-09:** Sobrecarga o atoro de molino (amperaje de motor sobre el límite crítico). • **EXC-10:** Desviación granulométrica crítica (mineral sobremolido o grano grueso sin liberar). • **EXC-11:** Desbalance de pH o falla en bombas dosificadoras de reactivos. • **EXC-12:** Colapso de espumas o arenado en celdas de flotación. |
| **6\. Salidas y Cierre** | • **Evidencias:** Registro telemétrico SCADA, ficha de ensayo granulométrico firmada y bitácora digital de consumos químicos. • **Datos consolidados:** Caudal (${m}^{3}/h$), densidad ($g/c{m}^{3}$), % sólidos, % \-m200, consumos acumulados de Cal/Xantato/Cianuro ($kg$) y *downtime log*. • **Cierre y Eventos:** Estado final FASES\_SEPARADAS (o CIRCUITO\_DEGRADADO / EMERGENCIA\_MOLIENDA). Emite PulpaAcondicionadaEvent, ConsumoReactivosRegistradoEvent y CorrientesSeparadasEvent (hacia SWL-05). |
| **7\. Indicadores (KPIs)** | • Cumplimiento granulométrico: % de muestras dentro del rango objetivo (\$\\pm 2\\%\$). • Consumo específico de reactivos ($g/t$ tratada frente a receta teórica). • Disponibilidad operativa del molino (% tiempo en marcha). |

##  ![][image13]

2\. Fundamento Metodológico del Swimlane

* **Segregación y control (human-in-the-loop):** El SCADA automatiza el cálculo proporcional de reactivos (`RN-09`) y vigila variables críticas (amperaje, pH, caudales), pero mantiene tres compuertas humanas claras: el Analista (`ACT-05`) valida la liberación física de malla, el Metalurgista (`ACT-06`) es el único autorizado a modificar setpoints de receta y el Operador (`ACT-04`) ejecuta maniobras de bypass o parada ante fallas mecánicas.  
* **Flujo continuo 24/7 con bifurcación física final:** Todo el proceso opera de forma continua y secuencial (molienda ➔ acondicionamiento ➔ flotación) hasta el punto de salida en celdas, donde la física del proceso obliga a modelar la división de la masa en dos corrientes simultáneas (`CorrientesSeparadasEvent`) que dispararán las ramas paralelas de SWL-05.  
* **Integridad de costos y trazabilidad química:** Congelar los consumos acumulados de cal, xantato y cianuro junto con el downtime log al cierre del turno impide desviaciones no explicadas en costos de insumos y garantiza que la calidad de la pulpa que entra a espesamiento y relaves esté respaldada por la ficha granulométrica.

## 

## *Swimline 5\.* Desaguado, Espesamiento, Control Bidiario de Colas y Cubicación de Inventario en Tránsito (PR-007, PR-009 y PR-013) 

1\. Ficha Técnica (SWL-05)

| Elemento | Especificación Técnica (SWL-05) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-05: Desaguado de Concentrado, Espesamiento, Control Bihorario de Colas y Cubicación de Inventario en Tránsito** (PR-007, PR-009, PR-013). Concentrar mecánicamente la pulpa valiosa recuperando agua de proceso, monitorear cada 2 horas las pérdidas de metal fino en relaves y cubicar el mineral retenido en espesadores (*hold-up*) para habilitar el balance metalúrgico. *(Excluye cierre de balance PR-010/PR-011 y almacén/despacho PR-014/PR-015).* |
| **2\. Actores (Carriles)** | • **Operador de Planta (ACT-04):** Monitorea torque de rastras, dosifica floculante, descarga pulpa espesada y autoriza purgas ante sobrecarga. • **Analista de Control de Calidad (ACT-05):** Muestrea colas cada 2 horas, ejecuta ensayos de descarte (% Cu, % Zn, g/t Au) y firma resultados. • **Sistema Central / SCADA Core:** Integra niveles de cama y densímetro nuclear, calcula *hold-up* y evalúa umbrales de torque y pérdidas. • **Ingeniero Metalurgista (ACT-06):** Define dosificación de floculante, valida leyes bihorarias de colas y certifica la cubicación de *hold-up* al corte de guardia. |
| **3\. Disparador y Entradas** | **Disparador:** Evento CorrientesSeparadasEvent (SWL-04) con caudal volumétrico y densidad de concentrado húmedo y colas. **Entradas obligatorias:** Rastras con sensor de torque calibrado, sistema de floculante operativo, aforador/cortador de relaves activo, densímetro nuclear y sensor de interfase en línea. |
| **4\. Reglas de Negocio** | • **RN-11 (Recuperación Hídrica):** $AguaRecuperada=CaudalEntradaPulpa-AguaenUnderflow$ (recirculada a molienda). • **RN-12 (Protección Mecánica):** Si el torque de rastra supera el \$80\\%\$, el sistema eleva automáticamente la rastra (*rake lift*) y detiene alimentación. • **RN-13 (Umbral de Pérdida en Relaves):** Si la ley en colas supera el *setpoint* (ej. \$\\text{Cu} \> 0.15\\%\$), se emite una Alerta Metalúrgica Crítica hacia flotación. • **RN-14 (Cálculo de *Hold-up*):** \$\\text{Masa Retenida (TMS)} \= V\_{\\text{cama}} \\times \\rho\_{\\text{pulpa}} \\times \\%\\text{Sólidos}\$. |
| **5\. Excepciones Críticas** | • **EXC-13:** Sobrecarga o enterramiento de rastras en espesador de concentrado. • **EXC-14:** Pérdida anómala de metal fino en colas (pico bihorario de ley de relave). • **EXC-15:** Turbidez excesiva en agua clarificada (*overflow* sucio con arrastre de finos). • **EXC-16:** Fallo en densímetro nuclear o atoro en bomba de descarga (*underflow*). |
| **6\. Salidas y Cierre** | • **Evidencias:** Registro bihorario de ensayos (ENSAYO-COLAS-YYYYMMDD-HH), Certificado de Cubicación (CUB-ESP-YYYYMMDD-GG) y curva histórica de torque/nivel en SCADA. • **Datos consolidados:** Leyes bihorarias de colas (% Cu, % Zn, g/t Au), % sólidos *underflow*, agua recuperada (${m}^{3}/h$) y $TM{S}_{hold-up}$. • **Cierre y Eventos:** Estado final INVENTARIO\_TRANSITO\_CUBICADO al corte de guardia. Emite LeyesColasRegistradasEvent, AguaRecuperadaActualizadaEvent (a PR-005) e InventarioTransitoCertificadoEvent (transmite \$\\Delta\\text{Inv}\$ a SWL-06). |
| **7\. Indicadores (KPIs)** | • Ley promedio ponderada de metal en colas del turno (meta: \$\< 0.12\\%\\text{ Cu}\$). • Eficiencia de recuperación de agua clara en rebose (%). • Densidad de pulpa bajo cono (*underflow*, meta: \$\\ge 62\\%\\text{ sólidos}\$). |

## ![][image14]

##  

##  

2\. Fundamento Metodológico del Swimlane

* **Segregación y control (*human-in-the-loop*):** El SCADA asume la protección mecánica en tiempo real (RN-12) y el cálculo geométrico del *hold-up* (RN-14), pero mantiene tres compuertas humanas obligatorias: el Operador (ACT-04) ejecuta purgas ante sobrecarga, el Analista (ACT-05) firma las leyes de descarte y el Metalurgista (ACT-06) certifica el inventario en tránsito al cierre de turno.  
    
* **Concurrencia real y combinación de ritmos (*Fork/Join* \+ *Loop*):** Es el único diagrama que modela dos ramas paralelas desde el inicio para reflejar la física de planta: la **Rama A** opera en flujo continuo 24/7 (espesamiento), mientras la **Rama B** encapsula un **ciclo repetitivo bihorario** (muestreo y ensayo de colas cada 2 horas). Ambas convergen obligatoriamente en un *Join* al corte de guardia para sincronizar el cierre.  
    
* **Integridad contable hacia el Balance Metalúrgico:** Al congelar tanto el vector de leyes de colas ($t$) como el tonelaje retenido en conos (\$\\Delta\\text{Inv}\_{\\text{espesadores}}\$) mediante InventarioTransitoCertificadoEvent, el sistema garantiza que el Motor de Balance (SWL-06) reciba variables auditadas y no registre como "pérdida" el mineral que aún sigue físicamente dentro de los espesadores.

## Swimlane 6 **Cierre de Balance Metalúrgico, Conciliación de Masas y Auditoría de Pérdidas (PR-010, PR-011 y PR-012)** . 

Ficha Técnica de Caracterización: Swimlane 6 

| Elemento | Especificación Técnica (SWL-06) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-06: Cierre Oficial del Balance Metalúrgico y Conciliación de Masas** (PR-010, PR-011, PR-012). Ejecutar el corte contable (diario/mensual), congelar lecturas históricas, conciliar masas de 2 y 3 productos, auditar discrepancias superiores al **2.0%** y emitir el Balance Metalúrgico Certificado. *(Excluye operaciones mecánicas previas y comercialización PR-014/PR-015).* |
| **2\. Actores (Carriles)** | • **Ing. Metalurgista (ACT-06):** Inicia el corte, selecciona el algoritmo de conciliación, audita pérdidas y valida el borrador. • **Sistema Central / Motor de Balance:** Congela el *snapshot* inmutable, resuelve ecuaciones de conservación y evalúa tolerancias. • **Jefe de Laboratorio (ACT-02):** Certifica la consistencia analítica y autoriza re-ensayos ante anomalías. • **Gerente de Operaciones (ACT-07):** Aprueba balances conformes, firma justificaciones de desvío y otorga la certificación final. |
| **3\. Disparador y Entradas** | **Disparador:** Hora oficial de corte de guardia (ej. 07:00 h) o evento InventarioTransitoCertificadoEvent (SWL-05). **Entradas obligatorias:** Alimentación seca totalizada ${F}_{TMS}$ (SWL-03), ensayos bihorarios de colas validados (SWL-05), acta de *hold-up* certificada (CUB-ESP-XXX) y tonelajes de concentrado seco registrados. |
| **4\. Reglas de Negocio** | • **RN-15 (Conservación de Masa)**: ![][image15] • **RN-16 (Fórmula Dos Productos):**  ![][image16] • **RN-17 (Inmutabilidad):** Tras el corte, todos los registros del periodo pasan a modo solo lectura (sin ediciones retroactivas). • **RN-18 (Umbral de Pérdida):** Todo desbalance mayor a **2.0%** bloquea la certificación y exige expediente de auditoría (PR-012). |
| **5\. Excepciones Críticas** | • **EXC-17:** Desbalance metalúrgico crítico (desviación mayor a **2.0%** por error de pesaje, merma o dilución). • **EXC-18:** Inconsistencia analítica (ley de concentrado menor que la de alimentación o discrepancia en re-ensayo). • **EXC-19:** Rechazo del balance por Gerencia de Operaciones debido a justificación insuficiente de pérdidas. |
| **6\. Salidas y Cierre** | • **Evidencias:** Acta Oficial (BAL-MET-YYYYMMDD), matriz de conciliación por mínimos cuadrados e informe técnico de pérdidas (si aplicó EXC-17). • **Datos consolidados:** Toneladas conciliadas ($F,C,T$), Metal Fino recuperado ($C\cdot c$), perdido en relaves ($T\cdot t$), % R y % pérdida no explicada. • **Cierre y Eventos:** Estado final BALANCE\_CERTIFICADO con firma digital de Gerencia. Emite BalanceMetalurgicoCertificadoEvent, ConcentradoLiberadoComercialEvent (hacia SWL-07) y AlertaDesbalanceCriticoEvent (si aplica). |
| **7\. Indicadores (KPIs)** | • Recuperación global de Cu, Zn y Au. • Pérdida no explicada: meta **menor a 1.0%**. • Tiempo de cierre contable tras fin de turno: meta **menor a 2 horas**. |

![][image17]  
SW-6 Explicación de los Procesos y su Fundamento Metodológico.

1. **Articulación de PR-010, PR-011 y PR-012:**  
   * **PR-010 (Cierre de Balance Metalúrgico Diario y Mensual):** Implementa el corte contable de la planta. Su función de ingeniería de software es generar un *snapshot* inmutable de todas las variables continuas y discretas generadas a lo largo de las 24 horas, impidiendo que cambios físicos en la planta alteren los registros ya procesados.  
   * **PR-011 (Algoritmos de Conciliación de Masas):** La realidad física de una planta minera siempre presenta pequeñas discrepancias inevitables derivadas del error instrumental de las básculas y la varianza analítica de los ensayos químicos. Este proceso aplica métodos estadísticos (como el algoritmo de mínimos cuadrados ponderados) para distribuir el error residual entre las corrientes, asegurando que la masa que entró sea idéntica a la masa que sale sin sesgar los resultados.  
   * **PR-012 (Control de Pérdidas No Explicadas):** Cuando el error no es un simple residuo estadístico sino una desviación mayor a la tolerancia (\$\> 1.5\\% \- 2\\%\$), el software impide el "cierre automático". Fuerza la apertura de un expediente de investigación donde el metalurgista y el gerente deben justificar si la masa faltante se debe a derrames físicos en canaletas, fallas de calibración o variaciones mineralógicas no detectadas.  
2. **Por qué este diagrama antecede al Swimlane Comercial (SWL-07):**  
   * El concentrado apilado en los almacenes no puede valorizarse ni despacharse a las fundiciones internacionales si la planta no ha certificado formalmente cuántas toneladas métricas secas de metal fino se produjeron y bajo qué recuperación. La emisión de `ConcentradoLiberadoComercialEvent` es la llave de paso indispensable para el **Swimlane 7: Conformación de Lotes, Despacho y Liquidación Comercial bajo Smelter Terms (PR-014 y PR-015)**

## Swimlane 7: Conformación de Lotes de Concentrado, Blending Virtual, Despacho y Liquidación Comercial bajo Smelter Terms (PR-014 y PR-015)  

SW-07 Ficha Técnica (SWL-07)

| Elemento | Especificación Técnica (SWL-07) |
| :---- | :---- |
| **1\. Identificación y Objetivo** | **SWL-07: Conformación de Lotes, Blending de Impurezas, Despacho y Liquidación Comercial** (PR-014, PR-015). Gestionar el concentrado seco en almacén, simular mezclas para diluir impurezas (As, Hg) bajo límites contractuales, ejecutar el pesaje de despacho y calcular la liquidación financiera neta bajo *Smelter Terms*. *(Excluye PR-010 a PR-013: operación de planta y balance de masa).* |
| **2\. Actores (Carriles)** | • **Responsable Comercial (ACT-08):** Diseña mezclas (*blending*), asigna contratos, emite órdenes de carga y aprueba la liquidación final. • **Analista de Calidad (ACT-05):** Muestrea pilas, certifica leyes finales y verifica humedad admisible (\$\\le 9\\%\$). • **Operador de Báscula (ACT-01):** Registra pesaje tara/bruto de camiones y emite tiques y guías de remisión. • **Motor de Liquidación y Despacho (Core):** Simula *blending*, calcula valor bruto, TC/RC y penalidades, y genera la pre-liquidación inmutable. • **Fundición / Comprador (EXT-02):** Recibe el lote, contrasta leyes de arbitraje y emite el *Final Settlement*. |
| **3\. Disparador y Entradas** | **Disparador:** Evento ConcentradoLiberadoComercialEvent proveniente de SWL-06. **Entradas obligatorias:** Lotes certificados en almacén (LOT-CON-YYYYMMDD-XXX) con humedad \$\< 9\\%\$, contrato comercial vigente y cotizaciones oficiales LME / LBMA. |
| **4\. Reglas de Negocio** | • **RN-19 (Metal Pagable):** $MetalPagable=TMS\times (Ley-DeducciónUnitaria)$. • **RN-20 (Valor Bruto):** $GrossValue=\sum\limits_{}^{}(MetalPagabl{e}_{i}\times CotizaciónLM{E}_{i})$. • **RN-21 (Maquilas TC/RC):** $DeducciónTC/RC=(TMS\times TC)+(MetalPagable\times RC)$ • **RN-22 (Penalidades As/Hg):** ![][image18] • **RN-23 (Valor Neto):** $NetPayable=GrossValue-TC/RC-Penalidades-Flete/Seguro$. |
| **5\. Excepciones Críticas** | • **EXC-20:** Rechazo por humedad \$\> 9\\%\$ (riesgo de licuefacción en transporte marítimo). • **EXC-21:** Bloqueo de embarque por As o Hg sobre el límite contractual de rechazo. • **EXC-22:** Discrepancia crítica entre peso despachado en planta y peso recibido en puerto. • **EXC-23:** Disputa analítica fuera del *splitting limit* (envío obligatorio a laboratorio dirimente internacional). |
| **6\. Salidas y Cierre** | • **Evidencias:** Lote consolidado (LOT-DESP-XXX), tiques inmutables de báscula, guía de remisión, certificado de embarque (SGS/Alex Stewart) y acta *Final Settlement*. • **Cierre y Eventos:** Estado final LIQUIDADO\_DEFINITIVAMENTE tras conciliación de leyes y acreditación bancaria. Emite LoteDespachadoEvent, LiquidacionProvisionalEmitidaEvent (anticipo 90%) y LiquidacionComercialCerradaEvent. |
| **7\. Indicadores (KPIs)** | • Margen neto por tonelada métrica seca (\$/TMS). • Impacto de penalidades por arsénico sobre el valor bruto (%). • Desviación de peso y ley entre planta y fundición de destino. |

![][image19]

SW-07 Explicación de los Procesos y su Fundamento Metodológico

* **Articulación de PR-014 y PR-015:**  
  * **PR-014 (Gestión de Lotes de Despacho y Blending Virtual):** El concentrado metálico no se despacha como un flujo indiferenciado. Se organiza en lotes estandarizados. Además, debido a la variabilidad geológica de la mina, existen pilas con concentraciones elevadas de contaminantes penalizables (como el arsénico o el mercurio) que superarían los límites de rechazo de la fundición si se enviaran solas. El software incorpora un módulo de **Blending Virtual / Físico**, que simula y optimiza matemáticamente la mezcla de lotes limpios con lotes de alta impureza, asegurando que el lote consolidado cumpla rigurosamente con los límites contractuales y minimice los castigos comerciales.  
  * **PR-015 (Valorización Comercial bajo Smelter Terms y Liquidación Final):** Representa el cierre de la cadena de valor económica. La venta de concentrado no opera a precio fijo de mostrador; se rige por contratos internacionales de maquila (Smelter Contracts). El sistema aplica fórmulas donde se descuenta el margen metalúrgico que la fundición pierde en sus hornos (deducciones unitarias), se descuenta el costo del servicio de fundición y refinación (**Treatment Charges / Refining Charges \- TC/RC**) y se aplican penalidades escalonadas por cada fracción porcentual de arsénico o mercurio detectada. Finalmente, modela el protocolo de resolución de discrepancias mediante límites de partición (splitting limits) o laboratorios de arbitraje dirimente internacional.  
  *   
* **Por qué este es el último Swimlane del sistema:**  
  * Con este diagrama se completa el ciclo de vida del mineral: desde el arribo físico de la roca bruta en el camión de la mina (SWL-01), pasando por su muestreo (SWL-02), homogeneización y molienda (SWL-03 y SWL-04), desaguado y control de relaves (SWL-05), conciliación de masas y certificación contable del balance (SWL-06), hasta la exportación y conversión en flujo financiero neto para la compañía (SWL-07).

## SW \- Resumen Consolidado del Sistema (7 Swimlanes) 

**7 diagramas de canal (swimlanes)**:

* **SWL-01:** Recepción, Pesaje y Control de Acceso de Camiones (PR-001, PR-002).  
* **SWL-02:** Muestreo Mecánico y Ensayos de Humedad / Leyes de Cabeza en Laboratorio (PR-003).  
* **SWL-03:** Homogeneización en Stockpiles y Alimentación Regulada a Molienda (PR-004, PR-005 parcial).  
* **SWL-04:** Conminución Fina, Dosificación de Reactivos y Separación por Flotación Espumante (PR-005, PR-008, PR-006).  
* **SWL-05:** Desaguado de Concentrado, Monitoreo Bidiario de Colas y Cubicación de Hold-up en Espesadores (PR-007, PR-009, PR-013).  
* **SWL-06:** Cierre del Balance Metalúrgico Oficial, Conciliación de Masas y Gestión de Pérdidas No Explicadas (PR-010, PR-011, PR-012).  
* **SWL-07:** Conformación de Lotes de Concentrado, Blending Virtual, Despacho y Liquidación bajo Smelter Terms (PR-014, PR-015).

Actividad 5\.

# Actividad 5: Identificación de Problemas, Necesidades, Objetivos e Indicadores de Éxito

### **1\. Enfoque Metodológico y Naturaleza del Sistema (Contexto para el Equipo)**

**Naturaleza de la solución (Enfoque MES):** El sistema a construir corresponde a un **MES (*Manufacturing Execution System*)** especializado para plantas concentradoras de mineral. Dentro de la pirámide de automatización industrial, este software se ubica en el **Nivel 3 (Supervisión y Ejecución de Operaciones)**: actúa como el puente integrador entre los equipos de campo y control automático (Nivel 1 y 2: básculas, sensores, PLC/SCADA y analizadores de laboratorio) y la gestión financiera/comercial (Nivel 4: ERP y contratos internacionales). Su propósito central no es reemplazar la maquinaria física, sino **resolver cómo se captura, valida, almacena, reconcilia y distribuye la información** entre las distintas áreas operativas.

**Criterio de redacción del diagnóstico (Escenario *As-Is*):** Al tratarse de un proyecto de desarrollo desde cero (*greenfield*) sin un cliente empresarial único asignado, la ingeniería de requisitos exige establecer una **línea base operativa (*estado As-Is*)** que represente cómo opera una planta concentradora sin un software MES integrado —apoyándose en planillas de Excel desconectadas, bitácoras en papel, radios y criterio individual de los operadores. Por rigor metodológico, los problemas se redactan en **tiempo presente y tono asertivo** (diagnóstico de consultoría) para construir un caso de negocio sólido que justifique técnicamente cada módulo del software, evitando formulaciones hipotéticas débiles.

### **2\. Paso 1: Identificación de Problemas del Proceso Actual (*As-Is*)**

#### **2.1 Problema Central Transversal (Nivel Macro)**

En una planta concentradora que opera sin una plataforma MES unificada, el problema principal no es la ausencia absoluta de datos, sino su **fragmentación en silos departamentales, alta latencia (*data lag*), duplicidad y vulnerabilidad al error humano**. La información viaja mucho más lento que el flujo físico de la roca y se degrada exactamente en las **fronteras entre procesos y actores** (Recepción $\rightarrow$ Laboratorio $\rightarrow$ Planta $\rightarrow$ Metalurgia $\rightarrow$ Comercial). Al depender de transcripciones manuales, hojas de cálculo con fórmulas no auditables y comunicaciones verbales entre turnos, reconstruir la historia de un lote exige recopilar registros área por área, haciendo inviable la trazabilidad confiable, la toma de decisiones oportuna y el cierre exacto del balance metalúrgico.

#### **2.2 Diagnóstico de Problemas por Subsistema y Procesos (Nivel Medio y Micro)**

#### **PROB-01 — Subsistema 1: Recepción y Laboratorio (PR-001, PR-002, PR-003)**

* #### **Actores Afectados: Operador de Báscula (ACT-01), Químico (ACT-02)**

* #### **Problema Detectado (Sin Software MES): Pérdida de trazabilidad inicial y "muestras huérfanas": El origen, pesaje bruto/tara y muestreo se registran manualmente en boletas físicas o planillas separadas, mientras el laboratorio entrega las leyes de cabeza horas después en PDF o correo.**

* #### **Fallas Identificadas (Criterios Act. 5): Tareas manuales, pérdida de trazabilidad, errores de transcripción y desconexión entre recepción y laboratorio.**

* #### **Consecuencia Operativa y Financiera: Se confunden etiquetas o frentes de origen, se arrastran errores al calcular Toneladas Métricas Secas (TMS) y el mineral ingresa al proceso antes de vincular su calidad real.**

#### **PROB-02 — Subsistema 1: Homogeneización (PR-004)**

* #### **Actores Afectados: Operador de Patio (ACT-03), Metalurgista (ACT-06)**

* #### **Problema Detectado (Sin Software MES): Stockpiles gestionados como "caja negra", *blending* subjetivo y *rehandling* sin control: Las pilas se manejan en Excel con un promedio global de ley y las mezclas se deciden por experiencia verbal, sin registrar movimientos intermedios.**

* #### **Fallas Identificadas (Criterios Act. 5): Duplicidad de registros, falta de control de movimientos e inventario desactualizado.**

* #### **Consecuencia Operativa y Financiera: Alimentación inestable en dureza, ley e impurezas (As, Hg); inventarios inflados por doble conteo en reprocesos (rehandling) y pérdida de recuperación en planta.**

#### **PROB-03 — Subsistema 2: Operación de Molienda y Flotación (PR-005, PR-006, PR-008)**

* #### **Actores Afectados: Operador de Planta (ACT-04), Analista de Calidad (ACT-05)**

* #### **Problema Detectado (Sin Software MES): Operación reactiva ("a ciegas") por latencia de datos: Sin integración con recepción, laboratorio ni telemetría, los operadores ajustan alimentación, agua, densidad, aire, pH y reactivos (cianuro, xantatos, cal) de forma reactiva o por observación visual de la espuma, recibiendo resultados de P80 y leyes horas después.**

* #### **Fallas Identificadas (Criterios Act. 5): Retraso de información (data lag), alta variabilidad entre turnos y falta de visibilidad entre etapas.**

* #### **Consecuencia Operativa y Financiera: Desestabilización de hidrociclones y celdas de flotación, sobreconsumo de energía y reactivos químicos, y pérdida irrecuperable de metal valioso en los relaves.**

#### **PROB-04 — Subsistema 2: Espesamiento y Control Bidiario (PR-007, PR-009)**

* #### **Actores Afectados: Operador de Planta (ACT-04), Analista de Calidad (ACT-05)**

* #### **Problema Detectado (Sin Software MES): Fatiga de registro manual ("data sucia") e inestabilidad en espesamiento/filtrado: El levantamiento manual cada 2 horas de caudales, densidades, granulometría y leyes en colas en bitácoras físicas genera omisiones, mientras el nivel de cama, floculante, claridad del *overflow* y humedad de torta se controlan sin alertas oportunas.**

* #### **Fallas Identificadas (Criterios Act. 5): Tareas manuales repetitivas, omisión de paradas o eventos ("huecos" de datos) y detección tardía de desviaciones.**

* #### **Consecuencia Operativa y Financiera: Agua recirculada contaminada con finos, tortas de concentrado fuera de especificación de humedad y datos operativos incompletos que invalidan el balance diario.**

#### **PROB-05 — Subsistema 3: Balance Metalúrgico (PR-010, PR-011, PR-012, PR-013)**

* #### **Actores Afectados: Ingeniero Metalurgista (ACT-06), Gerente de Operaciones (ACT-07)**

* #### **Problema Detectado (Sin Software MES): Descuadres de masa, "mineral fantasma" y ceguera del inventario en tránsito (WIP): Al cierre diario o mensual, consolidar hojas de cálculo de áreas separadas produce diferencias entre el metal teórico entrante y el recuperado, agravadas por no cuantificar el material retenido dentro de espesadores.**

* #### **Fallas Identificadas (Criterios Act. 5): Consulta manual en múltiples departamentos, errores de cálculo, fórmulas inconsistentes y retraso en informes de cierre.**

* #### **Consecuencia Operativa y Financiera: Balances negativos o fuera de tolerancia, días perdidos en reconciliaciones manuales y ocultamiento o detección tardía de pérdidas no explicadas de metal.**

#### **PROB-06 — Subsistema 4: Despacho y Comercialización (PR-014, PR-015)**

* #### **Actores Afectados: Responsable Comercial (ACT-08)**

* #### **Problema Detectado (Sin Software MES): Valorización inexacta bajo *smelter terms* y penalidades evitables: El armado de lotes exportables, el *blending* comercial y el cálculo de deducciones, maquilas (TC/RC) y multas por As/Hg se realizan manualmente en Excel sin enlace directo al inventario certificado ni al estado de cuarentena.**

* #### **Fallas Identificadas (Criterios Act. 5): Errores de cálculo financiero, falta de control de liberación de lotes y riesgo de "inventario fantasma".**

* #### **Consecuencia Operativa y Financiera: Fugas financieras por liquidaciones mal calculadas, multas costosas en fundiciones internacionales por lotes contaminados ("lotes hueso") y reclamos comerciales sin respaldo trazable.**

#### **PROB-07 — Transversal: Gestión Operacional y Turnos (PR-001 a PR-015)**

* #### **Actores Afectados: Todos los actores internos (ACT-01 a ACT-09)**

* #### **Problema Detectado (Sin Software MES): Pérdida de memoria operacional y ausencia de auditoría: El criterio técnico sobre comportamientos del mineral, ajustes realizados y cambios de turno queda en la cabeza de supervisores u hojas locales sin historial inmutable ni control de permisos.**

* #### **Fallas Identificadas (Criterios Act. 5): Falta de control y estandarización, pérdida de información al rotar personal y alteración de registros sin trazabilidad.**

* #### **Consecuencia Operativa y Financiera: Repetición de errores entre turnos, dependencia crítica de personas clave y vulnerabilidad en auditorías técnicas o contables.**

#### 

#### 

#### 

#### **3\. Paso 2: Definición de Necesidades del Negocio**

Las necesidades se redactan desde la perspectiva de las capacidades que requiere la organización para eliminar los puntos de dolor detectados, siguiendo la estructura formal de la metodología sin prescribir todavía la implementación técnica.

* **NEC-01 (Recepción y Laboratorio — vinculada a PROB-01):** El área de Recepción y Laboratorio necesita centralizar y vincular bajo un identificador único los registros de origen, pesaje de camiones y resultados analíticos de leyes de cabeza e impurezas, debido a la captura manual desarticulada y al desfase temporal entre báscula y laboratorio, lo que provoca pérdida de trazabilidad, muestras huérfanas y errores en la contabilización inicial del mineral.  
* **NEC-02 (Homogeneización y Patios — vinculada a PROB-02):** El área de Planificación y Patios necesita conocer en todo momento la composición, tonelaje, origen y movimientos internos de cada pila de acopio (*stockpile*) para planificar mezclas controladas, debido a que actualmente las pilas se administran con promedios estáticos en hojas de cálculo y sin registro de reprocesos (*rehandling*), lo que provoca alimentación inestable a la planta e inventarios inconsistentes.  
* **NEC-03 (Operación de Planta — vinculada a PROB-03):** El área de Operaciones de Planta necesita disponer de visibilidad oportuna sobre la calidad del mineral alimentado, los parámetros objetivo (*setpoints*) y el comportamiento de molienda, clasificación y flotación, debido a la latencia en la comunicación con laboratorio y a la operación reactiva basada únicamente en criterio individual, lo que provoca sobreconsumo de reactivos y energía así como pérdidas de recuperación metalúrgica.  
* **NEC-04 (Control de Procesos y Espesamiento — vinculada a PROB-04):** El área de Control de Procesos necesita consolidar de forma estandarizada, validada y puntual las variables operativas cada dos horas (caudales, granulometría, reactivos, leyes en colas y parámetros de espesamiento/filtrado), debido a la dependencia de bitácoras físicas propensas a omisiones y datos atípicos, lo que provoca detección tardía de fugas de metal a relaves y datos poco confiables para el cierre contable.  
* **NEC-05 (Balance y Contabilidad Metalúrgica — vinculada a PROB-05):** El área de Metalurgia necesita consolidar automáticamente los datos certificados de entrada, producción, relaves e inventarios en tránsito en espesadores para ejecutar cierres y reconciliaciones matemáticas auditables, debido a la fragmentación de planillas entre departamentos y a la falta de control del material retenido en equipos, lo que provoca retrasos en el cierre diario/mensual y discrepancias no explicadas de metal.  
* **NEC-06 (Comercialización y Despacho — vinculada a PROB-06):** El área Comercial necesita consultar únicamente inventarios de concentrado liberados por calidad, simular combinaciones de lotes (*blending* comercial) y calcular con exactitud el valor pagable bajo contratos mineros (*smelter terms*), debido al manejo manual de maquilas, deducciones y escalas de penalización en hojas de cálculo, lo que provoca errores de facturación, riesgo de despachar lotes no aptos y penalidades evitables por impurezas.  
* **NEC-07 (Gobierno de Datos y Gerencia — vinculada a PROB-07):** La Gerencia de Operaciones necesita garantizar una fuente única de verdad con trazabilidad histórica, reglas de validación, control de accesos y reportes estandarizados por turno, día y mes, debido a la dispersión de fórmulas individuales y la pérdida de conocimiento operativo entre cambios de guardia, lo que provoca demoras en la toma de decisiones estratégicas y falta de respaldo ante auditorías.

### **4\. Paso 3: Definición de Objetivos**

#### **4.1 Objetivo General**

Implementar un sistema de ejecución de manufactura (MES) centralizado que integre, valide y trace el flujo completo de información operativa, analítica y comercial de la planta concentradora —desde la recepción de mineral en báscula hasta la valorización de lotes exportables—, garantizando la conservación de masa, la reducción de la latencia en la toma de decisiones y la confiabilidad del balance metalúrgico diario y mensual.

#### **4.2 Objetivos Específicos**

* **OBJ-01 (Trazabilidad integral de entrada y stockpiles):** Asegurar la vinculación inequívoca entre origen minero, pesaje neto, ensayos de laboratorio y movimientos de *stockpiles* para eliminar las muestras huérfanas, controlar el *rehandling* y estabilizar la calidad del mineral alimentado al circuito.  
* **OBJ-02 (Visibilidad y estandarización operativa):** Centralizar y validar el registro sistemático de las variables de turno cada dos horas (molienda, flotación, reactivos, granulometría, leyes en colas y espesamiento) para reducir la variabilidad entre turnos y habilitar respuestas tempranas ante pérdidas de recuperación.  
* **OBJ-03 (Automatización y precisión del balance metalúrgico):** Estandarizar el cierre diario y mensual mediante algoritmos de reconciliación de masas (dos y tres productos) que incorporen la variación de inventarios en tránsito dentro de espesadores, agilizando el cierre contable y aislando de forma oportuna las pérdidas no explicadas.  
* **OBJ-04 (Exactitud financiera y cumplimiento comercial):** Garantizar que únicamente lotes certificados y liberados por calidad conformen los despachos comerciales, automatizando la evaluación de mezclas y el cálculo de valorizaciones bajo *smelter terms* (deducciones, TC/RC y penalidades por As/Hg).  
* **OBJ-05 (Integridad, auditoría y memoria operacional):** Establecer una base de datos única con inmutabilidad de cierres certificados, bitácoras de auditoría y reportes automatizados que eliminen la dependencia de planillas aisladas y preserven el conocimiento técnico entre turnos.

### **5\. Paso 4: Matriz de Trazabilidad e Indicadores de Éxito (KPIs)**

**KPI-01: Trazabilidad extremo a extremo de lotes**

* **ID Objetivo:** OBJ-01  
* **Necesidades Cubiertas:** NEC-01, NEC-02  
* **Subsistema / Procesos:** Subsistema 1 (PR-001 a PR-004)  
* **Fórmula / Criterio de Verificación:** (Lotes con origen, peso neto, ensayo y stockpile vinculados / Total lotes recibidos) × 100  
* **Meta de Éxito:** 100% de los lotes trazados sin muestras huérfanas.

**KPI-02: Tasa de error de registro en recepción e inventario**

* **ID Objetivo:** OBJ-01  
* **Necesidades Cubiertas:** NEC-01, NEC-02  
* **Subsistema / Procesos:** Subsistema 1 (PR-002, PR-004)  
* **Fórmula / Criterio de Verificación:** Porcentaje de tickets de báscula o movimientos de *stockpile* que requieren corrección manual posterior.  
* **Meta de Éxito:** Reducción ≥ 95% respecto al registro manual (\< 0.5% de incidencias).

**KPI-03: Cumplimiento y oportunidad de registros bidiarios**

* **ID Objetivo:** OBJ-02  
* **Necesidades Cubiertas:** NEC-03, NEC-04  
* **Subsistema / Procesos:** Subsistema 2 (PR-005 a PR-009)  
* **Fórmula / Criterio de Verificación:** (Registros operativos completos ingresados cada 2 h sin huecos / Registros esperados por turno) × 100  
* **Meta de Éxito:** ≥ 98% de completitud y disponibilidad inmediata en el mismo turno.

**KPI-04: Tiempo de detección de desviaciones operativas**

* **ID Objetivo:** OBJ-02  
* **Necesidades Cubiertas:** NEC-03, NEC-04  
* **Subsistema / Procesos:** Subsistema 2 (PR-005, PR-006, PR-009)  
* **Fórmula / Criterio de Verificación:** Tiempo transcurrido desde el registro de una ley de cola o P80 fuera de tolerancia hasta la emisión de la alerta al operador.  
* **Meta de Éxito:** Detección y alerta en tiempo real (\< 5 min tras el ingreso del dato).

**KPI-05: Tiempo de ejecución del cierre metalúrgico**

* **ID Objetivo:** OBJ-03  
* **Necesidades Cubiertas:** NEC-05  
* **Subsistema / Procesos:** Subsistema 3 (PR-010 a PR-013)  
* **Fórmula / Criterio de Verificación:** Tiempo transcurrido desde la certificación del último ensayo del período hasta la emisión del balance reconciliado.  
* **Meta de Éxito:** Reducción de días/horas manuales a menos de 15 minutos para cierre diario.

**KPI-06: Control de discrepancias y pérdidas no explicadas**

* **ID Objetivo:** OBJ-03  
* **Necesidades Cubiertas:** NEC-05  
* **Subsistema / Procesos:** Subsistema 3 (PR-011, PR-012, PR-013)  
* **Fórmula / Criterio de Verificación:** Desbalance residual tras reconciliación incluyendo ΔInv en espesadores, y porcentaje de alertas auditadas antes de aprobar el cierre.  
* **Meta de Éxito:** Discrepancia dentro del umbral (≤ 1.5% \- 2.0%) y 100% de excesos bloqueados para auditoría.

**KPI-07: Integridad y exactitud de liquidaciones comerciales**

* **ID Objetivo:** OBJ-04  
* **Necesidades Cubiertas:** NEC-06  
* **Subsistema / Procesos:** Subsistema 4 (PR-014, PR-015)  
* **Fórmula / Criterio de Verificación:** Porcentaje de despachos emitidos exclusivamente con lotes en estado LIBERADO\_PARA\_VENTA y sin errores de cálculo en *smelter terms*.  
* **Meta de Éxito:** 100% de cumplimiento (cero despachos en cuarentena y 0% de error aritmético en proformas).

**KPI-08: Disponibilidad de reportes estandarizados y auditoría**

* **ID Objetivo:** OBJ-05  
* **Necesidades Cubiertas:** NEC-07  
* **Subsistema / Procesos:** Transversal (PR-001 a PR-015)  
* **Fórmula / Criterio de Verificación:** Porcentaje de cierres, ajustes de inventario y certificados de laboratorio con registro inmutable de usuario, fecha y justificación.  
* **Meta de Éxito:** 100% de operaciones críticas auditables y generación automática de reportes de turno/día/mes.

# Actividad 6\.

Lo segundo es un detalle práctico muy importante que conviene alinear con lo que ya escribiste en actividades anteriores. En el perfil del Operador de Báscula habías establecido una restricción estricta de captura donde el operador no podía digitar el peso manualmente porque debía leerse directo del puerto serial RS-232 del hardware. Si en tu alcance decides no conectar hardware ni programar un simulador, necesitas aclarar en tus supuestos o reglas de interfaz que el sistema soporta la captura automatizada vía API/interfaz de hardware para entornos productivos, pero habilita el ingreso manual validado (o carga estructurada) como modo operativo cuando no hay instrumentación conectada. Así no te contradices con tu propia documentación ni te bloqueas al momento de demostrar la aplicación funcionando.

## **1\. Declaración de Frontera y Alcance**

* **Frontera del sistema (System Boundary):** El sistema se delimita estrictamente al Nivel 3 (MES \- Manufacturing Execution System) de la pirámide de automatización industrial. Su única responsabilidad es capturar, validar, procesar, conciliar, auditar y exponer la información operativa, analítica y comercial de la planta concentradora. Todo hardware de campo, control automático (Niveles 1 y 2), operación física de mina o planta, y gestión corporativa/contable (Nivel 4\) permanece fuera de la frontera del sistema.  
* **Alcance del proyecto (Project Scope):** El equipo se compromete a diseñar, construir y desplegar un software MES funcional con arquitectura lista para operación real en planta, cubriendo las capacidades derivadas de NEC-01 a NEC-07 sobre los procesos PR-001 a PR-015. Aunque el proyecto no contempla programar hardware industrial ni desarrollar simuladores o animaciones del proceso físico, el sistema sí incluirá las interfaces y contratos de entrada/salida (endpoints API y esquemas estructurados) preparados para recibir datos de una planta real cuando se integre con instrumentación de campo, manteniendo compatibilidad con carga manual validada.

**Nivel Industrial y Simulación**

* **Dentro del Alcance (In-Scope):** Capa de ejecución y supervisión (Nivel 3 MES): lógica de negocio, validaciones, trazabilidad, balance y valorización.  
* **Fuera del Alcance (Out-of-Scope):** Niveles 1 y 2 (Campo/Control): programación de PLCs (Ladder), configuración SCADA, drivers físicos de sensores/válvulas, así como simuladores de planta o animaciones 2D/3D del proceso físico.

**Entrada de Datos de Planta**

* **Dentro del Alcance (In-Scope):** Interfaces preparadas para ingesta externa (API/JSON) e interfaces web de captura validada para pesajes, leyes, variables cada 2 horas y niveles de espesadores.  
* **Fuera del Alcance (Out-of-Scope):** Integración física directa con hardware real (puerto serial RS-232 de básculas, flujómetros físicos, analizadores en línea o buses industriales Modbus/OPC).

**Recepción y Stockpiles**

* **Dentro del Alcance (In-Scope):** Gestión digital de lotes desde la llegada a tolvas (PR-001), cálculo de peso neto/TMS, saldos de stockpiles y registro de movimientos/rehandling.  
* **Fuera del Alcance (Out-of-Scope):** Operación de mina: geología, perforación, voladura, despacho de flotas en mina y control físico de cargadores o camiones.

**Laboratorio y Calidad**

* **Dentro del Alcance (In-Scope):** Vinculación de resultados químicos (Au, Cu, Zn, As, Hg, humedad, ${P}_{80}$), gestión de estados de lote (PENDIENTE\_LAB, CUARENTENA, LIBERADO) y trazabilidad de re-ensayos.  
* **Fuera del Alcance (Out-of-Scope):** Operación interna de laboratorio (LIMS): gestión de equipos analíticos, calibración de espectrómetros, protocolos químicos o inventario de reactivos de laboratorio.

**Operación de Planta**

* **Dentro del Alcance (In-Scope):** Registro estructurado cada 2 horas, publicación de setpoints, registro de horas de parada y alertas por desviación.  
* **Fuera del Alcance (Out-of-Scope):** Mantenimiento industrial (CMMS): órdenes de trabajo mecánicas, mantenimiento de molinos/camiones, gestión de repuestos o calibración física de básculas.

**Balance y Relaves**

* **Dentro del Alcance (In-Scope):** Motor matemático de balance y conciliación de masas (2 y 3 productos), cálculo de inventario en tránsito en espesadores, detección de pérdidas no explicadas y cierres diarios/mensuales auditados.  
* **Fuera del Alcance (Out-of-Scope):** Gestión geotécnica y ambiental: monitoreo físico de estabilidad de la presa de relaves, permisos ambientales, balance hídrico legal o control de vertimientos.

**Comercialización y Finanzas**

* **Dentro del Alcance (In-Scope):** Simulación de blending comercial con lotes liberados, parametrización de contratos (smelter terms) y cálculo del valor pagable (deducciones, TC/RC y penalidades).  
* **Fuera del Alcance (Out-of-Scope):** Nivel 4 (ERP/Finanzas) y Logística externa: facturación fiscal/tributaria, pagos bancarios, nómina/RRHH, rastreo GPS de transporte, aduanas, puertos y seguros marítimos.

## **Paso 3: Frontera de Interfaces y Sistemas Externos**

El diseño es agnóstico a la fuente del dato: el núcleo del MES procesa la misma estructura de información sin importar si el origen es un operador en pantalla o un sistema externo de planta.

**Básculas y Sensores / SCADA (Nivel 1-2)**

* **Dirección:** Entrada → MES  
* **Qué Cruza la Frontera (Contrato de Datos):** Peso bruto/tara, caudales de pulpa, dosificación de reactivos, granulometría, nivel de cama y densidad en espesadores.  
* **Implementación en Este Proyecto:** Preparado para planta real: endpoints API/JSON validados \+ formularios web para operación sin hardware físico conectado.

**Laboratorio / LIMS**

* **Dirección:** Bidireccional  
* **Qué Cruza la Frontera (Contrato de Datos):** Sale: ID de lote/muestra. Entra: leyes de cabeza/concentrado/colas, humedad, As/Hg y certificación.  
* **Implementación en Este Proyecto:** Pantalla dedicada para ACT-02/ACT-05 \+ endpoint/carga estructurada lista para enlazarse a un LIMS futuro.

**Automatización (n8n)**

* **Dirección:** MES → Salida  
* **Qué Cruza la Frontera (Contrato de Datos):** Eventos críticos (descuadre de balance fuera de tolerancia, ley de cola crítica, exceso de impurezas) y avisos de cierre.  
* **Implementación en Este Proyecto:** Integración activa incluida mediante webhooks hacia flujos n8n (alertas por correo / generación de reportes).

**Servicio de IA**

* **Dirección:** Bidireccional  
* **Qué Cruza la Frontera (Contrato de Datos):** Sale: contexto operativo/histórico estructurado. Entra: estimaciones o análisis de soporte a decisiones.  
* **Implementación en Este Proyecto:** Integración activa incluida vía API con registro de prompts y uso.

**ERP Corporativo / Finanzas (Nivel 4\)**

* **Dirección:** MES → Salida  
* **Qué Cruza la Frontera (Contrato de Datos):** Metal fino oficial producido (balance cerrado) y proformas de liquidación valorizadas.  
* **Implementación en Este Proyecto:** Exportación estructurada (PDF/CSV/JSON) y endpoint de consulta; sin conector propietario a SAP/Odoo.

**Fundiciones y Mercado (LME/LBMA)**

* **Dirección:** Bidireccional  
* **Qué Cruza la Frontera (Contrato de Datos):** Entra: términos contractuales (smelter terms) y precios base de metales. Sale: certificados de lote y proformas.  
* **Implementación en Este Proyecto:** Administración de contratos y precios dentro del sistema \+ exportación documental; sin intercambio EDI directo con fundiciones.

## **4.1 Restricciones del Proyecto (Versión actualizada para Actividad 6\)**

* **Restricciones tecnológicas (arquitectura exigida):**  
  * Frontend desarrollado con Next.js y Tailwind CSS.  
  * Backend implementado en Supabase o Node.js con base de datos relacional PostgreSQL.  
  * Automatización de flujos y alertas mediante n8n, control de versiones en GitHub y despliegue público en Vercel.  
  * Integración justificada de al menos una capacidad basada en IA dentro del flujo operativo o analítico.  
* **Invariantes físicas, metalúrgicas y contables:**  
  * **Base seca obligatoria:** Todo balance metalúrgico se ejecuta exclusivamente en Toneladas Métricas Secas (\$\\text{TMS} \= \\text{TMH} \\times (1 \- \\%H\_2O)\$), separando el agua añadida o retirada en molienda, flotación y espesamiento.  
  * **Conservación de masa total y por especie química:** El sistema debe garantizar $F=C+T+\Delta I$ para masa sólida total y $F\cdot {f}_{i}=C\cdot {c}_{i}+T\cdot {t}_{i}+\Delta {M}_{i}$ de forma independiente para cada metal valioso (Au, Cu, Zn) e impureza trazada, extendiéndose a dos concentrados (${C}_{1}$, ${C}_{2}$) en circuitos de tres productos.  
  * **Consistencia de leyes y cotas de recuperación:** En una separación física válida debe cumplirse la jerarquía $c>f>t\geq 0$; una vez considerada la variación de inventarios ($\Delta I$), toda recuperación real debe permanecer acotada en \$0\\% \\le R \\le 100\\%\$ y la razón de concentración en $K\geq 1$, bloqueando cualquier cierre que implique generación ficticia de metal.  
  * **Ponderación másica en mezclas:** Toda consolidación de leyes en stockpiles o blending comercial se calcula estrictamente como promedio ponderado por masa seca (TMS), nunca como promedio aritmético simple.  
  * **Límites gravimétricos y composicionales:** Se prohíben masas, caudales, leyes o humedades negativas, transacciones con tara mayor al peso bruto ($Bruto\geq Tara$), humedades \$\\ge 100\\%\$ y sumatorias de leyes químicas superiores al 100%.  
  * **Principio de continuidad y cierre secuencial:** Debido a los tiempos de residencia en planta, el balance solo se aplica sobre cortes temporales consolidados (turno, día, mes) que incorporen el inventario en tránsito en espesadores y stockpiles; además, se prohíbe cerrar un período con ensayos de laboratorio pendientes de certificación.  
  * **Límites de conciliación y acotación comercial:** Los algoritmos de reconciliación solo ajustan errores aleatorios dentro de la incertidumbre instrumental (sin ocultar pérdidas sistemáticas); en comercialización, el metal pagable siempre debe ser menor o igual al metal fino contenido (${M}_{pagable}\leq {M}_{contenido}$) y ningún lote en cuarentena o sin certificar puede asignarse a despacho.  
  * **Inmutabilidad y auditoría:** Todo cierre mensual certificado y auditado es inmutable; cualquier corrección posterior exige un ajuste trazable y el registro en AuditLog no puede ser eliminado por ningún usuario.  
* **Restricciones de seguridad y separación de autoridad (RBAC):** El acceso a módulos, aprobaciones y anulaciones se rige estrictamente por el modelo de 5 niveles de autoridad definido en la Actividad 2, bajo los principios de menor privilegio, no suplantación (no impersonation) y separación entre autoridad técnica (TI) y autoridad de negocio (operación, calidad, metalurgia y comercial).

## **4.2 Supuestos Operativos (Pendientes de Validación)**

**SUP-01**

* **Supuesto Adoptado:** Modo dual de captura en recepción y planta: En producción real el peso y la telemetría ingresan vía interfaz de hardware (sin digitación manual), pero en ausencia de instrumentación física el sistema habilita un modo de captura manual validada / carga vía API controlada por permisos del Administrador.  
* **Impacto en el Diseño:** Resuelve la contradicción entre la restricción de báscula (no teclear pesos) y la ausencia de hardware físico en el proyecto académico, manteniendo intactas las validaciones matemáticas (sin tara negativa ni valores fuera de rango).

**SUP-02**

* **Supuesto Adoptado:** Desfase temporal de laboratorio: El sistema opera de forma asíncrona, permitiendo registrar y almacenar mineral con estado PENDIENTE\_LAB hasta que el laboratorio certifique sus leyes horas después.  
* **Impacto en el Diseño:** Evita bloquear la recepción física mientras exige certificación obligatoria antes del cierre oficial del balance.

**SUP-03**

* **Supuesto Adoptado:** Configurabilidad metalúrgica y comercial: Circuitos de 2 o 3 productos (Au, Cu, Zn), umbrales de alerta por pérdidas no explicadas (referencia inicial: 2%), unidades (%, g/t, ppm), turnos y cláusulas smelter terms serán parametrizables y no valores fijos en código.  
* **Impacto en el Diseño:** Garantiza que el software sirva para distintas configuraciones de planta real sin rehacer el código.

**SUP-04**

* **Supuesto Adoptado:** Cubicación de espesadores: El inventario en tránsito (hold-up) en espesadores se calculará con un modelo volumétrico basado en parámetros medibles ingresados en el corte (nivel de cama, densidad y porcentaje de sólidos).  
* **Impacto en el Diseño:** Permite cuantificar \$\\Delta\\text{Inv}\$ sin requerir sensores especializados en tiempo real.

# Actividad 7\.

**Consideraciones de Diseño / Simplificaciones del Alcance**:

> *Simplificación de flota de transporte: en la versión inicial del sistema se asume que cada vehículo minero y chofer opera directamente bajo una mina proveedora. La modelación de empresas transportistas tercerizadas independientes se contempla como extensión futura sin alterar el flujo central de recepción ni el balance metalúrgico.*

> 

> *Simplificación de clasificación mineralógica y unidades: en la versión inicial cada tipo de mineral mantiene una asignación directa hacia su ruta dominante (óxidos superficiales a lixiviación y sulfuros profundos a flotación); el tratamiento de minerales mixtos o transicionales se resuelve clasificándolos en su ruta predominante y queda como posible extensión futura. Asimismo, la unidad base de cada elemento es inmutable una vez registrada operación histórica; cualquier equivalencia entre unidades (por ejemplo, `%` y `ppm` en contratos) se maneja por conversión en los módulos de cálculo o presentación.* 

![][image20]

# MODULO 0 Administración, Seguridad y Datos Maestros

## **Sub-bloque 0.1 — Identidad y Control de Acceso:** RF-001 y RF-002. 

### **RF-001 — Gestión de cuentas de usuario y asignación de rol único (RBAC)**

**ID:** RF-001

**Módulo:** 0 — Administración, Seguridad y Datos Maestros

**Tipo:** Funcional

**Descripción:** El sistema deberá permitir al Administrador del Sistema crear, consultar, modificar y desactivar (sin eliminación física) cuentas de usuario, asignando a cada cuenta un único rol activo del catálogo oficial del sistema (Operador de Báscula, Químico/Laboratorio, Operador de Planta, Analista de Calidad, Ingeniero Metalurgista, Gerente de Operaciones, Responsable Comercial o Administrador del Sistema). El sistema deberá validar la unicidad del identificador de usuario, impedir la asignación simultánea de múltiples roles a una misma cuenta y bloquear cualquier intento de otorgar permisos de operación de negocio (pesaje, certificación química, aprobación de balances o liberación comercial) al rol Administrador del Sistema.

**Fuente:** Documento base del proyecto, Matriz de Actores y Niveles de Autoridad (Actividad 2\) y Restricciones de Seguridad RBAC (Actividad 6).

**Justificación:** Responde a NEC-07 y contribuye a OBJ-05, garantizando el principio de menor privilegio, la separación entre autoridad técnica y autoridad de negocio, y la trazabilidad permanente de quién ejecuta cada operación en planta.

**Prioridad:** Alta (Must)

**Dependencias:** Se relaciona directamente con RF-002 (Autenticación y control de acceso por rol) y con el requisito de Bitácora de Auditoría Inmutable (AuditLog).

**Precondiciones:** El usuario que ejecuta la operación debe estar autenticado con el rol Administrador del Sistema en estado activo.

**Criterios de aceptación:**

* **Creación válida con rol único:** Dado un Administrador autenticado, cuando registra un nuevo usuario con identificador único y selecciona un rol válido (por ejemplo, Operador de Báscula), entonces el sistema crea la cuenta en estado activo con exactamente ese rol asignado.  
* **Validación de unicidad:** Dado un Administrador autenticado, cuando intenta registrar una cuenta con un identificador o correo ya existente, entonces el sistema rechaza la creación e informa el conflicto sin alterar registros previos.  
* **Restricción de rol único:** Dado un usuario existente, cuando el Administrador modifica su rol, el nuevo rol reemplaza al anterior de modo que ninguna cuenta posea más de un rol activo de forma simultánea.  
* **Desactivación sin pérdida histórica:** Dado un usuario con operaciones registradas previamente, cuando el Administrador desactiva su cuenta, entonces el usuario pierde acceso inmediato al sistema pero todos sus registros históricos y trazas de auditoría permanecen intactos.  
* **Bloqueo de separación de autoridad:** Dado un Administrador autenticado, cuando intenta asignar permisos transaccionales o de aprobación de negocio a una cuenta con rol Administrador del Sistema, entonces el sistema bloquea la acción.

**Verificación:** Prueba funcional (casos de prueba positivos y negativos sobre creación, duplicidad, cambio de rol único, desactivación y bloqueo de permisos prohibidos).

**Estado:** Validado

### **RF-002 — Autenticación de usuarios y control de acceso basado en rol (RBAC)**

**ID:** RF-002

**Módulo:** 0 — Administración, Seguridad y Datos Maestros

**Tipo:** Funcional

**Nombre:** Autenticación de usuarios y control de acceso basado en rol (RBAC)

**Descripción:** El sistema deberá exigir a todo usuario autenticarse mediante credenciales válidas (identificador de usuario y contraseña) asociadas a una cuenta en estado activo antes de acceder a cualquier funcionalidad operativa, gerencial o administrativa, y permitir el cierre explícito de la sesión. Una vez autenticado, el sistema deberá aplicar estrictamente la matriz de permisos correspondiente al rol único del usuario (Operador de Báscula, Químico/Laboratorio, Operador de Planta, Analista de Calidad, Ingeniero Metalurgista, Gerente de Operaciones, Responsable Comercial o Administrador del Sistema) conforme a los cinco niveles de autoridad definidos, habilitando únicamente las vistas y operaciones autorizadas para dicho rol y rechazando tanto en la interfaz como en el procesamiento interno cualquier intento de ejecutar acciones no permitidas. Ante un número máximo configurable de intentos fallidos consecutivos de inicio de sesión, el sistema deberá bloquear temporalmente el acceso de la cuenta e informar al usuario.

libro.pdf+ 1

**Fuente:** Matriz de Actores y Niveles de Autoridad (Actividad 2), Restricciones de Seguridad RBAC (Actividad 6\) y lineamientos de control de acceso del libro de referencia (Pressman).

libro.pdf+ 1

**Justificación:** Responde a NEC-07 y contribuye a OBJ-05, haciendo cumplir en tiempo de ejecución el principio de menor privilegio, la defensa a profundidad, la separación de funciones entre áreas de la planta (incluyendo la autoridad ejecutiva del Gerente de Operaciones para cierres y *overrides*) y la prohibición de suplantación de autoridad de negocio por parte del Administrador.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Prioridad:** Alta (`Must`)

**Dependencias:** Depende directamente de RF-001 (Gestión de cuentas de usuario y asignación de rol único) y se relaciona con el requisito de Bitácora de Auditoría Inmutable (`AuditLog`) para registrar accesos fallidos, bloqueos y denegaciones de permiso.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Precondiciones:** Debe existir previamente una cuenta de usuario creada en estado activo con un rol único válido asignado (RF-001) y un umbral configurado de intentos fallidos permitidos.

libro.pdf

**Criterios de aceptación:**

* **Acceso válido con carga de permisos:** Dado un usuario con cuenta activa y rol único asignado (por ejemplo, `Operador de Báscula` o `Gerente de Operaciones`), cuando ingresa sus credenciales correctas, entonces el sistema inicia la sesión y habilita únicamente las funciones y consultas permitidas para ese rol.  
* **Rechazo de credenciales inválidas o cuenta inactiva:** Dado un intento de ingreso con contraseña incorrecta o con una cuenta desactivada por el Administrador, cuando el usuario solicita iniciar sesión, entonces el sistema deniega el acceso con un mensaje claro sin revelar información sensible de la cuenta.  
* **Bloqueo temporal por intentos fallidos:** Dado un usuario que supera el límite configurado de intentos fallidos consecutivos (valor base sugerido: 5 intentos), cuando intenta autenticarse nuevamente, entonces el sistema bloquea temporalmente el acceso durante el tiempo parametrizado y registra el evento.  
* **Aplicación estricta de límites de autoridad (defensa a profundidad):** Dado un usuario autenticado, cuando intenta ejecutar una operación fuera de su rol —por ejemplo, un `Operador de Báscula` intentando editar un contrato, un `Responsable Comercial` intentando liberar un lote en cuarentena, un `Ingeniero Metalurgista` intentando registrar un pesaje de báscula o alterar una ley química certificada, o un `Administrador del Sistema` intentando aprobar un balance o certificar un ensayo—, entonces el sistema rechaza la operación y conserva intactos los datos.  
* **Cierre de sesión:** Dado un usuario autenticado, cuando ejecuta la acción de cerrar sesión, entonces el sistema invalida su sesión activa e impide continuar accediendo a funciones protegidas sin una nueva autenticación.  
   libro.pdf+ 1

**Verificación:** Prueba funcional y de seguridad (casos de prueba de inicio y cierre de sesión, cuenta desactivada, bloqueo por intentos fallidos y matriz de pruebas negativas de autorización para cada uno de los ocho roles activos).

libro.pdf

**Estado:** Validado

# Capacidad / Sub-bloque 0.2 — Administración de Datos Maestros de Planta (RF-003 a RF-005)

* **Propósito conjunto:** Establecer y mantener la fuente única de verdad (*Master Data*) que habilita la operación segura y trazable de toda la planta concentradora (proveedores y flota, caracterización metalúrgica-química e infraestructura física), garantizando integridad referencial y protección histórica en todos los subsistemas operativos.  
* **Objetivo y necesidad compartida:** Responde a **NEC-07** y habilita transversalmente a **OBJ-01, OBJ-02, OBJ-03, OBJ-04 y OBJ-05**.  
* **Requisitos integrantes:**  
  * **RF-003:** Proveedores mineros y flota autorizada.  
  * **RF-004:** Elementos químicos, tipos de mineral y reactivos.  
  * **RF-005:** Infraestructura física de almacenamiento y retención.

### **RF-003 — Administración del catálogo maestro de proveedores mineros y flota autorizada**

**ID: RF-003**

**Módulo: 0 — Administración, Seguridad y Datos Maestros (Submódulo: Proveedores y Flota)**

**Tipo: Funcional**

**Nombre: Administración del catálogo maestro de proveedores mineros y flota autorizada**

**Descripción: El sistema deberá permitir al Administrador del Sistema crear, consultar, actualizar y cambiar el estado operativo (ACTIVO, INACTIVO o SUSPENDIDO) de las entidades maestras que identifican el origen del mineral y la flota autorizada para ingresar a la planta, estructuradas en tres registros interrelacionados:**

* **Minas proveedoras: código identificador único, nombre o razón social, identificación de yacimiento o concesión y estado operativo.**  
* **Choferes autorizados: documento de identidad único, nombre completo, mina proveedora a la que pertenece y estado operativo.**  
* **Vehículos mineros (camiones): matrícula o placa única, mina proveedora asociada, capacidad máxima legal de carga en toneladas, tara histórica de referencia en toneladas (utilizada como línea base de control antifraude en báscula) y estado operativo.**

**El sistema deberá exigir que cada chofer y cada vehículo quede vinculado a una mina proveedora previamente registrada en estado ACTIVO, validar la unicidad de todos los identificadores clave (códigos de mina, documentos de identidad y matrículas) y comprobar que la capacidad máxima de carga y la tara histórica de referencia sean valores numéricos estrictamente mayores a cero. Cuando alguna de estas entidades posea contratos o transacciones operativas históricas asociadas, el sistema deberá prohibir su eliminación física y permitir únicamente su desactivación o suspensión lógica, impidiendo su selección en nuevas operaciones mientras preserva la integridad del historial.**

**Fuente: Perfil de Actor: Administrador del Sistema (Actividad 2), Perfil de Operador de Báscula, Swimlane 1 (Precondiciones y Excepciones EXC-01 y EXC-02) y Glosario Ubicuo (TERM-047 y TERM-048).**

**Justificación: Responde a NEC-07 y habilita directamente a NEC-01 (OBJ-01), estableciendo una fuente única y controlada de minas y flota que impide el ingreso de camiones o proveedores no autorizados, estandariza los identificadores desde el origen y provee la tara histórica de referencia necesaria para detectar presuntas adulteraciones en báscula.**

**Prioridad: Alta (Must)**

**Dependencias: Depende de RF-002 (autenticación con rol Administrador del Sistema) y se relaciona con el requisito de Bitácora de Auditoría Inmutable (AuditLog). Actúa como precondición directa para el registro de contratos de suministro (Responsable Comercial) y para el control de acceso y pesaje vehicular (Operador de Báscula).**

**Precondiciones: El usuario debe estar autenticado con una cuenta activa cuyo rol único sea Administrador del Sistema. Para registrar un chofer o un vehículo minero, la mina proveedora correspondiente debe existir previamente en el sistema en estado ACTIVO.**

**Criterios de aceptación:**

* **Registro válido de entidades relacionadas: Dado un Administrador autenticado, cuando registra una mina proveedora en estado ACTIVO y luego vincula a ella un chofer y un vehículo (con matrícula única, capacidad máxima y tara histórica positivas), entonces el sistema almacena los registros y los habilita inmediatamente para consulta y selección en los módulos de Contratos y Báscula.**  
* **Validación de integridad relacional y unicidad: Dado un Administrador autenticado, cuando intenta registrar un código de mina, documento de chofer o matrícula vehicular ya existente, o intenta asociar un chofer o vehículo a una mina inexistente o inactiva, entonces el sistema rechaza la operación indicando el motivo exacto.**  
* **Validación de parámetros gravimétricos de vehículos: Dado un Administrador autenticado, cuando intenta registrar o modificar un vehículo con capacidad máxima de carga o tara histórica de referencia menor o igual a cero, entonces el sistema rechaza el guardado y solicita valores físicamente válidos.**  
* **Protección histórica ante borrado físico: Dado una mina, chofer o vehículo que ya participa en contratos o pesajes registrados, cuando el Administrador intenta eliminarlo físicamente, entonces el sistema bloquea la eliminación y solo permite cambiar su estado a INACTIVO o SUSPENDIDO.**  
* **Bloqueo en operaciones nuevas tras suspensión: Dado una mina, chofer o vehículo marcado como SUSPENDIDO o INACTIVO, cuando el Operador de Báscula intenta iniciar una nueva recepción con esa entidad, entonces el sistema impide su selección manteniendo visibles y consultables todas sus operaciones históricas.**

**Verificación: Prueba funcional (casos de prueba de creación encadenada mina/chofer/vehículo, validación de claves duplicadas, rechazo de taras o capacidades inválidas, bloqueo de eliminación física con historial y verificación de bloqueo de entidades suspendidas en báscula).**

**Estado: Validado**

### **RF-004 — Administración del catálogo maestro de elementos químicos, tipos de mineral y reactivos**

**ID:** RF-004

**Módulo** 0 — Administración, Seguridad y Datos Maestros (Submódulo: Catálogo Metalúrgico y Químico)

**Tipo:** Funcional

**Nombre:** Administración del catálogo maestro de elementos químicos, tipos de mineral y reactivos

**Descripción:** El sistema deberá permitir al Administrador del Sistema crear, consultar, actualizar y cambiar el estado operativo (ACTIVO o INACTIVO) de las entidades maestras que definen la caracterización química y metalúrgica del proceso, estructuradas en tres registros interrelacionados:

* **Elementos químicos trazados:** símbolo químico único (por ejemplo, Au, Cu, Zn, As, Hg), nombre, clasificación (METAL\_VALIOSO o IMPUREZA\_PENALIZABLE), unidad base oficial de almacenamiento (%, g/t o ppm), rango físico de validez analítica (límite mínimo mayor o igual a cero y límite máximo físicamente plausible para prevenir errores de transcripción) y estado operativo.  
* **Tipos de mineral:** código identificador único, nombre o descripción, clasificación geológica de origen (SUPERFICIAL\_OXIDOS o PROFUNDA\_SULFUROS) con asignación directa a su ruta tecnológica de procesamiento (LIXIVIACION para óxidos superficiales y FLOTACION para sulfuros profundos), lista de elementos químicos trazados aplicables (vinculados al catálogo de elementos activos) y estado operativo.  
* **Reactivos químicos autorizados:** código identificador único, nombre del reactivo (por ejemplo, cianuro, xantatos, cal, floculante), etapa o circuito aplicable (LIXIVIACION, FLOTACION, REGULACION\_PH o ESPESAMIENTO), unidad base oficial de dosificación (g/t, kg/h o L/min), límite físico máximo admisible de registro por intervalo operativo y estado operativo.

El sistema deberá validar la unicidad de los códigos y símbolos químicos, comprobar la coherencia matemática de los límites físicos (mínimo mayor o igual a cero, máximo estrictamente mayor que el mínimo y porcentajes acotados hasta el \$100\\%\$) y exigir que todo tipo de mineral se vincule únicamente a elementos químicos activos. Cuando un elemento químico, tipo de mineral o reactivo posea ensayos, dosificaciones, lotes, balances o contratos registrados, el sistema deberá prohibir tanto su eliminación física como la modificación de su unidad base de almacenamiento, permitiendo únicamente su desactivación lógica (INACTIVO).

**Fuente:** Documento base del proyecto, Ambigüedades AMB-003, AMB-006 y DOC-039, Supuestos SUP-02 y SUP-03 (Actividad 6), flujo metalúrgico de separación óxidos/sulfuros, Glosario Ubicuo (GLO-003, GLO-004 y GLO-008) y Perfiles de Laboratorio y Operador de Planta.

**Justificación:** Responde a NEC-07 y habilita directamente a NEC-01, NEC-03, NEC-04, NEC-05 y NEC-06 (OBJ-01 a OBJ-05), asegurando configurabilidad sin modificar código, estandarización estricta de unidades químicas para proteger la exactitud del balance metalúrgico, enrutamiento claro entre lixiviación y flotación, y validaciones físicas tempranas contra errores de digitación en laboratorio y planta.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002 (autenticación con rol Administrador del Sistema) y se relaciona con el requisito de Bitácora de Auditoría Inmutable (AuditLog). Actúa como precondición directa para la creación de contratos de suministro y venta, el enrutamiento en báscula, el registro de ensayos químicos, la dosificación de reactivos en turno y los cálculos del balance metalúrgico.

**Precondiciones:** El usuario debe estar autenticado con una cuenta activa cuyo rol único sea Administrador del Sistema. Para registrar un tipo de mineral, los elementos químicos que se le asocien deben existir previamente en estado ACTIVO.

**Criterios de aceptación:**

* **Registro válido y estandarización de unidades:** Dado un Administrador autenticado, cuando registra un elemento químico (por ejemplo, Au como METAL\_VALIOSO en g/t o As como IMPUREZA\_PENALIZABLE en ppm) con un rango físico válido, un tipo de mineral clasificado como PROFUNDA\_SULFUROS con ruta directa FLOTACION vinculado a elementos activos, y un reactivo químico con su unidad y tope físico, entonces el sistema almacena los registros en estado ACTIVO y los pone a disposición inmediata de los módulos consumidores.  
* **Validación de unicidad y límites físicos:** Dado un Administrador autenticado, cuando intenta registrar un símbolo químico o código duplicado, un límite negativo, un límite máximo menor o igual al mínimo, o un porcentaje superior al \$100\\%\$, entonces el sistema rechaza la operación indicando el error específico.  
* **Inmutabilidad de unidad base y protección histórica:** Dado un elemento químico o reactivo que ya posee ensayos de laboratorio, registros operativos o balances asociados, cuando el Administrador intenta cambiar su unidad base oficial o eliminarlo físicamente, entonces el sistema bloquea la acción para evitar corrupción de cálculos históricos, permitiendo únicamente cambiar su estado a INACTIVO.  
* **Bloqueo de selección de registros inactivos:** Dado un tipo de mineral, elemento químico o reactivo marcado como INACTIVO, cuando un operador intenta seleccionarlo en una nueva recepción, ensayo o registro de turno, entonces el sistema impide su uso preservando intacta su consulta en el historial.  
* **Respeto de frontera de autoridad:** Dado un usuario con cualquier rol distinto a Administrador del Sistema, cuando accede a este catálogo, entonces solo puede consultarlo según su módulo y el sistema rechaza cualquier intento de alta, edición o inactivación.

**Verificación:** Prueba funcional (casos de prueba de alta encadenada de elementos, minerales y reactivos; validación de duplicados y rangos físicos inválidos; bloqueo de cambio de unidad base y de borrado físico cuando existe historial; verificación de inactivación y pruebas negativas de autorización).

**Estado:** Validado

### **RF-005 — Administración del catálogo maestro de infraestructura física de almacenamiento y retención**

**ID:** RF-005

**Módulo** 0 — Administración, Seguridad y Datos Maestros (Submódulo: Infraestructura Física de Planta)

**Tipo:** Funcional

**Nombre:** Administración del catálogo maestro de infraestructura física de almacenamiento y retención

**Descripción:** El sistema deberá permitir al Administrador del Sistema crear, consultar, actualizar y gestionar el estado operativo (ACTIVO, EN\_MANTENIMIENTO o INACTIVO) de las unidades físicas de la planta que almacenan o retienen masa mineral medible en proceso, estructuradas en cuatro registros especializados:

* **Tolvas de mineral:** código identificador único, nombre o ubicación, categoría (GRUESOS o FINOS), ruta tecnológica compatible (LIXIVIACION o FLOTACION), capacidad máxima operativa en toneladas (TMH/TMS) y estado operativo.  
* **Pilas de homogeneización (*stockpiles*):** código identificador único, nombre o zona en patio, ruta tecnológica compatible (LIXIVIACION para óxidos superficiales o FLOTACION para sulfuros profundos), capacidad máxima en Toneladas Métricas Secas (TMS) y estado operativo.  
* **Espesadores (*thickeners*):** código identificador único, nombre, corriente o circuito asignado (CONCENTRADO o RELAVES), parámetros geométricos reales para la cubicación volumétrica exacta del inventario en tránsito (diámetro interno en metros, altura de sección cilíndrica en metros y altura del cono inferior en metros), límite físico máximo de altura de cama de sólidos (en metros), torque máximo de seguridad del rastrillo (en porcentaje) y estado operativo.  
* **Almacenes de concentrado seco:** código identificador único, nombre o bodega, metal principal o tipo de concentrado almacenado (vinculado a elementos valiosos activos del catálogo metalúrgico), capacidad máxima en TMS y estado operativo.

El sistema deberá validar la unicidad de los códigos de instalación, comprobar que todas las capacidades, dimensiones geométricas y límites físicos sean estrictamente mayores a cero (y que el porcentaje de torque máximo no supere el \$100\\%\$), e impedir la reducción de la capacidad máxima de una unidad por debajo de su saldo actual almacenado. Cuando una instalación posea movimientos de inventario, lecturas operativas o cierres de balance históricos asociados, el sistema deberá prohibir su eliminación física; asimismo, deberá bloquear el cambio de estado a INACTIVO mientras la unidad mantenga saldo físico mayor a cero y restringir el estado EN\_MANTENIMIENTO impidiendo nuevas asignaciones de descarga o alimentación hacia dicha unidad, sin afectar la consulta ni la trazabilidad del inventario remanente.

**Fuente:** Documento base del proyecto (DOC-004, DOC-009, DOC-041), Ambigüedades AMB-001, AMB-004, AMB-013 y AMB-029, Glosario Ubicuo (GLO-005, GLO-011, GLO-012, GLO-018 y TERM-036), procesos PR-013 y PR-014, Excepción EXC-08 (Swimlane 1\) y Supuesto SUP-04 / SUP-07 de la Actividad 6\.

**Justificación:** Responde a NEC-07 y habilita directamente a NEC-01, NEC-02, NEC-04, NEC-05 y NEC-06 (OBJ-01 a OBJ-05), proveyendo la estructura física y geométrica controlada que permite enrutar camiones sin mezclar rutas incompatibles, controlar capacidades de acopio, cubicar con realismo el inventario retenido en espesadores ($\Delta I$) para la ecuación de balance metalúrgico ($F=C+T+\Delta I$) y resguardar el concentrado seco antes de su comercialización.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002 (autenticación con rol Administrador del Sistema), de RF-004 (para vincular rutas tecnológicas y metales valiosos activos) y se relaciona con el requisito de Bitácora de Auditoría Inmutable (AuditLog). Actúa como precondición directa para el enrutamiento en báscula, la gestión de *stockpiles*, el monitoreo de espesamiento, el cálculo de inventario en tránsito (WIP) y el despacho comercial.

**Precondiciones:** El usuario debe estar autenticado con una cuenta activa cuyo rol único sea Administrador del Sistema. Para registrar un almacén de concentrado seco, el metal valioso asociado debe existir previamente en estado ACTIVO (RF-004).

**Criterios de aceptación:**

* **Registro válido de infraestructura:** Dado un Administrador autenticado, cuando registra una tolva, un *stockpile* con ruta tecnológica definida y capacidad positiva, un espesador con sus dimensiones geométricas reales positivas (diámetro interno, altura cilíndrica y altura de cono) más límites válidos de cama y torque, y un almacén de concentrado vinculado a un metal activo, entonces el sistema guarda los registros en estado ACTIVO y los habilita inmediatamente en los módulos operativos correspondientes.  
* **Validación de unicidad y dimensiones físicas:** Dado un Administrador autenticado, cuando intenta registrar un código de instalación duplicado o ingresa capacidades, diámetros, alturas o límites menores o iguales a cero (o un torque superior al \$100\\%\$), entonces el sistema rechaza la operación indicando el error específico.  
* **Protección de saldo activo y coherencia de capacidad:** Dado un *stockpile*, tolva o almacén que registra un saldo de inventario mayor a cero (por ejemplo, 300 TMS), cuando el Administrador intenta reducir su capacidad máxima por debajo de ese saldo (por ejemplo, a 250 TMS) o cambiar su estado a INACTIVO, entonces el sistema bloquea la acción hasta que el inventario sea consumido o trasladado.  
* **Comportamiento del estado en mantenimiento:** Dado una tolva, *stockpile* o espesador marcado como EN\_MANTENIMIENTO, cuando un operador intenta asignar una nueva descarga o alimentación hacia esa unidad, entonces el sistema bloquea la nueva asignación preservando intacto el registro del inventario remanente y su historial.  
* **Protección histórica y frontera de autoridad:** Dado cualquier unidad física con transacciones o balances históricos asociados, el sistema prohíbe su eliminación física; asimismo, cualquier usuario con un rol distinto a Administrador del Sistema solo puede consultar las unidades pertinentes a su módulo y el sistema rechaza todo intento de alta, edición o cambio de estado.

**Verificación:** Prueba funcional (casos de prueba de alta de los cuatro tipos de infraestructura, duplicidad de códigos, validación de geometría y límites físicos, bloqueo de reducción de capacidad o inactivación con saldo activo, restricción operativa en mantenimiento, prohibición de borrado físico con historial y pruebas negativas de autorización por rol).

**Estado:** Validado

### **RF-006 — Administración segregada de parámetros globales de operación, seguridad y banderas técnicas de contingencia**

**ID:** RF-006

**Módulo** 0 — Administración, Seguridad y Datos Maestros (Submódulo: Configuración Global y Auditoría)

**Tipo:** Funcional

**Nombre:** Administración segregada de parámetros globales de operación, seguridad y banderas técnicas de contingencia

**Descripción:** El sistema deberá permitir consultar y actualizar de forma controlada los parámetros globales de configuración y las banderas técnicas que rigen el funcionamiento operativo, contable y de seguridad de la planta, segregando estrictamente la autoridad de edición en dos ámbitos según el rol autenticado:

* **Parámetros temporales y de control metalúrgico-contable (autoridad exclusiva del Gerente de Operaciones):** esquema y horarios de relevo de turnos diarios (por ejemplo, 2 turnos de 12 horas o 3 de 8 horas), periodicidad obligatoria de registro operativo en planta (valor base: 120 minutos), hora oficial de corte para el cierre metalúrgico diario, modelo de circuito habilitado (balance de dos productos o de tres productos), umbral porcentual de bloqueo por pérdidas no explicadas (valor base de referencia: \$2\\%\$), tolerancia porcentual para alerta de tara irregular frente a la tara histórica del vehículo, tolerancia porcentual para alerta de discrepancia crítica entre ley declarada y ley ensayada, y desviaciones estándar instrumentales de referencia empleadas por el motor de conciliación de masas.  
* **Parámetros de seguridad e integración de alertas (autoridad exclusiva del Administrador del Sistema):** número máximo de intentos fallidos consecutivos de autenticación, duración del bloqueo temporal de cuenta y configuración técnica de los canales de notificación automatizada (direcciones de *webhooks* hacia el motor n8n y destinatarios de alertas).  
* **Banderas técnicas de contingencia (autoridad exclusiva del Administrador del Sistema):** activación y desactivación controlada de modos operativos de respaldo ante falla o ausencia de instrumentación física conectada —específicamente ALLOW\_MANUAL\_WEIGHT para habilitar el ingreso manual validado de pesos en báscula y la bandera equivalente para captura manual validada de lecturas de planta—.

El sistema deberá validar que todos los valores horarios, numéricos y porcentuales sean matemáticamente coherentes (turnos que cubran exactamente 24 horas continuas sin solapamientos ni huecos, porcentajes acotados entre \$0\\%\$ y \$100\\%\$, e intervalos y desviaciones estándar estrictamente mayores a cero), exigir el registro de un motivo obligatorio en toda modificación de umbrales contables/metalúrgicos o cambio de estado de banderas técnicas, y garantizar la no retroactividad aplicando los nuevos valores únicamente a turnos, transacciones y cierres posteriores al cambio. Mientras una bandera técnica de contingencia permanezca activa, el sistema deberá mostrar un indicador visible en las estaciones afectadas y etiquetar cada registro generado bajo ese modo.

**Fuente:** Niveles de Autoridad 1 y 5 (Actividad 2), Perfil de Actor: Administrador del Sistema (ALLOW\_MANUAL\_WEIGHT), Glosario y Temporalidad (TERM-043, TERM-044, TERM-045, TERM-046, GLO-016 y GLO-017), procesos PR-010 a PR-012, Swimlane 1 (excepciones EXC-02, EXC-06, EXC-09 y configurabilidad) y Frontera/Interfaces de la Actividad 6\.

**Justificación:** Responde a NEC-07 y habilita transversalmente a NEC-01, NEC-03, NEC-04 y NEC-05 (OBJ-01, OBJ-02, OBJ-03 y OBJ-05), evitando reglas fijas en el código fuente, impidiendo que el área técnica altere umbrales contables o de conciliación y resolviendo de forma controlada y auditable la operación sin hardware físico conectado o ante fallos de instrumentación.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002 (autenticación y segregación de roles Gerente de Operaciones y Administrador del Sistema, además de proveerle los umbrales de bloqueo de sesión) y se relaciona directamente con RF-007 (Bitácora de Auditoría Inmutable AuditLog). Condiciona el comportamiento de los módulos de Báscula, Laboratorio, Monitoreo de Planta, Balance Metalúrgico y Notificaciones Automatizadas.

**Precondiciones:** El usuario debe estar autenticado con una cuenta activa cuyo rol único sea Gerente de Operaciones (para editar parámetros temporales, operativos o metalúrgico-contables) o Administrador del Sistema (para editar parámetros de seguridad, integración n8n o banderas técnicas de contingencia).

**Criterios de aceptación:**

* **Edición válida de parámetros de negocio por Gerencia:** Dado un Gerente de Operaciones autenticado, cuando configura turnos que cubren exactamente 24 horas sin huecos ni solapamientos, ajusta el umbral de pérdidas no explicadas (por ejemplo, a \$2\\%\$) o actualiza las desviaciones estándar instrumentales registrando un motivo válido, entonces el sistema guarda la configuración y la aplica a partir del siguiente turno o cierre.  
* **Control de banderas técnicas y seguridad por Administración:** Dado un Administrador del Sistema autenticado, cuando activa la bandera ALLOW\_MANUAL\_WEIGHT registrando un motivo válido, entonces la estación de Báscula habilita el ingreso manual validado de pesos mostrando un indicador visible de modo contingencia y etiquetando cada pesaje capturado bajo ese modo; al desactivarla, el ingreso manual vuelve a bloquearse de inmediato.  
* **Segregación estricta entre negocio y TI:** Dado un Administrador del Sistema intentando modificar el umbral de pérdidas no explicadas o las varianzas de conciliación, o un Gerente de Operaciones intentando activar ALLOW\_MANUAL\_WEIGHT o editar *webhooks* de n8n, entonces el sistema rechaza la operación por falta de autoridad; cualquier otro rol solo dispone de consulta en los parámetros pertinentes a su módulo.  
* **Validación de coherencia y motivo obligatorio:** Dado un usuario autorizado que intenta guardar turnos con huecos o solapamientos, porcentajes negativos o superiores al \$100\\%\$, intervalos menores o iguales a cero, o un cambio sensible sin motivo documentado, entonces el sistema rechaza la actualización indicando el error específico.  
* **No retroactividad contable:** Dado un turno o cierre de balance ya finalizado bajo una configuración anterior, cuando el Gerente de Operaciones modifica un umbral o parámetro posteriormente, entonces el registro histórico conserva intactos sus resultados y los parámetros vigentes al momento de su ejecución.

**Verificación:** Prueba funcional y de seguridad (casos de prueba de validación horaria y matemática, motivo obligatorio, activación/desactivación de ALLOW\_MANUAL\_WEIGHT con reflejo en báscula, comprobación de no retroactividad sobre cierres cerrados y pruebas negativas cruzadas de permisos entre Gerente de Operaciones, Administrador del Sistema y roles operativos).

**Estado:** Validado

### **RF-007 — Registro automático, consulta segregada y exportación de la bitácora de auditoría inmutable (AuditLog)**

**ID:** RF-007

**Módulo** — Administración, Seguridad y Datos Maestros (Submódulo: Configuración Global y Auditoría)

**Tipo:** Funcional

**Nombre:** Registro automático, consulta segregada y exportación de la bitácora de auditoría inmutable (AuditLog)

**Descripción:** El sistema deberá registrar de forma automática e inmutable en una bitácora centralizada de auditoría (AuditLog) todo evento crítico de seguridad, configuración técnica y operación de negocio ejecutado en la plataforma, clasificado por categoría de dominio:

* **Eventos de seguridad y acceso:** inicios de sesión fallidos, bloqueos temporales de cuenta, denegaciones de permisos RBAC y gestión de cuentas o roles de usuario.  
* **Eventos de gobierno técnico y datos maestros:** creación, actualización y cambio de estado de catálogos maestros (RF-003 a RF-005), modificación de parámetros globales (RF-006) y activación o desactivación de banderas técnicas de contingencia como ALLOW\_MANUAL\_WEIGHT.  
* **Eventos de trazabilidad operativa y metalúrgica:** emisión, anulación o captura bajo contingencia de tiques de báscula; certificación, anulación o solicitud de re-ensayos químicos y declaraciones de cuarentena; publicación o cambio de *setpoints* y recetas operativas; correcciones o conciliaciones de lecturas de planta y paradas; ajustes de inventario en *stockpiles* y espesadores (WIP); y bloqueos, notas de ajuste o aprobaciones de balances metalúrgicos.  
* **Eventos comerciales y excepciones estratégicas:** creación o modificación de contratos de suministro y condiciones de fundición (*smelter terms*), cambios en tarifas o penalidades, liberación o despacho de concentrados y cualquier *override* o autorización excepcional emitida por Gerencia.

Cada entrada de la bitácora deberá almacenar obligatoriamente un identificador único del evento, marca de tiempo exacta, identificador y rol del usuario ejecutante, categoría de dominio, módulo y registro afectado, tipo de acción realizada, valor o estado anterior, valor o estado nuevo, motivo documentado (cuando la operación lo exija) y referencia de autorización en caso de anulación o *override*.

El sistema deberá operar la bitácora bajo un modelo estricto de solo inserción (*append-only*), bloqueando cualquier intento de modificación o eliminación de sus registros por parte de cualquier usuario, incluido el Administrador del Sistema. Asimismo, deberá habilitar la consulta en modo de solo lectura con filtros combinables (rango de fechas, usuario, rol, módulo, entidad afectada y tipo de acción) y exportación en formatos **CSV** y **PDF**, aplicando estricta segregación de visibilidad según el rol autenticado:

* **Gerente de Operaciones:** consulta y exportación integral de la auditoría de negocio, operativa, metalúrgica, comercial, *overrides* y alertas críticas de seguridad.  
* **Administrador del Sistema:** consulta y exportación de la auditoría de seguridad, accesos, catálogos maestros, configuraciones técnicas y trazabilidad general del sistema para la emisión de informes técnicos de auditoría (siempre en modo de solo lectura).  
* **Ingeniero Metalurgista:** consulta y exportación acotada exclusivamente a los eventos de la categoría de **trazabilidad operativa y metalúrgica** (historial de *setpoints*, anulaciones o modo contingencia en báscula, anulaciones/re-ensayos/cuarentenas en laboratorio, correcciones de lecturas en planta y ajustes o cierres de *stockpiles*, WIP y balance), bloqueando expresamente la visibilidad de eventos de seguridad/TI y de auditoría comercial o financiera.  
* **Demás roles operativos y comerciales:** sin acceso al módulo de AuditLog global.

**Fuente:** Modelo RBAC y Niveles de Autoridad (Actividad 2), Problema PROB-07, Necesidad NEC-07, Objetivo OBJ-05 e Indicador KPI-08 (Actividad 5), Restricciones de Inmutabilidad y Auditoría (Actividad 6), Reglas RN-08 y RN-09 de trazabilidad de anulaciones, y lineamientos de informes de estado de configuración de Pressman (Sección 22.5.4).

**Justificación:** Responde directamente a NEC-07 y OBJ-05 (verificado mediante KPI-08), erradicando la alteración silenciosa de registros, proveyendo evidencia inalterable ante auditorías financieras o reclamos, y resolviendo la pérdida de memoria operacional entre turnos al permitir que el área de Metalurgia investigue descuadres e historial técnico sin comprometer la confidencialidad comercial ni de seguridad.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002 (autenticación y segregación de permisos RBAC para identificar al actor y filtrar la vista de consulta) y actúa como mecanismo transversal obligatorio invocado por RF-001, RF-003 a RF-006 y todos los requisitos funcionales operativos posteriores.

**Precondiciones:** Para el registro automático, el sistema debe encontrarse operativo al ejecutarse cualquier evento auditable. Para la consulta y exportación, el usuario debe estar autenticado con una cuenta activa cuyo rol único sea Gerente de Operaciones, Administrador del Sistema o Ingeniero Metalurgista.

**Criterios de aceptación:**

* **Captura automática completa:** Dado un usuario autorizado que ejecuta una acción crítica (por ejemplo, anular un ensayo químico, activar ALLOW\_MANUAL\_WEIGHT, cambiar un *setpoint* o aprobar un *override*), cuando la operación concluye, entonces el sistema crea automáticamente una entrada en AuditLog con marca de tiempo, usuario, rol, categoría, entidad afectada, valor anterior, valor nuevo y motivo registrado.  
* **Registro automático de eventos de seguridad:** Dado un usuario que excede los intentos fallidos de contraseña o intenta invocar una función prohibida para su rol, cuando el sistema rechaza la solicitud, entonces el incidente queda registrado automáticamente bajo la categoría de seguridad en AuditLog.  
* **Inmutabilidad absoluta (*append-only*):** Dado cualquier usuario autenticado —incluido el Administrador del Sistema—, cuando intenta editar o eliminar una entrada existente en AuditLog, entonces el sistema bloquea la acción y conserva intacto el registro original.  
* **Consulta segregada para el Ingeniero Metalurgista:** Dado un Ingeniero Metalurgista autenticado, cuando consulta la bitácora, entonces visualiza y puede exportar únicamente los eventos de trazabilidad operativa y metalúrgica (báscula operativa, laboratorio/calidad, *setpoints*, correcciones de planta, *stockpiles*/WIP y balance), sin poder consultar ni filtrar registros de accesos/contraseñas ni modificaciones de contratos o tarifas comerciales.  
* **Consulta y exportación autorizada para Gerencia y Administración:** Dado un Gerente de Operaciones o un Administrador del Sistema autenticado, cuando aplica filtros por fecha, usuario, rol, módulo o acción y solicita exportar, entonces el sistema devuelve las entradas correspondientes a su ámbito en orden cronológico y genera el archivo en formato CSV o PDF.  
* **Bloqueo a roles no autorizados:** Dado un usuario con rol Operador de Báscula, Químico/Laboratorio, Operador de Planta, Analista de Calidad o Responsable Comercial, cuando intenta acceder al módulo de AuditLog global, entonces el sistema deniega el acceso.

**Verificación:** Prueba funcional y de seguridad (verificación de inserción automática con valores antes/después ante acciones críticas y eventos de seguridad; pruebas negativas de edición y borrado incluso con rol Administrador; verificación de filtrado estricto por categoría para el Ingeniero Metalurgista; comprobación de exportación en CSV y PDF; y pruebas negativas de acceso para los cinco roles sin permiso global).

**Estado:** Validado

# MODULO 1

### **RF-008 — Registro y administración de contratos de suministro de mineral**

**ID:** RF-008

**Módulo 1** 

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Registro y administración de contratos de suministro de mineral

**Descripción:** El sistema deberá permitir al Responsable Comercial crear, consultar, actualizar y gestionar el estado operativo (VIGENTE, SUSPENDIDO o CERRADO) de los contratos de suministro suscritos con las minas proveedoras activas, permitiendo que una misma mina mantenga múltiples contratos vigentes de forma simultánea cuando corresponda a distintos frentes, vigencias o tipos de mineral. Cada contrato de suministro deberá registrar obligatoriamente:

* Código identificador único del contrato y mina proveedora asociada (seleccionada del catálogo maestro activo de RF-003).  
* Fechas de inicio y fin de vigencia, además de la fecha y hora automática de registro en el sistema.  
* Cuota máxima de tonelaje contratado expresada en Toneladas Métricas Secas (TMS), junto con el cálculo automático del tonelaje acumulado recibido y el saldo remanente disponible del contrato a medida que se certifiquen recepciones.  
* Tipos de mineral autorizados para entrega bajo dicho acuerdo (seleccionados del catálogo metalúrgico activo de RF-004).  
* Parámetros contractuales de calidad por tipo de mineral: ley de cabeza mínima o esperada para los metales valiosos aplicables, límite máximo admisible de humedad en porcentaje y límites máximos tolerables de impurezas penalizables (como arsénico y mercurio) en la unidad oficial de cada elemento, especificando el umbral a partir del cual el lote debe pasar a cuarentena o rechazo.  
* Observaciones contractuales operativas relevantes (opcional).

El sistema deberá validar la unicidad del código de contrato, verificar que la fecha de fin de vigencia sea posterior a la fecha de inicio, comprobar que la cuota de tonelaje contratado sea estrictamente mayor a cero y asegurar que todos los límites de leyes, humedad e impurezas sean numéricamente válidos (no negativos, porcentajes acotados hasta el \$100\\%\$ y consistentes con los rangos físicos de RF-004). Al superarse la fecha de fin de vigencia, el sistema deberá marcar automáticamente el contrato como VENCIDO, bloqueando nuevas recepciones en báscula; asimismo, deberá emitir una advertencia operativa visible cuando el tonelaje acumulado se acerque o alcance la cuota contratada. Cuando un contrato ya posea lotes de recepción asociados, el sistema deberá prohibir su eliminación física, impedir reducir la cuota contratada por debajo del tonelaje ya recibido y aplicar cualquier actualización de parámetros de calidad exclusivamente a recepciones futuras sin alterar lotes ya registrados ni certificados, exigiendo un motivo obligatorio en toda edición o suspensión. Los módulos de Báscula, Laboratorio, Metalurgia y Gerencia podrán consultar los contratos y su avance de cuota en modo de solo lectura según su necesidad operativa.

**Fuente:** Perfil de Actor: Operador de Báscula (validación de contratos activos y restricción normativa), Perfil de Actor: Químico/Laboratorista (leyes esperadas y parámetros contractuales), Actor Externo: Mina de Origen (cuotas de volumen y parámetros de calidad), Swimlane 1 (Precondiciones y Excepciones EXC-01, EXC-05, EXC-06 y EXC-07), Ambigüedades AMB-003 y DOC-003/DOC-008, y Frontera MES/ERP de la Actividad 6\.

**Justificación:** Responde a NEC-01 y contribuye a OBJ-01 y OBJ-05, estableciendo las reglas formales de admisión, control de cuotas de volumen y límites de calidad antes de la llegada de los camiones, lo que permite proyectar capacidad operativa, impedir ingresos de proveedores o minerales no autorizados, detectar oportunamente discrepancias de ley o contaminantes y preservar la separación entre autoridad comercial y operación en báscula.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002 (autenticación con rol Responsable Comercial), RF-003 (minas proveedoras activas), RF-004 (tipos de mineral y elementos químicos activos con sus unidades base) y se relaciona con RF-007 (Bitácora de Auditoría Inmutable AuditLog). Actúa como precondición directa para el registro de ingreso vehicular en báscula (RF-009) y la validación analítica en laboratorio.

**Precondiciones:** El usuario debe estar autenticado con una cuenta activa cuyo rol único sea Responsable Comercial. La mina proveedora (RF-003) y los tipos de mineral junto con sus elementos químicos asociados (RF-004) deben existir previamente en estado ACTIVO.

**Criterios de aceptación:**

* **Creación válida y múltiples contratos vigentes por mina:** Dado un Responsable Comercial autenticado, cuando registra dos o más contratos con códigos únicos distintos para una misma mina activa —cada uno con fechas válidas, cuota obligatoria de tonelaje en TMS mayor a cero, tipos de mineral activos y límites válidos de humedad, ley esperada e impurezas—, entonces el sistema almacena todos los contratos en estado VIGENTE con acumulado inicial en cero y los habilita inmediatamente en Báscula y Laboratorio.  
* **Validación de integridad, cuota y rangos:** Dado un Responsable Comercial autenticado, cuando intenta registrar un código duplicado, omitir la cuota de tonelaje o ingresarla menor o igual a cero, asociar una mina o mineral inactivo, definir una fecha de fin anterior o igual a la fecha de inicio, o ingresar porcentajes negativos o superiores al \$100\\%\$, entonces el sistema rechaza la operación indicando el error específico.  
* **Seguimiento de cuota y bloqueo por vigencia o suspensión:** Dado un contrato vigente con cuota definida, a medida que se certifican lotes asociados el sistema actualiza automáticamente el tonelaje acumulado en TMS y el saldo disponible, mostrando una alerta operativa si el volumen alcanza o supera la cuota; y si el contrato pasa a SUSPENDIDO (con motivo obligatorio) o expira su fecha de fin (VENCIDO), entonces el sistema bloquea cualquier nuevo ingreso en báscula bajo ese contrato.  
* **Protección histórica y no retroactividad:** Dado un contrato que ya posee lotes de recepción asociados, cuando el Responsable Comercial intenta eliminarlo físicamente o reducir la cuota por debajo del tonelaje ya acumulado, el sistema bloquea la acción; y si actualiza un límite de impureza con motivo documentado, el nuevo valor rige únicamente para recepciones posteriores sin recalificar lotes previos.  
* **Segregación de autoridad:** Dado un usuario con cualquier rol distinto a Responsable Comercial (incluyendo Operador de Báscula, Químico/Laboratorio, Ingeniero Metalurgista o Administrador del Sistema), cuando intenta crear, editar o suspender un contrato de suministro, entonces el sistema rechaza la acción permitiendo únicamente la consulta en modo de solo lectura a los roles autorizados.

**Verificación:** Prueba funcional y de seguridad (casos de prueba de alta simultánea de varios contratos vigentes para una misma mina, validación de cuota obligatoria y cálculo de saldo acumulado, rechazo por fechas/rangos inválidos o entidades inactivas, bloqueo en báscula ante contrato vencido o suspendido, protección de no retroactividad y pruebas negativas de autorización por rol).

**Estado:** Validado

## 

### **RF-009 — Control de acceso vehicular, vinculación de guía de remisión y captura de peso bruto en báscula** 

**ID:** RF-009

**Módulo 1**

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Control de acceso vehicular, registro de guía de remisión y captura de peso bruto

**Descripción:** El sistema deberá permitir al Operador de Báscula registrar el ingreso de un camión minero asociándolo a su vehículo y contrato vigente (resolviendo automáticamente la mina, choferes y contratos habilitados), capturando los datos propios del viaje (guía de remisión, tipo de mineral autorizado, ley declarada obligatoria y observaciones visuales) junto con el peso bruto en toneladas y la marca temporal automática del servidor. Al confirmar, el sistema deberá generar un identificador único de lote en estado `EN_PLANTA`, bloquear la edición directa del registro y levantar alertas de incidencia si se detecta sobrepeso legal; asimismo, deberá permitir registrar formalmente el rechazo del vehículo en estado `RECHAZADO` con causa obligatoria, todo conforme a las reglas de validación y contingencia (`ALLOW_MANUAL_WEIGHT`) vigentes.

**Fuente:** Procesos `PR-001` y `PR-002`, Perfil de Operador de Báscula y Swimlane 1\.

**Justificación:** Responde a NEC-01 (OBJ-01 y OBJ-05), asegurando el control normativo en garita y el nacimiento trazable y no manipulable de cada lote entrante.

**Prioridad:** Alta (`Must`)

**Dependencias:** Depende de RF-002, RF-003, RF-004, RF-006, RF-007 y RF-008. Habilita RF-010 y RF-011.

**Precondiciones:** Operador de Báscula autenticado; mina, vehículo, chofer, mineral y contrato activos/vigentes; interfaz de báscula operativa o bandera `ALLOW_MANUAL_WEIGHT` habilitada.

**Criterios de aceptación:**

* Al seleccionar un vehículo activo, el sistema precarga su mina y filtra sus choferes activos y contratos vigentes; al confirmar el ingreso válido, estampa la fecha/hora del servidor, crea el lote en estado `EN_PLANTA` y bloquea su edición directa.  
* El sistema impide confirmar si el contrato no está vigente, la guía está duplicada, el vehículo ya está `EN_PLANTA`, falta la ley declarada (o está fuera de rango) o el peso bruto es menor o igual a la tara histórica.  
* El peso bruto solo se acepta desde la interfaz de báscula, salvo cuando `ALLOW_MANUAL_WEIGHT` esté activa (mostrando advertencia y etiquetando el lote en modo contingencia).  
* Si el peso neto estimado supera la capacidad máxima legal del vehículo, el sistema marca una alerta e incidencia de `SOBRECARGA`, permitiendo continuar bajo alerta o rechazar por seguridad.  
* Ante incumplimiento documental, contractual o de seguridad, el operador puede registrar el ingreso en estado `RECHAZADO` con causa obligatoria y marca temporal automática.

**Verificación:** Prueba funcional y de interfaz (ingreso válido, bloqueos de validación, alternancia de `ALLOW_MANUAL_WEIGHT`, alerta de sobrecarga y registro formal de rechazo).

**Estado:** Validado

a nivel de interfaz de usuario (UI), **RF-009 y RF-010 pueden convivir en la misma pantalla de "Ingreso de Camión"** (Paso 1: validar y capturar peso bruto → Paso 2: confirmar tolva/*stockpile* destino y abrir barrera), pero mantenerlos como **dos requisitos funcionales separados** deja mucho más limpias las reglas de capacidad, compatibilidad tecnológica y reasignación por atoro. 

**Observación de diseño de interfaz (UI — separada de la especificación del RF):** A nivel de interfaz de usuario, RF-009 y RF-010 pueden convivir en la misma pantalla de "Ingreso de Camión" (Paso 1: validar y capturar peso bruto; Paso 2: confirmar tolva o *stockpile* destino y abrir barrera), pero mantenerlos como dos requisitos funcionales separados deja mucho más limpias las reglas de capacidad, compatibilidad tecnológica y reasignación por atoro.

### **RF-010 — Clasificación tecnológica y enrutamiento provisional a tolvas o *stockpiles***

**ID:** RF-010

**Módulo 1**

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Clasificación tecnológica y enrutamiento provisional a tolvas o *stockpiles*

**Descripción:** El sistema deberá evaluar automáticamente cada lote en estado EN\_PLANTA según su tipo de mineral (ruta tecnológica de lixiviación o flotación), su ley declarada y la capacidad disponible en infraestructura activa, sugiriendo al Operador de Báscula las tolvas o *stockpiles* compatibles para su descarga. Al confirmar la asignación, el sistema deberá emitir la orden de destino provisional vinculada al lote, reservar temporalmente la capacidad estimada de la ubicación elegida (considerando otros vehículos ya en tránsito) y bloquear cualquier asignación hacia unidades incompatibles, llenas, inactivas o en mantenimiento; asimismo, deberá permitir al Operador de Báscula reasignar el destino provisional con motivo obligatorio si el Operador de Patio reporta por radio un atoro o contingencia física antes del pesaje de salida.

**Fuente:** Proceso PR-001, Perfil de Operador de Báscula y Operador de Patio, y Swimlane 1 (Paso 3, traspasos de custodia y Excepción EXC-08).

**Justificación:** Responde a NEC-01 y habilita NEC-02 (OBJ-01), evitando mezclas entre rutas metalúrgicas incompatibles, previniendo sobrellenados en tolvas o pilas y agilizando la descarga en patio sin depender de los tiempos de laboratorio.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-004, RF-005, RF-007 y RF-009. Habilita RF-011 y los requisitos de gestión de inventarios de *stockpiles* (Bloque 2).

**Precondiciones:** Operador de Báscula autenticado; lote registrado en estado EN\_PLANTA (RF-009); al menos una tolva o *stockpile* compatible en estado ACTIVO (RF-005).

**Criterios de aceptación:**

* El sistema filtra únicamente tolvas o *stockpiles* en estado ACTIVO compatibles con la ruta tecnológica del mineral del lote y sugiere el destino considerando la ley declarada y el espacio libre.  
* El sistema bloquea la asignación hacia cualquier ubicación incompatible, INACTIVA, EN\_MANTENIMIENTO o cuya capacidad disponible resulte insuficiente al sumar el peso neto estimado del camión y de otros lotes en tránsito hacia esa misma unidad.  
* Si ninguna ubicación compatible cuenta con capacidad disponible, el sistema alerta la saturación (EXC-08) e impide emitir la orden de descarga hasta liberar espacio o habilitar una alternativa.  
* Antes del pesaje de salida (tara), el Operador de Báscula puede reasignar el destino provisional ante un reporte de atoro o desvío en patio ingresando un motivo obligatorio, actualizando la reserva de capacidad y dejando rastro en AuditLog.

**Verificación:** Prueba funcional (filtrado por ruta tecnológica óxidos/sulfuros, bloqueo de ubicaciones incompatibles o en mantenimiento, control de capacidad concurrente en tránsito, alerta EXC-08 y reasignación justificada antes de tara).

**Estado:** Validado

**Observación de decisión de diseño (Tara Irregular `EXC-02` — separada de la especificación del RF):** En esta versión, cuando la tara medida se desvía de la tara histórica de referencia por encima de la tolerancia configurada, el sistema emite una alerta visual y exige una observación obligatoria, permitiendo completar la emisión del tique bajo bandera de incidencia para no congestionar la salida de báscula. Como alternativa más estricta para entornos con mayor riesgo de fraude o evolución futura, este comportamiento puede endurecerse para bloquear la emisión del tique y retener el vehículo hasta la inspección física y desbloqueo autorizado por un supervisor o Gerencia. 

### **RF-011 — Pesaje de salida (tara), cálculo de peso neto húmedo, emisión de tique inmutable y vinculación de muestra**

**ID:** RF-011

**Módulo 1**

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Pesaje de salida (tara), cálculo de peso neto húmedo, emisión de tique inmutable y vinculación de muestra

**Descripción:** El sistema deberá permitir al Operador de Báscula registrar el pesaje de salida (**Tara**) de un vehículo cuyo lote se encuentre en estado EN\_PLANTA con destino provisional asignado (RF-010), adquiriendo el peso vacío en toneladas mediante la interfaz de báscula —o por ingreso manual validado únicamente si ALLOW\_MANUAL\_WEIGHT está activa— y estampando automáticamente la fecha y hora de salida del servidor. Antes de confirmar, deberá validar las invariantes de masa ($Tara>0$ y $Tara<PesoBruto$) y comparar la tara medida contra la tara histórica de referencia del vehículo (RF-003) según la tolerancia vigente (RF-006); si se supera dicha tolerancia, el sistema deberá activar una alerta de **Tara Irregular (EXC-02)** y exigir una observación obligatoria antes de permitir emitir el tique bajo marca de incidencia.

Al confirmar, el sistema deberá calcular automáticamente el **Peso Neto Húmedo** ($TMH=PesoBruto-Tara$), liberar la reserva provisional de capacidad, cambiar el lote a estado PENDIENTE\_LAB (sin consolidar aún el saldo seco oficial en el *stockpile*), emitir el **Tique Oficial de Pesaje** imprimible/PDF en estado inmutable y generar automáticamente el **identificador único de muestra física** (por ejemplo, MUE-XXX) vinculado al lote junto con su etiqueta de cadena de custodia para laboratorio. Una vez emitido el tique, el sistema deberá bloquear cualquier edición directa y permitir su invalidación únicamente mediante anulación formal con motivo obligatorio autorizada de forma exclusiva por el **Gerente de Operaciones**, dejando traza completa en AuditLog.

**Fuente:** Procesos PR-002 y PR-003, Perfil de Operador de Báscula, Modelo RBAC (Niveles 1 y 4), Supuesto SUP-01 y Swimlane 1 (RN-01, RN-02, RN-08, RN-10, EXC-02 y EXC-03).

**Justificación:** Responde a NEC-01 (OBJ-01 y OBJ-05, verificado por KPI-01 y KPI-02), garantizando la determinación exacta y no manipulable de la masa húmeda ingresada y eliminando las muestras huérfanas mediante el enlace obligatorio entre el lote pesado y su código de muestra.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-003, RF-006, RF-007, RF-009 y RF-010. Habilita la recepción de muestras y el análisis químico de entrada en laboratorio (RF-012 en adelante).

**Precondiciones:** Operador de Báscula autenticado; lote en estado EN\_PLANTA con destino provisional asignado (RF-010); interfaz de báscula operativa o bandera ALLOW\_MANUAL\_WEIGHT activa. Para la anulación posterior de un tique emitido, usuario autenticado con rol único Gerente de Operaciones.

**Criterios de aceptación:**

* El sistema impide registrar la tara si el vehículo no tiene un lote en estado EN\_PLANTA con destino asignado, o si el valor capturado es menor o igual a cero o mayor o igual al peso bruto.  
* La tara solo se recibe desde la interfaz de báscula, salvo cuando ALLOW\_MANUAL\_WEIGHT esté activa (etiquetando la transacción en modo contingencia).  
* Si la tara medida se desvía de la tara histórica por encima de la tolerancia configurada en RF-006, el sistema dispara la alerta EXC-02, exige registrar una observación obligatoria y permite emitir el tique marcado con dicha incidencia.  
* Al confirmar un pesaje válido, el sistema calcula el TMH con dos decimales, estampa la marca temporal de salida del servidor, libera la reserva provisional, cambia el lote a PENDIENTE\_LAB, emite el tique oficial inmutable (PDF/impresión) y genera automáticamente el código único de muestra (MUE-XXX) vinculado al lote con su etiqueta imprimible.  
* Tras la emisión del tique, el sistema bloquea toda edición directa y restringe la anulación formal (con motivo obligatorio y registro en AuditLog) exclusivamente al Gerente de Operaciones, rechazando intentos de cualquier otro rol.

**Verificación:** Prueba funcional, de interfaz y de seguridad (secuencia bruto-tara, invariantes de masa, disparo de alerta EXC-02 con observación obligatoria, cálculo de TMH, inmutabilidad del tique, generación/vinculación de código de muestra y pruebas negativas de autorización para anulación).

**Estado:** Validado

**Observaciones de decisiones de diseño (RF-012 — separadas de la especificación para trazabilidad en Actividad 10):**

* **Frontera MES/LIMS en humedad:** Se opta por el ingreso directo del porcentaje final de humedad natural (manual validado o vía carga estructurada desde equipo/LIMS), excluyendo taras de bandejas y cálculos gravimétricos internos de estufa propios de un LIMS. *Alternativa futura:* incorporar subrutinas de laboratorio para capturar peso húmedo/seco de cápsula o leer directamente balanzas de humedad.  
* **Manejo de humedad fuera de contrato (`EXC-05`):** Aunque la humedad supere el límite contractual, el sistema calcula y persiste igualmente las TMS reales para preservar la conservación de masa de un mineral que ya fue descargado en planta, activando automáticamente una alerta e incidencia para evaluación de cuarentena o reclamo comercial. *Alternativa más estricta:* pausar el paso del lote hacia el ensayo químico hasta que Metalurgia o Comercial registren una autorización explícita.

### **RF-012 — Recepción de muestras de entrada, validación de cadena de custodia, registro de humedad y cálculo de peso neto seco (TMS)**

**ID:** RF-012

**Módulo 1** 

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Recepción de muestras de entrada, validación de cadena de custodia, registro de humedad y cálculo de peso neto seco (TMS)

**Descripción:** El sistema deberá permitir al Químico / Laboratorista de Entrada registrar la recepción física de una muestra mediante su código único (MUE-XXX), validando automáticamente que exista en la cola de lotes en estado PENDIENTE\_LAB con tique oficial de pesaje (TMH) vigente y no anulado (RF-011), rechazando cualquier registro sin vínculo válido bajo la excepción de **Muestra Huérfana (EXC-03)** y estampando la marca temporal oficial del servidor junto con el usuario receptor. Al recibirla, deberá permitir documentar su condición física y, ante daño, contaminación o cantidad insuficiente, rechazarla en estado RECHAZADA con motivo obligatorio (EXC-04) para habilitar la generación de una contramuestra vinculada al mismo lote.

Para las muestras aptas, el sistema deberá permitir ingresar directamente el porcentaje de humedad natural del mineral (por formulario validado o carga estructurada), comprobar que se encuentre en un rango físicamente válido (\$\\ge 0\\%\$ y \$\< 100\\%\$) y calcular automáticamente el **Peso Neto Seco** mediante $TMS=TMH\times (1-Humedad/100)$, bloqueando toda modificación del peso húmedo o datos de origen. Si la humedad supera el límite máximo del contrato vigente (RF-008), el sistema deberá conservar el cálculo de TMS real, levantar automáticamente la alerta de **Humedad Fuera de Rango (EXC-05)** y avanzar la muestra al estado EN\_ANALISIS.

**Fuente:** Proceso PR-003, Perfil de Químico / Laboratorista de Entrada, Swimlane 1 (Paso 6 de recepción, Pasos 1 y 2 de laboratorio, Regla RN-04, Excepciones EXC-03, EXC-04 y EXC-05) y Actividad 6 (invariante de base seca obligatoria y frontera MES/LIMS).

**Justificación:** Responde a NEC-01 (OBJ-01 y OBJ-05, verificado mediante KPI-01), erradicando las muestras huérfanas, resguardando la cadena de custodia desde el muestreador hasta el laboratorio y determinando con exactitud la masa seca (TMS) requerida para consolidar inventarios y balances metalúrgicos.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-007, RF-008 y RF-011. Habilita el registro y certificación de leyes de cabeza e impurezas (RF-013).

**Precondiciones:** Químico / Laboratorista de Entrada autenticado; lote en estado PENDIENTE\_LAB con tique oficial vigente y código de muestra (MUE-XXX) generado en RF-011.

**Criterios de aceptación:**

* Al ingresar o escanear un código de muestra (MUE-XXX) correspondiente a un lote PENDIENTE\_LAB con pesaje vigente, el sistema registra la recepción con usuario y marca temporal del servidor, bloqueando el inicio si el código no existe, ya fue procesado o corresponde a un tique anulado (EXC-03).  
* Si la muestra física presenta daño, contaminación o masa insuficiente, el laboratorista puede marcarla en estado RECHAZADA con motivo obligatorio (EXC-04), impidiendo cargar análisis sobre ella y habilitando una contramuestra vinculada al mismo lote.  
* El sistema rechaza porcentajes de humedad negativos o mayores o iguales al \$100\\%\$, y bloquea cualquier intento de editar el peso húmedo (TMH), el vehículo o el contrato asociado.  
* Al guardar una humedad físicamente válida, el sistema calcula automáticamente las TMS con dos decimales aplicando $TMS=TMH\times (1-Humedad/100)$ y cambia el estado de la muestra a EN\_ANALISIS.  
* Si la humedad excede el tope máximo contractual de RF-008, el sistema mantiene el cálculo de TMS real y registra automáticamente la alerta e incidencia EXC-05 en el lote.

**Verificación:** Prueba funcional (recepción válida por código, bloqueo de muestra huérfana o tique anulado, rechazo físico EXC-04 con contramuestra, cálculo exacto de TMS, validación de rangos de humedad y disparo de alerta EXC-05 frente al límite contractual).

**Estado:** Validado

**Observaciones de decisiones de diseño (RF-013 — separadas de la especificación para trazabilidad en Actividad 10):**

* **Separación de resolución de cuarentenas en RF-014:** La detección automática de excesos de impurezas (`EXC-07`) y el bloqueo del lote en estado `EN_CUARENTENA` se ejecutan en `RF-013` al certificar el ensayo, mientras que la decisión operativa posterior sobre el destino del material retenido (mezcla controlada, reclasificación o rechazo definitivo) se separa en `RF-014` por cambio de actor (`Ingeniero Metalurgista`) y momento temporal.  
* **Autoridad de re-ensayos y solicitudes desde Metalurgia:** Se mantiene el rol único `Químico / Laboratorista de Entrada` (sin sub-rol de Químico Jefe), concentrando en el laboratorio la autoridad exclusiva de Nivel 3 (*Stop-Gate*) para anular un certificado erróneo y emitir una nueva versión de re-ensayo mientras el lote no forme parte de un balance cerrado. El `Ingeniero Metalurgista` puede registrar solicitudes formales de re-ensayo con motivo técnico cuando detecta inconsistencias, pero no puede modificar ni invalidar directamente resultados químicos. *Alternativa futura:* incorporar una segunda firma de Jefatura de Laboratorio o exigir aprobación gerencial previa a toda anulación post-certificación.

### **RF-013 — Registro, validación y certificación inmutable de leyes de cabeza e impurezas, cálculo de metal teórico y gestión de re-ensayos**

**ID:** RF-013

**Módulo 1** 

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Registro, validación y certificación inmutable de leyes de cabeza e impurezas, cálculo de metal teórico y gestión de re-ensayos

**Descripción:** El sistema deberá permitir al Químico / Laboratorista de Entrada registrar (por formulario validado o carga estructurada CSV/JSON) las leyes de cabeza de los metales valiosos y las concentraciones de impurezas penalizables (como arsénico y mercurio) correspondientes a una muestra en estado EN\_ANALISIS con peso neto seco calculado (RF-012), expresadas en las unidades base oficiales de RF-004. Antes de certificar, el sistema deberá validar que los valores sean no negativos, respeten los rangos físicos de RF-004 y cumplan que la sumatoria porcentual no supere el \$100\\%\$, comparando automáticamente los resultados contra la ley declarada del viaje (RF-009) y los topes contractuales vigentes (RF-008).

Al confirmar la certificación analítica, el sistema deberá estampar la marca temporal oficial del servidor y el usuario certificador, calcular automáticamente el **Metal Teórico de Entrada** sobre base seca (\$\\text{TMS} \\times \\text{Ley}\\% / 100\$ en toneladas para metales en porcentaje y $TMS\times Leyg/t/1000$ en kilogramos para metales en gramos por tonelada) y congelar el certificado como inmutable. Si alguna impureza supera el límite contractual (EXC-07), deberá pasar el lote a estado EN\_CUARENTENA impidiendo su liberación directa al molino; si la ley medida diverge de la ley declarada por encima de la tolerancia global (RF-006), deberá disparar la alerta EXC-06; y en caso de conformidad, marcar el lote como CERTIFICADO, sumar sus TMS al acumulado del contrato (RF-008) y habilitarlo para consolidación en *stockpiles*. Mientras el lote no integre un balance cerrado, el Ingeniero Metalurgista podrá registrar una solicitud formal de re-ensayo con motivo técnico que notifique al laboratorio, pero únicamente el Químico / Laboratorista de Entrada tendrá autoridad para anular un certificado previo (conservando intacta la versión original) y emitir una nueva versión certificada de re-ensayo con trazabilidad completa en AuditLog.

**Fuente:** Proceso PR-003, Perfil de Químico / Laboratorista de Entrada, Modelo RBAC (Niveles 2 y 3), Swimlane 1 (RN-05, RN-06, RN-09, RN-10, EXC-06 y EXC-07) y Actividad 6 (frontera MES/LIMS e invariantes de masa y calidad).

**Justificación:** Responde a NEC-01 (OBJ-01 y OBJ-05, verificado mediante KPI-01 y KPI-08), asegurando la determinación exacta, inmutable y auditable del metal fino entrante para el balance metalúrgico, previniendo el procesamiento directo de lotes contaminados y preservando la independencia analítica del laboratorio.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-004, RF-006, RF-007, RF-008, RF-009 y RF-012. Habilita la gestión de cuarentenas de entrada (RF-014), la consolidación ponderada de *stockpiles* (Bloque 2), el balance metalúrgico (Bloque 4\) y las alertas automatizadas vía n8n (Bloque 6).

**Precondiciones:** Químico / Laboratorista de Entrada autenticado con una muestra en estado EN\_ANALISIS y TMS calculado (RF-012); para emitir solicitudes formales de re-ensayo, usuario autenticado con rol Ingeniero Metalurgista sobre un lote certificado fuera de balances cerrados.

**Criterios de aceptación:**

* El sistema bloquea la carga de leyes negativas, fuera de los rangos físicos de RF-004 o cuya sumatoria porcentual exceda el \$100\\%\$, y exige los elementos obligatorios definidos para el mineral del lote.  
* Al certificar un ensayo conforme, el sistema calcula automáticamente el metal teórico de entrada por elemento, congela el certificado con marca temporal del servidor, marca el lote como CERTIFICADO y suma sus TMS al acumulado del contrato vigente (RF-008).  
* Si la desviación frente a la ley declarada supera la tolerancia de RF-006, se activa la alerta EXC-06; si As o Hg exceden el límite contractual de RF-008, el lote pasa automáticamente a EN\_CUARENTENA bloqueando su alimentación directa al proceso y emitiendo la alerta EXC-07.  
* Tras la certificación, ningún rol puede editar directamente los valores químicos; el Ingeniero Metalurgista puede registrar una solicitud formal de re-ensayo con motivo técnico, quedando visible en la cola de laboratorio sin alterar el certificado vigente.  
* Únicamente el Químico / Laboratorista de Entrada puede anular un certificado con motivo obligatorio (conservando inmutable la versión anterior) y certificar una nueva versión de re-ensayo trazada en AuditLog, bloqueándose esta acción si el lote ya pertenece a un balance cerrado.

**Verificación:** Prueba funcional y de seguridad (validación de rangos y suma \$\\le 100\\%\$, cálculo de metal fino en % y g/t, disparo de EXC-06 y cuarentena EXC-07, solicitud de re-ensayo desde Metalurgia sin edición directa, versionado de re-ensayo exclusivo de Laboratorio y bloqueo ante balance cerrado).

**Estado:** Validado

**Observaciones de decisiones de diseño (RF-014 — separadas de la especificación para trazabilidad en Actividad 10):**

* **Separación de autoridad entre Metalurgia y Gerencia:** El Ingeniero Metalurgista resuelve técnicamente el destino de cada lote en cuarentena hacia remediación por mezcla controlada (APROBADO\_MEZCLA) o rechazo definitivo (RECHAZADO\_CALIDAD), mientras que la liberación directa sin dilución (*override* sobre el *Stop-Gate* de calidad) queda restringida exclusivamente al Gerente de Operaciones con motivo obligatorio en AuditLog. *Alternativa futura:* incorporar co-firma comercial para rechazos definitivos o sugerencias automáticas de proporción de dilución antes de aprobar la mezcla.  
* **Retención manual preventiva ante EXC-05 y EXC-06:** Dado que la humedad fuera de contrato (RF-012) y la discrepancia de ley (RF-013) disparan alertas sin bloquear automáticamente el lote, se faculta al Ingeniero Metalurgista para pasar manualmente a EN\_CUARENTENA cualquier lote con dichas alertas abiertas antes de su consumo en planta. *Alternativa más estricta:* configurar la cuarentena automática también ante excesos críticos de humedad o discrepancias extremas de ley.

### **RF-014 — Gestión y resolución de lotes de entrada en cuarentena**

**ID:** RF-014

**Módulo 1** 

**Bloque:** Bloque 1 — Recepción, Pesaje y Laboratorio de Entrada

**Tipo:** Funcional

**Nombre:** Gestión y resolución de lotes de entrada en cuarentena

**Descripción:** El sistema deberá proveer una bandeja de gestión para los lotes de entrada en estado EN\_CUARENTENA (bloqueados automáticamente por exceso de impurezas EXC-07 en RF-013, o retenidos manualmente ante alertas abiertas de humedad EXC-05 o discrepancia de ley EXC-06), desplegando su origen, contrato, TMS y ensayo certificado en modo de solo lectura sin permitir alterar pesos ni resultados químicos. El sistema deberá habilitar al **Ingeniero Metalurgista** para retener preventivamente lotes con alertas EXC-05 o EXC-06 antes de su consumo y para resolver cada lote en cuarentena con justificación técnica obligatoria mediante dos rutas: autorizar su paso a **mezcla controlada (APROBADO\_MEZCLA)** —habilitándolo exclusivamente para dilución calculada con mineral limpio en el Bloque 2 sin permitir alimentación directa al molino— o declarar su **rechazo definitivo por calidad (RECHAZADO\_CALIDAD)** —excluyéndolo del inventario procesable y notificando al área Comercial para gestión de reclamo—.

Cuando se requiera levantar directamente la cuarentena sin remediación previa para consumo normal, el sistema deberá restringir dicha acción como un ***override*** **exclusivo del Gerente de Operaciones** con motivo obligatorio. Toda retención, resolución o *override* deberá estampar marca temporal oficial del servidor, usuario responsable y registro en AuditLog, sumando las TMS del lote al acumulado del contrato vigente (RF-008) únicamente cuando sea aceptado bajo mezcla controlada o liberación excepcional y bloqueando en todo momento la alimentación a proceso de lotes en estado EN\_CUARENTENA o RECHAZADO\_CALIDAD.

**Fuente:** Proceso PR-003 y enlace con PR-004, Swimlane 1 (RN-06, RN-10, EXC-05, EXC-06, EXC-07, estados y aprobaciones) y Modelo RBAC Niveles 1, 2 y 3 (Actividades 2 y 6).

**Justificación:** Responde a NEC-01 y enlaza con NEC-02 (OBJ-01 y OBJ-05), impidiendo que mineral contaminado o en disputa ingrese sin control al circuito de molienda y ofreciendo una resolución auditable mediante mezcla controlada, reclamo comercial o excepción gerencial.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-007, RF-008, RF-012 y RF-013. Habilita el manejo de inventarios y mezclas controladas en tolvas y *stockpiles* (Bloque 2).

**Precondiciones:** Usuario autenticado con rol Ingeniero Metalurgista (para retención preventiva, aprobación de mezcla o rechazo) o Gerente de Operaciones (para *override* directo); existencia de un lote de entrada en estado EN\_CUARENTENA o con alerta EXC-05/EXC-06 abierta previo a su consumo.

**Criterios de aceptación:**

* El sistema impide alimentar al molino o incorporar al saldo libre cualquier lote en estado EN\_CUARENTENA o RECHAZADO\_CALIDAD, manteniendo pesos y leyes certificadas en modo de solo lectura durante toda la revisión.  
* El Ingeniero Metalurgista puede pasar manualmente a EN\_CUARENTENA un lote que presente alertas EXC-05 o EXC-06 antes de su consumo en planta, exigiendo motivo técnico obligatorio.  
* El Ingeniero Metalurgista puede resolver un lote en cuarentena únicamente con motivo obligatorio hacia APROBADO\_MEZCLA (habilitado solo para dilución en el Bloque 2 y sumando sus TMS al contrato) o hacia RECHAZADO\_CALIDAD (excluido del inventario procesable, sin sumar TMS aceptadas y notificado a Comercial).  
* Únicamente el Gerente de Operaciones puede ejecutar la liberación directa sin mezcla (override) de un lote en cuarentena con motivo obligatorio, bloqueando el intento para cualquier otro rol (incluidos Metalurgia, Comercial y Administrador).  
* Toda retención, cambio de estado o *override* registra fecha/hora del servidor, usuario, estado anterior, estado nuevo y justificación en AuditLog.

**Verificación:** Prueba funcional y de seguridad (bloqueo de consumo sobre lotes retenidos o rechazados, retención manual ante EXC-05/EXC-06, resolución a APROBADO\_MEZCLA y RECHAZADO\_CALIDAD, prueba negativa de *override* por roles no gerenciales y verificación en AuditLog).

**Estado:** Validado

> **Observaciones de decisiones de diseño (RF-015 — separadas de la especificación para trazabilidad en Actividad 10):**

> * **Consolidación automática vs. confirmación manual:** Dado que la descarga física del camión ya ocurrió en patio durante el Bloque 1, el sistema consolida automáticamente las TMS y leyes en el inventario oficial de la tolva o *stockpile* asignado apenas el laboratorio certifica el ensayo (`RF-013`) o se resuelve la cuarentena (`RF-014`), dejando cualquier reubicación física posterior al control de *rehandling* (`RF-016`). *Alternativa futura:* exigir una confirmación manual adicional de recepción en patio antes de sumar el lote al saldo consolidado.  
> * **Separación visual de saldo oficial vs. pendiente (`data lag`):** Cada tolva o *stockpile* despliega de forma diferenciada su **saldo oficial consolidado** (TMS certificadas y leyes ponderadas reales) y su **saldo referencial pendiente de laboratorio** (TMH y ley declarada de lotes en estado `PENDIENTE_LAB`), mitigando el desfase analítico sin distorsionar la contabilidad oficial. *Alternativa más estricta:* ocultar los lotes `PENDIENTE_LAB` en las vistas operativas de patio hasta contar con certificado químico.  
>    \_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

### 

### **BLOQUE 2 Gestión de Tolvas y *Stockpiles*** 

### **RF-015 — Consolidación de inventario oficial en tolvas y *stockpiles* y recálculo ponderado de leyes**

**ID:** RF-015

**Módulo1**

Bloque 2 — Gestión de Tolvas y *Stockpiles*

**Tipo:** Funcional

**Nombre:** Consolidación de inventario oficial en tolvas y *stockpiles* y recálculo ponderado de leyes

**Descripción:** El sistema deberá consolidar automáticamente en el inventario oficial de la tolva o *stockpile* asignado (RF-010) cada lote de entrada que alcance estado `CERTIFICADO` (RF-013), `APROBADO_MEZCLA` o liberación excepcional por *override* (RF-014), incorporando sus Toneladas Métricas Secas (TMS) y recalculando de forma automática las leyes promedio ponderadas de metales valiosos, impurezas (As, Hg) y humedad estrictamente por masa seca (Leynueva=TMSactual⋅Leyactual+TMSlote⋅LeyloteTMSactual+TMSloteLeynueva​=TMSactual​+TMSlote​TMSactual​⋅Leyactual​+TMSlote​⋅Leylote​​), nunca como promedio aritmético simple. El sistema deberá conservar el desglose trazable de lotes y minas de origen que conforman cada unidad, diferenciar el saldo libre del material en condición `APROBADO_MEZCLA` (sujeto a dilución controlada) y excluir del inventario procesable todo lote en estado `EN_CUARENTENA` o `RECHAZADO_CALIDAD`.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

Para gestionar el desfase analítico (*data lag*) sin comprometer la contabilidad oficial, la consulta de cada tolva o *stockpile* deberá separar visualmente el **saldo oficial consolidado** (TMS y leyes ponderadas certificadas), el **saldo referencial en espera de laboratorio** (TMH y ley declarada de lotes `PENDIENTE_LAB`) y el porcentaje de ocupación respecto a la capacidad máxima de RF-005. Asimismo, ante la emisión de una nueva versión certificada de re-ensayo sobre un lote aún fuera de balances cerrados (RF-013), el sistema deberá recalcular automáticamente la composición ponderada de la unidad afectada dejando registro en `AuditLog`.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Fuente:** Proceso `PR-004`, Necesidad `NEC-02`, Objetivo `OBJ-01`, Swimlane 1 (`RN-10` y perfiles de Químico/Metalurgista) y flujo de homogeneización en pilas.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Justificación:** Responde directamente a NEC-02 (OBJ-01 y OBJ-05), eliminando el manejo de *stockpiles* como "caja negra" con promedios estáticos y brindando visibilidad en tiempo real de tonelajes secos, composición química ponderada y lotes pendientes de laboratorio.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Prioridad:** Alta (`Must`)

**Dependencias:** Depende de RF-002, RF-004, RF-005, RF-007, RF-010, RF-012, RF-013 y RF-014. Habilita los movimientos internos/*rehandling* (RF-016), la simulación de mezclas (RF-017) y el balance metalúrgico (Bloque 4).

**Precondiciones:** Tolvas y *stockpiles* registrados en estado `ACTIVO` (RF-005); existencia de lotes con destino asignado (RF-010) y estado `PENDIENTE_LAB`, `CERTIFICADO`, `APROBADO_MEZCLA` o liberado por *override*.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Criterios de aceptación:**

* Mientras un lote permanezca en `PENDIENTE_LAB`, sus toneladas aparecen únicamente en el indicador referencial pendiente de laboratorio (TMH) sin alterar el saldo oficial en TMS ni la ley ponderada certificada de la pila.  
* Al certificarse un lote conforme (`RF-013`) o habilitarse por resolución (`RF-014`), el sistema consolida automáticamente sus TMS en el inventario oficial de la ubicación asignada, recalcula la ley promedio ponderada por TMS para cada elemento y actualiza el porcentaje de ocupación.  
* El recálculo ponderado se verifica con masas desiguales (por ejemplo, 10 TMS10 TMS al 5%5% combinadas con 90 TMS90 TMS al 1%1% deben producir 1.4%1.4% y nunca 3%3%).  
* Los lotes `EN_CUARENTENA` y `RECHAZADO_CALIDAD` quedan excluidos del inventario procesable libre, mientras los lotes `APROBADO_MEZCLA` se mantienen identificados para exigir dilución controlada antes del molino.  
* Ante una nueva versión de re-ensayo válida (`RF-013`) fuera de un balance cerrado, el sistema recalcula automáticamente las leyes ponderadas de la unidad afectada y registra el evento en `AuditLog`.  
   \_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable-3.pdf

**Verificación:** Prueba funcional y matemática (separación visual `PENDIENTE_LAB` vs. saldo oficial en TMS, verificación exacta de la fórmula ponderada con masas dispares, exclusión de lotes en cuarentena/rechazados, trazabilidad de orígenes y recálculo tras re-ensayo).

**Estado:** Validado

**Observaciones de decisiones de diseño (RF-016 — separadas de la especificación para trazabilidad en Actividades 10 y 11):**

* **Modelo operativo de patio y recepción (Modelo A vs. Modelo B):** En plantas concentradoras existen dos formas de manejar el desfase entre la descarga del camión y los resultados de laboratorio: el *Modelo A* (descarga directa a pila productiva usando ley declarada provisional y reconciliación posterior) y el *Modelo B* (descarga inmediata en una tolva o cancha de recepción temporal segregada, y apilamiento hacia el *stockpile* productivo únicamente tras la certificación analítica). Se adopta el **Modelo B** porque la planta recibe mineral de múltiples minas proveedoras externas, donde la medición independiente de peso y ley de cabeza es crítica tanto para liquidación/reclamos comerciales como para aislar lotes en cuarentena sin contaminar pilas productivas. *Consideración futura:* este modelo puede revisarse hacia el Modelo A si en la validación final o en una fase posterior se decide operar con descarga directa y recálculo provisional-a-definitivo.  
* **Modelo de registro de movimientos en patio y evolución de actores (8 vs. 9 roles activos):** Para sincronizar el trabajo físico de maquinaria en patio con el software se evaluaron dos esquemas: (1) *Coordinación por radio \+ registro en sala de control*, donde el Operador de Patio permanece como actor físico de campo y el Operador de Planta o el Ingeniero Metalurgista confirman el movimiento en el MES; y (2) *Registro directo en campo mediante tablet industrial*, lo que implicaría reactivar al **Operador de Patio (ACT-03)** como usuario autenticado del sistema. Para esta versión se adopta el esquema de **coordinación por radio \+ registro en sala de control** con el fin de mantener los **8 roles activos** definidos en RF-001 y RF-002. *Consideración futura:* en la validación integral final del proyecto (Actividad 11\) o en una versión posterior se podrá evaluar el paso de **8 a 9 actores activos** incorporando la estación propia del Operador de Patio (ACT-03) y ajustando el catálogo RBAC en un solo corte consolidado.  
* **Ajustes por topografía (alcance diferido):** El sinceramiento físico de inventario en pilas mediante levantamiento topográfico se deja documentado como consideración conocida del dominio, pero queda fuera de RF-016 para evaluarse junto con la variación de inventarios ($\Delta I$) en el Bloque 4 únicamente si resulta requerido para el alcance final.

### **RF-016 — Registro de apilamiento y movimientos internos (*rehandling*) sin doble conteo**

**ID:** RF-016

**Módulo / Bloque:** Módulo 1 — Recepción, Laboratorio y *Stockpiles* \| Bloque 2 — Gestión de Tolvas y *Stockpiles*

**Tipo:** Funcional

**Nombre:** Registro de apilamiento y movimientos internos (*rehandling*) sin doble conteo

**Descripción:** El sistema deberá permitir al **Operador de Planta** y al **Ingeniero Metalurgista** (registrando en sala de control tras la confirmación física coordinada por radio con patio) ejecutar dos tipos de movimientos internos de mineral sobre infraestructura en estado ACTIVO (RF-005) perteneciente a una misma ruta tecnológica: (a) el **apilamiento de lotes certificados** desde una zona o tolva de recepción temporal hacia un *stockpile* productivo compatible, cambiando el estado del lote a ASIGNADO\_STOCKPILE e incorporando sus Toneladas Métricas Secas (TMS) y leyes certificadas al inventario oficial de la pila destino; y (b) el **remanejo interno (*rehandling*)** entre *stockpiles* productivos o desde un *stockpile* hacia una tolva de alimentación, transfiriendo atómicamente una cantidad específica de TMS desde la unidad origen hacia la unidad destino con marca temporal automática del servidor y motivo operativo.

Antes de confirmar cualquier movimiento, el sistema deberá validar que la ubicación origen posea saldo oficial consolidado suficiente (RF-015), que la unidad destino cuente con capacidad disponible y compatibilidad de ruta tecnológica (LIXIVIACION o FLOTACION según RF-005), y recalcular automáticamente las leyes promedio ponderadas por masa seca (metales valiosos, impurezas As/Hg y humedad) en la unidad destino transfiriendo proporcionalmente la composición química del origen. El sistema deberá garantizar en todo momento la conservación de masa sin doble conteo, asegurando que ningún apilamiento ni movimiento de *rehandling* se contabilice como nueva recepción ni altere los acumulados de contratos de suministro (RF-008). Asimismo, deberá impedir el traslado hacia pilas productivas de lotes en estado PENDIENTE\_LAB, EN\_CUARENTENA o RECHAZADO\_CALIDAD; cuando el movimiento involucre material en condición APROBADO\_MEZCLA, la unidad destino deberá heredar la trazabilidad de lotes origen y conservar la marca de dilución controlada obligatoria. Tras su confirmación, cada registro quedará inmutable y trazado íntegramente en AuditLog.

**Fuente:** Proceso PR-004, Necesidad NEC-02, Objetivo OBJ-01 (KPI-02 y KPI-08), Swimlane 1 y 2 (estado ASIGNADO\_STOCKPILE y traspaso a *stockpile*), Modelo RBAC (Actividad 2\) y Matriz de Alcance — Recepción y *Stockpiles* (Actividad 6).

**Justificación:** Responde directamente a NEC-02 (OBJ-01 y OBJ-05), habilitando el ciclo operativo real del Modelo B (recepción segregada → apilamiento en *stockpiles* productivos y remanejos de patio) mientras erradica el doble conteo de toneladas y mantiene actualizada la composición química ponderada real de cada pila.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-005, RF-007 y RF-015. Habilita la disponibilidad actualizada de pilas para la simulación de mezclas (*blending*) y control de alimentación al molino (RF-017) y la trazabilidad de inventarios del Bloque 4\.

**Precondiciones:** Usuario autenticado con rol Operador de Planta o Ingeniero Metalurgista; unidades origen y destino en estado ACTIVO (RF-005); existencia de lotes habilitados o saldo oficial consolidado en la unidad origen (RF-015).

**Criterios de aceptación:**

* Al confirmar el apilamiento de un lote en estado CERTIFICADO, APROBADO\_MEZCLA o liberado por *override* desde recepción temporal hacia un *stockpile* compatible, el sistema descuenta el lote de la zona de recepción, actualiza su estado a ASIGNADO\_STOCKPILE, suma sus TMS al inventario oficial del destino y recalcula automáticamente sus leyes promedio ponderadas por masa seca.  
* Al confirmar un movimiento interno de *rehandling* válido entre pilas o tolvas activas, el sistema descuenta exactamente las TMS transferidas del origen, las suma al destino recalculando proporcionalmente su composición química ponderada, y mantiene inalterados el total global de mineral recepcionado y el acumulado de contratos (RF-008).  
* El sistema bloquea cualquier movimiento que supere el saldo oficial disponible en origen, exceda la capacidad libre del destino, involucre unidades en estado INACTIVO o EN\_MANTENIMIENTO, o intente mezclar rutas tecnológicas incompatibles (LIXIVIACION con FLOTACION).  
* El sistema impide trasladar hacia pilas productivas lotes en estado PENDIENTE\_LAB, EN\_CUARENTENA o RECHAZADO\_CALIDAD; cuando se traslada material APROBADO\_MEZCLA, la unidad destino conserva la trazabilidad de impurezas y la exigencia de dilución controlada antes de molienda.  
* Todo movimiento confirmado queda bloqueado contra edición directa y registra en AuditLog usuario, rol, fecha/hora del servidor, tipo de movimiento (apilamiento o *rehandling*), ubicación origen y destino, lote(s) o TMS transferidas, saldos antes/después y motivo operativo, rechazando la ejecución por cualquier rol distinto a Operador de Planta o Ingeniero Metalurgista.

**Verificación:** Prueba funcional, matemática y de seguridad (apilamiento de lote certificado con cambio de estado a ASIGNADO\_STOCKPILE, conservación exacta de masa total y metal fino en *rehandling* sin doble conteo ni impacto en RF-008, bloqueos por saldo, capacidad, ruta incompatible y estados restringidos, propagación de APROBADO\_MEZCLA, pruebas negativas de autorización por rol y verificación en AuditLog).

**Estado:** Validado

**Observaciones de decisiones de diseño (RF-017 — separadas de la especificación para trazabilidad en Actividades 10 y 11):**

* **Enfoque de *blending* (Modelo 2 actual vs. Modelo 3 como extensión de alto valor):** Entre los esquemas utilizados en la industria minera (receta declarativa simple, simulador interactivo *what-if*, optimizador matemático por Programación Lineal y modelado espacial 3D), para la versión base se adopta el **Modelo 2 (Simulador Interactivo Manual *What-If* sobre promedio ponderado)**, donde el Ingeniero Metalurgista selecciona pilas compatibles y ajusta cantidades o proporciones viendo el recálculo instantáneo antes de emitir la orden. No obstante, se deja documentado el **Modelo 3 (Optimizador Matemático Automático mediante Programación Lineal / Simplex-MILP)** como una alternativa técnicamente viable y altamente valiosa para el dominio —capaz de sugerir automáticamente proporciones óptimas dadas metas de ley y techos de impurezas—, sujeta a evaluación según disponibilidad de tiempo de desarrollo o posible integración asistida mediante el módulo de IA (Bloque 6).  
* **Bloqueo estricto ante techo de impurezas:** Se establece bloqueo duro en la emisión de la Orden de *Blending* cuando la mezcla ponderada supera el límite operativo de arsénico o mercurio, obligando a continuar diluyendo con mineral limpio y reservando cualquier liberación excepcional (*override*) exclusivamente al Gerente de Operaciones con justificación auditable.  
* **Agrupación de planificación y consumo en RF-017 (y separación en UI):** Se consolidan en una sola especificación la emisión de la Orden de *Blending* (Ingeniero Metalurgista) y el registro de alimentación efectiva por balanza de faja con descuento atómico de *stockpiles* (Operador de Planta) para cerrar de forma cohesiva el Bloque 2 en tres requisitos (`RF-015` a `RF-017`); a nivel de interfaz de usuario, ambas capacidades operan en vistas diferenciadas según rol, vinculadas mediante la Orden de *Blending* Vigente.  
   \_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

### **RF-017 — Simulación y autorización de mezclas (*blending*) de entrada y control de alimentación a molienda**

**ID:** RF-017

**Módulo / Bloque:** Módulo 1 — Recepción, Laboratorio y *Stockpiles* \| Bloque 2 — Gestión de Tolvas y *Stockpiles*

**Tipo:** Funcional

**Nombre:** Simulación y autorización de mezclas (*blending*) de entrada y control de alimentación a molienda

**Descripción:** El sistema deberá proveer al **Ingeniero Metalurgista** un simulador interactivo manual de mezclas (*blending* de entrada) que despliegue únicamente tolvas y *stockpiles* productivos en estado `ACTIVO` con saldo oficial disponible (RF-015 y RF-016), filtrados por ruta tecnológica (`LIXIVIACION` o `FLOTACION`) y excluyendo todo material en estado `PENDIENTE_LAB`, `EN_CUARENTENA` o `RECHAZADO_CALIDAD`. Al seleccionar una o varias unidades compatibles e ingresar manualmente las toneladas (TMS) o proporciones porcentuales planificadas, el sistema deberá recalcular en tiempo real —sin alterar todavía los inventarios— la ley de cabeza proyectada de cada metal valioso (fblend=∑(Mi⋅fi)∑Mifblend​=∑Mi​∑(Mi​⋅fi​)​), la humedad promedio ponderada y la concentración resultante de impurezas penalizables (As, Hg), validando que las proporciones sumen 100%100%, que ninguna unidad exceda su saldo oficial disponible y que la mezcla resultante no supere el techo operativo permitido de impurezas para alimentación al molino. Ante cualquier exceso de impurezas (incluyendo material en condición `APROBADO_MEZCLA` sin dilución suficiente), el sistema deberá bloquear la emisión de la orden hasta alcanzar una mezcla dentro de especificación, admitiendo únicamente liberación excepcional (*override*) por el **Gerente de Operaciones** con motivo obligatorio en `AuditLog`. Al confirmar una simulación conforme, el sistema deberá emitir una **Orden de *Blending* Vigente** trazable y visible para el **Operador de Planta** en sala de control.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

Durante la operación del turno, el sistema deberá registrar la alimentación efectiva hacia el circuito de molienda vinculada a la orden de *blending* vigente, adquiriendo el tonelaje húmedo totalizado (FTMHFTMH​) desde la interfaz de balanza de faja (API/JSON) o mediante captura manual validada por el **Operador de Planta** únicamente cuando se encuentre activa la bandera técnica de contingencia de RF-006 (EXC-12). Aplicando la humedad ponderada de la mezcla vigente, el sistema deberá calcular automáticamente el tonelaje seco alimentado (FTMS=FTMH×(1−%Humedad100)FTMS​=FTMH​×(1−100%Humedad​)), descontar de forma atómica y proporcional el saldo oficial de los *stockpiles* origen impidiendo saldos negativos, emitir la alerta de agotamiento prematuro o desviación de receta (EXC-11) cuando alguna pila asignada resulte insuficiente, y consolidar las variables oficiales de alimentación del período (FTMSFTMS​ y ley de cabeza ponderada ff) para consumo del monitoreo de planta (Bloque 3\) y del balance metalúrgico (Bloque 4), manteniendo cada registro inmutable y trazado en `AuditLog`.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Fuente:** Proceso PR-004 y enlace con PR-005, Necesidad NEC-02, Objetivo OBJ-01, Swimlane 3 (SWL-03: RN-11, RN-12, RN-13, EXC-11 y EXC-12), Recomendación de Arquitectura de Simulador de *Blending* Virtual (Actividad 2\) y Matriz de Alcance / Supuestos SUP-01 y SUP-02 (Actividad 6).

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Justificación:** Responde directamente a NEC-02 (OBJ-01 y OBJ-05) y habilita NEC-03 y NEC-05, reemplazando mezclas subjetivas en hojas de cálculo por una planificación controlada y verificable, impidiendo el ingreso de cargas contaminadas al molino y fijando con exactitud la masa seca alimentada (FTMSFTMS​) que sostiene la conservación de masa del balance metalúrgico.

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-004, RF-005, RF-006, RF-007, RF-014, RF-015 y RF-016. Habilita el monitoreo operativo por turno (Módulo 2 / Bloque 3\) y provee la alimentación oficial (FTMSFTMS​ y ff) al cierre del balance metalúrgico (Módulo 3 / Bloque 4).

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Precondiciones:** Usuario autenticado con rol Ingeniero Metalurgista (simulación y emisión de órdenes de *blending*), Operador de Planta (registro de alimentación a molienda) o Gerente de Operaciones (liberación excepcional); existencia de al menos una tolva o *stockpile* productivo en estado `ACTIVO` con saldo oficial consolidado (RF-015/RF-016).

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Criterios de aceptación:**

* En el simulador interactivo de *blending*, el sistema muestra únicamente unidades productivas en estado `ACTIVO` con saldo oficial consolidado, impide combinar rutas tecnológicas incompatibles (`LIXIVIACION` con `FLOTACION`) y excluye todo lote en estado `PENDIENTE_LAB`, `EN_CUARENTENA` o `RECHAZADO_CALIDAD`.  
* Al ingresar o ajustar manualmente toneladas o porcentajes, el sistema recalcula instantáneamente la ley de cabeza ponderada por TMS, la humedad ponderada y las concentraciones de As y Hg sin modificar aún los inventarios, validando que las proporciones sumen 100%100% y no superen el saldo disponible de ninguna pila.  
* Si la concentración ponderada resultante de As o Hg excede el techo operativo configurado (o si incluye material `APROBADO_MEZCLA` sin dilución suficiente), el sistema bloquea la emisión de la Orden de *Blending* hasta corregir la mezcla, permitiendo únicamente liberación excepcional por Gerente de Operaciones con motivo obligatorio registrado en `AuditLog`.  
* Al registrar una alimentación a molienda (FTMHFTMH​) vía API de balanza de faja —o captura manual etiquetada bajo contingencia EXC-12 según RF-006—, el sistema calcula automáticamente FTMSFTMS​, descuenta atómica y proporcionalmente el saldo oficial de los *stockpiles* origen bloqueando saldos negativos, y emite la alerta EXC-11 si alguna pila asignada se agota antes de completar la orden.  
* La emisión de órdenes de *blending* queda restringida al Ingeniero Metalurgista y el registro de alimentación en turno al Operador de Planta (o ingesta API autorizada), quedando cada orden y consumo inmutable, consolidado como FTMSFTMS​ y ff oficiales y auditado en `AuditLog`.  
   \_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Verificación:** Prueba funcional, matemática y de seguridad (exactitud del promedio ponderado en simulación interactiva con masas dispares, bloqueo ante rutas incompatibles, estados restringidos o exceso de As/Hg, prueba de *override* exclusivo de Gerente de Operaciones, cálculo exacto de FTMSFTMS​ y descuento atómico sin saldos negativos, disparo de EXC-11 y modo contingencia EXC-12, pruebas negativas de autorización por rol y verificación en `AuditLog`).

\_ Sistema industrial para plantas de procesamiento de minerales (oro, cobre, zinc) que reciben roca extraída de distintas minas, la trituran, muelen y someten a flotación o lixiviación para obtener concentrado exportable ac-1.pdf

**Estado:** Validado

### 

# MODULO 2

Observaciones:;  
**Métrica flexible de granulometría (% pasante malla $-200$ Tyler y/o ${P}_{80}$):** En molienda industrial el grado de liberación del mineral suele expresarse de dos formas complementarias: el **porcentaje pasante por malla $-200$ Tyler** (qué fracción del mineral atraviesa un tamiz de $75\mu \ m$, por ejemplo mínimo \$80\\%\$) y el **${P}_{80}$ en micras** (tamaño de abertura por debajo del cual pasa el \$80\\%\$ de la muestra). Para esta versión se permite configurar en la receta cualquiera de las dos métricas —o ambas— según el circuito; *consideración futura:* en la validación final o durante la implementación podrá estandarizarse una única métrica obligatoria si el equipo lo requiere.  
**Soporte a topología de circuitos en serie/paralelo (DOC-040):** La receta se asocia por circuito o línea operativa (permitiendo líneas paralelas de flotación o lixiviación y sus etapas en serie); queda anotado para el corte de consolidación final (Actividad 11\) incorporar el sub-registro explícito de circuitos/líneas dentro del catálogo maestro de infraestructura (RF-005).

### **RF-018**

**ID:** RF-018

**Módulo / Bloque:** Módulo 2 — Operación y Monitoreo de Planta \| Bloque 3 — Monitoreo Operativo por Turno

**Tipo:** Funcional

**Nombre:** Definición y publicación versionada de receta metalúrgica (*setpoints*) por circuito

**Descripción:** El sistema deberá permitir exclusivamente al **Ingeniero Metalurgista** crear, publicar y versionar la **Receta Operativa (*setpoints*)** vigente para cada circuito o línea de procesamiento activa —soportando la operación simultánea de circuitos en paralelo (FLOTACION o LIXIVIACION) y sus etapas en serie—, con referencia opcional a la Orden de *Blending* vigente y su ley de cabeza ponderada (RF-017). Para cada circuito, la receta deberá definir valores objetivo y bandas de tolerancia (mínimo, objetivo y máximo) correspondientes a:

* Tasa de alimentación a molienda ($t/h$).  
* Densidad de pulpa ($g/c{m}^{3}$) y porcentaje de sólidos.  
* Granulometría de liberación, admitiendo su especificación en porcentaje pasante por malla $-200$ Tyler, en ${P}_{80}$ ($\mu m$) o en ambas métricas de forma simultánea.  
* Rango operativo de pH.  
* Tasas de dosificación específica ($g/t$) para los reactivos activos vinculados al circuito en RF-004 (cal, xantatos, cianuro, floculante).  
* Parámetros objetivo de espesamiento (% de sólidos en *underflow* y umbral operativo de torque de rastras dentro del límite máximo físico de RF-005).  
* Límite máximo permitido de ley en colas por cada metal valioso trazado (% Cu, % Zn, g/t Au).

Antes de publicar, el sistema deberá validar que todos los parámetros sean no negativos, que las bandas cumplan coherencia matemática ($mínimo\leq objetivo\leq máximo$), que los porcentajes permanezcan acotados en \$\[0\\%, 100\\%\]\$ y que ningún valor exceda los rangos físicos absolutos configurados en RF-004 y RF-005. Cada actualización sobre una receta vigente deberá exigir motivo técnico obligatorio, generar una nueva versión numerada de aplicación estrictamente no retroactiva (válida solo para lecturas y evaluaciones posteriores), publicarse de inmediato en modo de solo lectura para el **Operador de Planta** y el **Analista de Control de Calidad**, y quedar registrada íntegramente en AuditLog (RF-007).

**Fuente:** Procesos PR-005 a PR-009, Necesidades NEC-03, NEC-04 y NEC-07, Objetivos OBJ-02 y OBJ-05, Perfil de Ingeniero Metalurgista y Modelo RBAC Nivel 2 (Actividad 2), Requisitos DOC-012 a DOC-020 y DOC-040, Swimlanes 4 y 5 (SWL-04 y SWL-05) y Restricciones 4.1 (Actividad 6).

**Justificación:** Responde directamente a NEC-03 y NEC-04 (OBJ-02 y OBJ-05), eliminando el ajuste reactivo "a ciegas" y la variabilidad entre guardias al entregar a Operación y Calidad consignas técnicas únicas, validadas y trazables por circuito.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-004, RF-005, RF-007 y RF-017. Habilita la herencia automática de metas en la apertura de turnos (RF-019), el cálculo de dosificación proporcional teórica (RF-020), la evaluación de granulometría y colas (RF-021) y la detección en línea de desviaciones (RF-022).

**Precondiciones:** Usuario autenticado con rol Ingeniero Metalurgista; existencia de elementos químicos, reactivos e infraestructura/circuitos activos en RF-004 y RF-005.

**Criterios de aceptación:**

* Un Ingeniero Metalurgista autenticado puede publicar una Receta Operativa para un circuito activo ingresando valores objetivo y bandas válidas, pudiendo definir la granulometría mediante % pasante malla $-200$, ${P}_{80}$ ($\mu m$) o ambos, quedando disponible de inmediato en modo de solo lectura para Operador de Planta y Analista de Calidad.  
* El sistema rechaza cualquier receta que contenga valores negativos, bandas incoherentes ($mínimo>objetivo$ o $objetivo>máximo$), porcentajes superiores al \$100\\%\$, reactivos o metales inactivos (RF-004) o umbrales que superen los límites físicos de los equipos (RF-005).  
* Al modificar una receta existente, el sistema exige motivo técnico obligatorio, incrementa el número de versión conservando inmutable la versión anterior, aplica los nuevos *setpoints* únicamente a registros posteriores (no retroactividad) y registra el cambio con valores anterior y nuevo en AuditLog.  
* Cualquier intento de crear, editar o versionar *setpoints* por parte de roles distintos al Ingeniero Metalurgista (incluyendo Operador de Planta, Analista de Calidad o Administrador del Sistema) es rechazado por el sistema.

**Verificación:** Prueba funcional y de seguridad (publicación de receta por circuito en paralelo con granulometría en % malla $-200$, ${P}_{80}$ y combinada; rechazo de bandas incoherentes y fuera de límites físicos de RF-004/RF-005; versionado no retroactivo con motivo obligatorio; consulta en solo lectura por Planta y Calidad; pruebas negativas de autorización por rol y verificación en AuditLog).

**Estado:** Propuesto

**Observaciones de decisiones de diseño (RF-019 — separadas de la especificación para trazabilidad en Actividades 10 y 11):**

* **Apertura explícita con modelo Maestro–Detalle (Turno general \+ circuitos activos):** Se adopta un único turno de guardia como cabecera operativa (responsable, franja horaria, notas de relevo y estado global) que contiene en su detalle uno o varios circuitos activos operando en paralelo, cada uno con su propia Receta Operativa (RF-018), Orden de *Blending* (RF-017) y grilla independiente de ventanas cada 2 horas. Este modelo refleja el trabajo real de un Operador de Planta desde una consola centralizada, evita duplicar aperturas y cierres por línea y permite detener un circuito individual sin interrumpir las líneas paralelas. *Alternativa futura:* en plantas de gran escala con salas de control independientes por línea, podrá migrarse a turnos completamente desacoplados por circuito.  
* **Transición flexible en relevos (PENDIENTE\_CIERRE):** Para evitar paralizar el arranque de la guardia entrante cuando el turno saliente todavía espera un ensayo final de colas o validaciones de su última ventana, la apertura del nuevo turno transiciona automáticamente el turno previo a estado PENDIENTE\_CIERRE (habilitado solo para completar registros pendientes y cerrar, sin generar nuevas ventanas) y bloquea únicamente la coexistencia de dos turnos en estado ABIERTO dentro de la misma franja horaria.  
* **Extensión de topología en catálogo maestro (RF-005):** Al igual que en RF-018, queda anotado para el corte de consolidación final (Actividad 11\) incorporar formalmente el sub-registro de circuitos o líneas de procesamiento dentro del catálogo de infraestructura física (RF-005).

### **RF-019 — Apertura explícita y gestión de turnos operativos (modelo Maestro–Detalle por circuito)**

**ID:** RF-019

**Módulo / Bloque:** Módulo 2 — Operación y Monitoreo de Planta \| Bloque 3 — Monitoreo Operativo por Turno

**Tipo:** Funcional

**Nombre:** Apertura explícita y gestión de turnos operativos (modelo Maestro–Detalle por circuito)

**Descripción:** El sistema deberá permitir al **Operador de Planta** autenticado abrir explícitamente un **turno operativo general de guardia** (nivel maestro) en estado ABIERTO, seleccionando la jornada y franja horaria del esquema vigente en RF-006 (por ejemplo, 2 turnos de 12 horas o 3 turnos de 8 horas) y marcando uno o más **circuitos o líneas de procesamiento** en estado ACTIVO que operarán durante dicha guardia —soportando operación simultánea de circuitos en paralelo de FLOTACION o LIXIVIACION, e impidiendo incluir circuitos en estado INACTIVO o EN\_MANTENIMIENTO—. Al confirmar la apertura, el sistema deberá estampar automáticamente la fecha y hora oficial del servidor, registrar al operador responsable, desplegar las observaciones de relevo dejadas por la guardia anterior y permitir anotar condiciones iniciales de recepción del turno.

Por cada circuito activo incorporado en el detalle del turno, el sistema deberá automáticamente: (a) heredar y vincular la última versión vigente de su **Receta Operativa (*setpoints*)** publicada en RF-018 —bloqueando la inclusión de cualquier circuito que no posea receta publicada—; (b) enlazar su **Orden de *Blending* Vigente** y ley de cabeza ponderada desde RF-017; y (c) generar su grilla independiente de ventanas de control obligatorias conforme a la periodicidad de RF-006 (valor base: cada 120 minutos), inicializadas en estado PENDIENTE para el seguimiento conjunto del Operador de Planta (RF-020) y del Analista de Control de Calidad (RF-021).

Para garantizar la continuidad en los relevos sin bloquear la operación entrante, si al abrir una nueva franja horaria el turno anterior aún permanece en estado ABIERTO (por ejemplo, a la espera de resultados finales de colas), el sistema deberá cambiar automáticamente el turno saliente a estado PENDIENTE\_CIERRE —permitiendo únicamente completar lecturas rezagadas y ejecutar su cierre formal sin aceptar nuevas ventanas—, e impedir en todo momento que coexistan dos turnos en estado ABIERTO en la misma franja horaria. Durante el turno abierto, el sistema deberá permitir incorporar o marcar fuera de servicio un circuito individual sin cerrar el turno de las líneas paralelas, mantener la consulta en modo solo lectura para el Analista de Calidad, el Ingeniero Metalurgista y el Gerente de Operaciones, y registrar cada apertura y transición de estado en AuditLog (RF-007).

**Fuente:** Procesos PR-005 a PR-009, Necesidades NEC-03, NEC-04 y NEC-07, Objetivos OBJ-02 y OBJ-05 (KPI-03 y KPI-08), Temporalidad y Turnos (TERM-043 y TERM-044), Perfil de Operador de Planta (Actividad 2\) y Esquema de Turnos de RF-006.

**Justificación:** Responde a NEC-03, NEC-04 y NEC-07 (OBJ-02 y OBJ-05), estructurando el flujo continuo 24/7 en guardias auditables con responsable identificado y soporte real a circuitos en paralelo, eliminando la pérdida de contexto entre relevos y evitando bloqueos artificiales en el cambio de turno.

**Prioridad:** Alta (Must)

**Dependencias:** Depende de RF-002, RF-005, RF-006, RF-007, RF-017 y RF-018. Habilita el registro bihorario de operación de planta (RF-020), la certificación bihoraria de granulometría y colas (RF-021), la detección de desviaciones (RF-022) y el registro de paradas y cierre controlado de turno (RF-023).

**Precondiciones:** Usuario autenticado con rol Operador de Planta; esquema horario y periodicidad configurados en RF-006; al menos un circuito en estado ACTIVO (RF-005) con una Receta Operativa vigente publicada en RF-018.

**Criterios de aceptación:**

* Al ejecutar la apertura explícita seleccionando una franja horaria de RF-006 y uno o más circuitos en estado ACTIVO con receta publicada (RF-018), el sistema crea el turno general en estado ABIERTO con marca temporal automática del servidor, asigna al Operador de Planta responsable, vincula por cada circuito su receta vigente y Orden de *Blending* (RF-017) y genera grillas independientes de ventanas obligatorias según la periodicidad de RF-006 (por ejemplo, 6 ventanas por circuito en un turno de 12 horas).  
* La pantalla de apertura muestra las observaciones de relevo de la guardia inmediatamente anterior y permite registrar notas iniciales de la guardia entrante.  
* Si el turno de la franja anterior aún no ha cerrado al iniciarse el siguiente relevo, el sistema permite abrir el nuevo turno pasando automáticamente el turno anterior a estado PENDIENTE\_CIERRE (habilitado solo para concluir pendientes y cierre), mientras bloquea la apertura de un segundo turno en estado ABIERTO para la misma franja horaria.  
* El sistema impide incluir en el turno cualquier circuito en estado INACTIVO o EN\_MANTENIMIENTO o que carezca de Receta Operativa en RF-018, y permite activar o detener un circuito individual dentro del turno abierto sin afectar las grillas de los circuitos paralelos.  
* Únicamente el Operador de Planta puede abrir turnos operativos (rechazando intentos de cualquier otro rol), quedando la consulta habilitada para Analista de Calidad, Ingeniero Metalurgista y Gerente de Operaciones, y registrada cada apertura y transición en AuditLog.

**Verificación:** Prueba funcional y de seguridad (apertura explícita Maestro–Detalle con múltiples circuitos paralelos en esquemas 2x12 h y 3x8 h; generación independiente de grillas por circuito; herencia automática de RF-018 y RF-017; transición automática a PENDIENTE\_CIERRE en relevo y bloqueo de doble turno en la misma franja; bloqueos por circuito inactivo/en mantenimiento o sin receta; pruebas negativas de autorización por rol y verificación en AuditLog).

**Estado:** Validado

# Actividad 8\. Casos de uso a partir de lo requisitos funcionales actuales: 

# **Iteración 1 (Sub-bloque 0.1 — Identidad y Control de Acceso)** Casos de uso 1 y 2\. 

# CU-001: Gestionar cuentas de usuario y asignación de rol único (RBAC) 

ID: CU-001

*Requisito funcional Asociado:* RF-001 (con inclusión obligatoria de RF-07 Audit Log)

Prioridad: MUST

*Actor Principal*: Administrador del sistema (ACT-09)

*Actores Secundarios*: Ninguno. Interactúa con el sistema interno de Bitácora de Auditoría Audit log. 

*Objetivo en Contexto:*   Crear, consultar, modificar (incluyendo el cambio de rol único) y desactivar lógicamente las cuentas de usuario de la plataforma, garantizando unicidad de acceso, asignación estricta de un único rol activo y separación entre autoridad técnica y autoridad de negocio 

*Precondiciones:*

El usuario ejecutante ha iniciado sesión con una cuenta en estado activo cuyo rol único es **Administrador del Sistema**.

El catálogo oficial de roles del sistema se encuentra cargado (Operador de Báscula, Químico/Laboratorio, Operador de Planta, Analista de Calidad, Ingeniero Metalurgista, Gerente de Operaciones, Responsable Comercial y Administrador del Sistema).

*Disparador (Trigger):* El Administrador del Sistema selecciona el módulo de Gestión de Cuentas y Roles para dar de alta, consultar, actualizar o desactivar a un usuario de la planta

* 

Escenario Principal (Happy Path) 

1. El administrador del sistema accede al panel de administración de usuarios y solicita consultar el listado de cuentas existentes o registrar una cuenta nueva.   
2. Para crear una cuenta el Administrador ingresa el identificador único de usuario, el correo electrónico, los datos de identificación y selecciona exactamente un rol válido del catálogo oficial.  
3. El sistema valida que el identificador y el correo no existan previamente en la base de datos y verifica que el rol seleccionado no reciba permisos transaccionales o de aprobación de negocio si corresponde al rol Administrador del Sistema   
4. El sistema crea la cuenta en estado activo con el rol único asignado y la habilita para autenticarse (CU-002).  
5. (Variante de actualización) Si el Administrador selecciona una cuenta existente para modificar sus datos o cambiar su rol, el sistema sustituye el rol anterior por el nuevo rol seleccionado, garantizando que nunca coexistan dos roles activos en la misma cuenta   
6. (Variante de desactivación) Si el Administrador decide retirar el acceso a un usuario, ejecuta la acción de desactivar cuenta (sin eliminación física); el sistema revoca el acceso inmediato de la cuenta manteniendo intactos sus registros operativos y trazas históricas.  
7. Inclusión (\<\<incluye\>\> RF-007): El sistema registra de forma automática e inmutable en AuditLog la operación ejecutada (creación, modificación, cambio de rol o desactivación), con marca de tiempo, usuario administrador ejecutante, entidad afectada, estado anterior y estado nuevo.  
     
     
     
     
     
     
     
   

Escenarios Alternativos y Excepciones

**E1 — Identificador o correo duplicado (en paso 3):** El sistema detecta que el identificador de usuario o correo ya está registrado; rechaza la creación, informa el conflicto al Administrador y conserva los registros previos sin alteración.

**E2 — Intento de asignación de múltiples roles (en pasos 2 o 5):** Si la petición intenta asociar más de un rol activo simultáneamente a una cuenta, el sistema bloquea la operación por violación de la regla de rol único 

**E3 — Violación de separación de autoridad técnica vs. negocio (en pasos 3 o 5):** Si el Administrador intenta otorgar permisos de operación o aprobación de negocio (pesaje, certificación química, aprobación de balances o liberación comercial) a una cuenta con rol **Administrador del Sistema**, el sistema bloquea la acción.

**E4 — Intento de eliminación física (en paso 6):** El sistema no expone ni permite borrado físico de cuentas con o sin historial; solo habilita el cambio de estado a inactivo para preservar la trazabilidad permanente.

**E5 — Ejecución por rol no autorizado (en paso 1):** Si cualquier usuario con rol distinto a Administrador del Sistema intenta invocar esta función, el sistema rechaza la solicitud y registra la denegación RBAC en AuditLog (RF-002 / RF-007).

**\[Agregado\] Protección contra bloqueo administrativo total (Anti-Lockout) en CU-001:** El sistema debe impedir que el Administrador del Sistema desactive su propia cuenta en sesión o desactive la **última cuenta activa** con rol Administrador del Sistema. De lo contrario, la plataforma quedaría sin nadie autorizado para gestionar usuarios o banderas técnicas (RF-006).

**\[Agregado\] Revocación inmediata de sesión al cambiar rol o desactivar cuenta (CU-001 → CU-002):** Si el Administrador cambia el rol único de un usuario o desactiva su cuenta mientras este mantiene una sesión abierta, el sistema debe invalidar inmediatamente su sesión/token activo en el backend para que no siga operando con permisos del rol anterior hasta que expire la sesión.

Poscondiciones

* La cuenta creada, actualizada o desactivada queda persistida con exactamente un rol válido del catálogo oficial y su cambio queda trazado de forma inmutable en AuditLog

# CU-002: Autenticar usuario, controlar acceso RBAC y cerrar sesión

1. El usuario accede a la interfaz de autenticación e ingresa su identificador de usuario y contraseña.  
2. El sistema verifica que la cuenta exista, se encuentre en estado activo, no posea un bloqueo temporal vigente y que las credenciales coincidan.  
3. El sistema inicia la sesión del usuario, consulta su rol único asignado y carga estrictamente la matriz de permisos correspondiente dentro de los cinco niveles de autoridad definidos.  
4. El sistema habilita en la interfaz únicamente las vistas, consultas y operaciones autorizadas para dicho rol.  
5. Durante la sesión, cada vez que el usuario invoca una operación o ruta protegida, el sistema valida la autorización por rol tanto en la interfaz como en el procesamiento interno del servidor (defensa a profundidad).  
6. Al concluir su operación, el usuario ejecuta la acción de **cerrar sesión**; el sistema invalida la sesión activa e impide continuar accediendo a funciones protegidas sin una nueva autenticación.

Escenarios Alternativos y Excepciones

* **E1 — Credenciales inválidas o cuenta inactiva (en paso 2):** Si la contraseña es incorrecta o la cuenta fue desactivada por el Administrador, el sistema deniega el acceso mostrando un mensaje claro sin revelar información sensible de la cuenta, incrementa el contador de intentos fallidos (cuando corresponda) y registra el evento en AuditLog (\<\<incluye\>\> RF-007).  
* **E2 — Bloqueo temporal por intentos fallidos consecutivos (en paso 2):** Si el usuario supera el número máximo configurable de intentos fallidos consecutivos (valor base sugerido: 5 intentos), el sistema bloquea temporalmente el acceso de la cuenta durante el tiempo parametrizado en RF-006, informa al usuario y registra automáticamente el bloqueo en AuditLog (\<\<incluye\>\> RF-007).   
*   
* **E3 \- \[Agregado\] Desbloqueo manual anticipado por contingencia operativa (CU-001 y CU-002):** En CU-002 (excepción E2), cuando una cuenta queda bloqueada temporalmente por superar el máximo de intentos fallidos, además de levantarse el bloqueo automáticamente al cumplirse el tiempo configurado en RF-006, el Administrador del Sistema debería poder **desbloquear manualmente** la cuenta desde CU-001 (registrando el evento en AuditLog). Esto evita detener la báscula o el laboratorio si un operador bloquea su acceso al inicio de un turno.  
*   
* **E4 — Intento de ejecución de acción fuera de rol / violación RBAC (en paso 5):** Si un usuario autenticado intenta ejecutar una operación ajena a su rol (por ejemplo: Operador de Báscula intentando editar un contrato, Responsable Comercial intentando liberar un lote en cuarentena, Ingeniero Metalurgista intentando registrar un pesaje o alterar una ley química certificada, o Administrador del Sistema intentando aprobar un balance o certificar un ensayo), el sistema rechaza la petición tanto en la interfaz como en el backend, conserva intactos los datos y registra la denegación RBAC en AuditLog (\<\<incluye\>\> RF-007).

Poscondiciones

* En acceso exitoso: el usuario opera con una sesión activa acotada exclusivamente a los permisos de su rol único.  
* En cierre de sesión: la sesión queda invalidada.  
* En fallos, bloqueos o denegaciones RBAC: el incidente queda registrado de forma inmutable en AuditLog.

# **Iteración 2 (Sub-bloque 0.2 — Administración de Datos Maestros de Planta)** 

Se especifican los casos de uso **CU-003**, **CU-004** y **CU-005**, cubriendo la fuente única de verdad (Master Data) requerida por los subsistemas operativos de la planta. 

# CU-003: Administrar catálogo maestro de proveedores mineros y flota autorizada.

ID: CU-003

Requisito Funcional Asociado: RF-003 (depende de RF-002 e invoca \<\<incluye\>\> RF-007 — AuditLog).

Prioridad: Alta (Must).

Actor Principal: Administrador del Sistema (ACT-09).

Actores Secundarios: Ninguno (interactúa con el subsistema interno de Bitácora de Auditoría AuditLog).

Objetivo en Contexto: Crear, consultar, actualizar y cambiar el estado operativo (ACTIVO, INACTIVO o SUSPENDIDO) de minas proveedoras, choferes autorizados y vehículos mineros, garantizando integridad referencial, unicidad de claves, parámetros gravimétricos válidos y preservación del historial operativo.

Precondiciones:

El usuario ejecutante se encuentra autenticado con una cuenta activa cuyo rol único es Administrador del Sistema.

Para registrar o vincular un chofer o un vehículo minero, la mina proveedora correspondiente debe existir previamente en el sistema en estado ACTIVO.

Disparador (Trigger): El Administrador del Sistema accede al submódulo Proveedores y Flota para registrar, consultar, actualizar o suspender/desactivar una mina proveedora, chofer o camión minero.

Escenario Principal (Happy Path)

1. El Administrador del Sistema ingresa al submódulo de **Proveedores y Flota** y selecciona la entidad maestra a gestionar (mina proveedora, chofer o vehículo minero).  
2. (Registro de mina proveedora) El Administrador ingresa el código identificador único, nombre o razón social, identificación de yacimiento o concesión y establece su estado inicial como ACTIVO.  
3. (Registro de chofer autorizado) El Administrador ingresa el documento de identidad único, nombre completo, selecciona una mina proveedora en estado ACTIVO y fija su estado operativo.  
4. (Registro de vehículo minero) El Administrador ingresa la matrícula o placa única, asocia una mina proveedora en estado ACTIVO, registra la capacidad máxima legal de carga en toneladas, la tara histórica de referencia en toneladas (línea base antifraude para báscula) y establece su estado operativo.  
5. El sistema verifica la unicidad de todos los identificadores clave (códigos de mina, documentos de identidad y matrículas), confirma la existencia y estado ACTIVO de la mina proveedora asociada, y valida que la capacidad máxima de carga y la tara histórica de referencia sean estrictamente mayores a cero.  
6. El sistema guarda el registro maestro y lo habilita de inmediato para consulta y selección en los módulos de Contratos y Básculas.  
7. (Variante de actualización o cambio de estado) Si el Administrador modifica datos o cambia el estado operativo de una entidad a INACTIVO o SUSPENDIDO, el sistema actualiza el estado impidiendo su selección en nuevas recepciones mientras conserva visibles sus operaciones históricas.  
8. Inclusión (\<\<incluye\>\> RF-007): El sistema registra automáticamente en AuditLog la creación, modificación o cambio de estado ejecutado, incluyendo identificador del evento, marca de tiempo, usuario administrador, entidad afectada, valor anterior y valor nuevo.

Escenarios Alternativos y Excepciones

* **E1 — Identificador duplicado o mina proveedora inválida (en paso 5):** Si el código de mina, documento de identidad o matrícula ya existe, o si se intenta vincular un chofer o vehículo a una mina inexistente o no ACTIVA, el sistema rechaza la operación informando el motivo exacto.  
* **E2 — Parámetros gravimétricos inválidos (en paso 5):** Si la capacidad máxima legal de carga o la tara histórica de referencia es menor o igual a cero, el sistema rechaza el guardado y solicita valores físicamente válidos.  
* **E3 — Intento de eliminación física con historial (en paso 7):** Si la mina, chofer o vehículo posee contratos o transacciones operativas históricas asociadas, el sistema prohíbe la eliminación física y solo permite cambiar su estado a INACTIVO o SUSPENDIDO.  
* **E4 — Acceso por rol no autorizado (en paso 1):** Si cualquier usuario distinto al Administrador del Sistema intenta crear, editar o cambiar estados en este catálogo, el sistema deniega la acción y registra el evento RBAC en AuditLog.

Poscondiciones

* La entidad maestra queda persistida con claves únicas y estado operativo válido, habilitando o restringiendo su uso en Contratos y Básculas sin alterar el historial existente.  
* La acción queda registrada de forma inmutable en AuditLog.

Mejoras recomendadas \[Agregado\]

* **\[Agregado\] Alerta e impacto en cascada al suspender o inactivar una mina proveedora:** Cuando el Administrador cambie el estado de una mina proveedora a SUSPENDIDO o INACTIVO, el sistema debería mostrar una advertencia indicando cuántos choferes, vehículos activos y contratos vigentes dependen de ella y bloquear automáticamente en báscula a toda la flota vinculada a dicha mina mientras dure la suspensión, evitando que un camión de una mina suspendida ingrese por omisión operativa.  
* **\[Agregado\] Regla de coherencia entre tara histórica y capacidad de carga:** Además de validar que ambos valores sean mayores a cero, conviene verificar que la tara histórica de referencia y la capacidad máxima de carga estén dentro de rangos físicamente plausibles para camiones mineros (por ejemplo, impedir que por error de digitación se registre una tara de 500 t o una capacidad menor a 1 t), previniendo falsas alarmas de fraude (EXC-02) en báscula.

# CU-004: Administrar catálogo maestro de elementos químicos, tipos de mineral y reactivos 

**ID:** CU-004

**Requisito Funcional Asociado:** RF-004 (depende de RF-002 e invoca \<\<incluye\>\> RF-007 — AuditLog).

**Prioridad:** Alta (Must).

**Actor Principal:** Administrador del Sistema (ACT-09).

**Actores Secundarios:** Ninguno (interactúa con el subsistema interno de Bitácora de Auditoría AuditLog).

**Objetivo en Contexto:** Crear, consultar, actualizar y desactivar lógicamente (ACTIVO / INACTIVO) los elementos químicos trazados, tipos de mineral con su ruta tecnológica y reactivos químicos autorizados, estandarizando unidades base, rangos físicos plausibles y la protección histórica ante cambios de unidad o borrado.

**Precondiciones:**

El usuario ejecutante se encuentra autenticado con una cuenta activa cuyo rol único es **Administrador del Sistema**.

Para registrar o actualizar un tipo de mineral, todos los elementos químicos trazados que se le vinculen deben existir previamente en estado ACTIVO.

**Disparador (Trigger):** El Administrador del Sistema ingresa al submódulo **Catálogo Metalúrgico y Químico** para dar de alta, consultar, editar o inactivar un elemento químico, tipo de mineral o reactivo.

Escenario Principal (*Happy Path*)

1. El Administrador del Sistema accede al submódulo de **Catálogo Metalúrgico y Químico** y selecciona el registro maestro a gestionar (elemento químico, tipo de mineral o reactivo químico)12.  
2. *(Registro de elemento químico trazado)* El Administrador ingresa el símbolo químico único (ej. `Au`, `Cu`, `Zn`, `As`, `Hg`), nombre, clasificación (`METAL_VALIOSO` o `IMPUREZA_PENALIZABLE`), unidad base oficial de almacenamiento (`%`, `g/t` o `ppm`), rango físico de validez analítica (límite mínimo y máximo) y estado operativo `ACTIVO`.  
3. *(Registro de tipo de mineral)* El Administrador ingresa el código único, nombre o descripción, clasificación geológica (`SUPERFICIAL_OXIDOS` con ruta directa a `LIXIVIACION`, o `PROFUNDA_SULFUROS` con ruta directa a `FLOTACION`), selecciona los elementos químicos trazados activos aplicables y fija su estado `ACTIVO`.  
4. *(Registro de reactivo químico)* El Administrador ingresa el código único, nombre del reactivo (ej. cianuro, xantatos, cal, floculante), etapa o circuito aplicable (`LIXIVIACION`, `FLOTACION`, `REGULACION_PH` o `ESPESAMIENTO`), unidad base oficial de dosificación (`g/t`, `kg/h` o `L/min`), límite físico máximo admisible por intervalo operativo y estado `ACTIVO`.  
5. El sistema valida la unicidad de códigos y símbolos químicos, comprueba la coherencia matemática de los límites físicos (mínimo $\geq 0$, máximo $>$ mínimo, porcentajes \$\\le 100\\%\$) y verifica que los elementos asociados a un tipo de mineral estén en estado `ACTIVO`13\.  
6. El sistema almacena los registros en estado `ACTIVO` y los habilita de inmediato para los módulos consumidores (contratos, báscula, laboratorio, dosificación en planta y balance metalúrgico)1114.  
7. *(Variante de desactivación lógica)* Si el Administrador cambia el estado de un elemento, tipo de mineral o reactivo a `INACTIVO`, el sistema impide su selección en nuevas operaciones preservando intacta su consulta en el historial.  
8. **Inclusión (\<\<incluye\>\> RF-007):** El sistema registra automáticamente en `AuditLog` toda creación, modificación o cambio de estado ejecutado en el catálogo.

Escenarios Alternativos y Excepciones

1. **E1 — Código/símbolo duplicado o límites físicos incoherentes (en paso 5):** Si el símbolo químico o código ya existe, algún límite es negativo, el máximo es menor o igual al mínimo, o un porcentaje excede el \$100\\%\$, el sistema rechaza el guardado señalando el error específico1314.  
2. **E2 — Intento de cambio de unidad base o borrado físico con historial (en paso 7):** Si el elemento químico, tipo de mineral o reactivo ya posee ensayos de laboratorio, dosificaciones, lotes, balances o contratos asociados, el sistema bloquea tanto la eliminación física como la modificación de su unidad base oficial, permitiendo únicamente la desactivación lógica a `INACTIVO`1314\.  
3. **E3 — Vinculación de mineral a elemento inactivo o inexistente (en paso 5):** Si el tipo de mineral referencia un elemento químico que no existe o está `INACTIVO`, el sistema rechaza la operación1113.  
4. **E4 — Acceso o edición por rol no autorizado (en paso 1):** Si un usuario con rol distinto a Administrador del Sistema intenta crear, editar o inactivar registros del catálogo, el sistema rechaza la operación permitiendo solo la consulta según su módulo14.

Poscondiciones

* El catálogo metalúrgico y químico queda actualizado con unidades estandarizadas e invariantes físicas válidas, disponible para la operación sin comprometer la integridad de los cálculos históricos.  
* El cambio queda registrado de forma inmutable en AuditLog.

Mejoras recomendadas \[Agregado\]

* **\[Agregado\] Bloqueo de inactivación de elementos vinculados a contratos o recetas activas:** Antes de permitir pasar un elemento químico o reactivo a INACTIVO, el sistema debería verificar si está referenciado por un contrato comercial vigente o una receta operativa activa en planta, exigiendo confirmación explícita o mostrando las dependencias activas para evitar interrupciones inesperadas en recepción, laboratorio o molienda.  
* **\[Agregado\] Factor de conversión explícito para contratos y visualización:** Dado que la unidad base de almacenamiento de un elemento es inmutable tras registrar historial (por ejemplo, As en ppm o %), conviene almacenar en el catálogo el factor de conversión estándar entre %, g/t y ppm para evitar errores aritméticos cuando distintos contratos o reportes expresen el mismo elemento en diferente escala.

# CU-005: Administrar catálogo maestro de infraestructura física de almacenamiento y retención.

**ID:** CU-005  
**Requisito Funcional Asociado:** RF-005 (depende de RF-002, RF-004 e invoca \<\<incluye\>\> RF-007 — AuditLog)  
**Prioridad:** Alta (*Must*)  
**Actor Principal:** Administrador del Sistema (ACT-09)  
**Actores Secundarios**: Ninguno (interactúa con el subsistema interno de Bitácora de Auditoría AuditLog)  
**Objetivo en Contexto:** Crear, consultar, actualizar y gestionar el estado operativo (ACTIVO, EN\_MANTENIMIENTO o INACTIVO) de tolvas de mineral, *stockpiles*, espesadores (incluyendo sus parámetros geométricos para cubicar $\Delta I$) y almacenes de concentrado seco, protegiendo saldos físicos activos y el historial operativo

Precondiciones:

1. El usuario ejecutante se encuentra autenticado con una cuenta activa cuyo rol único es Administrador del Sistema  
   2. Para registrar un almacén de concentrado seco, el metal valioso principal asociado debe existir previamente en estado `ACTIVO` en el catálogo metalúrgico (`CU-004` / `RF-004`)

Disparador (Trigger): 

El Administrador del Sistema ingresa al submódulo **Infraestructura Física de Planta** para registrar, consultar, actualizar o cambiar el estado de una unidad física

Escenario Principal (*Happy Path*)

1. El Administrador del Sistema accede al submódulo de Infraestructura Física de Planta y selecciona el tipo de unidad a gestionar: tolva de mineral, pila de homogeneización (*stockpile*), espesador (*thickener*) o almacén de concentrado seco.  
     
2. *(Registro de tolva de mineral)* Ingresa código único, nombre o ubicación, categoría (`GRUESOS` o `FINOS`), ruta tecnológica compatible (`LIXIVIACION` o `FLOTACION`), capacidad máxima operativa en toneladas (`TMH`/`TMS`) y estado `ACTIVO`  
     
3. *(Registro de stockpile)* Ingresa código único, nombre o zona en patio, ruta tecnológica compatible (`LIXIVIACION` para óxidos superficiales o `FLOTACION` para sulfuros profundos), capacidad máxima en `TMS` y estado `ACTIVO`.  
     
4. *(Registro de espesador)* Ingresa código único, nombre, corriente o circuito asignado (`CONCENTRADO` o `RELAVES`), parámetros geométricos reales para cubicación volumétrica (diámetro interno en metros, altura de sección cilíndrica en metros y altura del cono inferior en metros), límite físico máximo de altura de cama de sólidos (m), torque máximo de seguridad del rastrillo (`%`) y estado `ACTIVO`.  
5. *(Registro de almacén de concentrado seco)* Ingresa código único, nombre o bodega, metal principal almacenado (vinculado a un elemento valioso activo de `RF-004`), capacidad máxima en `TMS` y estado `ACTIVO`.  
     
6. El sistema valida la unicidad del código de instalación, comprueba que todas las capacidades, dimensiones geométricas y límites físicos sean estrictamente mayores a cero, verifica que el torque máximo no supere el \$100\\%\$ y confirma la vigencia del metal valioso asociado.  
     
7. El sistema guarda la unidad en estado `ACTIVO` y la habilita de inmediato en los módulos operativos correspondientes (enrutamiento en báscula, *stockpiles*, espesamiento, cubicación WIP y despacho).  
     
8. *(Variante de actualización o cambio de estado)* Si el Administrador actualiza la capacidad o cambia el estado de una unidad a `EN_MANTENIMIENTO` o `INACTIVO`, el sistema verifica que la capacidad no quede por debajo del saldo actual almacenado y, para `EN_MANTENIMIENTO`, restringe nuevas descargas o alimentaciones manteniendo trazable el inventario remanente.  
     
9. Inclusión (\<\<incluye\>\> RF-007): El sistema registra automáticamente en `AuditLog` la creación, modificación o cambio de estado ejecutado.  
   

Escenarios Alternativos y Excepciones

* **E1 — Código duplicado o parámetros geométricos/físicos inválidos (en paso 6):** Si el código ya existe, o si alguna capacidad, diámetro, altura o límite es menor o igual a cero, o el torque máximo supera el \$100\\%\$, el sistema rechaza la operación indicando el error específico.  
* **E2 — Intento de reducir capacidad o inactivar unidad con saldo activo (en paso 8):** Si una tolva, *stockpile* o almacén posee saldo de inventario mayor a cero y el Administrador intenta reducir su capacidad máxima por debajo de ese saldo o cambiar su estado a `INACTIVO`, el sistema bloquea la acción hasta que el inventario sea consumido o trasladado.  
* **E3 — Intento de eliminación física con historial (en paso 8):** Si la unidad física tiene movimientos de inventario, lecturas operativas o cierres de balance históricos asociados, el sistema prohíbe su eliminación física.  
* **E4 — Acceso o edición por rol no autorizado (en paso 1):** Si cualquier usuario con rol distinto a Administrador del Sistema intenta crear, editar o cambiar el estado de una unidad física, el sistema rechaza la solicitud permitiendo únicamente la consulta pertinente a su módulo.

Poscondiciones

* La unidad física queda registrada o actualizada con parámetros geométricos, capacidades y estado operativo consistentes, habilitando o restringiendo operaciones en planta sin comprometer inventarios ni trazabilidad.  
* El evento queda registrado de forma inmutable en `AuditLog`.

Mejoras recomendadas `[Agregado]`

* \[Agregado\] Validación geométrica de la altura máxima de cama en espesadores: Al registrar o editar un espesador, el sistema debería validar que el *límite físico máximo de altura de cama de sólidos* sea menor o igual a la suma útil de la altura cilíndrica y del cono inferior, evitando errores de configuración que distorsionen el cálculo de volumen de inventario en tránsito ($\Delta I$) en `SWL-05` y `SWL-06`.  
* \[Agregado\] Bloqueo de edición geométrica de espesadores durante un período de balance abierto: Si un espesador ya posee mediciones de nivel de cama o lecturas WIP registradas dentro de un turno o día aún no cerrado, conviene impedir que se modifique su diámetro o alturas hasta que se cierre el balance vigente (o generar un versionamiento geométrico por fecha), garantizando que el inventario inicial y final del período se cubiquen exactamente con la misma geometría.

# Iteración 3 (Sub-bloque 0.3 — Configuración Global y Auditoría) 

Se especifican los casos de uso CU-006 y CU-007 en formato Cockburn/Pressman, junto con el Diagrama de Casos de Uso UML consolidado del Módulo 0\. 

# CU-006: Administrar parámetros globales de operación, seguridad y banderas técnicas de contingencia.

**ID:** CU-006

**Requisito Funcional Asociado:** RF-006 (depende de RF-002 e invoca \<\<incluye\>\> RF-007 — AuditLog).

**Prioridad:** Alta (Must).

**Actores Principales (con autoridad segregada):**

* **Gerente de Operaciones (ACT-07):** Autoridad exclusiva sobre parámetros temporales y de control metalúrgico-contable.  
* **Administrador del Sistema (ACT-09):** Autoridad exclusiva sobre parámetros de seguridad, integración con n8n y banderas técnicas de contingencia.

**Actores Secundarios:** Roles operativos (solo consulta en los parámetros pertinentes a su módulo) y Bitácora de Auditoría (AuditLog).

**Objetivo en Contexto:** Consultar y actualizar de forma controlada los parámetros globales de operación, seguridad y banderas técnicas de contingencia (como ALLOW\_MANUAL\_WEIGHT), garantizando coherencia matemática y horaria, segregación estricta entre negocio y TI, motivo obligatorio en cambios sensibles y no retroactividad contable.

**Precondiciones:**

El usuario ejecutante ha iniciado sesión con una cuenta activa cuyo rol único es **Gerente de Operaciones** (para editar parámetros temporales o metalúrgico-contables) o **Administrador del Sistema** (para editar parámetros de seguridad, integración n8n o banderas técnicas).

**Disparador (Trigger):** El Gerente de Operaciones o el Administrador del Sistema accede al submódulo **Configuración Global y Auditoría** para consultar o modificar un parámetro operativo, de seguridad o una bandera técnica de contingencia.

Escenario Principal (Happy Path)

1. El actor autorizado ingresa al submódulo de **Configuración Global** y el sistema le habilita exclusivamente los parámetros editables correspondientes a su ámbito de autoridad.  
     
2. *(Flujo A — Gerente de Operaciones)* El Gerente actualiza los parámetros temporales o metalúrgico-contables: esquema y horarios de relevo de turnos diarios (por ejemplo, 2 turnos de 12 h o 3 de 8 h), periodicidad de registro en planta (base: 120 minutos), hora oficial de corte diario, modelo de circuito (2 o 3 productos), umbral de bloqueo por pérdidas no explicadas (base: 2 %), tolerancias de tara irregular y discrepancia de ley, o desviaciones estándar instrumentales de conciliación.  
     
3. *(Flujo B — Administrador del Sistema)* El Administrador actualiza los parámetros de seguridad e integración (máximo de intentos fallidos de acceso, duración del bloqueo temporal, webhooks de n8n y destinatarios de alertas) o activa/desactiva una bandera técnica de contingencia ante falla o ausencia de instrumentación física (ALLOW\_MANUAL\_WEIGHT para báscula o la bandera equivalente para lecturas de planta).  
4. Para toda modificación de umbrales contables/metalúrgicos o cambio de estado de banderas técnicas, el actor registra un **motivo obligatorio** documentado.  
     
5. El sistema valida la coherencia matemática y temporal: los turnos cubren exactamente 24 horas continuas sin huecos ni solapamientos, los porcentajes están acotados entre 0 % y 100 %, y los intervalos y desviaciones estándar son estrictamente mayores a cero.  
     
6. El sistema guarda la configuración aplicando la regla de **no retroactividad**: los nuevos valores rigen únicamente para turnos, transacciones y cierres posteriores al cambio, preservando intactos los resultados históricos.  
     
7. (Efecto de bandera activa) Si se activó una bandera técnica de contingencia (por ejemplo, ALLOW\_MANUAL\_WEIGHT), el sistema habilita el ingreso manual validado en la estación afectada, muestra un indicador visible de modo contingencia y etiqueta cada registro generado bajo ese modo hasta que la bandera sea desactivada.  
     
8. **Inclusión (\<\<incluye\>\> RF-007):** El sistema registra automáticamente en AuditLog la modificación de parámetros o el cambio de estado de la bandera técnica con valor anterior, valor nuevo y motivo.

Escenarios Alternativos y Excepciones

* **E1 — Violación de segregación entre negocio y TI (en pasos 1–3):** Si el Administrador del Sistema intenta modificar el umbral de pérdidas no explicadas o las varianzas de conciliación, o si el Gerente de Operaciones intenta activar ALLOW\_MANUAL\_WEIGHT o editar webhooks de n8n, el sistema rechaza la operación por falta de autoridad y registra la denegación RBAC en AuditLog.  
* **E2 — Parámetros incoherentes o motivo omitido (en pasos 4–5):** Si se intentan guardar turnos con huecos o solapamientos fuera de las 24 horas, porcentajes negativos o mayores al 100 %, intervalos o desviaciones menores o iguales a cero, o un cambio sensible sin motivo documentado, el sistema rechaza la actualización indicando el error específico.  
* **E3 — Consulta por roles operativos (en paso 1):** Si un usuario con rol distinto a Gerente o Administrador accede a la configuración, el sistema solo permite visualizar los parámetros pertinentes a su módulo y bloquea cualquier edición.

Poscondiciones

* La configuración global o bandera técnica queda actualizada y vigente únicamente hacia adelante (sin alterar cierres ni turnos ya finalizados).  
* El cambio queda trazado de forma inmutable en AuditLog.

Mejoras recomendadas \[Agregado\]

* **\[Agregado\] Caducidad automática o recordatorio periódico de banderas de contingencia:** Cuando ALLOW\_MANUAL\_WEIGHT o la bandera de lectura manual de planta permanezca activa por más de un período configurable (por ejemplo, 24 horas o un turno), el sistema debería emitir una alerta recurrente hacia Gerencia y Administración para evitar que el modo manual quede encendido indefinidamente por olvido tras reparar el hardware.  
* **\[Agregado\] Bloqueo de cambio de esquema de turnos o modelo de circuito con turno/período en curso:** Si existe un turno operativo abierto o un cierre diario en progreso, conviene diferir automáticamente la entrada en vigor de cambios estructurales (como pasar de 2 a 3 turnos o cambiar el circuito de 2 a 3 productos) hasta el inicio del siguiente día operativo para evitar turnos huérfanos o mezclas de cálculo dentro de una misma jornada.

# CU-007: Consultar y exportar la bitácora de auditoría inmutable (AuditLog)

ID: CU-007

Requisito Funcional Asociado: RF-007 (depende de RF-002).

Prioridad: Alta (Must).

Actores Principales (con visibilidad segregada):

* Gerente de Operaciones (ACT-07): Consulta y exportación integral de auditoría de negocio, operativa, metalúrgica, comercial, overrides y alertas críticas de seguridad.  
* Administrador del Sistema (ACT-09): Consulta y exportación de auditoría de seguridad, accesos, catálogos maestros, configuraciones técnicas y trazabilidad general del sistema (solo lectura).  
* Ingeniero Metalurgista (ACT-06): Consulta y exportación acotada exclusivamente a la categoría de trazabilidad operativa y metalúrgica.

Actores Secundarios: Ninguno.

Objetivo en Contexto: Consultar en modo estricto de solo lectura, filtrar cronológicamente y exportar en formatos CSV o PDF los eventos inmutables (append-only) registrados en AuditLog, aplicando estricta segregación de visibilidad según el rol autenticado.

Precondiciones:

El usuario ejecutante se encuentra autenticado con una cuenta activa cuyo rol único es Gerente de Operaciones, Administrador del Sistema o Ingeniero Metalurgista.

Existen eventos críticos registrados automáticamente por los módulos del sistema (CU-001 a CU-006 y procesos operativos).

Disparador (Trigger): El usuario autorizado ingresa al módulo de Bitácora de Auditoría (AuditLog) para investigar incidentes, revisar cambios de configuración/datos maestros o generar un reporte de auditoría.

Escenario Principal (Happy Path)

1. El usuario autorizado accede al módulo de consulta de AuditLog.  
2. El sistema identifica el rol único del usuario y aplica automáticamente el filtro de visibilidad correspondiente:  
   1. **Gerente de Operaciones:** Eventos de negocio, trazabilidad operativa/metalúrgica, eventos comerciales, overrides y alertas críticas de seguridad.  
   2. **Administrador del Sistema:** Eventos de seguridad y acceso, catálogos maestros (RF-003 a RF-005), configuraciones técnicas (RF-006) y trazabilidad general del sistema.  
   3. **Ingeniero Metalurgista:** Exclusivamente eventos de **trazabilidad operativa y metalúrgica** (báscula operativa, anulaciones/re-ensayos/cuarentenas en laboratorio, setpoints, correcciones de planta, ajustes de stockpiles/WIP y balances), ocultando eventos de seguridad/TI y de auditoría comercial o financiera.  
3. El usuario aplica filtros combinables por rango de fechas, usuario, rol, módulo, entidad afectada o tipo de acción.  
4. El sistema recupera y despliega las entradas en orden cronológico en modo de solo lectura, mostrando para cada evento: identificador único, marca de tiempo exacta, usuario y rol ejecutante, categoría de dominio, módulo, registro afectado, acción realizada, valor/estado anterior, valor/estado nuevo, motivo documentado y referencia de autorización si existió anulación u override.  
5. El usuario solicita exportar los resultados filtrados seleccionando formato **CSV** o **PDF**.  
6. El sistema genera y descarga el archivo respetando estrictamente los filtros aplicados y el ámbito de visibilidad autorizado para el rol del usuario.

Escenarios Alternativos y Excepciones

* **E1 — Acceso bloqueado a roles sin permiso global (en paso 1):** Si un Operador de Báscula, Químico/Laboratorio, Operador de Planta, Analista de Calidad o Responsable Comercial intenta acceder al módulo de AuditLog global, el sistema deniega el acceso y registra la tentativa RBAC en AuditLog.  
* **E2 — Intento de edición o eliminación de registros (en paso 4):** Si cualquier usuario autenticado —incluido el Administrador del Sistema— intenta modificar o eliminar una entrada de AuditLog, el sistema bloquea la operación bajo el modelo append-only y conserva intacto el registro original.  
* **E3 — Intento de consulta fuera de ámbito por Ingeniero Metalurgista (en pasos 2–3):** Si el Ingeniero Metalurgista intenta filtrar o consultar registros de accesos/contraseñas o modificaciones de contratos y tarifas comerciales, el sistema bloquea el acceso a esas categorías y devuelve únicamente eventos operativos y metalúrgicos.

Poscondiciones

* El usuario obtiene la evidencia cronológica solicitada (en pantalla o en archivo CSV/PDF) dentro de su ámbito de autoridad, manteniendo la inmutabilidad absoluta de la bitácora.  
* 

Mejoras recomendadas \[Agregado\]

* **\[Agregado\] Encadenamiento criptográfico (Hash Chaining) o verificación de integridad en exportaciones PDF:** Incorporar un código resumen (hash SHA-256) por fila o por reporte PDF exportado permite demostrar en auditorías externas o reclamos comerciales que el documento exportado desde AuditLog no fue alterado fuera del sistema.  
* **\[Agregado\] Límite y paginación en consultas masivas:** Dado que los eventos de planta y seguridad crecen de forma continua (append-only), conviene exigir paginación en pantalla y un rango máximo de fechas por exportación sincrónica (por ejemplo, 90 días) para evitar caídas de rendimiento en la base de datos.

