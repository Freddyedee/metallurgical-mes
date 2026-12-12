![][image1]

### **DA-001 — Distribución de la lógica de cálculo**

Aprobada

**Decisión:** distribuir las reglas de cálculo según las responsabilidades de negocio de cada módulo, permitiendo la reutilización de operaciones matemáticas comunes cuando esté justificada.

 **Justificación:** favorecer la independencia funcional, la cohesión y la localización de los cambios.

**Fundamento:** Pressman, capítulo 8, conceptos de diseño; arquitectura hexagonal proporcional e ISO/IEC 25010:2023.

**Consecuencia técnica:** no se construirá un módulo genérico que concentre indiscriminadamente todos los cálculos del MES.

**DA-002 — Comunicación entre módulos**

Aprobada

**Decisión:** establecer contratos explícitos de comunicación entre los módulos, ocultando sus detalles internos de implementación.

**Fundamento:** abstracción, encapsulamiento, ocultamiento de información y bajo acoplamiento.

**Atributos de calidad favorecidos:** mantenibilidad y modularidad.

**Consecuencia técnica:** cada módulo expondrá las operaciones y los datos necesarios para colaborar con otros módulos, sin que estos dependan directamente de su implementación interna.

**DA-003 — Arquitectura de persistencia**

Aprobada

**Decisión:** utilizar una única base de datos relacional PostgreSQL, estableciendo límites lógicos de propiedad y acceso a los datos de cada módulo.

**Fundamentos:**

* Independencia funcional.  
* Integridad referencial.  
* Consistencia transaccional.  
* Reducción de la complejidad accidental.  
* Proporcionalidad arquitectónica.

**Consecuencia técnica:** compartir una base de datos no significa que todos los módulos tengan libertad para modificar cualquier tabla.

## **DA-004 — Propiedad de las entidades del dominio**

**DA-004 — Asignación de responsabilidades**

Aprobada

**Decisión:** asignar la propiedad de los datos y sus reglas al módulo responsable de gestionarlos desde la perspectiva del negocio.

**Fundamento:** encapsulamiento, cohesión funcional y separación de responsabilidades.

**Consecuencia:** el módulo comercial será responsable de los contratos de suministro. Recepción podrá consultar su vigencia y condiciones mediante contratos de comunicación, pero no modificarlos directamente.

## **DA-005 — Independencia tecnológica del dominio**

Aprobada

**Decisión:** mantener las reglas de negocio y los cálculos del dominio independientes de las tecnologías de presentación, persistencia e integración.

**Fundamento de ingeniería de software:**

* Abstracción.  
* Inversión de dependencias (DIP).  
* Separación de intereses.  
* Independencia funcional.

**Justificación:** los cambios en Next.js, PostgreSQL, Supabase o n8n no deberían obligarnos a modificar las reglas metalúrgicas.

**Consecuencia técnica:** el dominio no dependerá directamente de tecnologías de infraestructura o presentación.

 **DA-006 — Organización interna de los módulos**

Pendiente de aprobación formal

**Decisión propuesta:** organizar internamente los módulos siguiendo una arquitectura hexagonal proporcional a su complejidad y criticidad.

| Elemento | Responsabilidad |
| ----- | ----- |
| Dominio | Entidades, reglas de negocio, cálculos e invariantes. |
| Aplicación | Coordinación y ejecución de los casos de uso. |
| Puertos | Contratos de interacción con el núcleo del software. |
| Adaptadores de entrada | Presentación, API y mecanismos de interacción. |
| Adaptadores de salida | Persistencia e integraciones externas. |

**Fundamento de ingeniería de software:**

* Arquitectura de puertos y adaptadores.  
* Modularidad.  
* Alta cohesión y bajo acoplamiento.  
* Separación de responsabilidades.  
* Ocultamiento de información.

**Justificación:** facilitar el mantenimiento y las pruebas independientes de los componentes, evitando imponer estructuras innecesariamente complejas a módulos sencillos.

**Consecuencia técnica:** no todos los módulos tendrán necesariamente la misma complejidad estructural. La separación será proporcional al riesgo, tal como argumentaste en tu ensayo.

 **Decisión arquitectónica DA-007**

**RBAC con roles y permisos preestablecidos**

Aprobada

El administrador gestionará las cuentas y asignará uno de los ocho roles oficiales, pero no podrá crear roles nuevos ni modificar sus permisos.

Fundamento: menor privilegio, separación de funciones, simplicidad de diseño y prevención de escalamiento de privilegios.

## **DA-008 — Persistencia de roles y definición de permisos**

**Propuesta  aprobada:**

* Almacenar los roles como un catálogo relacional preestablecido.  
* Definir los permisos de cada rol en el código del módulo de identidad.  
* Incorporar nuevos roles mediante cambios controlados y versionados del software.

**Fundamento:** simplicidad, mantenibilidad, trazabilidad y control de cambios.

## **Registro vigente de decisiones arquitectónicas**

| ID | Decisión | Estado |
| ----- | ----- | ----- |
| DA-001 | Distribución especializada de la lógica de cálculo. | Aprobada |
| DA-002 | Comunicación entre módulos mediante contratos. | Aprobada |
| DA-003 | Base de datos PostgreSQL única con propiedad lógica delimitada. | Aprobada |
| DA-004 | Propiedad de las entidades según su responsabilidad de negocio. | Aprobada |
| DA-005 | Independencia tecnológica del dominio. | Aprobada |
| DA-006 | Organización interna mediante arquitectura hexagonal proporcional. | Aprobada |
| DA-007 | RBAC con roles y permisos preestablecidos. | Aprobada |
| DA-008 | Persistencia de roles en PostgreSQL y definición de permisos en código. | Aprobada |

**D2 — Organización interna del software**  

## **D2.1 — Arquitectura hexagonal**

**Lectura recomendada en Pressman**

7.ª edición de *Ingeniería del software: un enfoque práctico*.

* Capítulo 8: Conceptos de diseño.  
* Capítulo 9: Diseño de la arquitectura.  
* Capítulo 10: Diseño en el nivel de componentes.

**D2.2 — Diseño de la estructura interna** 

![][image2]

**D3.1 — Diseño conceptual de datos** 

### **Extracción inicial de información**

Del RF-001, RF-002 y sus casos de uso podemos identificar los siguientes elementos:

| Elemento | Responsabilidad |
| ----- | ----- |
| Usuario | Representar una cuenta dentro del sistema. |
| Rol | Determinar la autoridad asignada al usuario. |
| Permiso | Representar una operación autorizada. |
| Sesión | Representar el acceso autenticado. |
| Evento de auditoría | Conservar evidencia de las acciones realizadas. |
| Configuración de seguridad | Establecer los parámetros de acceso y bloqueo. |

Son elementos conceptuales candidatos, **no necesariamente seis tablas de base de dato**

![][image3]

Unidad de trabajo propuesta

| Elemento | Selección |
| ----- | ----- |
| Módulo | Identidad y Control de Acceso |
| Requisito | RF-001 |
| Caso de uso | CU-001 |
| Actor | Administrador del Sistema |
| Capa inicial | Dominio |
| Persistencia | Diferida hasta definir el comportamiento y sus contratos |
| Interfaz gráfica | Diferida |

**Objetivo inmediato:** diseñar una representación del usuario, sus roles y sus comportamientos que pueda funcionar y verificarse independientemente de PostgreSQL y Next.js.

