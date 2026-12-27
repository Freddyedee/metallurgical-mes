# Decisiones Técnicas y Transaccionales — Etapa E4

| Control documental | Valor |
|---|---|
| Etapa / Issue | E4 — Decisiones técnicas y transaccionales (`Issue #15`) |
| Versión | 1.0 (aprobada formalmente por el responsable humano; `Gate G4` cerrada) |
| Fecha | 2026-12-18 |
| Ruta canónica | `docs/increments/identity/IDENTITY_TECHNICAL_DECISIONS_E4.md` |
| Trazabilidad | `RF-001 / CU-001`, `RF-002 / CU-002`, cortes mínimos `RF-006 / CU-006` y `RF-007`; `DA-001` a `DA-008` (`DA-009` pendiente); cierre formal de `P-07`, `P-08`, `P-10` y `Gate G4` (`D1`–`D4`, `C-E4-01`..`C-E4-05`) |

> **Alcance de este documento:** consolida las decisiones técnicas `D1`–`D4` y las correcciones `C-E4-01` a `C-E4-05` aprobadas formalmente por el responsable humano al cierre de `Gate G4` (2026-12-18). No autoriza ni incluye migraciones, DDL ni adaptadores productivos antes de la aprobación de la propuesta técnica de `E5`.

---

## 1. Solución tecnológica seleccionada y alternativas evaluadas

Se adopta **autenticación, sesiones con estado y coordinación transaccional propias en servidor sobre el PostgreSQL único del sistema (`DA-003`)**, utilizando la biblioteca criptográfica estándar de Node.js (`node:crypto`) y propagación transaccional explícita mediante `TransactionRunner`.

| Alternativa evaluada | Resolución | Fundamento técnico verificable |
|---|---|---|
| **PostgreSQL único + `node:crypto` (`scrypt`) + sesiones persistentes en BD** | **Seleccionada** | Sin dependencias criptográficas de terceros ni binarios nativos adicionales en Next.js `16.5.1` (Turbopack); inicio de sesión directo por `loginIdentifier`; revocación inmediata en servidor; unidad transaccional ACID única entre usuarios, credenciales, bloqueo, sesiones y auditoría (`DA-003`, `DA-005`, `DA-006`). |
| **Supabase Auth (GoTrue)** | Descartada | `signInWithPassword` requiere `email` o `phone` en `auth.users` (forzando mapeos artificiales para `loginIdentifier`), introduce doble fuente de verdad fuera de las transacciones ACID locales (`users` / `audit_log`) y utiliza JWT cuya revocación inmediata en backend no es efectiva hasta el vencimiento del `access_token`. |
| **Auth.js (NextAuth v5)** | Descartada | Su proveedor `Credentials` exige obligatoriamente estrategia `jwt` sin estado (`UnsupportedStrategy` al usar sesiones en base de datos), impidiendo revocación inmediata en servidor sin mecanismos no soportados. |
| **Better Auth** | Descartada | Aunque admite plugin `username` y sesiones en BD, impone su propio esquema (`user`, `session`, `account`) y flujos acoplados de alta y autenticación que duplican y puentean los casos de uso y `LockoutPolicy` ya verificados en `E1`–`E3`. |

### Documentación técnica oficial consultada

- **Node.js `v24.14.1`:** `node:crypto` (`crypto.scrypt`, `crypto.randomBytes`, `crypto.timingSafeEqual`, `crypto.createHash`) y `node:async_hooks` (`AsyncLocalStorage`).
- **OWASP Password Storage Cheat Sheet:** parámetros equivalentes recomendados para `scrypt` (`N = 2^16, r = 8, p = 2`).
- **NIST SP 800-63B (Digital Identity Guidelines — Memorized Secrets):** longitud mínima de 15 caracteres para autenticación de factor único, admisión de al menos 64 caracteres sin truncamiento y rechazo de contraseñas comunes o comprometidas.
- **Next.js `16.5.1` (App Router):** guía oficial de autenticación con sesiones en base de datos y API `cookies()` (`next/headers`: `HttpOnly`, `Secure`, `SameSite`).
- **PostgreSQL (Transaction Isolation & Explicit Locking):** aislamiento `READ COMMITTED` combinado con bloqueos explícitos `SELECT ... FOR UPDATE`.
- **Proveedores descartados:** documentación oficial de Supabase Auth (`signInWithPassword`), Auth.js (`Credentials` provider) y Better Auth (`Username` plugin).

### Evaluación de prueba de concepto (PoC)

No se requiere PoC previa a `E5`: las primitivas seleccionadas pertenecen al runtime estándar de Node.js, Next.js App Router y PostgreSQL estándar, sin incertidumbre de compatibilidad con Turbopack. El costo real de ejecución de `scrypt` (`N = 2^16, r = 8, p = 2`) se verificará empíricamente en el entorno objetivo durante `E5`.

