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

test.describe("Control de acceso, Server Action real, revocación y desactivación (T-E6-04, T-E6-05, T-E6-07)", () => {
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

  test("T-E6-04 y T-E6-05: rutas protegidas rechazadas y solicitud HTTP real a Server Action protegida rechazada en servidor con auditoría", async ({
    browser,
  }) => {
    const anonContext = await browser.newContext();
    const adminContext = await browser.newContext();
    const workerContext = await browser.newContext();
    const anonPage = await anonContext.newPage();
    const adminPage = await adminContext.newPage();
    const workerPage = await workerContext.newPage();

    try {
      // 1. T-E6-04: Usuario no autenticado redirigido a /login en todas las rutas protegidas.
      for (const route of ["/", "/profile", "/admin/users", "/admin/users/new", "/admin/security"]) {
        await anonPage.goto(route);
        await expect(anonPage).toHaveURL(/\/login$/);
      }

      // 2. Admin crea un operador y captura el identificador real de la Server Action de política.
      await loginViaUi(adminPage, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
      await expect(adminPage).toHaveURL(/\/$/);

      await adminPage.goto("/admin/users/new");
      await adminPage.getByLabel("Nombre").fill("Diego");
      await adminPage.getByLabel("Apellido").fill("Ramos");
      await adminPage.getByLabel("Identificador de acceso").fill("diego.op");
      await adminPage.getByLabel("Correo electrónico").fill("diego.op@planta.test");
      await adminPage.getByLabel("Rol oficial").selectOption("PLANT_OPERATOR");
      await adminPage.getByLabel("Contraseña inicial").fill("OperadorAccesoSeguro-2026!");
      await adminPage.getByRole("button", { name: "Registrar cuenta" }).click();
      await expect(adminPage).toHaveURL(/\/admin\/users$/);

      const workerRecord = await db.appPrisma.user.findUniqueOrThrow({
        where: { loginIdentifier: "diego.op" },
      });

      // Capturar la solicitud HTTP real (Next-Action + payload) de updateSecurityPolicyAction.
      await adminPage.goto("/admin/security");
      let capturedNextActionHeader: string | null = null;
      adminPage.on("request", (req) => {
        if (req.method() === "POST" && req.url().includes("/admin/security")) {
          const actionHeader = req.headers()["next-action"];
          if (actionHeader) {
            capturedNextActionHeader = actionHeader;
          }
        }
      });
      // Enviar no-op como admin para capturar el header Next-Action real sin mutar la política.
      await adminPage.getByRole("button", { name: "Guardar política" }).click();
      await expect(adminPage.getByText(/No se realizaron modificaciones/)).toBeVisible();
      expect(capturedNextActionHeader).toBeTruthy();

      // 3. Trabajador inicia sesión: navegación reducida y rechazo en rutas administrativas.
      await loginViaUi(workerPage, "diego.op", "OperadorAccesoSeguro-2026!");
      await expect(workerPage).toHaveURL(/\/$/);
      await expect(workerPage.getByRole("link", { name: "Usuarios" })).toHaveCount(0);
      await expect(workerPage.getByRole("link", { name: "Política de seguridad" })).toHaveCount(0);

      for (const adminRoute of ["/admin/users", "/admin/users/new", "/admin/security"]) {
        await workerPage.goto(adminRoute);
        await expect(workerPage.getByRole("heading", { name: "Acceso denegado" })).toBeVisible();
        await expect(workerPage.locator("body")).not.toContainText(E2E_ADMIN.email);
      }

      // 4. T-E6-05: Solicitud HTTP POST real a la Server Action protegida usando la cookie del operador.
      const beforeDeniedCount = await db.appPrisma.auditLog.count({
        where: {
          actorId: workerRecord.id,
          action: "ACCESS_DENIED",
        },
      });

      const formData = new FormData();
      formData.append("1_maxFailedAttempts", "8");
      formData.append("1_lockoutDurationMinutes", "30");
      formData.append("1_reason", "Intento no autorizado");
      formData.append("0", JSON.stringify([{ status: "idle" }, "$K1"]));

      const response = await workerContext.request.post("http://127.0.0.1:3100/admin/security", {
        headers: {
          "Next-Action": capturedNextActionHeader!,
          Accept: "text/x-component",
          Origin: "http://127.0.0.1:3100",
        },
        multipart: {
          "1_maxFailedAttempts": "8",
          "1_lockoutDurationMinutes": "30",
          "1_reason": "Intento no autorizado",
          "0": JSON.stringify([{ status: "idle" }, "$K1"]),
        },
      });

      const responseBody = await response.text();
      expect(responseBody).toContain("FORBIDDEN");

      // Verificar en PostgreSQL: política NO mutada y evento ACCESS_DENIED registrado.
      const persistedPolicy = await db.appPrisma.securityPolicy.findUniqueOrThrow({
        where: { id: "security.lockout_policy" },
      });
      expect(persistedPolicy.maxFailedAttempts).toBe(5);
      expect(persistedPolicy.lockoutDurationMinutes).toBe(15);

      const afterDeniedCount = await db.appPrisma.auditLog.count({
        where: {
          actorId: workerRecord.id,
          action: "ACCESS_DENIED",
        },
      });
      expect(afterDeniedCount).toBe(beforeDeniedCount + 1);
    } finally {
      await anonContext.close();
      await adminContext.close();
      await workerContext.close();
    }
  });

  test("T-E6-07: revocación de sesiones, desactivación en dos contextos y protección del último administrador", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext();
    const workerContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    const workerPage = await workerContext.newPage();

    try {
      await loginViaUi(adminPage, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
      await expect(adminPage).toHaveURL(/\/$/);

      // Comprobar restricciones de titularidad y último administrador en la propia ficha del admin.
      await adminPage.goto(`/admin/users/${E2E_ADMIN.id}`);
      await expect(adminPage.getByRole("button", { name: "Revocar sesiones" })).toBeDisabled();
      await expect(adminPage.getByRole("button", { name: "Desactivar cuenta" })).toBeDisabled();

      // Intentar degradar al último SYSTEM_ADMIN activo debe fallar con mensaje de protección.
      await adminPage.getByLabel("Rol oficial").selectOption("PLANT_OPERATOR");
      await adminPage.getByRole("button", { name: "Cambiar rol" }).click();
      await adminPage.getByRole("button", { name: "Confirmar cambio de rol" }).click();
      await expect(
        adminPage.getByText(/dejaría al sistema sin un Administrador del Sistema activo/),
      ).toBeVisible();

      // Crear trabajador y abrir sesión en contexto independiente.
      await adminPage.goto("/admin/users/new");
      await adminPage.getByLabel("Nombre").fill("Sofía");
      await adminPage.getByLabel("Apellido").fill("Mendoza");
      await adminPage.getByLabel("Identificador de acceso").fill("sofia.turno");
      await adminPage.getByLabel("Correo electrónico").fill("sofia.turno@planta.test");
      await adminPage.getByLabel("Rol oficial").selectOption("WEIGHBRIDGE_OPERATOR");
      await adminPage.getByLabel("Contraseña inicial").fill("BasculaSeguraPlanta-2026!");
      await adminPage.getByRole("button", { name: "Registrar cuenta" }).click();
      await expect(adminPage).toHaveURL(/\/admin\/users$/);

      await loginViaUi(workerPage, "sofia.turno", "BasculaSeguraPlanta-2026!");
      await expect(workerPage).toHaveURL(/\/$/);

      // 1. Admin revoca sesiones de Sofía.
      await adminPage.locator("tr", { hasText: "sofia.turno" }).getByRole("link", { name: "Administrar" }).click();
      await adminPage.getByRole("button", { name: "Revocar sesiones" }).click();
      await expect(adminPage.getByRole("dialog")).toBeVisible();
      await adminPage.getByRole("button", { name: "Confirmar revocación" }).click();
      await expect(adminPage.getByText("Sesiones activas de la cuenta revocadas correctamente.")).toBeVisible();

      // Siguiente solicitud protegida de Sofía es rechazada y redirigida a /login.
      await workerPage.goto("/profile");
      await expect(workerPage).toHaveURL(/\/login$/);

      // 2. Sofía vuelve a entrar y luego el admin la desactiva.
      await loginViaUi(workerPage, "sofia.turno", "BasculaSeguraPlanta-2026!");
      await expect(workerPage).toHaveURL(/\/$/);

      await adminPage.getByRole("button", { name: "Desactivar cuenta" }).click();
      await expect(adminPage.getByRole("dialog")).toBeVisible();
      await adminPage.getByRole("button", { name: "Confirmar desactivación" }).click();
      await expect(adminPage.getByText("Cuenta desactivada y sesiones activas revocadas.")).toBeVisible();

      // Sofía ya no puede acceder ni volver a iniciar sesión.
      await workerPage.goto("/profile");
      await expect(workerPage).toHaveURL(/\/login$/);

      await loginViaUi(workerPage, "sofia.turno", "BasculaSeguraPlanta-2026!");
      await expect(workerPage.locator("main").getByRole("alert")).toContainText(
        "Credenciales inválidas o acceso no disponible.",
      );

      // No existe reactivación en la UI y el botón de desactivar queda deshabilitado.
      await expect(adminPage.getByRole("button", { name: "Desactivar cuenta" })).toBeDisabled();
      await expect(adminPage.getByRole("button", { name: /Reactivar/i })).toHaveCount(0);
    } finally {
      await adminContext.close();
      await workerContext.close();
    }
  });
});
