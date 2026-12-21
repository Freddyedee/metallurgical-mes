-- CreateSchema (idempotente: compatible con rol migrador sin privilegio CREATE ON DATABASE)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'master_data') THEN
    CREATE SCHEMA "master_data";
  END IF;
END $$;

-- CreateEnum
CREATE TYPE "configuration"."sigma_kind" AS ENUM ('ABSOLUTO', 'RELATIVO_PCT');

-- CreateEnum
CREATE TYPE "master_data"."supplier_entity_status" AS ENUM ('ACTIVO', 'INACTIVO', 'SUSPENDIDO');

-- CreateEnum
CREATE TYPE "master_data"."catalog_status" AS ENUM ('ACTIVO', 'INACTIVO');

-- CreateEnum
CREATE TYPE "master_data"."infrastructure_status" AS ENUM ('ACTIVO', 'EN_MANTENIMIENTO', 'INACTIVO');

-- CreateEnum
CREATE TYPE "master_data"."chemical_element_classification" AS ENUM ('METAL_VALIOSO', 'IMPUREZA_PENALIZABLE');

-- CreateEnum
CREATE TYPE "master_data"."chemical_element_unit" AS ENUM ('%', 'g/t', 'ppm');

-- CreateEnum
CREATE TYPE "master_data"."ore_classification" AS ENUM ('SUPERFICIAL_OXIDOS', 'PROFUNDA_SULFUROS');

-- CreateEnum
CREATE TYPE "master_data"."process_route" AS ENUM ('FLOTACION', 'LIXIVIACION');

-- CreateEnum
CREATE TYPE "master_data"."reagent_stage" AS ENUM ('LIXIVIACION', 'FLOTACION', 'REGULACION_PH', 'ESPESAMIENTO');

-- CreateEnum
CREATE TYPE "master_data"."reagent_unit" AS ENUM ('g/t', 'kg/h', 'L/min');

-- CreateEnum
CREATE TYPE "master_data"."thickener_stream" AS ENUM ('CONCENTRADO', 'FILTRO', 'RELAVES');

-- CreateEnum
CREATE TYPE "master_data"."balance_model" AS ENUM ('2_PRODUCTOS', '3_PRODUCTOS');

