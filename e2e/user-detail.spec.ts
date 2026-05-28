import { test, expect } from '@playwright/test';

test.describe('User Detail', () => {
  test.beforeEach(async ({ page }) => {
    // Navegar directamente al usuario #1
    await page.goto('/users/1');
    await page.waitForSelector('.profile-card', { timeout: 10_000 });
  });

  test('muestra el nombre y datos del usuario', async ({ page }) => {
    await expect(page.locator('h2')).toBeVisible();
    await expect(page.locator('.profile-username')).toBeVisible();
    await expect(page.locator('.role-chip')).toBeVisible();
    await expect(page.locator('.status-chip')).toBeVisible();
  });

  test('muestra los campos ID, email, fechas', async ({ page }) => {
    await expect(page.locator('dl.detail-fields')).toBeVisible();
    // Al menos 4 filas de campos
    const rows = page.locator('.field-row');
    expect(await rows.count()).toBeGreaterThanOrEqual(4);
  });

  test('botón Editar navega al formulario de edición', async ({ page }) => {
    await page.getByRole('button', { name: /editar usuario/i }).click();
    await expect(page).toHaveURL(/\/users\/1\/edit/);
    await expect(page.getByRole('heading', { name: /editar usuario/i })).toBeVisible();
  });

  test('botón Volver regresa a la lista', async ({ page }) => {
    await page.getByRole('button', { name: /volver/i }).click();
    await expect(page).toHaveURL('/users');
  });

  test('desactivar/activar usuario muestra diálogo de confirmación', async ({ page }) => {
    const toggleBtn = page.getByRole('button', { name: /desactivar|activar/i }).first();
    await toggleBtn.click();
    // El diálogo debe aparecer
    await expect(page.locator('mat-dialog-container')).toBeVisible();
    // Cancelar
    await page.getByRole('button', { name: /cancelar/i }).click();
    await expect(page.locator('mat-dialog-container')).not.toBeVisible();
  });
});
