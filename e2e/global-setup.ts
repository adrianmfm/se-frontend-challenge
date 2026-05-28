import { chromium } from '@playwright/test';

const BASE_URL = 'http://localhost:4200';

/** Routes that load lazy chunks with their own Material dep bundles.
 *  Visiting them here forces Vite to pre-optimize every dependency
 *  before the real tests start (avoids 504 "Outdated Optimize Dep"). */
const WARMUP_ROUTES = ['/users', '/users/new', '/users/1'];

/** Runs once before all tests, AFTER the webServer is healthy.
 *  Pre-warms every lazy route so Vite finishes bundling deps. */
export default async function globalSetup() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: BASE_URL });
  const page = await context.newPage();

  for (const route of WARMUP_ROUTES) {
    console.log(`[e2e] warming up ${route}`);
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load' });
    // Wait for Vite to finish serving all chunks for this route
    await page.waitForLoadState('networkidle', { timeout: 60_000 });
  }

  await browser.close();
  console.log('[e2e] Warmup complete — all routes pre-loaded.');
}
