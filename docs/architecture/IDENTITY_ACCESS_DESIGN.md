# Identity Access Design

**Versión:** 0.3  
**Etapa:** E2 — Diseño de políticas y contratos del núcleo  
**Estado:** Borrador consolidado para aprobación E2-A; no autoriza
implementación  
**Documento canónico:** `docs/architecture/IDENTITY_ACCESS_DESIGN.md`  
**Trazabilidad:** RF-001 / CU-001, RF-002 / CU-002, corte mínimo de
RF-006 y RF-007; DA-001 a DA-008. DA-009 continúa pendiente.

> Esta versión consolida el documento 0.1, la revisión técnica de 0.2 y
> las decisiones humanas aprobadas durante E2-A. Las decisiones futuras
> P-04 y P-10 permanecen pendientes y no bloquean la aprobación del
> diseño E2-A ni la implementación de las políticas puras de E2, siempre
> que se respeten las exclusiones aquí indicadas. La aprobación E2-A
> autoriza comenzar la implementación de E2; no equivale al cierre de
> G2.

## 1. Objetivo

Definir las políticas de autorización, bloqueo de cuentas y gestión de
sesiones del módulo Identity.

El diseño debe mantener el dominio independiente de infraestructura y
permitir incorporar nuevas acciones y permisos conforme evolucionen los
módulos del MES.

La matriz de permisos de esta etapa cubre únicamente las capacidades de
identidad y seguridad justificadas por los requisitos y decisiones
disponibles. No limita la futura incorporación de permisos para nuevos
módulos cuando existan requisitos, casos de uso y contratos definidos.

## 2. Alcance

Incluye:

- RF-001 / CU-001: gestión de usuarios.
- RF-002 / CU-002: autenticación, autorización y sesiones.
- Corte mínimo de RF-006: configuración de seguridad.
- Corte mínimo de RF-007: auditoría de seguridad.

No incluye todavía operaciones metalúrgicas, proveedor de autenticación,
persistencia física, migraciones ni interfaces gráficas.

**Aclaración de trazabilidad:** este alcance describe lo que se diseña
en E2; no significa que RF-002, RF-006 o RF-007 estén implementados ni
que deban marcarse como requisitos completados en `PROJECT_STATUS.md`.
El estado administrativo se actualizará únicamente cuando exista
aprobación y evidencia real.

## 3. Política RBAC

Se utilizarán los ocho roles oficiales de `ROLE_CODES`, definidos en
`src/modules/identity/domain/role.ts`.

La matriz será fija en código, tipada, inmutable y con denegación por
defecto. No existirán roles dinámicos, permisos individuales asignables
ni múltiples roles por usuario en este incremento (DA-007 y DA-008).

El catálogo oficial se consumirá directamente mediante `ROLE_CODES` e
`isRoleCode()`. No se creará un puerto `RoleCatalog`: los ocho roles son
un catálogo cerrado en código y no requieren consulta a una fuente
externa.

### 3.1 Catálogo de permisos de identidad

- `identity.users.list`
- `identity.users.read`
- `identity.users.create`
- `identity.users.update`
- `identity.users.changeRole`
- `identity.users.deactivate`
- `identity.users.unlock`
- `identity.users.revokeSessions`

`identity.users.activate` queda como propuesta futura sujeta a P-04. No
forma parte de los permisos que se implementarán en E2.

### 3.2 Catálogo de permisos de seguridad y sesión

- `security.policy.read`
- `security.policy.update`
- `session.logout`

### 3.3 Matriz de autorización del diseño

