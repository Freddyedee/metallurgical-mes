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

test.describe("Administración de usuarios (T-E6-02, T-E6-06)", () => {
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

  test("T-E6-02 y T-E6-06: alta administrativa con control de duplicados, edición reflejada en perfil y cambio de rol con revocación y auditoría", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext();
    const workerContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    const workerPage = await workerContext.newPage();

    try {
      await loginViaUi(adminPage, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
      await expect(adminPage).toHaveURL(/\/$/);

      // 1. T-E6-02: Registrar trabajador con rol oficial.
      await adminPage.goto("/admin/users/new");
      await adminPage.getByLabel("Nombre").fill("Lucía");
      await adminPage.getByLabel("Apellido").fill("Salazar");
      await adminPage.getByLabel("Identificador de acceso").fill("lucia.lab");
      await adminPage.getByLabel("Correo electrónico").fill("lucia.lab@planta.test");
      await adminPage.getByLabel("Rol oficial").selectOption("LAB_CHEMIST");
      await adminPage.getByLabel("Contraseña inicial").fill("QuimicaPlantaSegura-2026!");
      await adminPage.getByRole("button", { name: "Registrar cuenta" }).click();

      await expect(adminPage).toHaveURL(/\/admin\/users$/);
      await expect(adminPage.locator("tr", { hasText: "lucia.lab" })).toContainText(
        "Químico/Laboratorio",
      );

      // 2. Duplicado de identificador rechazado con error de campo seguro.
      await adminPage.goto("/admin/users/new");
      await adminPage.getByLabel("Nombre").fill("Otra");
      await adminPage.getByLabel("Apellido").fill("Persona");
      await adminPage.getByLabel("Identificador de acceso").fill("lucia.lab");
      await adminPage.getByLabel("Correo electrónico").fill("otra.persona@planta.test");
      await adminPage.getByLabel("Rol oficial").selectOption("PLANT_OPERATOR");
      await adminPage.getByLabel("Contraseña inicial").fill("ClaveDuplicadoPlanta-2026!");
      await adminPage.getByRole("button", { name: "Registrar cuenta" }).click();

      await expect(adminPage.getByText("El identificador de acceso ya está registrado.").first()).toBeVisible();

      // 3. Trabajadora entra con sus credenciales y ve su perfil inicial.
      await loginViaUi(workerPage, "lucia.lab", "QuimicaPlantaSegura-2026!");
      await expect(workerPage).toHaveURL(/\/$/);
      await workerPage.goto("/profile");
      await expect(workerPage.locator("main").getByText("Lucía", { exact: true })).toBeVisible();
      await expect(workerPage.locator("main").getByText("Químico/Laboratorio")).toBeVisible();

      // 4. T-E6-06: Admin edita datos de la cuenta y la trabajadora ve el cambio en /profile.
      await adminPage.goto("/admin/users");
      await adminPage.locator("tr", { hasText: "lucia.lab" }).getByRole("link", { name: "Administrar" }).click();

      await adminPage.getByLabel("Nombre").fill("Lucía Elena");
      await adminPage.getByLabel("Correo electrónico").fill("lucia.elena@planta.test");
      await adminPage.getByRole("button", { name: "Guardar cambios" }).click();
      await expect(adminPage.getByText("Datos de la cuenta guardados correctamente.")).toBeVisible();

      await workerPage.reload();
      await expect(workerPage.locator("main").getByText("Lucía Elena", { exact: true })).toBeVisible();
      await expect(workerPage.locator("main").getByText("lucia.elena@planta.test")).toBeVisible();

      // 5. T-E6-06: Admin cambia rol con confirmación -> persiste, audita USER_ROLE_CHANGED y revoca sesión activa.
      await adminPage.getByLabel("Rol oficial").selectOption("QUALITY_ANALYST");
      await adminPage.getByRole("button", { name: "Cambiar rol" }).click();
      await expect(adminPage.getByRole("dialog")).toBeVisible();
      await adminPage.getByRole("button", { name: "Confirmar cambio de rol" }).click();
      await expect(adminPage.getByText(/Rol actualizado correctamente/)).toBeVisible();

      const roleChangedCount = await db.appPrisma.auditLog.count({
        where: { action: "USER_ROLE_CHANGED" },
      });
      expect(roleChangedCount).toBe(1);

      // La sesión previa de la trabajadora fue revocada: al recargar /profile redirige a /login.
      await workerPage.goto("/profile");
      await expect(workerPage).toHaveURL(/\/login$/);

      // Vuelve a iniciar sesión y ahora aparece con el nuevo rol.
      await loginViaUi(workerPage, "lucia.lab", "QuimicaPlantaSegura-2026!");
      await expect(workerPage).toHaveURL(/\/$/);
      await workerPage.goto("/profile");
      await expect(workerPage.locator("main").getByText("Analista de Calidad")).toBeVisible();
    } finally {
      await adminContext.close();
      await workerContext.close();
    }
  });
});
