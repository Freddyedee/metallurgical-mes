# Propuesta técnica — RF-025, incremento 4: casos de uso

- **Estado:** APROBADA (D4-1 a D4-6, 2026-12-27), IMPLEMENTADA y verificada localmente. Resultado en §9.
- **Fecha:** 2026-12-27
- **Especificación:** `docs/requirements/RF-025_ESPECIFICACION.md` (CU-025, CA-01 a CA-14)
- **Base:** incrementos 1 a 3 (dominio, datos y persistencia)

## 1. Alcance

**Dentro:** cinco casos de uso, sus DTO y errores, los puertos propios que falten, la composición y las pruebas.

**Fuera:** pantallas y *Server Actions* (incremento 5), *snapshot* (RF-026), balance (RF-027) y su sellado real (RF-030).

## 2. Casos de uso

| Caso de uso | Permiso | Qué hace | Criterios |
|---|---|---|---|
| `PrepareHoldup` | `balance.holdup.certify` | Devuelve espesadores aplicables, lecturas y leyes sugeridas, o el certificado existente. No guarda nada | CA-01, CA-03, CA-06 |
| `CertifyHoldup` | `balance.holdup.certify` | Valida, calcula, numera, guarda y audita | CA-02, CA-09, CA-13, CA-14 |
| `UpdateHoldup` | `balance.holdup.certify` | Recalcula con la geometría congelada, guarda y audita con motivo | CA-10, CA-11 |
| `GetHoldup` | `balance.records.view` | Certificado con metal fino y ΔI derivados | CA-07, CA-08 |
| `ListHoldups` | `balance.records.view` | Certificados por circuito y rango de fechas | — |

Los dos permisos existen y el rol Metalurgista ya los tiene. Todos los casos de uso autorizan antes de leer datos (CA-12).

### Entradas de certificación

El navegador envía circuito, día y, por espesador, lecturas y leyes (valor, origen y referencia opcional del ensayo). **No envía** geometría, unidades, rangos, volumen, masa, metal ni ΔI: el servidor los obtiene o calcula (RQ-02). La edición añade la revisión leída y el motivo, obligatorio (I-02).

### Orden de `CertifyHoldup`

1. Autorizar.
2. Leer la topología del circuito y los parámetros vigentes al corte.
3. Comprobar que el día terminó (I-01) y que el balance lo permite (D4-2).
4. Calcular con `calculateHoldup` del dominio.
5. En una transacción: pedir la secuencia, guardar y auditar.
6. Si la secuencia ya fue tomada, repetir la transacción completa, hasta tres veces. PostgreSQL anula la transacción al fallar, por eso no se reintenta solo la inserción.

`UpdateHoldup` usa la geometría, el estado y el indicador **guardados** en el certificado, nunca los actuales.

## 3. Componentes

```text
application/
├── dto/holdup/            entradas y resultados
├── errors/                error de aplicación mapeable a la interfaz
└── use-cases/holdup/      prepare, certify, update, get, list
domain/holdup/
└── production-day.ts      instante de corte según hora y zona de planta
ports/outbound/
├── clock.ts               hora del servidor
└── transaction-runner.ts  transacción
```

`balance` declara sus propios puertos de reloj y transacción porque no puede importar los de salida de `identity` (P1). Las implementaciones existentes se conectan en `infrastructure/composition/balance.ts`.

**Contratos consumidos, sin cambiar firmas:** `MasterDataQueryService`, `OperationalConfigReader`, `OperationsQueryService`, `BalanceStatusQueryService`, `AuthorizationService` y `AuditWriter`.

`infrastructure/composition/balance.ts` es compartido con el estado del balance simulado; este no cambia.

## 4. Auditoría y errores

| Acción | Cuándo | Contenido |
|---|---|---|
| `HOLDUP_CERTIFIED` | Certificar | Valor nuevo: código, lecturas, leyes y masas |
| `HOLDUP_UPDATED` | Editar | Valor anterior, valor nuevo y motivo |

Categoría `OPERATIONAL_AND_METALLURGICAL`, módulo `balance`, cantidades como `DecimalString`. Se escriben en la misma transacción que el certificado (RQ-03).