---

## 2. Decisiones aprobadas (`D1`–`D4`)

### D1 — Autenticación, credenciales y bootstrap (`P-07`)

1. **Derivación y verificación de contraseñas (`scrypt` OWASP — `C-E4-01`):**
   - Algoritmo: `node:crypto` `scrypt` asíncrono con **`N = 2^16` (`65536`), `r = 8`, `p = 2`**, longitud de clave derivada de `64` bytes, sal aleatoria criptográfica única de `16` bytes por credencial (`randomBytes(16)`) y **`maxmem` explícito adecuado** (p. ej. `128 * 1024 * 1024` bytes = `128 MiB`, cubriendo con holgura `128 * N * r + 128 * r * p` y superando el límite por defecto de `32 MiB` de Node.js).
   - Comparación del hash derivado en tiempo constante mediante `crypto.timingSafeEqual`.
   - Los hashes y sales se almacenan en persistencia privada de `identity` (`user_credentials`), nunca en la entidad de dominio `User`, DTOs ni eventos de auditoría.
2. **Política de contraseñas conforme a NIST (sin MFA en `M0.1` — `C-E4-02`):**
   - Longitud mínima obligatoria: **15 caracteres**; longitud máxima admitida: **al menos 64 caracteres** (p. ej. límite superior operativo de 128 caracteres para evitar abuso de memoria, sin truncamiento silencioso).
   - No aplicar `trim()` sobre contraseñas (los espacios son caracteres válidos) y admitir caracteres Unicode imprimibles con normalización consistente (`NFKC` o `NFC` definida de forma uniforme en el servicio/validador de credenciales).
   - Rechazar contraseñas comunes, comprometidas o predecibles en contexto (lista local curada de contraseñas filtradas frecuentes, repeticiones/secuencias triviales y coincidencias con `loginIdentifier`, `email`, nombre del usuario o identificadores del sistema), sin transmitir contraseñas en claro a terceros.
3. **Inicio de sesión uniforme y mitigación temporal (`C-E4-02`):**
   - Se conserva el inicio de sesión por `loginIdentifier` normalizado (`trim().toLowerCase()`) y el rechazo uniforme `INVALID_CREDENTIALS` sin revelar existencia ni estado de la cuenta (`I-11`).
   - Cuando el flujo no llegue a verificar un hash real de la cuenta (`USER_NOT_FOUND`, `ACCOUNT_INACTIVE` o `ACCOUNT_LOCKED`), el adaptador/flujo ejecutará un cálculo `scrypt` equivalente contra un hash señuelo precalculado en memoria para mitigar diferencias temporales evidentes frente a cuentas activas con contraseña incorrecta.
4. **Provisión inicial en `CreateUser` y bootstrap del primer `SYSTEM_ADMIN`:**
   - En `CU-001`, el `SYSTEM_ADMIN` proporciona `initialPassword` en `CreateUserInput`, validada bajo la política NIST anterior y persistida mediante `CredentialService.provisionPassword(userId, plainPassword)` dentro de la misma transacción de alta, dejando la cuenta inmediatamente habilitada para `CU-002`.
   - El primer `SYSTEM_ADMIN` (`T-ID-42`) se crea exclusivamente mediante un procedimiento CLI server-only fuera de banda (sin endpoint público ni credenciales fijas en migraciones o semillas), leyendo parámetros desde variables de entorno efímeras y garantizando **ejecución única** mediante bloqueo transaccional simple en PostgreSQL cuando `countActiveByRole("SYSTEM_ADMIN") === 0` (abortando sin mutaciones si ya existe al menos un administrador activo).

### D2 — Sesiones, expiración y revocación (`P-08`)

1. **Emisión y protección en almacenamiento:**
   - Sesiones persistentes en PostgreSQL (`user_sessions`, propiedad lógica de `identity`).
   - `SessionService.createSession` emite un `sessionId` opaco de `32` bytes aleatorios (`randomBytes(32).toString("base64url")`, 256 bits de entropía) y almacena en base de datos **únicamente su digest `SHA-256` (`token_hash`)**, junto con `user_id`, `issued_at`, `expires_at` y `revoked_at`.
   - En `E6`, el transporte al navegador utilizará exclusivamente una cookie `HttpOnly`, `SameSite=Lax`, `Secure` (en producción) y `Path=/`.
2. **Expiración:**
   - Vigencia absoluta fija de **8 horas** desde `issuedAt` (sin renovación deslizante implícita).
   - `resolveSession(sessionId)` evalúa `token_hash = SHA-256(sessionId)` con `revoked_at IS NULL AND expires_at > clock.now()`.