| Permiso                         |         `SYSTEM_ADMIN` | Otros siete roles | Estado                                         |
|---------------------------------|-----------------------:|------------------:|------------------------------------------------|
| `identity.users.list`           |                     Sí |                No | Incluido                                       |
| `identity.users.read`           |                     Sí |                No | Incluido                                       |
| `identity.users.create`         |                     Sí |                No | Incluido                                       |
| `identity.users.update`         |                     Sí |                No | Incluido                                       |
| `identity.users.changeRole`     |                     Sí |                No | Incluido                                       |
| `identity.users.deactivate`     |                     Sí |                No | Incluido                                       |
| `identity.users.unlock`         |                     Sí |                No | Aprobado en P-06                               |
| `identity.users.revokeSessions` | Sí, sobre otro usuario |                No | Aprobado en P-06                               |
| `identity.users.activate`       |              Pendiente |                No | P-04; excluido de E2                           |
| `security.policy.read`          |                     Sí |                No | Incluido en el diseño; reconciliar con el plan |
| `security.policy.update`        |                     Sí |                No | Incluido                                       |
| `session.logout`                |      Sí, sesión propia | Sí, sesión propia | Incluido                                       |

`SYSTEM_ADMIN` será el único rol autorizado para las operaciones
administrativas de identidad y configuración. Los ocho roles podrán
cerrar su propia sesión mediante `session.logout`.

No se permitirá a otros roles administrar usuarios, consultar o
modificar políticas de seguridad ni revocar sesiones de terceros. El
Administrador tampoco recibirá permisos transaccionales metalúrgicos por
su condición administrativa. Las futuras operaciones metalúrgicas
incorporarán sus propios permisos cuando sus contratos estén definidos.

No existirá un permiso general `identity.roles.read`. El catálogo de
roles se utilizará dentro de los flujos autorizados de creación y cambio
de rol; no constituye una capacidad independiente para todos los
usuarios.

Listar usuarios y consultar un usuario individual serán operaciones
independientes. La autorización de una consulta individual no requerirá
permiso para listar toda la colección.

El rol interno del MES no se expondrá en perfiles generales de
trabajadores. Los DTOs de administración autorizada podrán incluirlo
cuando sea necesario para gestionar cuentas. El contexto confiable del
servidor conservará el rol vigente requerido para autorizar operaciones;
el navegador no será fuente de autoridad.

### 3.4 Evaluación de autorización en servidor

La autorización no dependerá de la UI ni de valores de rol o permisos
enviados por el cliente. Antes de conceder una operación protegida, el
servidor deberá comprobar:

1.  Que el actor procede de un contexto autenticado y confiable.
2.  Que la sesión es válida y vigente.
3.  Que la cuenta del actor tiene `status === "ACTIVE"`.
4.  Que el rol recibido en tiempo de ejecución pertenece al catálogo
    oficial mediante `isRoleCode()`.
5.  Que el permiso recibido en tiempo de ejecución pertenece al catálogo
    de permisos permitido mediante una validación runtime equivalente a
    `isPermission()`.
6.  Que la pareja rol-permiso está explícitamente autorizada por la
    matriz fija.
7.  Que cualquier rol, permiso o acción desconocidos se deniegan por
    defecto.

Los tipos estáticos de TypeScript no sustituyen la validación runtime de
entradas no confiables.

El bloqueo temporal es independiente del estado administrativo `ACTIVE`
/ `INACTIVE`. Conforme a la decisión aprobada, un bloqueo temporal
impide nuevas autenticaciones, pero no invalida por sí mismo las
sesiones que ya estaban abiertas. Las cuentas `INACTIVE` no pueden
operar.

## 4. Ciclo de vida de usuarios

Se mantienen dos estados administrativos:

- `ACTIVE`
- `INACTIVE`

El bloqueo temporal será una condición independiente y no un tercer
estado administrativo.

Las operaciones de activar, desactivar, bloquear y desbloquear son
conceptualmente independientes. La activación no desbloquea
automáticamente una cuenta y el desbloqueo no reactiva una cuenta
inactiva.

### 4.1 Reactivación — P-04 pendiente

El contrato actual `User` v1.1 no implementa `activate()`. La posible
extensión a v1.2 permanece pendiente de P-04 y se resolverá en la etapa
prevista por `IDENTITY_IMPLEMENTATION_PLAN.md`.

Por tanto:

- `identity.users.activate` no se implementará en E2.
- No se añadirá `activate()` a `User` como parte de E2.
- La activación no eliminará por sí misma un bloqueo temporal vigente.
- El desbloqueo no tendrá como efecto implícito la activación de la
  cuenta.

### 4.2 Operaciones repetidas sin efecto — P-04 pendiente

