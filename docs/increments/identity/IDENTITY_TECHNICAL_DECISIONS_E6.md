# IDENTITY_TECHNICAL_DECISIONS_E6 — Integración web e interfaz funcional

| Campo | Valor |
|---|---|
| Versión | 1.1 — cierre formal de Gate G6 y resolución de P-11 |
| Fecha | 2026-12-19 |
| Proyecto | Metallurgical MES |
| Incremento | M0.1 — Identidad y Control de Acceso, E6 |
| Trabajo | Issue #17 · Project #5 · P-11 · Gate G6 |
| Línea base reportada | `E6_Adaptadores_de_entrada_interfaz` · base `e669f0ab37316a7071b7514885bd7e54aec99b34` |
| Estado | Implementado, verificado y **Gate G6 cerrada formalmente** por el responsable humano (2026-12-19); `P-11` resuelta |

## 1. Propósito, autoridad y trazabilidad

E6 convierte las capacidades de E1–E5 en un incremento vertical utilizable desde el navegador. Su propósito es comprobar el funcionamiento real de identidad, acceso, administración de cuentas y política mínima de seguridad, no finalizar la experiencia de usuario del MES.

La autoridad sobre cambios significativos permanece en el responsable humano. Antigravity implementará las decisiones aquí establecidas; no elegirá otras tecnologías, cambiará contratos, ampliará permisos o rediseñará el núcleo por iniciativa propia. Las convenciones rutinarias de implementación se ajustarán al código existente. Ante una incompatibilidad material, registrar evidencia, efecto, propuesta y solicitar autorización antes de alterar la decisión afectada. Continuar tareas independientes que no estén bloqueadas.

Fuentes normativas que deben consultarse en el repositorio vigente: `AGENTS.md`, `docs/increments/identity/IDENTITY_IMPLEMENTATION_PLAN.md`, `docs/management/PROJECT_STATUS.md`, `docs/architecture/IDENTITY_ACCESS_DESIGN.md`, `docs/architecture/DECISIONS.md`, `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E4.md` y requisitos/casos de uso del proyecto. Este documento resuelve el diseño de P-11, pero su cierre implementado y verificado corresponde a G6. Las copias de archivos disponibles durante esta consolidación son anteriores a G5; el cierre publicado y 242 pruebas unitarias + 19 de integración (261) proceden del informe del agente, no de una inspección independiente del commit. No sustituir las versiones vigentes por copias antiguas.

| Capacidad | Trazabilidad |
|---|---|
| Alta, consulta y administración de cuentas | RF-001 / CU-001; DA-007/008; I-01–I-08 |
| Autenticación, sesión, autorización, bloqueo y perfil propio | RF-002 / CU-002; políticas E3–E5; perfil propio como ampliación aprobada de E6, sin nuevo RF inventado |
| Política conjunta de bloqueo | RF-006 / CU-006, alcance mínimo E3.6; propiedad de Configuration |
| Eventos de seguridad y gobierno técnico | RF-007, alcance parcial de escritura; no CU-007 completo |
| Estructura y dependencia tecnológica | DA-001–DA-009, según registro vigente; P-11 |

## 2. Alcance funcional y producto esperado

El MES administra identidades de personal ya contratado fuera del sistema. El Administrador del Sistema crea cuentas, asigna exactamente uno de los ocho roles oficiales, registra los datos y provisiona la contraseña inicial; el trabajador recibe las credenciales mediante un canal operativo externo y posteriormente inicia sesión. No hay autorregistro, edición del perfil propio ni autoservicio de credenciales. El primer administrador continúa creándose por el CLI de bootstrap de E5, nunca por una ruta HTTP.

El administrador tiene autoridad técnica, no permisos universales de negocio. Los roles no constituyen jerarquía acumulativa. Conservar el catálogo y RBAC oficiales; no crear Operador de Patio, SUPER_ADMIN ni roles adicionales. Los espacios de trabajo de S1–S4 se incorporarán cuando existan capacidades reales y permisos aprobados. En E6 los usuarios no administrativos dispondrán de inicio, perfil y salida; su espacio reducido es intencional. No mostrar menús ficticios ni indicadores de planta inventados.

### 2.1 Rutas y pantallas

