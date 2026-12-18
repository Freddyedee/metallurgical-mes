-- CreateSchema (idempotente: compatible con rol migrador sin privilegio CREATE ON DATABASE)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'audit') THEN
    CREATE SCHEMA "audit";
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'configuration') THEN
    CREATE SCHEMA "configuration";
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'identity') THEN
    CREATE SCHEMA "identity";
  END IF;
END $$;

-- CreateTable
CREATE TABLE "identity"."roles" (
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "authority_level" SMALLINT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("code"),
    CONSTRAINT "roles_authority_level_check" CHECK ("authority_level" BETWEEN 1 AND 5)
);


-- CreateTable
CREATE TABLE "identity"."users" (
    "id" VARCHAR(128) NOT NULL,
    "login_identifier" VARCHAR(128) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "first_name" VARCHAR(128) NOT NULL,
    "last_name" VARCHAR(128) NOT NULL,
    "role_code" VARCHAR(64) NOT NULL,
    "status" VARCHAR(16) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "users_status_check" CHECK ("status" IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT "users_login_identifier_normalized_check" CHECK ("login_identifier" = lower(btrim("login_identifier")) AND length("login_identifier") > 0),
    CONSTRAINT "users_email_normalized_check" CHECK ("email" = lower(btrim("email")) AND length("email") > 0)
);

-- CreateTable
CREATE TABLE "identity"."user_credentials" (
    "user_id" VARCHAR(128) NOT NULL,
    "algorithm" VARCHAR(32) NOT NULL DEFAULT 'scrypt',
    "password_hash" VARCHAR(255) NOT NULL,
    "password_salt" VARCHAR(128) NOT NULL,
    "scrypt_n" INTEGER NOT NULL,
    "scrypt_r" INTEGER NOT NULL,
    "scrypt_p" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_credentials_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "user_credentials_scrypt_params_check" CHECK ("scrypt_n" > 0 AND "scrypt_r" > 0 AND "scrypt_p" > 0)
);

-- CreateTable
CREATE TABLE "identity"."user_lockout_states" (
    "user_id" VARCHAR(128) NOT NULL,
    "failed_attempts" INTEGER NOT NULL DEFAULT 0,
    "locked_until" TIMESTAMPTZ(3),
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_lockout_states_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "user_lockout_states_failed_attempts_check" CHECK ("failed_attempts" >= 0)
);

-- CreateTable
CREATE TABLE "identity"."user_sessions" (
    "id" VARCHAR(128) NOT NULL,
    "user_id" VARCHAR(128) NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "issued_at" TIMESTAMPTZ(3) NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),

    CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "user_sessions_expires_after_issued_check" CHECK ("expires_at" > "issued_at")
);

-- CreateTable
CREATE TABLE "configuration"."security_policy" (
    "id" VARCHAR(64) NOT NULL DEFAULT 'security.lockout_policy',
    "max_failed_attempts" INTEGER NOT NULL,
    "lockout_duration_minutes" INTEGER NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "security_policy_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "security_policy_id_check" CHECK ("id" = 'security.lockout_policy'),
    CONSTRAINT "security_policy_max_failed_attempts_check" CHECK ("max_failed_attempts" BETWEEN 3 AND 10),
    CONSTRAINT "security_policy_lockout_duration_minutes_check" CHECK ("lockout_duration_minutes" BETWEEN 5 AND 60),
    CONSTRAINT "security_policy_revision_check" CHECK ("revision" >= 1)
);

