## Resumen

<!-- Describe brevemente el cambio realizado y el motivo. -->

## Subsistema / RF

- **Subsistema / módulo:** <!-- S1 (reception) | S2 (operations) | S3 (balance) | S4 (commercial) | Transversal -->
- **RF / EXC / caso de uso:** <!-- Ej.: RF-009, EXC-02 -->
- **Issue relacionado:** <!-- #123 (si aplica) -->

## Verificación

<!-- Indica los comandos ejecutados, el resultado observado y notas para el revisor.
     Si necesitas ejecutar la suite Playwright E2E antes del merge, añade la etiqueta `run-e2e`. -->

## Lista de control obligatoria

- [ ] ¿Toca un archivo compartido de CODEOWNERS? (etiqueta `shared`, revisión del guardián).
- [ ] ¿Modifica un puerto en `ports/inbound/`? (etiqueta `contract-change`, incluye actualización de adaptador seeded/real y suite de contrato).
- [ ] ¿Modifica `prisma/schema/*.prisma`? (confirmo que NO incluyo archivos en `prisma/migrations/`; el guardián generará la migración oficial antes del merge).
- [ ] ¿Añade o actualiza dependencias en `package.json`?
- [ ] Pasan `npm run check:architecture`, `npm run typecheck`, `npm run lint` y las pruebas unitarias/integración relevantes.
