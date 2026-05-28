import { test, expect } from '@playwright/test';

test.describe('User List', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/users');
    // Esperar a que carguen los usuarios
    await page.waitForSelector('table.users-table', { timeout: 10_000 });
  });

  test('muestra el título y el contador de usuarios', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /usuarios/i })).toBeVisible();
    await expect(page.locator('.total-badge')).toContainText('total');
  });

  test('muestra al menos una fila de usuario', async ({ page }) => {
    const rows = page.locator('tr.user-row');
    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('filtra usuarios por búsqueda', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/nombre, usuario o correo/i);
    // Esperar la respuesta de la API al buscar (debounce 400 ms + red)
    const responsePromise = page.waitForResponse(
      res => res.url().includes('search') && res.status() === 200,
      { timeout: 8_000 },
    );
    await searchInput.fill('Emily');
    await responsePromise;
    const rows = page.locator('tr.user-row');
    await expect(rows.first()).toBeVisible({ timeout: 5_000 });
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('limpia los filtros con el botón Limpiar', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/nombre, usuario o correo/i);
    await searchInput.fill('x');
    // Esperar a que aparezca el botón Limpiar (Angular aplica el cambio tras debounce)
    const clearBtn = page.getByRole('button', { name: /limpiar/i });
    await expect(clearBtn).toBeVisible({ timeout: 5_000 });
    await clearBtn.click();
    await expect(searchInput).toHaveValue('');
  });

  test('navega al detalle al hacer click en un nombre', async ({ page }) => {
    // Asegurarse de que hay filas antes de hacer click
    const nameBtn = page.locator('button.name-link').first();
    await expect(nameBtn).toBeVisible({ timeout: 5_000 });
    await Promise.all([
      page.waitForURL(/\/users\/\d+/, { timeout: 8_000 }),
      nameBtn.click(),
    ]);
    await expect(page.getByRole('heading', { name: /detalles del usuario/i })).toBeVisible();
  });

  test('paginación: cambia de página', async ({ page }) => {
    const nextBtn = page.getByRole('button', { name: /next page/i });
    if (await nextBtn.isEnabled()) {
      const firstRowBefore = await page.locator('tr.user-row td:nth-child(2)').first().textContent();
      await nextBtn.click();
      await page.waitForTimeout(400);
      const firstRowAfter = await page.locator('tr.user-row td:nth-child(2)').first().textContent();
      expect(firstRowBefore).not.toBe(firstRowAfter);
    }
  });
});
