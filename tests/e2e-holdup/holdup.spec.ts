/**
 * RF-025 de extremo a extremo. Criterios: CA-03, CA-04, CA-09, CA-10, CA-11, CA-12.
 * Los escenarios son secuenciales y comparten los certificados creados.
 */
import { expect, test } from "@playwright/test";

import { SEALED_URL } from "../../playwright.holdup.config";
import {
  createE2eDatabaseClients,
  resetAndSeedE2eDatabase,
  type E2eDatabaseClients,
} from "../e2e/helpers/e2e-db";
import { USERS, calculate, certify, createUsers, fillReading, openSession, prepareDay } from "./helpers";

let db: E2eDatabaseClients;
let certificatePath = "";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ browser }) => {
  db = createE2eDatabaseClients();
  await resetAndSeedE2eDatabase(db);
  await createUsers(browser);
});

test.afterAll(async () => {
  await db.appPrisma.$disconnect();
  await db.migratorPrisma.$disconnect();
});

async function auditActions(): Promise<string[]> {
  const events = await db.appPrisma.auditLog.findMany({
    where: { module: "balance" },
    orderBy: { occurredAt: "asc" },
  });
  return events.map((event) => event.action);
}

test("CA-04: un dato inválido se señala en su campo y no permite certificar", async ({ browser }) => {
  const page = await openSession(browser, USERS.metallurgist.id);
  await prepareDay(page, "2026-12-19");
  // CA-03: sin lectura de operación los campos llegan vacíos para captura manual.
  await expect(page.getByLabel("Nivel de cama (m)")).toHaveValue("");

  await fillReading(page, "1,5", "1.666", "61,14");
  await calculate(page);
  await expect(page.getByText("Use coma para decimales")).toBeVisible();

  await fillReading(page, "9", "1,666", "61,14");
  await calculate(page);
  await expect(page.getByText(/Debe estar entre 0 y/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Certificar", exact: true })).toBeDisabled();
  expect(await db.appPrisma.holdupCertificate.count()).toBe(0);
});

test("CA-09: certifica dos días seguidos, obtiene ΔI y audita", async ({ browser }) => {
  const page = await openSession(browser, USERS.metallurgist.id);
  await prepareDay(page, "2026-12-19");
  await fillReading(page, "1,5", "1,666", "61,14");
  await calculate(page);
  await expect(page.getByText("40,0000 TMS").first()).toBeVisible();
  await certify(page);
  await expect(page.getByRole("heading", { name: "CUB-ESP-20261219-01" })).toBeVisible();

  await prepareDay(page, "2026-12-20");
  // CA-03: con lectura de operación los campos llegan precargados.
  await expect(page.getByLabel("Nivel de cama (m)")).toHaveValue("1,5");
  await fillReading(page, "1,6", "1,665", "63,01");
  await calculate(page);
  await expect(page.getByText("+10,0000 TMS")).toBeVisible();
  await certify(page);
  await expect(page.getByRole("heading", { name: "CUB-ESP-20261220-01" })).toBeVisible();
  certificatePath = new URL(page.url()).pathname;

  expect(await auditActions()).toEqual(["HOLDUP_CERTIFIED", "HOLDUP_CERTIFIED"]);
});

test("CA-10: corrige con comparación y motivo, y sube la revisión", async ({ browser }) => {
  const page = await openSession(browser, USERS.metallurgist.id);
  await page.goto(certificatePath);
  await page.getByRole("link", { name: "Corregir certificado" }).click();
  const save = page.getByRole("button", { name: "Guardar corrección" });

  await page.getByRole("button", { name: "Comparar sin guardar" }).click();
  await expect(page.getByText("no hay ningún cambio")).toBeVisible();
  await expect(save).toBeDisabled();

  await page.getByLabel("Ley Cu (%)").fill("26");
  await page.getByRole("button", { name: "Comparar sin guardar" }).click();
  await expect(page.getByRole("region", { name: "Comparación" })).toContainText("Cambiado (+1,0000)");
  await expect(save).toBeDisabled();
  await page.getByLabel("Motivo de la corrección (obligatorio)").fill("Ley anotada con error");
  await save.click();
  await page.getByRole("dialog").getByRole("button", { name: "Guardar corrección" }).click();

  await expect(page.getByText("revisión 2")).toBeVisible();
  expect(await auditActions()).toEqual(["HOLDUP_CERTIFIED", "HOLDUP_CERTIFIED", "HOLDUP_UPDATED"]);
});

test("CA-11: con el balance certificado no se corrige ni se certifica", async ({ browser }) => {
  const page = await openSession(browser, USERS.metallurgist.id, undefined, SEALED_URL);
  await page.goto(certificatePath);
  await expect(page.getByRole("button", { name: "Corregir certificado" })).toBeDisabled();

  await page.goto(`${certificatePath}/edit`);
  await expect(page.getByText(/ya no se puede corregir/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Comparar sin guardar" })).toHaveCount(0);
});

test("CA-12: el rol de consulta no tiene acciones y un rol ajeno no entra", async ({ browser }) => {
  const viewer = await openSession(browser, USERS.viewer.id);
  await viewer.goto("/balance/holdup?from=2026-12-01&to=2026-12-26");
  await expect(viewer.getByRole("link", { name: "CUB-ESP-20261220-01" })).toBeVisible();
  await expect(viewer.getByRole("link", { name: "+ Nueva cubicación" })).toHaveCount(0);
  await viewer.goto(certificatePath);
  await expect(viewer.getByRole("heading", { name: "CUB-ESP-20261220-01" })).toBeVisible();
  await expect(viewer.getByRole("link", { name: "Corregir certificado" })).toHaveCount(0);
  await viewer.goto(`${certificatePath}/edit`);
  await expect(viewer.getByText(/Solo el Ingeniero Metalurgista puede corregir/)).toBeVisible();

  const outsider = await openSession(browser, USERS.outsider.id);
  await outsider.goto(certificatePath);
  await expect(outsider.getByText(/No tienes permisos para acceder al módulo de Balance/)).toBeVisible();
});