3. **Revocación efectiva e integración contractual (`I-08`, `I-13`):**
   - `revokeSession(sessionId)` marca `revoked_at = clock.now()` para la sesión actual (`Logout`).
   - `revokeAllForUser(userId)` marca `revoked_at = clock.now()` para todas las sesiones vigentes del usuario (`ChangeUserRole`, `DeactivateUser`, `RevokeUserSessions`).
   - Se conserva intacto el contrato público de `SessionService` y la resolución en vivo en `Authorize` (`resolveSession` + `userRepository.findById`).

### D3 — Estrategia transaccional y control de concurrencia

1. **Exigencia de `TransactionRunner` en composición productiva (`C-E4-03`):**
   - Los casos de uso de `identity` con coordinación transaccional requerirán **obligatoriamente** el puerto explícito `TransactionRunner` (`runInTransaction<T>(work: () => Promise<T>): Promise<T>`) en sus dependencias de construcción, **sin valores por defecto silenciosos en código productivo**.
   - En producción, el adaptador PostgreSQL propagará el `PoolClient` transaccional (`BEGIN` / `COMMIT` / `ROLLBACK`) mediante `AsyncLocalStorage` hacia los adaptadores PostgreSQL de los puertos de salida.
   - Las implementaciones *pass-through* se permiten **únicamente como dobles de prueba explícitos** dentro de `tests/`.
2. **Unidades atómicas y persistencia garantizada de intentos fallidos (`C-E4-04`):**
   - Operaciones atómicas únicas: `CreateUser` (usuario + credencial + `USER_CREATED`), `UpdateUser` (usuario + `USER_UPDATED`), `ChangeUserRole` (bloqueo anti-lockout + usuario + revocación de sesiones + `USER_ROLE_CHANGED`), `DeactivateUser` (bloqueo anti-lockout + usuario + revocación de sesiones + `USER_DEACTIVATED`), `UnlockUser` (`LockoutState` + `ACCOUNT_UNLOCKED`), `RevokeUserSessions` (revocación de sesiones + `USER_SESSIONS_REVOKED`) y `UpdateSecurityPolicy` (`SecurityPolicyWriter.commitChange` de `E3.6`).
   - En `Login`, ante contraseña inválida o aplicación de bloqueo por reducción de umbral, la transacción que actualiza `LockoutState` y escribe `LOGIN_FAILED` (más `ACCOUNT_LOCKED` cuando se alcanza el umbral) **debe confirmarse (`COMMIT`) antes de que el caso de uso lance `INVALID_CREDENTIALS`**, garantizando que la devolución del error de dominio/aplicación nunca revierta el incremento del contador ni su auditoría.
3. **Bloqueos transaccionales simples en PostgreSQL (sin mecanismos externos — `C-E4-04`):**
   - **Coordinación concurrente entre `Login`, conteo de fallos y revocación (`T-ID-17`, `T-ID-18`, `T-ID-25`):** tanto `Login` (al operar sobre una cuenta existente) como `DeactivateUser`, `ChangeUserRole` y `RevokeUserSessions` adquieren `SELECT ... FROM users WHERE id = $1 FOR UPDATE` dentro de su transacción. Este único bloqueo de fila serializa intentos de login concurrentes sobre la misma cuenta (impidiendo pérdida de incrementos de `failedAttempts`) e impide carreras donde `Login` emita una sesión nueva con estado/rol obsoleto mientras una desactivación, cambio de rol o revocación masiva está en curso.
   - **Protección del último `SYSTEM_ADMIN` activo (`T-ID-15`, `T-ID-16`):** `DeactivateUser` y `ChangeUserRole` bloquean en orden determinista las filas activas del rol administrativo (`SELECT id FROM users WHERE role = 'SYSTEM_ADMIN' AND status = 'ACTIVE' ORDER BY id FOR UPDATE`) antes de verificar `count <= 1` y aplicar el cambio.
   - **Ejecución única del bootstrap (`T-ID-42`):** la transacción de inicialización adquiere bloqueo exclusivo de tabla/filas (`LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE`) antes de comprobar la ausencia de `SYSTEM_ADMIN` activos y confirmar el alta inicial con su auditoría.

### D4 — Política integral de auditoría (`P-10`)

1. **Catálogo cerrado de eventos para `M0.1`:**
   - **`identity` (`SECURITY_AND_ACCESS`):** `USER_CREATED`, `USER_UPDATED`, `USER_ROLE_CHANGED`, `USER_DEACTIVATED`, `LOGIN_FAILED`, `ACCOUNT_LOCKED`, `ACCOUNT_UNLOCKED`, `ACCESS_DENIED` y **`USER_SESSIONS_REVOKED`** (incorporado para `RevokeUserSessions` con `previousValue: null` y `newValue: { sessionsRevoked: true }`).
   - **`configuration` (`TECHNICAL_GOVERNANCE_AND_MASTER_DATA`):** se preservan íntegramente las decisiones `D1`–`D10` y `C-01`–`C-08` de **`E3.6`** (`SECURITY_POLICY_CHANGED` confirmado atómicamente vía `SecurityPolicyWriter.commitChange`, con justificación obligatoria y control de concurrencia por revisión opaca).
   - **Exclusiones explícitas:** no se auditan `LOGIN_SUCCEEDED`, `LOGOUT_SUCCEEDED` ni lecturas autorizadas exitosas (`ListUsers`, `GetUser`, `GetSecurityPolicy`); toda lectura u operación denegada por RBAC sigue registrando `ACCESS_DENIED`. `USER_ACTIVATED` permanece diferido junto con `P-04 D`.
