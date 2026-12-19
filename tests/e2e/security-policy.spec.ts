import { expect, test, type Page } from "@playwright/test";
import {
  E2E_ADMIN,
  createE2eDatabaseClients,
  resetAndSeedE2eDatabase,
  type E2eDatabaseClients,
} from "./helpers/e2e-db";

let db: E2eDatabaseClients;

async function loginViaUi(page: Page, loginIdentifier: string, password: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Identificador de acceso").fill(loginIdentifier);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
}

test.describe("Política de seguridad (T-E6-09)", () => {
  test.beforeAll(async () => {
    db = createE2eDatabaseClients();
    await db.appPrisma.$connect();
    await db.migratorPrisma.$connect();
  });

  test.beforeEach(async () => {
    await resetAndSeedE2eDatabase(db);
  });

  test.afterAll(async () => {
    await db.appPrisma.$disconnect();
    await db.migratorPrisma.$disconnect();
  });

  test("T-E6-09: lectura persistida, rechazo de entrada inválida, no-op sin auditoría y cambio conjunto justificado con SECURITY_POLICY_CHANGED", async ({
    page,
  }) => {
    await loginViaUi(page, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/admin/security");
    await expect(page.getByRole("heading", { name: "Política de seguridad" })).toBeVisible();
    await expect(page.getByLabel("Intentos fallidos máximos")).toHaveValue("5");
    await expect(page.getByLabel("Duración del bloqueo (minutos)")).toHaveValue("15");

    // 1. Entrada fuera de rango rechazada sin mutar BD.
    await page.getByLabel("Intentos fallidos máximos").fill("2");
    await page.getByLabel("Duración del bloqueo (minutos)").fill("15");
    await page.getByLabel("Motivo de la modificación").fill("Prueba fuera de rango");
    await page.getByRole("button", { name: "Guardar política" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    // 2. Cambio efectivo sin motivo rechazado.
    await page.getByLabel("Intentos fallidos máximos").fill("4");
    await page.getByLabel("Duración del bloqueo (minutos)").fill("20");
    await page.getByLabel("Motivo de la modificación").fill("   ");
    await page.getByRole("button", { name: "Guardar política" }).click();
    await expect(page.getByText(/justificación de modificación es obligatoria/i).first()).toBeVisible();

    // 3. No-op (mismos valores 5 y 15 sin motivo): éxito sin escritura ni evento.
    await page.getByLabel("Intentos fallidos máximos").fill("5");
    await page.getByLabel("Duración del bloqueo (minutos)").fill("15");
    await page.getByLabel("Motivo de la modificación").fill("");
    await page.getByRole("button", { name: "Guardar política" }).click();
    await expect(page.getByText(/No se realizaron modificaciones/)).toBeVisible();

    expect(
      await db.appPrisma.auditLog.count({ where: { action: "SECURITY_POLICY_CHANGED" } }),
    ).toBe(0);

    // 4. Cambio conjunto válido con motivo: persiste en BD y emite SECURITY_POLICY_CHANGED.
    await page.getByLabel("Intentos fallidos máximos").fill("4");
    await page.getByLabel("Duración del bloqueo (minutos)").fill("25");
    await page.getByLabel("Motivo de la modificación").fill("Ajuste de seguridad trimestral");
    await page.getByRole("button", { name: "Guardar política" }).click();
    await expect(page.getByText("Política de seguridad actualizada correctamente.")).toBeVisible();

    const updatedPolicy = await db.appPrisma.securityPolicy.findUniqueOrThrow({
      where: { id: "security.lockout_policy" },
    });
    expect(updatedPolicy.maxFailedAttempts).toBe(4);
    expect(updatedPolicy.lockoutDurationMinutes).toBe(25);
    expect(updatedPolicy.revision).toBe(2);

    const auditEvents = await db.appPrisma.auditLog.findMany({
      where: { action: "SECURITY_POLICY_CHANGED" },
    });
    expect(auditEvents).toHaveLength(1);
    expect(auditEvents[0]?.reason).toBe("Ajuste de seguridad trimestral");

    // Al recargar, muestra los valores persistidos reales.
    await page.reload();
    await expect(page.getByLabel("Intentos fallidos máximos")).toHaveValue("4");
    await expect(page.getByLabel("Duración del bloqueo (minutos)")).toHaveValue("25");
  });
});