Continúa pendiente definir el resultado de:

- Activar una cuenta ya `ACTIVE`.
- Desactivar una cuenta ya `INACTIVE`.
- Cambiar al mismo rol que ya tiene la cuenta.
- Actualizar el perfil con los mismos valores.

No se asumirá si estas operaciones se aceptan como idempotentes, se
rechazan o devuelven un resultado específico hasta resolver P-04. Esta
decisión no bloquea la implementación de las políticas puras de E2.

## 5. Protección del último administrador

Se mantienen las siguientes reglas:

1.  Un administrador no puede desactivarse a sí mismo.
2.  No se puede desactivar la última cuenta `SYSTEM_ADMIN` activa.
3.  La protección del último administrador frente a un cambio de rol
    permanece como propuesta pendiente de P-04.

También queda pendiente precisar si un administrador puede cambiar su
propio rol cuando existe otra cuenta `SYSTEM_ADMIN` activa.

La protección debe aplicarse en la coordinación de aplicación y
almacenamiento, no exclusivamente dentro de la entidad `User`. La
entidad no debe consultar cuántos administradores existen.

Las operaciones concurrentes deben preservar el invariante aprobado. Una
consulta de conteo seguida de una escritura sin protección transaccional
no constituye una garantía suficiente. La garantía real de concurrencia
se verificará en E5.

La protección del último administrador y las reglas de auto-cambio de
rol pertenecen a la etapa de aplicación correspondiente; no se
implementarán como una consulta global dentro del dominio puro de E2.

## 6. Política de bloqueo

### 6.1 Configuración aprobada — P-05

Los límites son inclusivos y los valores deben ser enteros.

| Parámetro                               | Mínimo | Predeterminado | Máximo |
|-----------------------------------------|-------:|---------------:|-------:|
| Intentos fallidos (`maxFailedAttempts`) |      3 |              5 |     10 |
| Duración (`lockoutDurationMinutes`)     |  5 min |         15 min | 60 min |

La validación rechazará valores no enteros o fuera de los rangos
aprobados.

### 6.2 Comportamiento de autenticación

- Los intentos fallidos consecutivos incrementan el contador por cuenta.
- Cuando el contador alcanza el umbral
  (`failedAttempts >= maxFailedAttempts`), se aplica el bloqueo
  temporal.
- Durante un bloqueo vigente, cualquier intento de autenticación se
  rechaza antes de evaluar la contraseña, incluso si la contraseña
  proporcionada sería correcta.
- Un inicio de sesión exitoso reinicia el contador.
- Los cambios de configuración afectan a los bloqueos nuevos y no
  recalculan ni extienden bloqueos que ya están vigentes.
- El desbloqueo administrativo no implica reactivación.
- La política recibirá explícitamente la hora y la configuración. No
  utilizará el reloj global ni accederá directamente a infraestructura.

### 6.3 Reducción del umbral con fallos acumulados — P-05 aprobado

Si se reduce el umbral por debajo del número de fallos acumulados de una
cuenta que todavía no está bloqueada:

1.  No se recorrerán ni modificarán masivamente las cuentas al guardar
    la configuración.
2.  En el siguiente intento de autenticación se comprobará el contador
    antes de evaluar la contraseña.
3.  Si `failedAttempts >= maxFailedAttempts` con el nuevo umbral, se
    aplicará inmediatamente un bloqueo usando la duración vigente y se
    rechazará el intento sin evaluar la contraseña.
4.  No se concederá una excepción por el hecho de que los fallos se
    hayan acumulado bajo una configuración anterior.

### 6.4 Desbloqueo manual — P-05 y P-06 aprobados

`SYSTEM_ADMIN` podrá desbloquear una cuenta mediante
`identity.users.unlock`.

La operación deberá:

- Establecer `failedAttempts = 0`.
- Establecer `lockedUntil = null`.
- Conservar el estado administrativo (`ACTIVE` o `INACTIVE`) sin
  modificarlo.
- Registrar el evento `ACCOUNT_UNLOCKED`.
- No reactivar una cuenta inactiva.