| Ruta | Contenido y comportamiento | Caso de uso / control |
|---|---|---|
| `/login` | Identificador y contraseña; error uniforme ante credenciales rechazadas; error de disponibilidad separado; sin registro ni recuperación. Sesión válida existente: redirección a `/`. | `Login` |
| `/` | Identificación, nombre y rol; accesos reales según permisos; sin estadísticas ficticias. | Sesión válida; navegación declarativa |
| `/profile` | Nombre, apellido, identificador, correo, rol y estado; presentación semántica de solo lectura. | `GetOwnProfile` |
| `/admin/users` | Tabla con nombre, identificador, rol, estado y demás datos pertinentes del DTO existente; acceso a ficha y alta según permisos. | `ListUsers` |
| `/admin/users/new` | Nombre, apellido, identificador, correo, rol oficial y contraseña inicial; alta exitosa vuelve al listado actualizado. | `CreateUser` |
| `/admin/users/[id]` | Ficha administrativa; formularios independientes de datos, rol y gestión de acceso. | `GetUser`, `UpdateUser`, `ChangeUserRole`, `DeactivateUser`, `UnlockUser`, `RevokeUserSessions` |
| `/admin/security` | Dos campos numéricos enteros, motivo de modificación, estado y resultado. | `GetSecurityPolicy`, `UpdateSecurityPolicy` |

Todas las rutas salvo `/login` requieren sesión vigente y cuenta activa. Las administrativas requieren el permiso correspondiente; actualmente corresponden a `SYSTEM_ADMIN`. La acción de salida estará en el layout autenticado y utilizará `Logout`. No crear una página de salida mediante GET.

La ficha individual mostrará y editará únicamente los campos que permite `UpdateUser` vigente (no asumir que el identificador es editable). Mostrar el rol real y opciones oficiales, sin inventar un indicador de bloqueo si el DTO no lo contiene. Desactivar, cambiar rol y revocar sesiones requieren confirmación visual; desbloquear también tendrá confirmación conforme a la regla de operaciones de acceso. Respetar restricciones P-04 A/B/C y P-06, incluyendo prohibición de desactivar la propia cuenta y protección del último administrador activo; revocación administrativa solo sobre otro usuario, según contrato vigente. No habilitar reactivación (P-04 D diferida). Ocultar/deshabilitar operaciones no aplicables cuando sea posible sin sustituir las verificaciones de servidor. No mostrar ni volver a enviar la contraseña inicial al cliente después del alta.

### 2.2 Política de seguridad

Configuration mantiene la propiedad. Mostrar los valores persistidos, no valores fijos de interfaz. Rango de intentos 3–10 (predeterminado inicial 5); duración 5–60 minutos (predeterminado inicial 15). Actualizar ambos parámetros conjuntamente; motivo no vacío tras trim únicamente cuando exista cambio efectivo. Conservar el tratamiento no-op autorizado sin escritura ni evento, revisión opaca/ABA, control de conflictos y atomicidad con `SECURITY_POLICY_CHANGED`. No implementar control de concurrencia paralelo en la UI ni alterar las firmas existentes; no prometer detección de formularios obsoletos más allá de la semántica del contrato vigente. Los bloqueos ya establecidos conservan su vencimiento; aplicar la nueva política según P-05/P-06. No restablecer automáticamente cuentas ni sesiones por cambios de política.

## 3. Tecnología, presentación y estructura

Conservar Next.js App Router, React, TypeScript, Tailwind CSS, Prisma y PostgreSQL existentes. Usar Node.js en el servidor. No añadir API REST, Route Handlers de mutación, Axios, Redux, Zustand, biblioteca de formularios, biblioteca de componentes, sistema de diseño independiente ni framework de DI. Playwright es la única dependencia nueva de desarrollo expresamente aprobada en este diseño; verificar la versión compatible antes de instalar. No actualizar otras dependencias por conveniencia.

Layout raíz con `globals.css` (variables, tipografía, colores y estilos base). Layout público sencillo para login (puede ser la composición del root y la página pública); layout autenticado común con cabecera, navegación lateral y contenido. Tailwind en componentes. HTML semántico, etiquetas vinculadas, foco y teclado, mensajes comprensibles y consistencia. Español en la interfaz; conservar inglés y convenciones existentes en código. Los bocetos previos son estructurales, no especificaciones de píxeles o branding.

Componentes compartidos solo cuando tengan consumidores reales: `Button`, `Input`, `Select`, `Textarea`, `FormField`, `Alert`, `ConfirmDialog`, `AppHeader`, `AppSidebar`, `AppShell`. Utilizar `_components/` cerca de las rutas para componentes propios. No crear archivos vacíos ni abstracciones por anticipado.

