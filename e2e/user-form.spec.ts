import { test, expect } from '@playwright/test';

// Selectores estables por formControlName — no dependen de traducción ni de Angular Material label rendering
const SELECTORS = {
  firstName:  '[formcontrolname="first_name"]',
  lastName:   '[formcontrolname="last_name"]',
  username:   '[formcontrolname="username"]',
  email:      '[formcontrolname="email"]',
  // Botón cancel de texto en form-actions (no el ícono de la cabecera)
  cancelBtn:  '.form-actions button[type="button"]',
  submitBtn:  '.form-actions button[type="submit"]',
};

test.describe('User Form — Crear', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/users/new');
    await page.waitForSelector('form', { timeout: 10_000 });
  });

  test('muestra el título "Crear usuario"', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /crear usuario/i })).toBeVisible();
  });

  test('muestra errores de validación al enviar vacío', async ({ page }) => {
    await page.locator(SELECTORS.submitBtn).click();
    await expect(page.getByText(/el nombre es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el apellido es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el nombre de usuario es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el correo electrónico es obligatorio/i)).toBeVisible();
  });

  test('error de email inválido', async ({ page }) => {
    await page.locator(SELECTORS.email).fill('no-es-un-email');
    await page.locator(SELECTORS.firstName).click(); // blur
    await expect(page.getByText(/ingresa un correo electrónico válido/i)).toBeVisible();
  });

  test('crea un usuario con datos válidos y navega al listado', async ({ page }) => {
    await page.locator(SELECTORS.firstName).fill('Test');
    await page.locator(SELECTORS.lastName).fill('User');
    await page.locator(SELECTORS.username).fill('testuser');
    await page.locator(SELECTORS.email).fill('test@example.com');

    await Promise.all([
      page.waitForURL('/users', { timeout: 8_000 }),
      page.locator(SELECTORS.submitBtn).click(),
    ]);
    await expect(page).toHaveURL('/users');
  });

  test('botón Cancelar regresa al listado', async ({ page }) => {
    await Promise.all([
      page.waitForURL('/users', { timeout: 5_000 }),
      page.locator(SELECTORS.cancelBtn).click(),
    ]);
    await expect(page).toHaveURL('/users');
  });
});

test.describe('User Form — Editar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/users/1/edit');
    await page.waitForSelector('form', { timeout: 10_000 });
  });

  test('muestra el título "Editar usuario"', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /editar usuario/i })).toBeVisible();
  });

  test('los campos vienen pre-rellenos', async ({ page }) => {
    // Esperar a que el effect() haya parchado el form tras la respuesta de la API
    await expect(page.locator(SELECTORS.firstName)).not.toHaveValue('', { timeout: 8_000 });
  });

  test('guarda cambios y navega al detalle', async ({ page }) => {
    // Esperar a que los campos estén rellenos antes de editar
    await expect(page.locator(SELECTORS.firstName)).not.toHaveValue('', { timeout: 8_000 });
    await page.locator(SELECTORS.firstName).clear();
    await page.locator(SELECTORS.firstName).fill('UpdatedName');

    await Promise.all([
      page.waitForURL(/\/users\/1$/, { timeout: 8_000 }),
      page.locator(SELECTORS.submitBtn).click(),
    ]);
    await expect(page).toHaveURL(/\/users\/1$/);
  });
});