El desbloqueo manual limpia la condición temporal de bloqueo; no cambia
otros atributos de la cuenta.

### 6.5 Reglas temporales y expiración — P-05 aprobado

- Umbral: `failedAttempts >= maxFailedAttempts`.
- Bloqueo vigente: `now < lockedUntil`.
- Bloqueo expirado: `now >= lockedUntil`.

Cuando el bloqueo haya expirado, el siguiente intento de autenticación
reiniciará el contador antes de evaluar las nuevas credenciales. Si las
credenciales fallan, comenzará un nuevo conteo desde el primer intento
fallido. Si son correctas, el acceso podrá continuar sujeto al resto de
las validaciones.

Por ejemplo, si el bloqueo termina exactamente a las 15:30:00, un
intento a las 15:30:00 ya puede ser evaluado.

La política será determinista y comprobable con una hora inyectada, de
forma que puedan probarse las fronteras temporales sin esperar tiempo
real.

### 6.6 Relación entre bloqueo temporal y sesiones abiertas — decisión aprobada

- El bloqueo temporal impide nuevas autenticaciones.
- Las sesiones que ya estaban abiertas permanecen vigentes por el mero
  hecho de producirse el bloqueo.
- Si se necesita terminar esas sesiones, `SYSTEM_ADMIN` puede utilizar
  `identity.users.revokeSessions` sobre otro usuario.
- Las solicitudes protegidas siguen comprobando que la sesión sea
  válida, que la cuenta esté `ACTIVE` y que el actor conserve el permiso
  requerido.
- Una cuenta `INACTIVE` no puede operar.

El bloqueo temporal no equivale a la revocación de sesiones.

## 7. Sesiones

- Cada usuario puede cerrar su propia sesión mediante `session.logout`.
- Solo `SYSTEM_ADMIN` puede revocar todas las sesiones de otro usuario.
- No se implementará revocación individual de sesiones por dispositivo
  en este incremento.
- `identity.users.revokeSessions` no podrá utilizarse sobre la propia
  cuenta del administrador. Para la sesión propia se utilizará
  `session.logout`.
- Cambiar el rol o desactivar una cuenta invalida sus sesiones
  anteriores, conforme al requisito de seguridad que deberá coordinarse
  en aplicación y comprobarse con el proveedor/adaptador
  correspondiente.
- La revocación debe comprobarse en el servidor, no solamente en la
  interfaz.

Las restricciones por período laboral, motivo de cierre de sesión o
excepción administrativa no se implementarán en E2 sin requisitos y
casos de uso específicos.

## 8. Frontera entre módulos

- `identity` define y evalúa permisos, mantiene la política de
  autorización y expresa las reglas de dominio del bloqueo.
- `configuration` administra y persiste los parámetros de seguridad de
  RF-006.
- `audit` es propietario de la bitácora centralizada y conserva los
  eventos de seguridad de RF-007.

La comunicación se realizará mediante contratos explícitos, sin acceso
directo a estructuras internas de otros módulos.

### 8.1 Distribución de responsabilidades aprobada

1.  El tipo y el validador de dominio de `LockoutPolicyConfig`
    pertenecen a `identity`, porque representan las condiciones que
    consume la política de bloqueo.
2.  `configuration` posee el caso de uso de actualización y la
    persistencia de los parámetros RF-006.
3.  Antes de modificar la política, el caso de uso de `configuration`
    debe consultar el contrato público de autorización expuesto por
    `identity`. `configuration` no duplicará la matriz RBAC.
4.  `SecurityPolicyReader` es un puerto de salida declarado por
    `identity`; la implementación/adaptador que proporciona los
    parámetros vigentes pertenece a `configuration`.
5.  `SecurityPolicyWriter` pertenece a `configuration`. No se declarará
    ni implementará como puerto de salida de `identity`, ni se duplicará
    un caso de uso de escritura dentro de `identity`.
6.  `identity` no importa la implementación de `configuration`. La
    composición de dependencias se realiza mediante inyección en el
    punto de composición de la aplicación.
7.  `identity` solicita la escritura de eventos mediante su contrato de
    salida `AuditWriter`; `audit` implementa la escritura y es
    propietario del almacenamiento y la bitácora.