```text
src/
  app/
    layout.tsx
    globals.css
    _server/
      session.ts
      authorization.ts
      action-error-mapper.ts
    _shared/
      action-result.ts
    login/
      page.tsx
      _components/login-form.tsx
      _actions/login.ts
    (authenticated)/
      layout.tsx
      page.tsx
      _actions/logout.ts
      profile/
        page.tsx
        _components/profile-details.tsx
      admin/
        users/
          page.tsx
          new/page.tsx
          [id]/page.tsx
          _components/
            users-table.tsx
            user-create-form.tsx
            user-edit-form.tsx
            # componentes de acciones adicionales según responsabilidad real
          _actions/
            create-user.ts
            update-user.ts
            change-user-role.ts
            deactivate-user.ts
            unlock-user.ts
            revoke-user-sessions.ts
        security/
          page.tsx
          _components/security-policy-form.tsx
          _actions/update-security-policy.ts
  components/
    ui/
    layout/
      app-header.tsx
      app-sidebar.tsx
      app-shell.tsx
      navigation.ts
  infrastructure/
    database/                 # conservar E5
    composition/
      identity.ts
      configuration.ts
      audit.ts
  modules/
    identity/                 # conservar estructura; añadir GetOwnProfile y DTO
    configuration/            # conservar
    audit/                    # conservar
```

Árbol de organización objetivo; preservar convenciones reales y reutilizar componentes equivalentes existentes. Si hay una discrepancia significativa (por ejemplo ubicación actual de `app/` incompatible con el árbol), informar antes de migrar o duplicar. Los nombres de helpers y firmas son orientativos, no nuevas API obligatorias si ya existe un equivalente.

## 4. Integración web: Server Components y Server Actions

Lecturas mediante Server Components que invocan los casos de uso autorizados. Mutaciones mediante Server Actions (`"use server"`) explícitas, una por archivo y capacidad. El formulario utiliza `action` y, cuando necesite estado de respuesta, `useActionState`; `useFormStatus` o estado pendiente nativo para impedir envíos repetidos en la UI. No confiar en dicho bloqueo como garantía de idempotencia. No acceder a Prisma desde páginas, formularios o actions; no duplicar reglas de dominio.

| Acción | Caso de uso | Efecto web tras éxito confirmado |
|---|---|---|
| `loginAction` | `Login` | Establecer cookie, redirigir `/` |
| `logoutAction` | `Logout` | Eliminar cookie, redirigir `/login` |
| `createUserAction` | `CreateUser` | Revalidar listado, redirigir al listado |
| `updateUserAction` | `UpdateUser` | Actualizar ficha/listado afectados |
| `changeUserRoleAction` | `ChangeUserRole` | Actualizar datos; respetar revocación, incluida sesión propia si procede |
| `deactivateUserAction` | `DeactivateUser` | Actualizar ficha/listado; no habilitar reactivación |
| `unlockUserAction` | `UnlockUser` | Actualizar ficha/listado según datos disponibles |
| `revokeUserSessionsAction` | `RevokeUserSessions` | Confirmación de revocación; preservar restricción de titularidad |
| `updateSecurityPolicyAction` | `UpdateSecurityPolicy` | Refrescar política persistida |

### 4.1 Ciclo transversal de seis pasos

1. Autenticación: leer cookie en servidor y comprobar sesión cuando corresponda.
2. Autorización básica: aplicar requisitos de acceso mediante Identity, sin sustituir la autorización funcional ni duplicar eventos `ACCESS_DENIED`.
3. Parseo y validación estructural: `FormData` y parámetros de ruta son entrada no confiable; convertir tipos de manera estricta, no convertir vacío a cero ni confiar en campos ocultos de actor/rol. No recortar contraseñas ni redefinir sus reglas.
4. Invocación del caso de uso: mantener autoridad funcional, transacciones y auditoría existentes; actor verificado mediante el mecanismo de confianza de Identity, jamás construido a partir de datos del cliente.
5. Mapeo de resultado/error: respuestas serializables explícitas y seguras, con estado, mensaje y errores de campo cuando correspondan. No retornar excepciones, SQL, secretos ni objetos internos.
6. Efectos web: cookies, `revalidatePath` y `redirect` según el resultado. No capturar redirecciones de Next.js como errores de negocio. No declarar fallo transaccional por un error web posterior a una operación ya confirmada.