2. **Datos registrados, actor no identificado y redacción (`RF-007`, `T-ID-37`, `T-ID-38`):**
   - Cada registro en `audit_log` (propiedad de `audit`, *append-only* protegido en aplicación y mediante restricción/trigger PostgreSQL `BEFORE UPDATE OR DELETE`) conserva `id`, `occurred_at`, `actor_id`, `actor_role` histórico, `category`, `module`, `action`, `target_id`, `previous_value`, `new_value`, `reason` y `authorization_ref`.
   - En `LOGIN_FAILED` y `ACCOUNT_LOCKED` se registra `actorId: null` y `actorRole: null`. Cuando la cuenta no existe (`USER_NOT_FOUND`), `targetId: null` y **no se almacena el `loginIdentifier` bruto recibido**, evitando persistir contraseñas ingresadas accidentalmente en el campo de identificador.
   - Nunca se registran contraseñas, hashes, sales, `sessionId`, hashes de sesión ni cookies.
3. **Semántica estricta *fail-closed* y límite físico ante indisponibilidad de BD (`T-ID-35`, `T-ID-39` — `C-E4-05`):**
   - Dado el carácter obligatorio de la auditoría (`RF-007`), toda operación aplica comportamiento **fail-closed**: si falla la escritura en `audit_log` durante una mutación, la transacción completa hace `ROLLBACK` y falla (`DEPENDENCY_FAILURE`), impidiendo mutaciones sin evidencia.
   - Las denegaciones (`ACCESS_DENIED`) y los intentos fallidos sin mutación de negocio (`USER_NOT_FOUND`, `ACCOUNT_INACTIVE`) escriben directamente contra PostgreSQL fuera de cualquier transacción revertida para no perderse ante rechazos funcionales.
   - **Límite físico explícito:** cuando PostgreSQL está indisponible, **ningún evento respaldado en dicha base de datos puede persistirse**; en tal escenario el sistema rechaza la operación en modo *fail-closed* (`DEPENDENCY_FAILURE`) sin conceder acceso, abrir sesión ni alterar estado de negocio.

---

## 3. Limitaciones registradas e implicaciones para E5

### Limitaciones previas a uso productivo

1. **Ausencia de rotación y recuperación de contraseñas en `M0.1`:** este incremento solo contempla la provisión administrativa inicial (`CreateUser` / bootstrap CLI) y la desactivación o recreación controlada; antes de un despliegue productivo real deberá incorporarse cambio/rotación de credenciales y procedimiento seguro de restablecimiento.
2. **Indisponibilidad de PostgreSQL:** al residir la bitácora transaccional en el mismo motor PostgreSQL (`DA-003`), una caída de la base de datos impide persistir eventos de auditoría durante la interrupción, operando el sistema en rechazo seguro (*fail-closed*).
3. **Frontera de inmutabilidad de `audit_log`:** protege frente a cualquier rol de aplicación (incluido `SYSTEM_ADMIN`), pero no frente a un administrador de infraestructura con privilegios DDL/superusuario sobre el motor PostgreSQL.

### Consecuencias obligatorias para E5 (`Issue #16`)

1. Formalizar previamente `DA-009` (`P-12`) y cerrar `P-09` antes de crear migraciones SQL.
2. Ajustar de forma mínima los contratos/casos de uso de `identity` para incorporar: (a) política NIST y `CredentialService.provisionPassword` en `CreateUser`, (b) acción `USER_SESSIONS_REVOKED` en `AuditWriter` y `RevokeUserSessions`, y (c) dependencia obligatoria `TransactionRunner` en los casos de uso transaccionales (inyectando un doble explícito en `tests/`).
3. Implementar adaptadores PostgreSQL reales, bootstrap CLI transaccional de ejecución única y pruebas de integración/concurrencia (`T-ID-05`, `T-ID-10`, `T-ID-15`..`T-ID-18`, `T-ID-25`, `T-ID-35`..`T-ID-42`).
4. **Verificación de costo criptográfico:** medir y documentar en `E5` la latencia y consumo de memoria de `scrypt` (`N = 2^16, r = 8, p = 2`) en el entorno objetivo.