Esta distribución evita que Identity administre la configuración de otro
módulo y evita una dependencia de Identity hacia la implementación
concreta de Configuration.

## 9. Contratos previstos para E3

Los nombres son candidatos, no firmas TypeScript aprobadas. Se definirán
campos, errores, garantías de concurrencia y dependencias al comenzar
E3. No se crearán interfaces vacías para satisfacer una estructura de
carpetas.

| Contrato o capacidad             | Módulo que declara el contrato                | Implementación / consumidor                      | Responsabilidad y límite                                                                               |
|----------------------------------|-----------------------------------------------|--------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| `UserRepository`                 | Identity                                      | Adaptador de persistencia                        | Buscar, listar y guardar usuarios; sin borrado físico; unicidad e integridad también en almacenamiento |
| `CredentialService`              | Identity                                      | Adaptador del proveedor seleccionado en E4       | Crear/verificar credenciales de forma segura; no exponer contraseñas ni secretos al dominio            |
| `SessionService`                 | Identity                                      | Adaptador del proveedor o mecanismo seleccionado | Emitir, comprobar y revocar sesiones; revocación efectiva en servidor                                  |
| `SecurityPolicyReader`           | Identity                                      | Adaptador de Configuration                       | Proveer parámetros vigentes; no leer variables de entorno ni infraestructura desde el dominio          |
| `SecurityPolicyWriter`           | Configuration                                 | Caso de uso/adaptador de Configuration           | Validar, autorizar y persistir parámetros; no pertenece a los puertos de Identity                      |
| Contrato público de autorización | Identity                                      | Consumido por Configuration y otros módulos      | Evaluar el contexto confiable y el permiso solicitado; denegación por defecto                          |
| `Clock`                          | Identity                                      | Adaptador de tiempo del servidor                 | Proveer hora confiable; sustituible por una hora fija en pruebas                                       |
| `AuditWriter`                    | Identity como puerto de salida del consumidor | Adaptador del módulo Audit                       | Registrar eventos estructurados e inmutables; conservar actor/rol histórico y excluir secretos         |

### 9.1 Garantías mínimas de los contratos

- **Fallos de autenticación:** el incremento del contador no puede
  perder actualizaciones concurrentes. El almacenamiento deberá ofrecer
  una operación atómica o coordinación equivalente; la garantía se
  demostrará en E5.
- **Administradores activos:** la protección del último administrador
  debe coordinarse de forma atómica/serializada para impedir carreras
  entre desactivaciones y, si se aprueba, cambios de rol.
- **Sesiones:** la revocación debe invalidar efectivamente las sesiones
  afectadas en el backend.
- **Auditoría:** la estrategia de consistencia entre mutación y evento
  debe estar definida; un fallo no debe producir un éxito falso.
- **Perfiles:** los DTOs generales no incluirán el rol interno del MES;
  los DTOs administrativos podrán incluirlo con autorización.
- **Secretos:** ningún contrato de salida expondrá contraseñas, hashes,
  tokens, cookies ni secretos.
- **Catálogo de roles:** se utilizarán directamente `ROLE_CODES` e
  `isRoleCode()`. No se creará `RoleCatalog` sin una necesidad concreta
  y aprobada.

## 10. Auditoría de seguridad

El módulo `audit` será propietario de la bitácora centralizada. Identity
solicitará la escritura mediante `AuditWriter`; no mantendrá un registro
paralelo.

El contrato mínimo de auditoría deberá:

1.  Registrar el identificador del actor y el rol histórico con el que
    ejecutó la operación.
2.  Permitir actor no identificado en fallos de autenticación cuando la
    identidad no haya sido comprobada; no atribuir falsamente el evento
    a una cuenta.
3.  Conservar marca temporal, categoría, módulo, registro afectado,
    acción, estado/valor anterior y nuevo, y motivo cuando corresponda
    según RF-007.
4.  Limitar los datos antes/después a campos permitidos y pertinentes.
5.  Excluir contraseñas, hashes de contraseña, tokens, cookies, secretos
    de infraestructura y datos sensibles innecesarios.