-- CreateTable
CREATE TABLE "configuration"."operational_parameters" (
    "id" UUID NOT NULL,
    "revision" INTEGER NOT NULL,
    "effective_from" TIMESTAMPTZ(3) NOT NULL,
    "plant_time_zone" VARCHAR(64) NOT NULL DEFAULT 'America/Caracas',
    "bihorary_period_minutes" INTEGER NOT NULL DEFAULT 120,
    "daily_cut_time" VARCHAR(5) NOT NULL DEFAULT '06:00',
    "unexplained_loss_threshold_pct" DECIMAL(9,4) NOT NULL,
    "tare_tolerance_pct" DECIMAL(9,4) NOT NULL,
    "grade_discrepancy_tolerance_pct" DECIMAL(9,4) NOT NULL,
    "underflow_assay_max_age_hours" INTEGER NOT NULL,
    "commercial_moisture_limit_pct" DECIMAL(9,4) NOT NULL,
    "plant_contingency_mode" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT NOT NULL,
    "created_by_user_id" VARCHAR(128),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "operational_parameters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration"."shift_definitions" (
    "id" UUID NOT NULL,
    "operational_parameters_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "name" VARCHAR(64) NOT NULL,
    "start_time" VARCHAR(5) NOT NULL,
    "duration_minutes" INTEGER NOT NULL,

    CONSTRAINT "shift_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration"."impurity_thresholds" (
    "id" UUID NOT NULL,
    "operational_parameters_id" UUID NOT NULL,
    "element_symbol" VARCHAR(16) NOT NULL,
    "threshold_value" DECIMAL(14,6) NOT NULL,

    CONSTRAINT "impurity_thresholds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuration"."instrument_sigmas" (
    "id" UUID NOT NULL,
    "operational_parameters_id" UUID NOT NULL,
    "variable_key" VARCHAR(64) NOT NULL,
    "sigma" DECIMAL(14,8) NOT NULL,
    "kind" "configuration"."sigma_kind" NOT NULL,

    CONSTRAINT "instrument_sigmas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."mines" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "legal_name" VARCHAR(255) NOT NULL,
    "concession" VARCHAR(255) NOT NULL,
    "status" "master_data"."supplier_entity_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "mines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."drivers" (
    "id" UUID NOT NULL,
    "document_number" VARCHAR(64) NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "mine_id" UUID NOT NULL,
    "status" "master_data"."supplier_entity_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "drivers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."vehicles" (
    "id" UUID NOT NULL,
    "plate" VARCHAR(32) NOT NULL,
    "mine_id" UUID NOT NULL,
    "max_legal_capacity_t" DECIMAL(12,2) NOT NULL,
    "reference_tare_t" DECIMAL(12,2) NOT NULL,
    "status" "master_data"."supplier_entity_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."chemical_elements" (
    "id" UUID NOT NULL,
    "symbol" VARCHAR(16) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "classification" "master_data"."chemical_element_classification" NOT NULL,
    "base_unit" "master_data"."chemical_element_unit" NOT NULL,
    "min_range" DECIMAL(14,6) NOT NULL,
    "max_range" DECIMAL(14,6) NOT NULL,
    "status" "master_data"."catalog_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "chemical_elements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."ore_types" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "classification" "master_data"."ore_classification" NOT NULL,
    "process_route" "master_data"."process_route" NOT NULL,
    "status" "master_data"."catalog_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ore_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."ore_type_elements" (
    "ore_type_id" UUID NOT NULL,
    "chemical_element_id" UUID NOT NULL,

    CONSTRAINT "ore_type_elements_pkey" PRIMARY KEY ("ore_type_id","chemical_element_id")
);

-- CreateTable
CREATE TABLE "master_data"."reagents" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "stage" "master_data"."reagent_stage" NOT NULL,
    "base_unit" "master_data"."reagent_unit" NOT NULL,
    "max_physical_limit" DECIMAL(14,6) NOT NULL,
    "status" "master_data"."catalog_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reagents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."process_circuits" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "process_route" "master_data"."process_route" NOT NULL,
    "balance_model" "master_data"."balance_model" NOT NULL,
    "status" "master_data"."infrastructure_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "process_circuits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."stockpiles" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "zone" VARCHAR(128) NOT NULL,
    "process_route" "master_data"."process_route" NOT NULL,
    "max_capacity_tms" DECIMAL(16,4) NOT NULL,
    "status" "master_data"."infrastructure_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "stockpiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."thickeners" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "name" VARCHAR(128) NOT NULL,
    "stream" "master_data"."thickener_stream" NOT NULL,
    "include_in_delta_i" BOOLEAN NOT NULL DEFAULT true,
    "diameter_m" DECIMAL(12,4) NOT NULL,
    "cylinder_height_m" DECIMAL(12,4) NOT NULL,
    "cone_height_m" DECIMAL(12,4) NOT NULL,
    "max_bed_height_m" DECIMAL(12,4) NOT NULL,
    "max_torque_pct" DECIMAL(9,4) NOT NULL,
    "status" "master_data"."infrastructure_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "thickeners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."concentrate_warehouses" (
    "id" UUID NOT NULL,
    "code" VARCHAR(64) NOT NULL,
    "warehouse_name" VARCHAR(128) NOT NULL,
    "primary_element_id" UUID NOT NULL,
    "max_capacity_tms" DECIMAL(16,4) NOT NULL,
    "status" "master_data"."infrastructure_status" NOT NULL DEFAULT 'ACTIVO',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "concentrate_warehouses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "master_data"."process_circuit_thickeners" (
    "circuit_id" UUID NOT NULL,
    "thickener_id" UUID NOT NULL,

    CONSTRAINT "process_circuit_thickeners_pkey" PRIMARY KEY ("circuit_id","thickener_id")
);

-- CreateTable
CREATE TABLE "master_data"."process_circuit_reagents" (
    "circuit_id" UUID NOT NULL,
    "reagent_id" UUID NOT NULL,

    CONSTRAINT "process_circuit_reagents_pkey" PRIMARY KEY ("circuit_id","reagent_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "operational_parameters_revision_key" ON "configuration"."operational_parameters"("revision");

-- CreateIndex
CREATE INDEX "idx_operational_parameters_effective_from" ON "configuration"."operational_parameters"("effective_from");

-- CreateIndex
CREATE UNIQUE INDEX "shift_definitions_operational_parameters_id_sequence_key" ON "configuration"."shift_definitions"("operational_parameters_id", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "impurity_thresholds_operational_parameters_id_element_symbo_key" ON "configuration"."impurity_thresholds"("operational_parameters_id", "element_symbol");

-- CreateIndex
CREATE UNIQUE INDEX "instrument_sigmas_operational_parameters_id_variable_key_key" ON "configuration"."instrument_sigmas"("operational_parameters_id", "variable_key");

-- CreateIndex
CREATE UNIQUE INDEX "mines_code_key" ON "master_data"."mines"("code");

-- CreateIndex
CREATE UNIQUE INDEX "drivers_document_number_key" ON "master_data"."drivers"("document_number");

-- CreateIndex
CREATE INDEX "idx_drivers_mine_status" ON "master_data"."drivers"("mine_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_plate_key" ON "master_data"."vehicles"("plate");

-- CreateIndex
CREATE INDEX "idx_vehicles_mine_status" ON "master_data"."vehicles"("mine_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "chemical_elements_symbol_key" ON "master_data"."chemical_elements"("symbol");

-- CreateIndex
CREATE UNIQUE INDEX "ore_types_code_key" ON "master_data"."ore_types"("code");

-- CreateIndex
CREATE UNIQUE INDEX "reagents_code_key" ON "master_data"."reagents"("code");

-- CreateIndex
CREATE UNIQUE INDEX "process_circuits_code_key" ON "master_data"."process_circuits"("code");

-- CreateIndex
CREATE UNIQUE INDEX "stockpiles_code_key" ON "master_data"."stockpiles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "thickeners_code_key" ON "master_data"."thickeners"("code");

-- CreateIndex
CREATE UNIQUE INDEX "concentrate_warehouses_code_key" ON "master_data"."concentrate_warehouses"("code");

-- AddForeignKey
ALTER TABLE "configuration"."shift_definitions" ADD CONSTRAINT "shift_definitions_operational_parameters_id_fkey" FOREIGN KEY ("operational_parameters_id") REFERENCES "configuration"."operational_parameters"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "configuration"."impurity_thresholds" ADD CONSTRAINT "impurity_thresholds_operational_parameters_id_fkey" FOREIGN KEY ("operational_parameters_id") REFERENCES "configuration"."operational_parameters"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "configuration"."instrument_sigmas" ADD CONSTRAINT "instrument_sigmas_operational_parameters_id_fkey" FOREIGN KEY ("operational_parameters_id") REFERENCES "configuration"."operational_parameters"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."drivers" ADD CONSTRAINT "drivers_mine_id_fkey" FOREIGN KEY ("mine_id") REFERENCES "master_data"."mines"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."vehicles" ADD CONSTRAINT "vehicles_mine_id_fkey" FOREIGN KEY ("mine_id") REFERENCES "master_data"."mines"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."ore_type_elements" ADD CONSTRAINT "ore_type_elements_ore_type_id_fkey" FOREIGN KEY ("ore_type_id") REFERENCES "master_data"."ore_types"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."ore_type_elements" ADD CONSTRAINT "ore_type_elements_chemical_element_id_fkey" FOREIGN KEY ("chemical_element_id") REFERENCES "master_data"."chemical_elements"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."concentrate_warehouses" ADD CONSTRAINT "concentrate_warehouses_primary_element_id_fkey" FOREIGN KEY ("primary_element_id") REFERENCES "master_data"."chemical_elements"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."process_circuit_thickeners" ADD CONSTRAINT "process_circuit_thickeners_circuit_id_fkey" FOREIGN KEY ("circuit_id") REFERENCES "master_data"."process_circuits"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."process_circuit_thickeners" ADD CONSTRAINT "process_circuit_thickeners_thickener_id_fkey" FOREIGN KEY ("thickener_id") REFERENCES "master_data"."thickeners"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."process_circuit_reagents" ADD CONSTRAINT "process_circuit_reagents_circuit_id_fkey" FOREIGN KEY ("circuit_id") REFERENCES "master_data"."process_circuits"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "master_data"."process_circuit_reagents" ADD CONSTRAINT "process_circuit_reagents_reagent_id_fkey" FOREIGN KEY ("reagent_id") REFERENCES "master_data"."reagents"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- ---------------------------------------------------------------------------
-- Restricciones CHECK de invariantes físicos y de configuración (RF-003–RF-006)
-- ---------------------------------------------------------------------------
ALTER TABLE "master_data"."vehicles"
  ADD CONSTRAINT "vehicles_max_legal_capacity_positive_check" CHECK ("max_legal_capacity_t" > 0),
  ADD CONSTRAINT "vehicles_reference_tare_positive_check" CHECK ("reference_tare_t" > 0),
  ADD CONSTRAINT "vehicles_tare_below_capacity_check" CHECK ("reference_tare_t" < "max_legal_capacity_t");

ALTER TABLE "master_data"."chemical_elements"
  ADD CONSTRAINT "chemical_elements_min_range_non_negative_check" CHECK ("min_range" >= 0),
  ADD CONSTRAINT "chemical_elements_max_gt_min_check" CHECK ("max_range" > "min_range"),
  ADD CONSTRAINT "chemical_elements_percent_max_check" CHECK ("base_unit" <> '%' OR "max_range" <= 100);

ALTER TABLE "master_data"."reagents"
  ADD CONSTRAINT "reagents_max_physical_limit_positive_check" CHECK ("max_physical_limit" > 0);

ALTER TABLE "master_data"."stockpiles"
  ADD CONSTRAINT "stockpiles_max_capacity_positive_check" CHECK ("max_capacity_tms" > 0);

ALTER TABLE "master_data"."thickeners"
  ADD CONSTRAINT "thickeners_diameter_positive_check" CHECK ("diameter_m" > 0),
  ADD CONSTRAINT "thickeners_cylinder_height_positive_check" CHECK ("cylinder_height_m" > 0),
  ADD CONSTRAINT "thickeners_cone_height_positive_check" CHECK ("cone_height_m" > 0),
  ADD CONSTRAINT "thickeners_max_bed_height_positive_check" CHECK ("max_bed_height_m" > 0),
  ADD CONSTRAINT "thickeners_max_torque_range_check" CHECK ("max_torque_pct" > 0 AND "max_torque_pct" <= 100);

ALTER TABLE "master_data"."concentrate_warehouses"
  ADD CONSTRAINT "concentrate_warehouses_max_capacity_positive_check" CHECK ("max_capacity_tms" > 0);

ALTER TABLE "configuration"."operational_parameters"
  ADD CONSTRAINT "operational_parameters_revision_positive_check" CHECK ("revision" >= 1),
  ADD CONSTRAINT "operational_parameters_bihorary_period_positive_check" CHECK ("bihorary_period_minutes" > 0),
  ADD CONSTRAINT "operational_parameters_unexplained_loss_pct_check" CHECK ("unexplained_loss_threshold_pct" > 0 AND "unexplained_loss_threshold_pct" <= 100),
  ADD CONSTRAINT "operational_parameters_tare_tolerance_pct_check" CHECK ("tare_tolerance_pct" > 0 AND "tare_tolerance_pct" <= 100),
  ADD CONSTRAINT "operational_parameters_grade_discrepancy_pct_check" CHECK ("grade_discrepancy_tolerance_pct" > 0 AND "grade_discrepancy_tolerance_pct" <= 100),
  ADD CONSTRAINT "operational_parameters_underflow_max_age_positive_check" CHECK ("underflow_assay_max_age_hours" > 0),
  ADD CONSTRAINT "operational_parameters_commercial_moisture_pct_check" CHECK ("commercial_moisture_limit_pct" > 0 AND "commercial_moisture_limit_pct" <= 100),
  ADD CONSTRAINT "operational_parameters_reason_non_empty_check" CHECK (length(btrim("reason")) > 0),
  ADD CONSTRAINT "operational_parameters_timezone_non_empty_check" CHECK (length(btrim("plant_time_zone")) > 0);

ALTER TABLE "configuration"."shift_definitions"
  ADD CONSTRAINT "shift_definitions_sequence_positive_check" CHECK ("sequence" >= 1),
  ADD CONSTRAINT "shift_definitions_duration_range_check" CHECK ("duration_minutes" > 0 AND "duration_minutes" <= 1440);

ALTER TABLE "configuration"."impurity_thresholds"
  ADD CONSTRAINT "impurity_thresholds_value_non_negative_check" CHECK ("threshold_value" >= 0);

ALTER TABLE "configuration"."instrument_sigmas"
  ADD CONSTRAINT "instrument_sigmas_sigma_positive_check" CHECK ("sigma" > 0);

-- ---------------------------------------------------------------------------
-- Función genérica de inmutabilidad en `audit` (acuerdo V5; preserva intacto
-- `audit.prevent_audit_log_mutation()` y `audit_log_immutable_trigger`)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION "audit"."prevent_immutable_row_mutation"()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'La tabla %.% es inmutable (append-only): operación % prohibida',
        TG_TABLE_SCHEMA, TG_TABLE_NAME, TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "operational_parameters_immutable_trigger"
BEFORE UPDATE OR DELETE ON "configuration"."operational_parameters"
FOR EACH ROW
EXECUTE FUNCTION "audit"."prevent_immutable_row_mutation"();

CREATE TRIGGER "shift_definitions_immutable_trigger"
BEFORE UPDATE OR DELETE ON "configuration"."shift_definitions"
FOR EACH ROW
EXECUTE FUNCTION "audit"."prevent_immutable_row_mutation"();

CREATE TRIGGER "impurity_thresholds_immutable_trigger"
BEFORE UPDATE OR DELETE ON "configuration"."impurity_thresholds"
FOR EACH ROW
EXECUTE FUNCTION "audit"."prevent_immutable_row_mutation"();

CREATE TRIGGER "instrument_sigmas_immutable_trigger"
BEFORE UPDATE OR DELETE ON "configuration"."instrument_sigmas"
FOR EACH ROW
EXECUTE FUNCTION "audit"."prevent_immutable_row_mutation"();

-- ---------------------------------------------------------------------------
-- Separación de privilegios: rol de ejecución `mes_app` (menor privilegio)
-- ---------------------------------------------------------------------------
GRANT USAGE ON SCHEMA "master_data" TO "mes_app";

REVOKE DELETE ON TABLE
  "master_data"."mines",
  "master_data"."drivers",
  "master_data"."vehicles",
  "master_data"."chemical_elements",
  "master_data"."ore_types",
  "master_data"."ore_type_elements",
  "master_data"."reagents",
  "master_data"."process_circuits",
  "master_data"."stockpiles",
  "master_data"."thickeners",
  "master_data"."concentrate_warehouses",
  "master_data"."process_circuit_thickeners",
  "master_data"."process_circuit_reagents"
FROM "mes_app";

GRANT SELECT, INSERT, UPDATE ON TABLE
  "master_data"."mines",
  "master_data"."drivers",
  "master_data"."vehicles",
  "master_data"."chemical_elements",
  "master_data"."ore_types",
  "master_data"."ore_type_elements",
  "master_data"."reagents",
  "master_data"."process_circuits",
  "master_data"."stockpiles",
  "master_data"."thickeners",
  "master_data"."concentrate_warehouses",
  "master_data"."process_circuit_thickeners",
  "master_data"."process_circuit_reagents"
TO "mes_app";

REVOKE UPDATE, DELETE ON TABLE
  "configuration"."operational_parameters",
  "configuration"."shift_definitions",
  "configuration"."impurity_thresholds",
  "configuration"."instrument_sigmas"
FROM "mes_app";

GRANT SELECT, INSERT ON TABLE
  "configuration"."operational_parameters",
  "configuration"."shift_definitions",
  "configuration"."impurity_thresholds",
  "configuration"."instrument_sigmas"
TO "mes_app";