| Situación | Código para la interfaz |
|---|---|
| Sin sesión o sin permiso | `UNAUTHENTICATED`, `FORBIDDEN` |
| Lecturas o leyes inválidas, motivo vacío | `VALIDATION_ERROR` con equipo y campo |
| Día sin terminar, balance certificado, circuito no apto | `BUSINESS_RULE_VIOLATION` |
| Corte o espesador ya certificado, revisión antigua | `CONFLICT` |
| Certificado o circuito inexistente | `NOT_FOUND` |

## 5. Decisiones que se piden

| ID | Pregunta | Recomendación | Motivo |
|---|---|---|---|
| D4-1 (B-06) | ¿Cómo se piden lecturas a operaciones? | Enviar el **código** del circuito en `circuitId` y cruzar espesadores por `vesselCode`. Registrar un `contract-request` para que S2 acepte código | Maestros usa UUID y el adaptador simulado usa códigos. Así la precarga funciona hoy sin cambiar la firma |
| D4-2 | ¿Se puede certificar un día cuyo balance, o el siguiente, ya está certificado? | No, igual que la edición (B-01) | Un certificado nuevo cambiaría un balance sellado |
| D4-3 | ¿Cómo se sugiere la ley? | Cu: lectura de cierre; si falta, o para otro metal, lotes del día ponderados por TMS. Redondear a 6 decimales las leyes y a 4 las lecturas precargadas | B-04, y que la sugerencia no sea rechazada por I-08 |
| D4-4 | ¿Qué elementos admiten ley? | `METAL_VALIOSO` activos en `%` o `g/t`. Uno en `ppm` se rechaza. Al editar se conserva la unidad guardada | El dominio solo calcula esas unidades |
| D4-5 | ¿Se cubica un circuito `INACTIVO`? | No; sí `ACTIVO` y `EN_MANTENIMIENTO` | Coherente con I-06 |
| D4-6 | ¿La referencia del ensayo es obligatoria con `ENSAYO_UNDERFLOW`? | No | RF-025 pide identificar el origen; no existe aún un módulo de ensayos que la valide |

D4-2, D4-4 y D4-5 añadirían reglas a la especificación. Se registrarían como interpretaciones nuevas.

D4-1 necesita que quien mantiene S2 lo confirme antes de conectar su adaptador real.

## 6. Pruebas

| Nivel | Cobertura |
|---|---|
| Unitarias, dominio | Corte de producción: hora límite y zona de planta |
| Unitarias, aplicación (dobles en memoria) | Permisos sin efectos (CA-12); precarga con y sin lecturas (CA-03); ley sugerida y reemplazada (CA-06); duplicados (CA-02, CA-14); reintento de secuencia; balance certificado (CA-11); motivo obligatorio; ΔI con y sin apertura (CA-08) |
| Integración (PostgreSQL) | Fallo de auditoría sin certificado guardado (CA-13); certificar y editar de extremo a extremo con maestros reales |

## 7. Riesgos

| Riesgo | Tratamiento |
|---|---|
| El bloqueo por balance usa un servicio simulado y no es atómico con el guardado | Límite declarado; RF-030 deberá hacerlo atómico |
| La precarga depende de datos de demostración | La captura manual siempre está disponible |
| La vigencia de los parámetros sembrados podría no cubrir el día del escenario | Comprobarlo al empezar e informar antes de cambiar datos |

## 8. Criterio de salida

Tipos, lint, arquitectura, unitarias, integración y compilación sin errores; trazabilidad de la especificación actualizada; ningún archivo de `balance` sobre 200 líneas.

## 9. Resultado

**Corrección (2026-12-27):** D4-1 queda sustituida. `circuitId` es el identificador interno del circuito y los casos de uso envían ese valor. Como los datos simulados identifican por código, la traducción está en `infrastructure/composition/simulated-circuit-ids.ts` y se elimina con los adaptadores reales. Ya no hace falta el `contract-request` a S2.

**Revisión posterior (2026-12-27):** D4-5 queda sustituida por I-13: solo se cubican circuitos `ACTIVO`.

Pruebas unitarias y de integración, tipos, lint, arquitectura y compilación sin errores.

**Desviaciones y pendientes**

- La composición está en `infrastructure/composition/balance-holdup.ts`, no en `balance.ts`, para que este siga siendo una composición hoja (P4). Se ejercitará con la interfaz; hoy solo la comprueban los tipos.
- El estado del balance también se consulta por código de circuito (D4-1).
- Falta abrir el `contract-request` a S2 para que `circuitId` admita código.