6.  Mantener los eventos append-only desde la aplicación. Ningún rol de
    aplicación, incluido `SYSTEM_ADMIN`, podrá modificar o borrar
    entradas.
7.  Definir cómo se conserva la evidencia de seguridad ante rollback o
    fallo de una operación.

### 10.1 Eventos y decisiones P-10 pendientes

Los eventos `USER_ACTIVATED` y `USER_SESSIONS_REVOKED` dependerán de la
aprobación de las operaciones correspondientes y de P-10.

También queda pendiente definir si `ListUsers`, `GetUser` y
`security.policy.read` generan eventos de auditoría. No se asumirá que
toda lectura debe auditarse ni que ninguna lectura debe hacerlo.

Los fallos de autenticación y las denegaciones de seguridad deberán
conservar la trazabilidad exigida por RF-007. La política exhaustiva de
consulta de auditoría y su interfaz quedan fuera de este diseño.

El desbloqueo manual aprobado genera `ACCOUNT_UNLOCKED`.

## 11. Verificación prevista

Las pruebas separan las responsabilidades de E2, E3 y E5. La protección
concurrente del último administrador y la revocación efectiva del
proveedor no se declararán verificadas mediante pruebas unitarias puras
de E2.

### 11.1 E2 — Pruebas unitarias puras

Las pruebas de E2 deberán comprobar:

- Los ocho roles oficiales y su matriz de permisos.
- Denegación por defecto ante rol, permiso o acción desconocidos.
- Separación entre listar y consultar usuarios.
- Restricción de operaciones administrativas a `SYSTEM_ADMIN`.
- `session.logout` limitado a la sesión propia y disponible para los
  ocho roles.
- Inmutabilidad en tiempo de ejecución de catálogos y matriz.
- Validación runtime de roles y permisos.
- Rechazo de autorización cuando la cuenta no está `ACTIVE`.
- Límites inclusivos y valores predeterminados de `LockoutPolicyConfig`.
- Rechazo de valores no enteros o fuera de los rangos aprobados.
- Umbral exacto `failedAttempts >= maxFailedAttempts`.
- Bloqueo vigente `now < lockedUntil` y expiración `now >= lockedUntil`.
- Rechazo de autenticación durante el bloqueo antes de evaluar
  credenciales.
- Reinicio del contador por autenticación exitosa y expiración.
- Aplicación del nuevo umbral en el siguiente intento cuando existen
  fallos acumulados.
- Desbloqueo manual con `failedAttempts = 0` y `lockedUntil = null`, sin
  alterar `ACTIVE` / `INACTIVE`.
- Independencia entre bloqueo temporal, estado administrativo y sesiones
  abiertas.

### 11.2 E3 — Pruebas de aplicación con dobles

Corresponden a E3:

- Autorización de casos de uso y contexto confiable.
- Protección administrativa ante desactivación y, si se aprueba, cambio
  de rol.
- Orquestación de `unlock` y `revokeSessions`.
- Escritura de eventos de auditoría y manejo de errores.
- Comprobación de que una cuenta inactiva no opera.
- Comprobación de que desbloquear no reactiva una cuenta.
- Comprobación de que solo `SYSTEM_ADMIN` puede desbloquear y revocar
  sesiones de otro usuario.
- Comprobación de que un usuario solo puede cerrar su propia sesión.

Los dobles verifican la orquestación, no demuestran concurrencia real ni
revocación efectiva del proveedor.

### 11.3 E5 — Pruebas de integración y concurrencia

Corresponden a E5:

- Conteo/incremento atómico de intentos fallidos.
- Desactivaciones administrativas concurrentes.
- Cambios de rol concurrentes del último administrador, si la extensión
  se aprueba.
- Revocación real de sesiones y rechazo de credenciales/sesiones
  obsoletas.
- Consistencia entre mutación, almacenamiento y auditoría.

### 11.4 Criterio de evidencia

Cada prueba debe identificar requisito, entrada, precondición, acción,
resultado esperado, resultado observado y referencia a archivo/commit.
La matriz de pruebas es un plan, no evidencia de ejecución. Solo se
declararán aprobadas las pruebas que se hayan ejecutado y cuyos
resultados reales estén disponibles.