-- CreateTable
CREATE TABLE "audit"."audit_log" (
    "id" VARCHAR(128) NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "actor_id" VARCHAR(128),
    "actor_role" VARCHAR(64),
    "category" VARCHAR(64) NOT NULL,
    "module" VARCHAR(64) NOT NULL,
    "action" VARCHAR(64) NOT NULL,
    "target_id" VARCHAR(128),
    "previous_value" JSONB,
    "new_value" JSONB,
    "reason" TEXT,
    "authorization_ref" VARCHAR(128),

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_login_identifier_key" ON "identity"."users"("login_identifier");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "identity"."users"("email");

-- CreateIndex
CREATE INDEX "idx_users_role_status" ON "identity"."users"("role_code", "status");

-- CreateIndex
CREATE UNIQUE INDEX "user_sessions_token_hash_key" ON "identity"."user_sessions"("token_hash");

-- CreateIndex
CREATE INDEX "idx_user_sessions_user_active" ON "identity"."user_sessions"("user_id", "revoked_at", "expires_at");

-- CreateIndex
CREATE INDEX "idx_audit_log_occurred_at" ON "audit"."audit_log"("occurred_at");

-- CreateIndex
CREATE INDEX "idx_audit_log_module_action" ON "audit"."audit_log"("module", "action");

-- CreateIndex
CREATE INDEX "idx_audit_log_target_id" ON "audit"."audit_log"("target_id");

-- AddForeignKey
ALTER TABLE "identity"."users" ADD CONSTRAINT "users_role_code_fkey" FOREIGN KEY ("role_code") REFERENCES "identity"."roles"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "identity"."user_credentials" ADD CONSTRAINT "user_credentials_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "identity"."users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "identity"."user_lockout_states" ADD CONSTRAINT "user_lockout_states_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "identity"."users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "identity"."user_sessions" ADD CONSTRAINT "user_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "identity"."users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- ---------------------------------------------------------------------------
-- Datos semilla de catálogo oficial (DA-008) y política inicial (RF-006 / P-05)
-- ---------------------------------------------------------------------------
INSERT INTO "identity"."roles" ("code", "name", "authority_level") VALUES
    ('SYSTEM_ADMIN', 'Administrador del Sistema', 5),
    ('OPERATIONS_MANAGER', 'Gerente de Operaciones', 1),
    ('METALLURGIST', 'Ingeniero Metalurgista', 2),
    ('COMMERCIAL_OFFICER', 'Responsable Comercial', 2),
    ('LAB_CHEMIST', 'Químico/Laboratorio', 3),
    ('QUALITY_ANALYST', 'Analista de Calidad', 3),
    ('WEIGHBRIDGE_OPERATOR', 'Operador de Báscula', 4),
    ('PLANT_OPERATOR', 'Operador de Planta', 4)
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "configuration"."security_policy" ("id", "max_failed_attempts", "lockout_duration_minutes", "revision", "updated_at")
VALUES ('security.lockout_policy', 5, 15, 1, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- ---------------------------------------------------------------------------
-- Inmutabilidad append-only de audit.audit_log (RF-007, E4 D4)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION "audit"."prevent_audit_log_mutation"()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'audit.audit_log es estrictamente append-only: operación % prohibida', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "audit_log_immutable_trigger"
BEFORE UPDATE OR DELETE ON "audit"."audit_log"
FOR EACH ROW
EXECUTE FUNCTION "audit"."prevent_audit_log_mutation"();

-- ---------------------------------------------------------------------------
-- Separación de privilegios: rol de ejecución `mes_app` (menor privilegio)
-- ---------------------------------------------------------------------------
GRANT USAGE ON SCHEMA "identity", "configuration", "audit" TO "mes_app";

GRANT SELECT ON TABLE "identity"."roles" TO "mes_app";
GRANT SELECT, INSERT, UPDATE ON TABLE "identity"."users" TO "mes_app";
GRANT SELECT, INSERT, UPDATE ON TABLE "identity"."user_credentials" TO "mes_app";
GRANT SELECT, INSERT, UPDATE ON TABLE "identity"."user_lockout_states" TO "mes_app";
GRANT SELECT, INSERT, UPDATE ON TABLE "identity"."user_sessions" TO "mes_app";

GRANT SELECT, UPDATE ON TABLE "configuration"."security_policy" TO "mes_app";

GRANT SELECT, INSERT ON TABLE "audit"."audit_log" TO "mes_app";

select * from "identity"."roles";