Las particularidades son explícitas: login no exige sesión previa; logout verifica/invalida según su contrato incluso ante sesión ya inválida; una comprobación preliminar que deniega debe mantener la auditoría requerida y no repetirla. Reutilizar helpers y no crear un ejecutor genérico ni una segunda matriz de permisos.

Validación estructural en frontera web, reglas funcionales en aplicación/dominio, integridad en PostgreSQL. Las protecciones nativas POST/origen de Server Actions se mantienen sin ampliar orígenes innecesariamente. Una acción es un punto de entrada HTTP invocable sin el botón de su formulario.

### 4.2 Resultado y errores

`_shared/action-result.ts` contiene únicamente contrato seguro de respuesta. `_server/action-error-mapper.ts` traduce errores de aplicación sin alterar semántica. `_server/` y composición permanecen exclusivos de servidor; los componentes cliente solo importan contratos seguros y referencias de Server Actions, no infraestructura.

| Situación | Comportamiento |
|---|---|
| Pendiente | Indicar progreso, evitar doble envío desde UI |
| Entrada inválida / duplicado | Error de campo seguro; no devolver contraseña |
| Credenciales inválidas | Mensaje uniforme, sin enumerar cuentas/estado/bloqueo |
| Sin sesión válida | Redirección a login o respuesta no autenticada coherente |
| Permiso insuficiente | Denegación sin datos protegidos |
| Conflicto | Informar y recuperar datos vigentes |
| Fallo confirmado | Informar que no se completó, según contrato |
| Resultado indeterminado | Informar incertidumbre y consultar estado antes de repetir; sin reintento automático |
| Dependencia indisponible | Denegar acceso; mensaje de disponibilidad, no confundir con credenciales inválidas |
| Éxito | Confirmación únicamente cuando el caso de uso lo confirma; refrescar datos afectados |

## 5. Sesiones y protección

Mantener E4/E5: `scrypt` aprobado, token opaco de 32 bytes con hash SHA-256 en BD, vigencia absoluta de 8 horas, revocación en servidor, cuenta y rol actuales comprobados en vivo. No JWT, ni renovación deslizante, ni autenticación alternativa. No modificar parámetros criptográficos ni política de contraseñas vigente.

| Cookie | Valor |
|---|---|
| Nombre | `mes_session` |
| Contenido | Token opaco de sesión, sin datos personales o permisos |
| HttpOnly | true |
| Secure | true en producción; transporte HTTPS |
| SameSite | Lax |
| Path | `/` |
| Domain | omitido (host-only) |
| Expires | vencimiento real persistido; no ampliar TTL |

`session.ts`: `readSessionToken`, `setSessionCookie`, `clearSessionCookie` (nombres orientativos). Leer con API de cookies de Next.js en servidor; establecer solo tras `Login` confirmado, borrar en una Server Action cuando se confirme revocación o invalidez. No intentar escribir cookies durante render de Server Components. Ante sesión inválida puede permanecer cookie obsoleta hasta una operación que permita borrarla/sustituirla; no conceder acceso. Si `Logout` falla técnicamente no anunciar revocación confirmada. Nunca exponer token a DTO, logs, almacenamiento JS o HTML.

`authorization.ts`: helpers de resolución de identidad, exigencia de autenticación y permiso (`getAuthenticatedUser`, `requireAuthenticatedUser`, `requirePermission` como nombres orientativos). Usar contratos reales `Authorize`, `AuthorizationService`, `SessionService` y contexto/actor verificado. No duplicar política RBAC, no usar bypass administrativo ni confiar en rol recibido del cliente. Evitar doble auditoría y no generar denegaciones al filtrar menús. Si las firmas existentes no ofrecen una comprobación apropiada, comunicar antes de ampliar el núcleo.

No introducir `proxy.ts` en E6. Layout autenticado prepara navegación e identidad para presentación, pero no es frontera exclusiva. Cada consulta y acción protegida verifica la sesión y autorización pertinentes en servidor, sin caché persistente de decisiones ni datos personales compartidos entre usuarios. Denegación por defecto. Sesión revocada/expirada o cuenta inactiva: acceso rechazado y redirección a login; sesión válida sin permiso: acceso denegado; fallo de BD: indisponibilidad y sin entrega de datos. Tras revocación confirmada, se rechazan nuevas operaciones protegidas; no implica eliminar instantáneamente contenido previamente renderizado ni revertir operaciones ya confirmadas. No introducir polling o WebSocket.

## 6. Navegación y evolución industrial