## 12. Decisiones pendientes y decisiones resueltas

### 12.1 Decisiones resueltas para el diseño E2-A

| Decisión                            | Resultado aprobado                                                                                                                 |
|-------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| Límites de intentos                 | Mínimo 3, predeterminado 5, máximo 10; enteros                                                                                     |
| Duración del bloqueo                | Mínimo 5 min, predeterminada 15 min, máximo 60 min; enteros                                                                        |
| Desbloqueo manual                   | Reinicia contador a 0 y establece `lockedUntil = null`; conserva estado administrativo; registra `ACCOUNT_UNLOCKED`                |
| Reducción del umbral                | En el siguiente intento se comprueba el contador antes de evaluar contraseña; si alcanza el nuevo umbral se bloquea inmediatamente |
| Bloqueo y sesiones abiertas         | El bloqueo impide nuevas autenticaciones; las sesiones existentes permanecen vigentes                                              |
| Permiso de desbloqueo               | `identity.users.unlock`, exclusivo de `SYSTEM_ADMIN`                                                                               |
| Revocación de sesiones              | `identity.users.revokeSessions`, exclusiva de `SYSTEM_ADMIN` y solo sobre otro usuario                                             |
| Cierre de sesión                    | `session.logout`, disponible para los ocho roles sobre su propia sesión                                                            |
| Frontera modular                    | Identity define autorización y política; Configuration administra/persiste parámetros; Audit conserva eventos                      |
| Propiedad de `SecurityPolicyWriter` | Pertenece a Configuration, no a Identity                                                                                           |
| Catálogo de roles                   | Uso directo de `ROLE_CODES`; no se crea `RoleCatalog`                                                                              |
| Expiración                          | `now < lockedUntil` bloqueado; `now >= lockedUntil` expirado; el contador se reinicia antes de evaluar las nuevas credenciales     |

### 12.2 Decisiones diferidas que no bloquean E2

- **P-04 — Reactivación:** decidir si `User` se extiende a v1.2 con
  `activate()`.
- **P-04 — Operaciones sin efecto:** decidir la semántica de
  activación/desactivación repetida, cambio al mismo rol y actualización
  sin cambios.
- **P-04 — Auto-cambio de rol:** decidir si un administrador puede
  cambiar su propio rol cuando existe otro `SYSTEM_ADMIN` activo.
- **P-04 / I-07 — Último administrador por cambio de rol:** decidir si
  la protección se extiende a esa operación. La regla no se considera
  aprobada.
- **P-10 — Auditoría:** decidir eventos adicionales, tratamiento
  detallado del actor no identificado y si las lecturas de
  usuarios/configuración generan eventos.
- **RF-006 / `security.policy.read`:** reconciliar la nueva capacidad de
  lectura de política con la matriz de `IDENTITY_IMPLEMENTATION_PLAN.md`
  antes de implementar el caso de uso correspondiente.

P-04 está previsto para la etapa indicada en el plan (G3). P-10 tiene
resolución prevista en G3/G4. No se adelantarán ni se marcarán como
aprobados por inferencia. Su resolución futura no debe alterar las
reglas P-05 y P-06 ya aprobadas.

## 13. Reconciliación documental posterior a E2-A

Después de la aprobación humana de E2-A y antes de implementar las
capacidades afectadas, se reconciliarán los documentos base conservando
su historial y trazabilidad.

### 13.1 `IDENTITY_IMPLEMENTATION_PLAN.md`

- **§4.3:** reconciliar la matriz RBAC; retirar `identity.roles.read`;
  incorporar `identity.users.unlock`, `identity.users.revokeSessions` y
  `security.policy.read` con sus estados aprobados.
- **§5.1 / P-04:** mantener reactivación pendiente hasta su resolución
  en G3.
- **§5.3 / P-05:** registrar límites, valores predeterminados, semántica
  de desbloqueo, reducción del umbral y fronteras temporales aprobadas.
- **§7:** distinguir aprobación de diseño E2-A y cierre de G2; conservar
  la separación de pruebas E2/E3/E5.
