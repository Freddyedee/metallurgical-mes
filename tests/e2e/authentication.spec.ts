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

test.describe("Autenticación, perfil propio, bloqueo y cierre de sesión (T-E6-01, T-E6-03, T-E6-08, T-E6-10)", () => {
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

  test("T-E6-01 y T-E6-03 y T-E6-10: login inválido uniforme, login válido con cookie segura, perfil propio de solo lectura y logout con revocación real", async ({
    page,
    context,
  }) => {
    // 1. Login inválido: mensaje uniforme y sin cookie nueva.
    await loginViaUi(page, E2E_ADMIN.loginIdentifier, "ClaveIncorrectaPlanta-999!");
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "Credenciales inválidas o acceso no disponible.",
    );
    expect((await context.cookies()).find((c) => c.name === "mes_session")).toBeUndefined();

    // 2. Usuario inexistente: exactamente el mismo mensaje uniforme.
    await loginViaUi(page, "usuario.inexistente", "ClaveIncorrectaPlanta-999!");
    await expect(page.locator("main").getByRole("alert")).toContainText(
      "Credenciales inválidas o acceso no disponible.",
    );

    // 3. Login válido: cookie mes_session HttpOnly/SameSite=Lax y redirección a /.
    await loginViaUi(page, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: `${E2E_ADMIN.firstName} ${E2E_ADMIN.lastName}` })).toBeVisible();

    const sessionCookie = (await context.cookies()).find((c) => c.name === "mes_session");
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.httpOnly).toBe(true);
    expect(sessionCookie?.sameSite).toBe("Lax");
    expect(sessionCookie?.path).toBe("/");
    expect(sessionCookie?.value.length).toBeGreaterThan(20);

    // 4. Si ya tiene sesión válida y visita /login, redirige a /.
    await page.goto("/login");
    await expect(page).toHaveURL(/\/$/);

    // 5. T-E6-03: Perfil propio de solo lectura, sin secretos ni controles de edición.
    await page.goto("/profile");
    await expect(page.getByRole("heading", { name: "Mi perfil" })).toBeVisible();
    await expect(page.locator("main").getByText(E2E_ADMIN.email)).toBeVisible();
    await expect(page.locator("main").getByText("Administrador del Sistema")).toBeVisible();
    await expect(page.locator("main").getByText("Activa")).toBeVisible();
    // Solo lectura: no hay inputs editables ni botones de guardar en /profile.
    await expect(page.locator("main input, main select, main textarea")).toHaveCount(0);
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain(sessionCookie!.value);

    // 6. T-E6-10: Logout revoca la sesión en BD, elimina cookie y la sesión anterior ya no autoriza.
    const capturedToken = sessionCookie!.value;
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);

    const remainingCookie = (await context.cookies()).find((c) => c.name === "mes_session");
    expect(remainingCookie).toBeUndefined();

    const activeSessions = await db.appPrisma.userSession.count({
      where: { userId: E2E_ADMIN.id, revokedAt: null },
    });
    expect(activeSessions).toBe(0);

    // Reinyectar manualmente la cookie anterior revocada no debe conceder acceso.
    await context.addCookies([
      {
        name: "mes_session",
        value: capturedToken,
        url: "http://127.0.0.1:3100",
      },
    ]);
    await page.goto("/profile");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("T-E6-08: bloqueo temporal por intentos fallidos, rechazo uniforme y desbloqueo administrativo efectivo", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext();
    const workerContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    const workerPage = await workerContext.newPage();

    try {
      // Admin crea un trabajador activo.
      await loginViaUi(adminPage, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
      await expect(adminPage).toHaveURL(/\/$/);

      await adminPage.goto("/admin/users/new");
      await adminPage.getByLabel("Nombre").fill("Pedro");
      await adminPage.getByLabel("Apellido").fill("Vargas");
      await adminPage.getByLabel("Identificador de acceso").fill("pedro.bloqueo");
      await adminPage.getByLabel("Correo electrónico").fill("pedro.bloqueo@planta.test");
      await adminPage.getByLabel("Rol oficial").selectOption("PLANT_OPERATOR");
      await adminPage.getByLabel("Contraseña inicial").fill("OperadorSeguroPlanta-2026!");
      await adminPage.getByRole("button", { name: "Registrar cuenta" }).click();
      await expect(adminPage).toHaveURL(/\/admin\/users$/);

      // 5 intentos fallidos alcanzan el umbral inicial (5) y bloquean la cuenta.
      for (let attempt = 0; attempt < 5; attempt++) {
        await loginViaUi(workerPage, "pedro.bloqueo", "ClaveEquivocadaPlanta-999!");
        await expect(workerPage.locator("main").getByRole("alert")).toContainText(
          "Credenciales inválidas o acceso no disponible.",
        );
      }

      // Incluso con la contraseña correcta, estando bloqueada rechaza con el mismo mensaje uniforme.
      await loginViaUi(workerPage, "pedro.bloqueo", "OperadorSeguroPlanta-2026!");
      await expect(workerPage.locator("main").getByRole("alert")).toContainText(
        "Credenciales inválidas o acceso no disponible.",
      );

      // Verificar evento ACCOUNT_LOCKED en auditoría.
      const lockedEvents = await db.appPrisma.auditLog.count({
        where: { action: "ACCOUNT_LOCKED" },
      });
      expect(lockedEvents).toBeGreaterThanOrEqual(1);

      // Admin abre ficha del trabajador y ejecuta Desbloquear cuenta con confirmación visual.
      const workerRow = adminPage.locator("tr", { hasText: "pedro.bloqueo" });
      await workerRow.getByRole("link", { name: "Administrar" }).click();
      await adminPage.getByRole("button", { name: "Desbloquear cuenta" }).click();
      await expect(adminPage.getByRole("dialog")).toBeVisible();
      await adminPage.getByRole("button", { name: "Confirmar desbloqueo" }).click();
      await expect(adminPage.getByText("Bloqueo temporal restablecido correctamente.")).toBeVisible();

      const unlockedEvents = await db.appPrisma.auditLog.count({
        where: { action: "ACCOUNT_UNLOCKED" },
      });
      expect(unlockedEvents).toBe(1);

      // Ahora el trabajador puede iniciar sesión con su contraseña correcta.
      await loginViaUi(workerPage, "pedro.bloqueo", "OperadorSeguroPlanta-2026!");
      await expect(workerPage).toHaveURL(/\/$/);
      await expect(workerPage.getByRole("heading", { name: "Pedro Vargas" })).toBeVisible();
    } finally {
      await adminContext.close();
      await workerContext.close();
    }
  });
});