Definir navegación declarativa con `label`, `href` y permiso oficial cuando aplique, únicamente para funciones implementadas. Resolver visibilidad en servidor, reutilizando política existente y sin disparar auditoría por enlaces que no corresponden. `AppSidebar` y página principal reciben los elementos filtrados. No codificar un menú independiente por rol, ni construir permisos anticipados para S1–S4. Inicio, perfil y salida son transversales a sesión válida; administración de cuentas y política según permisos reales. El rol del administrador no confiere derechos de lectura o escritura de negocio implícitos. Consulta global de auditoría se reserva para CU-007 con visibilidad segregada.

## 7. Composition Root

Composición centralizada en `src/infrastructure/composition/`, organizada en `identity.ts`, `configuration.ts`, `audit.ts`. Inspeccionar y reutilizar cualquier composición equivalente de E5. Inyección explícita por constructores, sin contenedor DI ni localizador global de servicios. Los puntos de entrada consumen casos de uso preparados, no instancian Prisma o adaptadores por su cuenta. El núcleo no importa Next.js ni composición.

`audit.ts` conecta escritores existentes, no introduce consulta de bitácora; `configuration.ts` conecta lector/escritor y casos de uso de política; `identity.ts` conecta repositorios, credenciales, sesiones, autorización, casos de uso, lector de política y escritor de auditoría mediante los puertos vigentes. Mantener un grafo acíclico y la propiedad modular; no duplicar cliente Prisma ni contexto/runner transaccional. Si el cableado requiere coordinación común, reutilizar infraestructura existente sin inventar nuevos servicios de negocio.

Prisma Client compartido por proceso según E5; contexto transaccional aislado por ejecución mediante mecanismo existente; runner reutilizable sin transacciones abiertas permanentes. Adaptadores/casos de uso reutilizables solo si no conservan estado mutable de solicitud. Actor, token, permisos, formulario y resultado pertenecen a cada solicitud. Mantener atomicidad entre módulos, incluida auditoría obligatoria, y no envolver operaciones web en transacciones nuevas que alteren el commit de intentos fallidos o denegaciones.

## 8. GetOwnProfile — única ampliación funcional del núcleo

Separar de `GetUser`, que permanece administrativo. Capacidad inherente a toda sesión válida y cuenta activa, restringida a la propia identidad, sin permiso RBAC adicional. No agregar excepciones administrativas a `GetUser` ni permitir elegir el usuario objetivo. Entrada conceptual `{ sessionId: string }` o contexto autenticado confiable equivalente ya existente; resolver identidad con los mecanismos actuales, sin duplicar autenticación. La acción de lectura se realiza desde Server Component, no Server Action. La cuenta se consulta mediante `UserRepository` vigente. No entregar información si la sesión es inválida, expirada, revocada, la cuenta está inactiva o falla una dependencia.

Salida conceptual, ajustada a tipos y convenciones existentes:

```ts
interface OwnProfileDto {
  firstName: string;
  lastName: string;
  loginIdentifier: string;
  email: string;
  roleCode: RoleCode;
  roleName: string;
  status: UserStatus;
}
```

Lista permitida explícita: no devolver entidad completa, registro Prisma, identificador de sesión, credenciales, hashes, sales, contadores o estado interno de bloqueo. Usar catálogo oficial para la denominación de rol; no duplicarlo. No añadir edición. Lecturas exitosas sin nuevos eventos; denegaciones conforme a política existente. Reutilizar códigos de error; no crear códigos o puertos nuevos sin justificación y aprobación si cambia el contrato. Ubicación orientativa `src/modules/identity/application/use-cases/get-own-profile.ts` y DTO en la ubicación convencional del módulo; conexión en composición de Identity; página y `ProfileDetails` en `/profile`. No se prevén migraciones, nuevas tablas, cambios de entidad, roles, permisos ni adaptadores de persistencia.

Pruebas específicas: (1) datos de la cuenta autenticada, (2) sesiones inválidas/expiradas/revocadas parametrizadas, (3) cuenta inactiva, (4) salida limitada al DTO, (5) fallo de dependencia sin éxito. Verificar que no existe entrada de identificador objetivo ni posibilidad de consultar otro usuario a través del perfil.

## 9. Pruebas y criterios de Gate G6

Conservar Vitest y suites previas; Playwright (`@playwright/test`) como dependencia de desarrollo aprobada, Chromium únicamente. Verificar versión compatible con entorno real. No añadir otras dependencias ni infraestructuras de pruebas sin aprobación. Usar pruebas focalizadas en helpers de sesión, autorización y mapeo, pruebas de `GetOwnProfile` y E2E en navegador real. Evitar repetir pruebas de dominio y persistencia que ya cubren las suites existentes.

