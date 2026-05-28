import { test, expect } from '@playwright/test';

test.describe('User Form — Crear', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/users/new');
    await page.waitForSelector('form', { timeout: 10_000 });
  });

  test('muestra el título "Crear usuario"', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /crear usuario/i })).toBeVisible();
  });

  test('muestra errores de validación al enviar vacío', async ({ page }) => {
    await page.getByRole('button', { name: /crear usuario/i }).click();
    await expect(page.getByText(/el nombre es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el apellido es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el nombre de usuario es obligatorio/i)).toBeVisible();
    await expect(page.getByText(/el correo electrónico es obligatorio/i)).toBeVisible();
  });

  test('error de email inválido', async ({ page }) => {
    await page.getByLabel(/correo electrónico/i).fill('no-es-un-email');
    await page.getByLabel(/nombre$/i).click(); // blur
    await expect(page.getByText(/ingresa un correo electrónico válido/i)).toBeVisible();
  });

  test('crea un usuario con datos válidos y navega al listado', async ({ page }) => {
    await page.getByLabel(/^nombre/i).fill('Test');
    await page.getByLabel(/apellido/i).fill('User');
    await page.getByLabel(/nombre de usuario/i).fill('testuser');
    await page.getByLabel(/correo electrónico/i).fill('test@example.com');

    await page.getByRole('button', { name: /crear usuario/i }).click();
    // Debe navegar al listado tras crear
    await expect(page).toHaveURL('/users', { timeout: 8_000 });
  });

  test('botón Cancelar regresa al listado', async ({ page }) => {
    await page.getByRole('button', { name: /cancelar/i }).click();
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
    const firstNameInput = page.getByLabel(/^nombre/i);
    await expect(firstNameInput).not.toHaveValue('');
  });

  test('guarda cambios y navega al detalle', async ({ page }) => {
    const firstNameInput = page.getByLabel(/^nombre/i);
    await firstNameInput.clear();
    await firstNameInput.fill('UpdatedName');
    await page.getByRole('button', { name: /guardar cambios/i }).click();
    await expect(page).toHaveURL(/\/users\/1/, { timeout: 8_000 });
  });
});
