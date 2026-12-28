## Control de acceso en el MES

Este proyecto en desarrollo organiza la operación de una planta concentradora de mineral. El módulo de identidad permite administrar usuarios, asignar permisos y auditar los cambios de acceso.

**Una decisión de diseño.** El administrador de cuentas gestiona usuarios, pero ese rol no lo autoriza a modificar parámetros operativos de la planta. El servidor valida las acciones mediante una matriz de 8 roles y 57 permisos. Los eventos de auditoría se conservan en PostgreSQL con restricciones de modificación y borrado.

### Casos que se pueden revisar en el código

| Situación | Comportamiento previsto | Prueba |
| --- | --- | --- |
| Se solicita una operación sin el permiso necesario | El servidor rechaza la operación y registra el intento. | [Autorización](tests/e2e/access-control.spec.ts) |
| Una cuenta acumula intentos fallidos de inicio de sesión | Se activa el bloqueo temporal. | [Autenticación](tests/e2e/authentication.spec.ts) |
| Se cambia el rol de un usuario con sesión activa | El sistema revoca las sesiones anteriores y registra el cambio. | [Gestión de usuarios](tests/e2e/user-management.spec.ts) |

Tras preparar el entorno local de pruebas según la guía del proyecto, se pueden revisar los tipos con `npm run typecheck`, los límites entre módulos con `npm run check:architecture` y las pruebas unitarias con `npm run test:unit`. La suite de Playwright se ejecuta con `npm run test:e2e` en un entorno aislado con datos de prueba.

[Ver el estado de los módulos](#4-mapa-de-m%C3%B3dulos-y-estado-actual) · [Consultar la arquitectura](#3-arquitectura-del-sistema) · [Ver la propuesta de trabajo en paralelo](https://github.com/Freddyedee/metallurgical-mes/pull/23)