Estructura orientativa:

```text
tests/
  unit/
    identity/                 # añadir pruebas de GetOwnProfile
    web/
      session.test.ts
      authorization.test.ts
      action-error-mapper.test.ts
  integration/                # preservar suite existente
  e2e/
    authentication.spec.ts
    user-management.spec.ts
    access-control.spec.ts
    security-policy.spec.ts
playwright.config.ts
```

### 9.1 Aislamiento obligatorio

- Desarrollo manual: `metallurgical_mes_dev`, 127.0.0.1:5432. Datos persistentes de desarrollo; no borrar ni reinicializar automáticamente.
- Integración y E2E: `metallurgical_mes_test`, 127.0.0.1:5433. Instancia Next.js separada con `DATABASE_URL` efectiva apuntando a la URL de pruebas. Configurar entorno antes de arrancar el servidor, no reutilizar un servidor de desarrollo. Verificar la conexión efectiva del proceso web y reutilizar `postgres-test-guard.ts` con `TEST_DATABASE_URL` y `TEST_MIGRATION_DATABASE_URL` explícitas. Si falta configuración o se detecta una conexión incorrecta, abortar antes de cualquier escritura.
- Usar migraciones vigentes, fixtures ficticios y bootstrap autorizado de pruebas; sin tercera BD. Aislar o serializar suites que comparten estado. No usar credenciales del migrador en runtime. No mostrar valores secretos ni versionar `.env`, estados autenticados, trazas o artefactos que los contengan. Mantener `.env.example` como plantilla sin credenciales. No alterar volúmenes, entorno de desarrollo ni esquema físico para facilitar pruebas.

### 9.2 Escenarios de integración web

| ID | Escenario | Evidencia exigida |
|---|---|---|
| T-E6-01 | Login válido e inválido | Cookie correcta tras éxito y mensaje uniforme ante rechazo; sin cookie nueva en fallo |
| T-E6-02 | Registro administrativo | Cuenta persistida con rol oficial; duplicados manejados; trabajador puede entrar |
| T-E6-03 | Perfil propio | Datos registrados visibles, sin secretos, sin edición ni selección de otra cuenta |
| T-E6-04 | Acceso directo a rutas | Usuario no autenticado rechazado; trabajador autenticado no obtiene datos administrativos |
| T-E6-05 | Solicitud real a Server Action protegida | Rechazo desde servidor sin depender de botones ocultos; sin mutación; auditoría conforme a contrato |
| T-E6-06 | Edición y cambio de rol | Cambios persistidos y auditados; sesión invalidada ante cambio efectivo |
| T-E6-07 | Revocación y desactivación | Dos contextos de navegador independientes; siguiente solicitud protegida rechazada; respetar último administrador y restricciones de titularidad |
| T-E6-08 | Bloqueo y desbloqueo | Umbral y duración existentes aplicados, rechazo uniforme, desbloqueo administrativo efectivo sin reactivar cuentas |
| T-E6-09 | Política de seguridad | Lectura real; cambio conjunto con motivo, rechazo de entrada incorrecta; evento y persistencia coherentes; respetar no-op y semántica de conflicto |
| T-E6-10 | Logout | Revocación persistida, cookie eliminada tras confirmación/invalidez; sesión anterior no autoriza solicitudes |

Una prueba puede cubrir varios escenarios. T-E6-05 requiere una solicitud HTTP real a la acción, con contexto no autorizado; no sustituirla por un mock o solo comprobación de visibilidad. No crear endpoints de prueba que evadan autorización en el producto. Si existe una limitación de prueba de la versión instalada, informar la evidencia y plantear una alternativa equivalente antes de declarar el escenario aprobado. No establecer una cantidad arbitraria de tests, porcentajes de cobertura, regresiones visuales, carga masiva ni compatibilidad multinavegador.

### 9.3 Demostración humana y gate

