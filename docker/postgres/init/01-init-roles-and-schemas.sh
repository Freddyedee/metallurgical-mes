#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
  -- 1. Roles separados: migración (DDL/propietario) vs ejecución (menor privilegio).
  DO \$\$
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${APP_MIGRATOR_USER}') THEN
      CREATE ROLE ${APP_MIGRATOR_USER} LOGIN PASSWORD '${APP_MIGRATOR_PASSWORD}' NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '${APP_RUNTIME_USER}') THEN
      CREATE ROLE ${APP_RUNTIME_USER} LOGIN PASSWORD '${APP_RUNTIME_PASSWORD}' NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE;
    END IF;
  END
  \$\$;

  -- 2. Tres esquemas lógicos propiedad del rol de migración.
  CREATE SCHEMA IF NOT EXISTS identity AUTHORIZATION ${APP_MIGRATOR_USER};
  CREATE SCHEMA IF NOT EXISTS configuration AUTHORIZATION ${APP_MIGRATOR_USER};
  CREATE SCHEMA IF NOT EXISTS audit AUTHORIZATION ${APP_MIGRATOR_USER};

  -- Permitir al migrador crear objetos temporales/migraciones en la BD (incl. _prisma_migrations en public).
  GRANT CONNECT ON DATABASE ${POSTGRES_DB} TO ${APP_MIGRATOR_USER}, ${APP_RUNTIME_USER};
  GRANT USAGE, CREATE ON SCHEMA public TO ${APP_MIGRATOR_USER};
  GRANT USAGE, CREATE ON SCHEMA identity, configuration, audit TO ${APP_MIGRATOR_USER};

  -- El rol de ejecución no posee privilegios DDL ni acceso a public._prisma_migrations.
  REVOKE CREATE ON SCHEMA public, identity, configuration, audit FROM ${APP_RUNTIME_USER};
  REVOKE ALL ON SCHEMA public FROM ${APP_RUNTIME_USER};
  GRANT USAGE ON SCHEMA identity, configuration, audit TO ${APP_RUNTIME_USER};
EOSQL
