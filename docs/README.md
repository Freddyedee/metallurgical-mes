# Documentación del proyecto

| Carpeta | Qué contiene | Cuándo consultarla |
|---|---|---|
| [context/](context/) | Análisis integral del proyecto y ensayo técnico (fuentes originales) | Entender el dominio y los requisitos de origen |
| [requirements/](requirements/) | Qué debe hacer el sistema | Antes de diseñar o probar |
| [architecture/](architecture/) | Decisiones y diseños de base | Antes de cambiar estructura, contratos o esquema |
| [increments/](increments/) | Plan y resultado de cada entrega, por requisito o módulo | Saber qué se construyó, cuándo y por qué |
| [management/](management/) | Estado del proyecto, planificación y decisiones de Sprint 0 | Saber qué está autorizado |
| [guides/](guides/) | Convenciones, acuerdo de trabajo y glosario | Antes de programar o integrar |

## Accesos directos

- [Estado del proyecto](management/PROJECT_STATUS.md)
- [Decisiones arquitectónicas](architecture/DECISIONS.md) (DA-001 en adelante)
- [Decisiones de Sprint 0](management/SPRINT0_DECISIONS.md) (D-01 a D-09)
- [Especificación RF-025](requirements/RF-025_ESPECIFICACION.md)
- [Propuesta base de RF-025](architecture/BALANCE_RF025_TECHNICAL_PROPOSAL.md)

## Dónde va un documento nuevo

- Una decisión que condiciona al sistema o a un módulo: `architecture/`.
- El plan o resultado de una entrega: `increments/<requisito o módulo>/`.
- Un requisito: `requirements/`.

Los documentos de `context/`, la especificación general y el plan de Sprint 0 se conservan sin modificar;
el plan de Sprint 0 puede citar rutas anteriores a esta organización.
