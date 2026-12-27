-- CreateSchema (idempotente: en los entornos locales lo crea docker/postgres/init)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'balance') THEN
    CREATE SCHEMA "balance";
  END IF;
END $$;

-- CreateEnum
CREATE TYPE "balance"."holdup_certificate_status" AS ENUM ('INVENTARIO_TRANSITO_CUBICADO');

-- CreateEnum
CREATE TYPE "balance"."holdup_vessel_status" AS ENUM ('ACTIVO', 'EN_MANTENIMIENTO');

-- CreateEnum
CREATE TYPE "balance"."holdup_grade_unit" AS ENUM ('%', 'g/t');

-- CreateEnum
CREATE TYPE "balance"."holdup_grade_source" AS ENUM ('ESTIMADA', 'ENSAYO_UNDERFLOW');

-- CreateTable
CREATE TABLE "balance"."holdup_certificates" (
    "id" UUID NOT NULL,
    "code" VARCHAR(32) NOT NULL,
    "production_date" DATE NOT NULL,
    "sequence" SMALLINT NOT NULL,
    "circuit_id" UUID NOT NULL,
    "circuit_code" VARCHAR(64) NOT NULL,
    "cut_at" TIMESTAMPTZ(3) NOT NULL,
    "parameters_revision" INTEGER NOT NULL,
    "status" "balance"."holdup_certificate_status" NOT NULL DEFAULT 'INVENTARIO_TRANSITO_CUBICADO',
    "certified_by_user_id" VARCHAR(128) NOT NULL,
    "certified_at" TIMESTAMPTZ(3) NOT NULL,
    "updated_by_user_id" VARCHAR(128),
    "updated_at" TIMESTAMPTZ(3),
    "revision" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "holdup_certificates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "balance"."holdup_vessel_measurements" (
    "id" UUID NOT NULL,
    "certificate_id" UUID NOT NULL,
    "production_date" DATE NOT NULL,
    "thickener_id" UUID NOT NULL,
    "vessel_code" VARCHAR(64) NOT NULL,
    "vessel_status" "balance"."holdup_vessel_status" NOT NULL,
    "include_in_delta_i" BOOLEAN NOT NULL,
    "diameter_m" DECIMAL(12,4) NOT NULL,
    "cylinder_height_m" DECIMAL(12,4) NOT NULL,
    "cone_height_m" DECIMAL(12,4) NOT NULL,
    "max_bed_height_m" DECIMAL(12,4) NOT NULL,
    "bed_height_m" DECIMAL(12,4) NOT NULL,
    "pulp_density" DECIMAL(9,4),
    "solids_pct" DECIMAL(9,4),
    "volume_m3" DECIMAL(16,4) NOT NULL,
    "dry_mass_tms" DECIMAL(16,4) NOT NULL,

    CONSTRAINT "holdup_vessel_measurements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "balance"."holdup_vessel_grades" (
    "id" UUID NOT NULL,
    "measurement_id" UUID NOT NULL,
    "element_symbol" VARCHAR(8) NOT NULL,
    "unit" "balance"."holdup_grade_unit" NOT NULL,
    "grade" DECIMAL(14,6) NOT NULL,
    "source" "balance"."holdup_grade_source" NOT NULL,
    "assay_reference" VARCHAR(64),

    CONSTRAINT "holdup_vessel_grades_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "holdup_certificates_code_key" ON "balance"."holdup_certificates"("code");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_certificates_production_date_sequence_key" ON "balance"."holdup_certificates"("production_date", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_certificates_circuit_id_production_date_key" ON "balance"."holdup_certificates"("circuit_id", "production_date");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_certificates_id_production_date_key" ON "balance"."holdup_certificates"("id", "production_date");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_vessel_measurements_certificate_id_thickener_id_key" ON "balance"."holdup_vessel_measurements"("certificate_id", "thickener_id");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_vessel_measurements_thickener_id_production_date_key" ON "balance"."holdup_vessel_measurements"("thickener_id", "production_date");

-- CreateIndex
CREATE UNIQUE INDEX "holdup_vessel_grades_measurement_id_element_symbol_key" ON "balance"."holdup_vessel_grades"("measurement_id", "element_symbol");

-- AddForeignKey
ALTER TABLE "balance"."holdup_vessel_measurements" ADD CONSTRAINT "holdup_vessel_measurements_certificate_id_production_date_fkey" FOREIGN KEY ("certificate_id", "production_date") REFERENCES "balance"."holdup_certificates"("id", "production_date") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "balance"."holdup_vessel_grades" ADD CONSTRAINT "holdup_vessel_grades_measurement_id_fkey" FOREIGN KEY ("measurement_id") REFERENCES "balance"."holdup_vessel_measurements"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;


-- ---------------------------------------------------------------------------
-- SQL manual (Guardián): restricciones de dominio y privilegios (RF-025).
-- ---------------------------------------------------------------------------
ALTER TABLE "balance"."holdup_certificates"
  ADD CONSTRAINT "holdup_certificates_sequence_check" CHECK ("sequence" BETWEEN 1 AND 99),
  ADD CONSTRAINT "holdup_certificates_revision_check" CHECK ("revision" >= 1);

ALTER TABLE "balance"."holdup_vessel_measurements"
  ADD CONSTRAINT "holdup_measurements_geometry_check"
    CHECK ("diameter_m" > 0 AND "cylinder_height_m" > 0 AND "cone_height_m" > 0 AND "max_bed_height_m" > 0),
  ADD CONSTRAINT "holdup_measurements_bed_height_check"
    CHECK ("bed_height_m" >= 0 AND "bed_height_m" <= LEAST("max_bed_height_m", "cone_height_m" + "cylinder_height_m")),
  ADD CONSTRAINT "holdup_measurements_wet_bed_check"
    CHECK ("bed_height_m" = 0 OR ("pulp_density" IS NOT NULL AND "pulp_density" > 1 AND "solids_pct" IS NOT NULL)),
  ADD CONSTRAINT "holdup_measurements_solids_check"
    CHECK ("solids_pct" IS NULL OR "solids_pct" BETWEEN 0 AND 100),
  ADD CONSTRAINT "holdup_measurements_results_check"
    CHECK ("volume_m3" >= 0 AND "dry_mass_tms" >= 0);

ALTER TABLE "balance"."holdup_vessel_grades"
  ADD CONSTRAINT "holdup_grades_range_check"
    CHECK ("grade" >= 0 AND ("unit" <> '%' OR "grade" <= 100));

GRANT USAGE ON SCHEMA "balance" TO "mes_app";

REVOKE DELETE ON TABLE
  "balance"."holdup_certificates",
  "balance"."holdup_vessel_measurements",
  "balance"."holdup_vessel_grades"
FROM "mes_app";

GRANT SELECT, INSERT, UPDATE ON TABLE
  "balance"."holdup_certificates",
  "balance"."holdup_vessel_measurements",
  "balance"."holdup_vessel_grades"
TO "mes_app";
