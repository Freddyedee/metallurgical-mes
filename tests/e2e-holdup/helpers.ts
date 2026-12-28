import { expect, type Browser, type Page } from "@playwright/test";

import { E2E_ADMIN } from "../e2e/helpers/e2e-db";

export const PASSWORD = "CubicacionSegura-2026!";
export const USERS = {
  metallurgist: { id: "e2e.met", role: "METALLURGIST", name: "Ana" },
  viewer: { id: "e2e.gerente", role: "OPERATIONS_MANAGER", name: "Luis" },
  outsider: { id: "e2e.operador", role: "PLANT_OPERATOR", name: "Diego" },
} as const;

/** Abre un contexto nuevo (cookies propias) e inicia sesión. */
export async function openSession(
  browser: Browser,
  id: string,
  password: string = PASSWORD,
  baseURL?: string,
): Promise<Page> {
  const page = await (await browser.newContext(baseURL ? { baseURL } : {})).newPage();
  await page.goto("/login");
  await page.getByLabel("Identificador de acceso").fill(id);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
  return page;
}

export async function createUsers(browser: Browser): Promise<void> {
  const admin = await openSession(browser, E2E_ADMIN.loginIdentifier, E2E_ADMIN.password);
  for (const user of Object.values(USERS)) {
    await admin.goto("/admin/users/new");
    await admin.getByLabel("Nombre").fill(user.name);
    await admin.getByLabel("Apellido").fill("Prueba");
    await admin.getByLabel("Identificador de acceso").fill(user.id);
    await admin.getByLabel("Correo electrónico").fill(`${user.id}@planta.test`);
    await admin.getByLabel("Rol oficial").selectOption(user.role);
    await admin.getByLabel("Contraseña inicial").fill(PASSWORD);
    await admin.getByRole("button", { name: "Registrar cuenta" }).click();
    await expect(admin).toHaveURL(/\/admin\/users$/);
  }
  await admin.context().close();
}

export async function prepareDay(page: Page, date: string): Promise<void> {
  await page.goto("/balance/holdup/new");
  await page.getByLabel("Día de producción").fill(date);
  await page.getByRole("button", { name: "Preparar" }).click();
  await expect(page.getByLabel("Nivel de cama (m)")).toBeVisible();
}

export async function fillReading(page: Page, bed: string, density: string, solids: string): Promise<void> {
  await page.getByLabel("Nivel de cama (m)").fill(bed);
  await page.getByLabel("Densidad (g/cm³)").fill(density);
  await page.getByLabel("Sólidos (%)").fill(solids);
  await page.getByLabel("Ley Cu (%)").fill("25");
}

export async function calculate(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Calcular sin guardar" }).click();
}

export async function certify(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Certificar", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Certificar" }).click();
}