- **§8 / §8.1:** aclarar propiedad de contratos, retirar `RoleCatalog`
  como necesidad actual y documentar la relación
  Identity–Configuration–Audit.
- **§8.2:** precisar la separación entre perfil general y perfil
  administrativo.
- **§9:** documentar garantías de integridad y concurrencia sin
  anticipar DDL.
- **§10.1 / P-10:** incorporar únicamente los eventos de auditoría
  aprobados.
- **§13:** cerrar P-05 y P-06 con referencia a la aprobación humana;
  mantener P-04 y P-10 pendientes.

### 13.2 `PROJECT_STATUS.md`

Actualizar la etapa y el alcance de E2 solo después de la aprobación y
de comprobar el estado real del repositorio. Distinguir requisitos en
diseño de requisitos implementados. No marcar RF-002, RF-006 o RF-007
como completados por incluir su corte mínimo en este diseño.

### 13.3 `DECISIONS.md`

DA-001 a DA-008 se mantienen vigentes. DA-009 continúa pendiente de
formalización. No crear una nueva DA automáticamente: cualquier cambio
que afecte una decisión arquitectónica requiere aprobación humana y
registro explícito.

## 14. Hitos de aprobación y cierre

### 14.1 E2-A — Aprobación del diseño (antes de escribir código)

E2-A se considera aprobado únicamente cuando:

- [ ] La versión canónica de este documento ha sido revisada
  técnicamente en modo READ-ONLY.
- [ ] La matriz RBAC y la evaluación en servidor están definidas.
- [ ] P-05 y P-06 están resueltos y reflejados correctamente.
- [ ] La propiedad de contratos y las fronteras Identity / Configuration
  / Audit están claras.
- [ ] P-04 y P-10 permanecen explícitamente diferidos, sin bloquear
  indebidamente E2.
- [ ] No hay contradicciones abiertas que afecten a la implementación de
  las políticas puras de E2.
- [ ] El responsable humano aprueba expresamente E2-A.

**Resultado de E2-A:** autorización para comenzar la implementación de
E2. No significa que G2 esté cerrado.

### 14.2 G2 — Cierre de E2 (después de implementar y probar)

G2 se considera cerrado únicamente cuando:

- [ ] Las políticas RBAC y de bloqueo definidas para E2 están
  implementadas.
- [ ] Las pruebas unitarias puras de §11.1 están implementadas y
  ejecutadas.
- [ ] `npm test` finaliza correctamente con las pruebas reales de E2.
- [ ] `npm run typecheck` finaliza correctamente.
- [ ] `npm run lint` finaliza correctamente.
- [ ] `npm run build` finaliza correctamente.
- [ ] `git diff --check` no reporta problemas.
- [ ] Existe evidencia verificable de los resultados y del alcance real
  de los cambios.
- [ ] Los contratos necesarios para E3 han sido revisados, sin integrar
  todavía un proveedor de autenticación.
- [ ] El responsable humano aprueba el cierre de G2.

**Resultado de G2:** autorización para avanzar a E3. No autoriza por sí
solo proveedor de autenticación, persistencia física, migraciones ni UI.

## 15. Control documental

Este archivo es el único documento vigente de diseño Identity Access.

- Ruta canónica: `docs/architecture/IDENTITY_ACCESS_DESIGN.md`.
- La versión anterior 0.1 y el borrador intermedio 0.2 quedan
  sustituidos por esta versión 0.3.
- No mantener copias versionadas paralelas del mismo diseño dentro de
  `docs/architecture/`.
- La evolución del documento se registra mediante el historial de Git y
  el campo **Versión**.
- `IDENTITY_IMPLEMENTATION_PLAN.md`, `PROJECT_STATUS.md` y
  `DECISIONS.md` se actualizan mediante cambios trazables; este
  documento no los modifica automáticamente.

**Estado final de esta versión:** candidata a aprobación humana E2-A. No
se declara E2-A aprobada ni G2 cerrada hasta recibir la aprobación
correspondiente y, para G2, contar además con implementación y evidencia
de pruebas.