1. Arrancar aplicación local en desarrollo con instrucciones reproducibles y sin publicar credenciales.
2. Entrar como administrador; registrar un trabajador con datos ficticios y rol oficial.
3. Abrir sesión independiente con el trabajador; consultar perfil; verificar navegación y rechazo de ruta administrativa.
4. Modificar los datos administrativos y comprobar perfil actualizado; cambiar rol y comprobar revocación; volver a entrar si corresponde.
5. Revocar sesiones y comprobar rechazo en la siguiente solicitud; desactivar una cuenta de prueba y comprobar invalidez. No comprometer el último administrador ni reutilizar una cuenta desactivada para demostrar desbloqueo.
6. Con otra cuenta activa de demostración, comprobar bloqueo por intentos fallidos y desbloqueo; verificar política conjunta y modificación justificada.
7. Consultar eventos correspondientes en PostgreSQL mediante mecanismo autorizado de solo lectura, sin exponer secretos; no construir pantalla global de auditoría.
8. Cerrar sesión y comprobar que no autoriza nueva solicitud protegida.

Gate G6 requiere todos los escenarios esenciales aprobados con evidencia, nueva capacidad de perfil verificada, suites unitarias e integración existentes en verde, E2E en verde, `typecheck`, `lint`, `build`, `git diff --check`, revisión de límites y seguridad web y demostración humana. La revisión humana es condición de cierre, no sustituible por el informe del agente. Registrar cantidades reales, no afirmar que las 261 pruebas de línea base se han ejecutado nuevamente hasta hacerlo. No equivale a cumplimiento integral de RF-001/002/006/007 ni a preparación productiva.

## 10. Exclusiones y límites de alcance

No implementar M0.2, M0.3 completo, S1–S4, pantallas de auditoría global, dashboards industriales, automatización de procesos, hardware/ERP, autorregistro, contratación, edición propia, cambio/recuperación de credenciales, reactivación P-04 D, borrado físico, multirol, roles dinámicos, permisos individuales, MFA/SSO, nuevas tablas o migraciones. No incorporar paginación/filtros/exportación si requieren contratos nuevos. No modificar E1–E5 para acomodar conveniencia de UI salvo ampliación GetOwnProfile expresamente aprobada y ajustes de integración no sustantivos. No desplegar a producción; gestión de credenciales ante pérdida/compromiso y otras limitaciones previas deben revisarse antes de uso productivo. No iniciar E7 ni cerrar G6 automáticamente.

## 11. Matriz de decisiones aprobadas

Los identificadores son locales a E6 y conservan la numeración de las sesiones de diseño. No representan 56 tareas ni 56 ADR independientes. Las secciones anteriores son la especificación consolidada; esta matriz facilita trazabilidad.

| ID | Decisión | Sección |
|---|---|---|
| E6-D01 | Server Actions para mutaciones como adaptadores de entrada | 4 |
| E6-D02 | Acciones colocadas por funcionalidad en `_actions/` | 3–4 |
| E6-D03 | Una acción por caso de uso de modificación | 4 |
| E6-D04 | Server Components para lecturas | 4 |
| E6-D05 | Composición centralizada y modular | 7 |
| E6-D06 | Estado de formularios mediante mecanismos nativos de React | 4 |
| E6-D07 | Reglas y autorización definitivas en aplicación/dominio | 4–5 |
| E6-D08 | Sin API REST ni dependencias adicionales para la integración funcional | 3–4 |
| E6-D09 | Ciclo transversal de seis pasos | 4.1 |
| E6-D10 | Separar validación estructural, funcional e integridad | 4.1 |
| E6-D11 | Helpers compartidos de servidor y contrato de respuesta | 4.2, 5 |
| E6-D12 | Acciones explícitas, sin ejecutor genérico | 4 |
| E6-D13 | Conservar modelo de sesión E4/E5 | 5 |
| E6-D14 | Cookie `mes_session` con atributos definidos | 5 |
| E6-D15 | Transporte web centralizado en `session.ts` | 5 |
| E6-D16 | Integración de autorización en `authorization.ts` | 5 |
| E6-D17 | Sin Proxy en E6 | 5 |
| E6-D18 | Protección individual de consultas y acciones | 5 |
| E6-D19 | Matriz de acceso y tratamiento de denegaciones | 2.1, 5 |
| E6-D20 | `GetOwnProfile` con DTO personal de lectura | 8 |
| E6-D21 | Sin caché persistente de autorizaciones ni confianza en cliente | 5 |
| E6-D22 | Layout público y autenticado común | 3 |
| E6-D23 | Siete rutas/pantallas funcionales definidas | 2.1 |
| E6-D24 | Perfil personal de solo lectura | 8 |
| E6-D25 | Formularios separados por operación administrativa | 2.1, 4 |
| E6-D26 | Confirmación visual para operaciones de acceso | 2.1 |
| E6-D27 | Tratamiento uniforme y semántico de resultados | 4.2 |
| E6-D28 | Componentes compartidos según consumidores reales | 3 |
| E6-D29 | Criterios de aceptación G6 | 9 |
| E6-D30 | Separación administración, operación y supervisión | 2, 6 |
| E6-D31 | Layout autenticado compartido por roles | 3, 6 |
| E6-D32 | Navegación por permisos y funciones implementadas | 6 |
| E6-D33 | Perfil como capacidad transversal secundaria | 2, 6 |
| E6-D34 | Espacios operativos incorporados por subsistema | 6 |
| E6-D35 | Administrador sin permisos universales de negocio | 2, 6 |
| E6-D36 | Composition Root organizado por módulo | 7 |
| E6-D37 | Ubicación `src/infrastructure/composition/` | 7 |
| E6-D38 | Inyección explícita por constructores | 7 |
| E6-D39 | Sin framework de DI | 7 |
| E6-D40 | Reutilizar instancias sin estado mutable de solicitud | 7 |
| E6-D41 | Aislamiento de identidad, autorización y contexto por solicitud | 7 |
| E6-D42 | Composición server-only, sin dependencias circulares | 7 |
| E6-D43 | `GetOwnProfile` independiente de `GetUser` | 8 |
| E6-D44 | Identidad determinada exclusivamente por contexto verificado | 8 |
| E6-D45 | DTO personal con lista explícita de campos | 8 |
| E6-D46 | Consulta propia inherente a autenticación, sin permiso adicional | 8 |
| E6-D47 | Perfil sin mutaciones | 8 |
| E6-D48 | Reusar puertos, adaptadores, errores y auditoría | 8 |
| E6-D49 | Pruebas específicas de perfil | 8 |
| E6-D50 | Conservar Vitest y suites existentes | 9 |
| E6-D51 | Playwright de desarrollo con Chromium | 9 |
| E6-D52 | Pruebas web organizadas por responsabilidad | 9 |
| E6-D53 | Pruebas automatizadas contra BD de pruebas aislada | 9.1 |
| E6-D54 | Diez escenarios funcionales definidos | 9.2 |
| E6-D55 | Demostración manual para G6 | 9.3 |
| E6-D56 | Evitar pruebas especulativas y duplicadas | 9 |

Nota de reconciliación: D08 se refiere a la integración funcional; D51 autoriza explícitamente la dependencia de desarrollo Playwright. Los identificadores de permisos, firmas y DTO definitivos deberán contrastarse con la línea base real. No se aprueba por inferencia ningún cambio sustantivo fuera de estas decisiones.

## 12. Protocolo de ejecución para Antigravity

Una vez recibida autorización explícita de inicio, trabajar sobre la rama y línea base G5 reportadas; verificar HEAD, remoto y árbol de trabajo sin sobrescribir cambios ajenos. Leer documentación vigente y comprobar correspondencia de contratos, permisos, rutas y composición. Actualizar Issue #17 a In Progress y registrar la especificación en `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E6.md`. No iniciar si hay una discrepancia que compromete seguridad o arquitectura; presentar solo las decisiones realmente bloqueantes, sin reabrir el diseño aprobado.

Orden recomendado de implementación: composición y perfil; helpers de sesión/autorización y resultados; layout y navegación; login/logout; administración de usuarios; política de seguridad; pruebas y comprobaciones. Se trata de un único incremento, no gates adicionales. Ajustar orden rutinario sin alterar el alcance.

Entregar un informe consolidado con: archivos y dependencias modificados, trazabilidad a decisiones y escenarios, comandos y resultados reales, aislamiento de entornos, limitaciones o desviaciones, instrucciones de arranque y demostración, estado de Issue #17 y G6 pendiente de revisión humana. No mostrar secretos. No ejecutar commit, push, cierre de Issue #17, cierre G6 ni iniciar E7 hasta autorización posterior. Actualizar documentación de estado conforme a evidencias reales, sin declarar P-11 implementada/verificada ni RF completos antes de la revisión correspondiente.

## 13. Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-12-18 | Consolidación de diseño E6-D01–D56 aprobado en conversación; línea base G5 reportada. Pendiente incorporación al repositorio y ejecución autorizada. |
| 1.1 | 2026-12-19 | Cierre formal de Gate G6 y resolución de P-11 tras verificación automatizada (264 unitarias, 19 integración, 6 E2E), validación funcional humana y comprobación final READ-ONLY en `metallurgical_mes_dev`. |
