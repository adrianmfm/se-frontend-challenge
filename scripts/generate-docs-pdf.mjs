/**
 * generate-docs-pdf.mjs
 * Genera docs/UserHub-Documentacion.pdf con Playwright.
 * Uso: node scripts/generate-docs-pdf.mjs
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

mkdirSync(resolve(ROOT, 'docs'), { recursive: true });

const html = /* html */`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<title>UserHub — Documentación Técnica Completa</title>
<style>
  /* ─── Reset & Base ─── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { font-size: 13px; }
  body {
    font-family: 'Segoe UI', Arial, sans-serif;
    color: #1a1a2e;
    line-height: 1.65;
    background: #fff;
    padding: 0 48px;
  }

  /* ─── Page Breaks ─── */
  .page-break { page-break-before: always; }
  section { page-break-inside: avoid; }

  /* ─── Cover Page ─── */
  .cover {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 90vh;
    text-align: center;
    gap: 20px;
    page-break-after: always;
  }
  .cover-badge {
    display: inline-block;
    background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%);
    color: #fff;
    padding: 10px 28px;
    border-radius: 30px;
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .cover h1 {
    font-size: 3.4rem;
    font-weight: 800;
    color: #0d47a1;
    letter-spacing: -1px;
  }
  .cover h2 {
    font-size: 1.3rem;
    font-weight: 400;
    color: #546e7a;
    max-width: 560px;
  }
  .cover-meta {
    margin-top: 20px;
    color: #78909c;
    font-size: 0.8rem;
  }
  .cover-meta strong { color: #455a64; }
  .cover-divider {
    width: 80px;
    height: 4px;
    background: linear-gradient(90deg, #1976d2, #42a5f5);
    border-radius: 2px;
  }
  .tech-pills { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 8px; }
  .pill {
    background: #e3f2fd;
    color: #1565c0;
    border: 1px solid #90caf9;
    border-radius: 20px;
    padding: 4px 14px;
    font-size: 0.78rem;
    font-weight: 600;
  }

  /* ─── TOC ─── */
  .toc { page-break-after: always; padding: 40px 0; }
  .toc h2 { font-size: 1.6rem; color: #0d47a1; margin-bottom: 24px; border-bottom: 2px solid #e3f2fd; padding-bottom: 8px; }
  .toc-section { font-weight: 700; color: #1565c0; font-size: 0.92rem; margin: 12px 0 4px; }
  .toc-item { display: flex; justify-content: space-between; color: #455a64; padding: 3px 0 3px 16px; font-size: 0.85rem; border-bottom: 1px dotted #e0e0e0; }
  .toc-item span:last-child { color: #90caf9; font-weight: 600; }

  /* ─── Headings ─── */
  h1.ch { font-size: 2rem; color: #0d47a1; margin: 32px 0 16px; border-bottom: 3px solid #1976d2; padding-bottom: 8px; }
  h2.sec { font-size: 1.35rem; color: #1565c0; margin: 28px 0 12px; }
  h3.sub { font-size: 1.05rem; color: #1976d2; margin: 20px 0 8px; }
  h4 { font-size: 0.92rem; color: #263238; margin: 14px 0 6px; font-weight: 700; }

  /* ─── Body Text ─── */
  p { margin-bottom: 12px; color: #37474f; }
  ul, ol { margin: 8px 0 12px 24px; color: #37474f; }
  li { margin-bottom: 5px; }
  strong { color: #1a1a2e; }
  a { color: #1976d2; }

  /* ─── Callouts ─── */
  .callout {
    border-left: 4px solid;
    padding: 10px 16px;
    margin: 14px 0;
    border-radius: 0 6px 6px 0;
    font-size: 0.87rem;
  }
  .callout.info  { border-color: #42a5f5; background: #e3f2fd; }
  .callout.tip   { border-color: #66bb6a; background: #e8f5e9; }
  .callout.warn  { border-color: #ffa726; background: #fff8e1; }
  .callout.code  { border-color: #ab47bc; background: #f3e5f5; }

  /* ─── Code Blocks ─── */
  pre {
    background: #1a1a2e;
    color: #e8eaf6;
    padding: 16px 20px;
    border-radius: 8px;
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 0.78rem;
    line-height: 1.55;
    overflow: hidden;
    white-space: pre-wrap;
    word-break: break-all;
    margin: 12px 0;
  }
  code {
    background: #e8eaf6;
    color: #283593;
    padding: 1px 6px;
    border-radius: 4px;
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 0.82em;
  }
  pre code { background: none; color: inherit; padding: 0; }

  /* ─── Tables ─── */
  table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.82rem; }
  th { background: #0d47a1; color: #fff; padding: 8px 12px; text-align: left; }
  td { padding: 7px 12px; border-bottom: 1px solid #e0e0e0; vertical-align: top; }
  tr:nth-child(even) td { background: #f5f9ff; }

  /* ─── Architecture Boxes ─── */
  .arch-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 14px 0; }
  .arch-card {
    border: 1px solid #90caf9;
    border-radius: 8px;
    padding: 14px 16px;
    background: #f8fbff;
  }
  .arch-card h4 { color: #0d47a1; margin: 0 0 6px; font-size: 0.9rem; }
  .arch-card p { font-size: 0.8rem; margin: 0; color: #546e7a; }

  /* ─── Flow Diagram ─── */
  .flow {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin: 14px 0;
    font-size: 0.8rem;
  }
  .flow-box {
    background: #0d47a1;
    color: #fff;
    padding: 6px 14px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 0.78rem;
  }
  .flow-arrow { color: #1976d2; font-size: 1.1rem; font-weight: 700; }

  /* ─── Signal Diagram ─── */
  .signal-table { width: 100%; }
  .signal-table td:first-child { font-family: monospace; color: #7b1fa2; font-size: 0.82rem; width: 200px; }

  /* ─── Footer ─── */
  @page { margin: 20mm 15mm; @bottom-center { content: counter(page); font-size: 10px; color: #999; } }
</style>
</head>
<body>

<!-- ════════════════════════════════════════════════════════════════
     PORTADA
════════════════════════════════════════════════════════════════ -->
<div class="cover">
  <span class="cover-badge">Documentación Técnica Completa</span>
  <h1>UserHub</h1>
  <div class="cover-divider"></div>
  <h2>SPA de Gestión de Usuarios — Angular 21 + Angular Material + Signals</h2>
  <div class="tech-pills">
    <span class="pill">Angular 21</span>
    <span class="pill">TypeScript 5.9</span>
    <span class="pill">Angular Material 21</span>
    <span class="pill">RxJS 7</span>
    <span class="pill">ngx-translate 17</span>
    <span class="pill">Vite</span>
    <span class="pill">Playwright</span>
    <span class="pill">Storybook 10</span>
    <span class="pill">ESLint 10</span>
  </div>
  <div class="cover-meta">
    <strong>Backend simulado:</strong> DummyJSON API &nbsp;|&nbsp;
    <strong>Fecha:</strong> Mayo 2026 &nbsp;|&nbsp;
    <strong>Versión:</strong> 1.0.0
  </div>
</div>

<!-- ════════════════════════════════════════════════════════════════
     TABLA DE CONTENIDOS
════════════════════════════════════════════════════════════════ -->
<div class="toc">
  <h2>Tabla de Contenidos</h2>
  <div class="toc-section">1. Visión General</div>
  <div class="toc-item"><span>1.1 ¿Qué es UserHub?</span><span>3</span></div>
  <div class="toc-item"><span>1.2 Funcionalidades completas</span><span>3</span></div>
  <div class="toc-item"><span>1.3 Stack tecnológico</span><span>4</span></div>
  <div class="toc-section">2. Arquitectura</div>
  <div class="toc-item"><span>2.1 Patrón de capas</span><span>5</span></div>
  <div class="toc-item"><span>2.2 Estructura de directorios</span><span>5</span></div>
  <div class="toc-item"><span>2.3 Flujo de datos</span><span>6</span></div>
  <div class="toc-section">3. Configuración de la Aplicación</div>
  <div class="toc-item"><span>3.1 Bootstrap (main.ts)</span><span>7</span></div>
  <div class="toc-item"><span>3.2 App Config (providers)</span><span>7</span></div>
  <div class="toc-item"><span>3.3 Environments</span><span>8</span></div>
  <div class="toc-section">4. Capa Core</div>
  <div class="toc-item"><span>4.1 HTTP Interceptor (apiInterceptor)</span><span>9</span></div>
  <div class="toc-item"><span>4.2 LoggerService</span><span>10</span></div>
  <div class="toc-item"><span>4.3 LanguageService</span><span>10</span></div>
  <div class="toc-section">5. Modelos de Datos</div>
  <div class="toc-item"><span>5.1 Interfaz User</span><span>11</span></div>
  <div class="toc-item"><span>5.2 DTOs y mappers</span><span>11</span></div>
  <div class="toc-section">6. Capa de Servicios Feature</div>
  <div class="toc-item"><span>6.1 UserApiService</span><span>12</span></div>
  <div class="toc-item"><span>6.2 UserStoreService (State Management)</span><span>13</span></div>
  <div class="toc-item"><span>6.3 ToastService</span><span>16</span></div>
  <div class="toc-section">7. Routing y Guards</div>
  <div class="toc-item"><span>7.1 Rutas raíz</span><span>17</span></div>
  <div class="toc-item"><span>7.2 Rutas de usuarios (lazy)</span><span>17</span></div>
  <div class="toc-item"><span>7.3 userExistsGuard</span><span>18</span></div>
  <div class="toc-section">8. Componentes</div>
  <div class="toc-item"><span>8.1 App (shell)</span><span>19</span></div>
  <div class="toc-item"><span>8.2 UserListComponent</span><span>19</span></div>
  <div class="toc-item"><span>8.3 UserDetailComponent</span><span>21</span></div>
  <div class="toc-item"><span>8.4 UserFormComponent</span><span>22</span></div>
  <div class="toc-item"><span>8.5 ConfirmDialogComponent</span><span>23</span></div>
  <div class="toc-item"><span>8.6 Componentes Shared</span><span>24</span></div>
  <div class="toc-section">9. Internacionalización (i18n)</div>
  <div class="toc-item"><span>9.1 ngx-translate setup</span><span>25</span></div>
  <div class="toc-item"><span>9.2 Estructura de traducciones</span><span>25</span></div>
  <div class="toc-section">10. Theming y Dark Mode</div>
  <div class="toc-item"><span>10.1 Angular Material theming</span><span>26</span></div>
  <div class="toc-item"><span>10.2 CSS custom properties</span><span>26</span></div>
  <div class="toc-section">11. Optimistic Updates</div>
  <div class="toc-item"><span>11.1 Patrón snapshot-revert</span><span>27</span></div>
  <div class="toc-item"><span>11.2 toggleActive y deleteUser</span><span>27</span></div>
  <div class="toc-section">12. Testing</div>
  <div class="toc-item"><span>12.1 E2E con Playwright</span><span>28</span></div>
  <div class="toc-item"><span>12.2 Estructura de tests</span><span>29</span></div>
  <div class="toc-section">13. Storybook</div>
  <div class="toc-item"><span>13.1 Setup y stories</span><span>30</span></div>
  <div class="toc-section">14. Tooling</div>
  <div class="toc-item"><span>14.1 ESLint + Prettier</span><span>31</span></div>
  <div class="toc-item"><span>14.2 Husky + lint-staged</span><span>31</span></div>
</div>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 1 — VISIÓN GENERAL
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">1. Visión General</h1>

<h2 class="sec">1.1 ¿Qué es UserHub?</h2>
<p>
  <strong>UserHub</strong> es una Single Page Application (SPA) construida con <strong>Angular 21</strong>
  que implementa un sistema completo de gestión de usuarios. Consume la API pública
  <a href="https://dummyjson.com">DummyJSON</a> como backend simulado, almacenando los cambios
  localmente (la API no persiste mutaciones).
</p>
<p>
  El proyecto fue concebido como un challenge técnico con énfasis en arquitectura limpia,
  buenas prácticas de Angular moderno (Signals, standalone components, <code>inject()</code>)
  y una experiencia de usuario pulida con i18n, tema oscuro, optimistic updates y accesibilidad.
</p>

<h2 class="sec">1.2 Funcionalidades completas</h2>
<table>
  <tr><th>Funcionalidad</th><th>Descripción</th><th>Componente/Servicio</th></tr>
  <tr><td><strong>Listar usuarios</strong></td><td>Tabla paginada con 208 usuarios de la API</td><td>UserListComponent</td></tr>
  <tr><td><strong>Búsqueda en tiempo real</strong></td><td>Debounce 400ms, llama a <code>/users/search</code></td><td>UserListComponent + UserStoreService</td></tr>
  <tr><td><strong>Filtro por rol</strong></td><td>Admin / Usuario / Invitado</td><td>UserListComponent</td></tr>
  <tr><td><strong>Filtro por estado</strong></td><td>Activo / Inactivo</td><td>UserListComponent</td></tr>
  <tr><td><strong>Paginación</strong></td><td>mat-paginator, configurable (5/10/25/50)</td><td>UserListComponent</td></tr>
  <tr><td><strong>Ver detalle</strong></td><td>Perfil completo con avatar, datos, fechas</td><td>UserDetailComponent</td></tr>
  <tr><td><strong>Crear usuario</strong></td><td>Formulario reactivo con validación completa</td><td>UserFormComponent</td></tr>
  <tr><td><strong>Editar usuario</strong></td><td>Mismo formulario, pre-relleno desde store</td><td>UserFormComponent</td></tr>
  <tr><td><strong>Eliminar usuario</strong></td><td>Diálogo de confirmación + optimistic delete</td><td>UserListComponent + ConfirmDialog</td></tr>
  <tr><td><strong>Toggle activo/inactivo</strong></td><td>Optimistic update + revert en error</td><td>UserListComponent / UserDetailComponent</td></tr>
  <tr><td><strong>Idioma (i18n)</strong></td><td>Español / Inglés, guardado en localStorage</td><td>LanguageService + ngx-translate</td></tr>
  <tr><td><strong>Modo oscuro</strong></td><td>Toggle en toolbar, guardado en localStorage</td><td>App component</td></tr>
  <tr><td><strong>Toasts / notificaciones</strong></td><td>Éxito / error / info con mat-snack-bar</td><td>ToastService</td></tr>
  <tr><td><strong>Skeleton loader</strong></td><td>UI durante carga de datos</td><td>SkeletonLoaderComponent</td></tr>
  <tr><td><strong>Estado vacío</strong></td><td>Mensaje cuando no hay resultados</td><td>EmptyStateComponent</td></tr>
  <tr><td><strong>Estado de error</strong></td><td>Mensaje + botón reintentar</td><td>ErrorStateComponent</td></tr>
  <tr><td><strong>Guard de existencia</strong></td><td>Verifica usuario antes de cargar detalle/edición</td><td>userExistsGuard</td></tr>
</table>

<h2 class="sec">1.3 Stack tecnológico</h2>
<table>
  <tr><th>Tecnología</th><th>Versión</th><th>Rol</th></tr>
  <tr><td>Angular</td><td>21.2.x</td><td>Framework principal SPA</td></tr>
  <tr><td>TypeScript</td><td>5.9.x</td><td>Lenguaje fuertemente tipado</td></tr>
  <tr><td>Angular Material</td><td>21.2.x</td><td>Componentes UI (Material Design 3)</td></tr>
  <tr><td>Angular CDK</td><td>21.2.x</td><td>Primitivas de accesibilidad y behavior</td></tr>
  <tr><td>RxJS</td><td>7.8.x</td><td>Programación reactiva / HTTP streams</td></tr>
  <tr><td>ngx-translate</td><td>17.x</td><td>Internacionalización (i18n)</td></tr>
  <tr><td>Vite (via Angular CLI)</td><td>21.2.x</td><td>Dev server y bundler</td></tr>
  <tr><td>Playwright</td><td>1.60.x</td><td>Tests E2E</td></tr>
  <tr><td>Storybook</td><td>10.x</td><td>Catálogo de componentes</td></tr>
  <tr><td>ESLint</td><td>10.x</td><td>Linting TypeScript + templates</td></tr>
  <tr><td>Prettier</td><td>3.x</td><td>Formateo de código</td></tr>
  <tr><td>Husky + lint-staged</td><td>9.x / 17.x</td><td>Pre-commit hooks</td></tr>
  <tr><td>DummyJSON API</td><td>—</td><td>Backend simulado (REST)</td></tr>
</table>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 2 — ARQUITECTURA
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">2. Arquitectura</h1>

<h2 class="sec">2.1 Patrón de capas</h2>
<p>
  La aplicación sigue una arquitectura <strong>Feature-Sliced</strong> con tres capas bien definidas:
</p>
<div class="arch-grid">
  <div class="arch-card">
    <h4>🌐 Core Layer (<code>src/app/core/</code>)</h4>
    <p>Infraestructura singleton: interceptores HTTP, servicios de log, idioma. Solo se instancian una vez en toda la app.</p>
  </div>
  <div class="arch-card">
    <h4>⚙️ Features Layer (<code>src/app/features/</code>)</h4>
    <p>Dominio de negocio agrupado por feature. Contiene modelos, servicios de API, store (estado), guards y componentes.</p>
  </div>
  <div class="arch-card">
    <h4>🔧 Shared Layer (<code>src/app/shared/</code>)</h4>
    <p>Componentes y servicios reutilizables entre features: skeleton, empty-state, error-state, toast.</p>
  </div>
  <div class="arch-card">
    <h4>📋 App Shell</h4>
    <p>Componente raíz (<code>App</code>) con toolbar, dark mode toggle, router-outlet. Configura los providers globales en <code>app.config.ts</code>.</p>
  </div>
</div>

<h2 class="sec">2.2 Estructura de directorios</h2>
<pre>
user-management-challenge/
├── public/
│   └── i18n/
│       ├── es.json          # Traducciones español
│       └── en.json          # Traducciones inglés
├── src/
│   ├── main.ts              # Punto de entrada (bootstrapApplication)
│   ├── styles.scss          # Estilos globales + Angular Material theme
│   ├── environments/
│   │   ├── environment.ts   # Dev: apiBaseUrl, enableLogging: true
│   │   └── environment.prod.ts  # Prod: enableLogging: false
│   └── app/
│       ├── app.ts           # Componente raíz (toolbar, router-outlet)
│       ├── app.html         # Template del shell
│       ├── app.scss         # Estilos del shell
│       ├── app.config.ts    # ApplicationConfig (providers)
│       ├── app.routes.ts    # Rutas raíz con lazy loading
│       ├── core/
│       │   ├── interceptors/
│       │   │   └── api.interceptor.ts
│       │   └── services/
│       │       ├── language.service.ts
│       │       └── logger.service.ts
│       ├── features/
│       │   └── users/
│       │       ├── users.routes.ts      # Sub-rutas del feature
│       │       ├── models/
│       │       │   └── user.model.ts    # Interfaces + mappers
│       │       ├── guards/
│       │       │   └── user-exists.guard.ts
│       │       ├── services/
│       │       │   ├── user-api.service.ts
│       │       │   └── user-store.service.ts
│       │       └── components/
│       │           ├── user-list/       # Listado paginado + filtros
│       │           ├── user-detail/     # Detalle del usuario
│       │           ├── user-form/       # Crear / editar
│       │           └── confirm-dialog/  # Diálogo de confirmación
│       └── shared/
│           ├── components/
│           │   ├── skeleton-loader/
│           │   ├── empty-state/
│           │   └── error-state/
│           └── services/
│               └── toast.service.ts
├── e2e/                     # Tests E2E Playwright
├── .storybook/              # Config Storybook
├── playwright.config.ts
├── eslint.config.js         # ESLint 10 flat config
├── .prettierrc
└── package.json
</pre>

<h2 class="sec">2.3 Flujo de datos</h2>
<p>El flujo completo desde la interacción del usuario hasta la actualización de la UI:</p>
<div class="flow">
  <div class="flow-box">Usuario interactúa</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">Componente</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">UserStoreService</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">UserApiService</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">HTTP Interceptor</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">DummyJSON API</div>
</div>
<div class="flow">
  <div class="flow-box">Respuesta API</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">mapDummyJsonUser()</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">Signals (WritableSignal)</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">Computed signals</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">Template re-render</div>
</div>

<div class="callout info">
  <strong>Signals como fuente de verdad:</strong> Todo el estado de la aplicación vive en señales
  (<code>WritableSignal</code>) dentro de <code>UserStoreService</code>. Los componentes solo leen señales
  públicas de solo lectura y llaman métodos de acción. Nunca mutann el estado directamente.
</div>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 3 — CONFIGURACIÓN
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">3. Configuración de la Aplicación</h1>

<h2 class="sec">3.1 Bootstrap (main.ts)</h2>
<p>
  Angular 21 usa <strong>bootstrapApplication</strong> (standalone API), sin <code>NgModule</code>:
</p>
<pre>
// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) =&gt; console.error(err));
</pre>
<p>No hay <code>AppModule</code>. Todo el árbol de dependencias parte de <code>appConfig</code>.</p>

<h2 class="sec">3.2 App Config (providers)</h2>
<p>
  <code>app.config.ts</code> registra todos los providers globales usando las funciones
  <strong>provide*</strong> del nuevo API standalone de Angular:
</p>
<pre>
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),          // Captura errores globales
    provideRouter(routes,                           // Router con:
      withComponentInputBinding(),                  //  ↳ binding automático params → @Input
      withViewTransitions()                         //  ↳ View Transitions API (animaciones nativas)
    ),
    provideHttpClient(withInterceptors([apiInterceptor])),  // HttpClient + interceptor
    provideAnimationsAsync(),                       // Animaciones Material (lazy)
    ...provideTranslateService({                    // ngx-translate v17 standalone
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,          // Loader manual: GET /i18n/{lang}.json
        deps: [HttpClient],
      },
      fallbackLang: 'es',
    }),
    {
      provide: APP_INITIALIZER,                     // Precarga traducciones ANTES del primer render
      useFactory: initTranslations,
      deps: [TranslateService],
      multi: true,
    },
  ],
};
</pre>

<div class="callout tip">
  <strong>APP_INITIALIZER:</strong> Garantiza que las traducciones estén cargadas <em>antes</em> de
  que cualquier componente se renderice. Sin esto, los pipes <code>| translate</code> mostrarían
  las claves crudas (ej. <code>USERS.TITLE</code>) durante el primer frame.
</div>

<h2 class="sec">3.3 Environments</h2>
<table>
  <tr><th>Variable</th><th>Development</th><th>Production</th></tr>
  <tr><td><code>production</code></td><td>false</td><td>true</td></tr>
  <tr><td><code>apiBaseUrl</code></td><td>https://dummyjson.com</td><td>https://dummyjson.com</td></tr>
  <tr><td><code>enableLogging</code></td><td>true</td><td>false</td></tr>
</table>
<p>
  El <code>LoggerService</code> lee <code>enableLogging</code>. En producción los logs de debug e info
  se suprimen. Los logs de error siempre se muestran.
</p>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 4 — CAPA CORE
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">4. Capa Core</h1>

<h2 class="sec">4.1 HTTP Interceptor (apiInterceptor)</h2>
<p>
  <code>src/app/core/interceptors/api.interceptor.ts</code> es un <strong>functional interceptor</strong>
  (nuevo API de Angular, sin clase) que actúa como middleware para todas las peticiones HTTP:
</p>
<pre>
const PASSTHROUGH_PREFIXES = ['/i18n/', '/assets/'];

export const apiInterceptor: HttpInterceptorFn = (req, next) =&gt; {
  const logger = inject(LoggerService);

  // 1. Añadir base URL solo a rutas de API (no a assets estáticos ni i18n)
  const isPassthrough = req.url.startsWith('http') ||
    PASSTHROUGH_PREFIXES.some(p =&gt; req.url.startsWith(p));
  let apiReq = isPassthrough
    ? req
    : req.clone({ url: \`\${environment.apiBaseUrl}\${req.url}\` });

  logger.debug(\`HTTP \${apiReq.method} \${apiReq.url}\`);

  // 2. Manejo centralizado de errores HTTP
  return next(apiReq).pipe(
    catchError((error: HttpErrorResponse) =&gt; {
      logger.error('HTTP Error', { url: error.url, status: error.status });
      return throwError(() =&gt; new Error(toUserMessage(error)));
    }),
  );
};
</pre>

<h4>Responsabilidades del interceptor:</h4>
<ul>
  <li><strong>Prepend base URL:</strong> Convierte <code>/users</code> → <code>https://dummyjson.com/users</code></li>
  <li><strong>Passthrough:</strong> URLs absolutas (<code>https://...</code>), <code>/i18n/</code> y <code>/assets/</code> se dejan intactas</li>
  <li><strong>Logging:</strong> Registra cada petición vía <code>LoggerService</code></li>
  <li><strong>Error centralizado:</strong> Mapea códigos HTTP a mensajes legibles en español</li>
</ul>

<table>
  <tr><th>Status</th><th>Mensaje al usuario</th></tr>
  <tr><td>0 (red)</td><td>Error de red. Verifica tu conexión.</td></tr>
  <tr><td>400</td><td>Solicitud inválida.</td></tr>
  <tr><td>401</td><td>No estás autorizado.</td></tr>
  <tr><td>403</td><td>Acceso denegado.</td></tr>
  <tr><td>404</td><td>Recurso no encontrado.</td></tr>
  <tr><td>5xx</td><td>Error del servidor. Inténtalo de nuevo más tarde.</td></tr>
</table>

<div class="callout warn">
  <strong>¿Por qué PASSTHROUGH_PREFIXES?</strong> Sin esta lista, el interceptor añadiría
  <code>https://dummyjson.com</code> a las peticiones de traducción, resultando en
  <code>https://dummyjson.com/i18n/es.json</code> → 404. Este fue un bug real encontrado
  y corregido durante el desarrollo.
</div>

<h2 class="sec">4.2 LoggerService</h2>
<p>
  Wrapper alrededor de <code>console.*</code> que respeta el flag <code>environment.enableLogging</code>:
</p>
<pre>
@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly enabled = environment.enableLogging;

  log(message, ...args)   { if (this.enabled) console.log('[LOG]', message, ...args); }
  info(message, ...args)  { if (this.enabled) console.info('[INFO]', message, ...args); }
  warn(message, ...args)  { if (this.enabled) console.warn('[WARN]', message, ...args); }
  error(message, ...args) { console.error('[ERROR]', message, ...args); }  // siempre
  debug(message, ...args) { if (this.enabled &amp;&amp; !environment.production) console.debug('[DEBUG]', message, ...args); }
}
</pre>

<h2 class="sec">4.3 LanguageService</h2>
<p>Gestiona el idioma activo con un Signal y persiste la preferencia en <code>localStorage</code>:</p>
<pre>
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  readonly currentLang = signal&lt;Lang&gt;('es');    // Signal reactivo

  constructor() {
    // APP_INITIALIZER ya cargó el idioma; solo sincronizamos el signal
    const saved = localStorage.getItem('lang') as Lang | null;
    this.currentLang.set(saved === 'en' ? 'en' : 'es');
  }

  toggle(): void {
    const next: Lang = this.currentLang() === 'es' ? 'en' : 'es';
    this.currentLang.set(next);
    this.translate.use(next);
    localStorage.setItem('lang', next);
  }
}
</pre>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 5 — MODELOS
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">5. Modelos de Datos</h1>

<h2 class="sec">5.1 Interfaz User</h2>
<p>El modelo interno de usuario usado en toda la aplicación:</p>
<pre>
export type UserRole = 'admin' | 'user' | 'guest';

export interface User {
  id:         number;     // Positivo = DummyJSON | Negativo = creado localmente
  username:   string;
  email:      string;
  first_name: string;
  last_name:  string;
  role:       UserRole;
  created_at: string;     // ISO 8601 (derivado del ID en DummyJSON)
  updated_at: string;     // ISO 8601
  active:     boolean;    // DummyJSON no tiene este campo, default true
  image?:     string;     // URL del avatar
}
</pre>

<h2 class="sec">5.2 DTOs y mappers</h2>
<p>
  DummyJSON usa nombres en <code>camelCase</code> (<code>firstName</code>, <code>lastName</code>)
  mientras que nuestra app usa <code>snake_case</code>. El mapper realiza la transformación:
</p>
<pre>
// DTOs para crear / actualizar
export interface CreateUserDto { username, email, first_name, last_name, role, active }
export type UpdateUserDto = Partial&lt;CreateUserDto&gt;;

// Mapper DummyJSON → User interno
export function mapDummyJsonUser(dto: DummyJsonUser): User {
  const role = normalizeRole(dto.role);   // 'moderator' → 'guest', etc.
  const base = new Date('2023-01-01');
  base.setDate(base.getDate() + dto.id);  // Fecha derivada del ID (estable)
  return {
    id: dto.id,
    username: dto.username,
    email: dto.email,
    first_name: dto.firstName,           // camelCase → snake_case
    last_name: dto.lastName,
    role,
    created_at: base.toISOString(),
    updated_at: new Date().toISOString(),
    active: true,                         // Default (DummyJSON no lo tiene)
    image: dto.image,
  };
}
</pre>

<div class="callout info">
  <strong>IDs negativos:</strong> Los usuarios creados localmente reciben IDs negativos
  (<code>-1</code>, <code>-2</code>, …) generados por un contador global. Esto los distingue
  de los usuarios de DummyJSON y evita colisiones. El guard <code>userExistsGuard</code>
  los reconoce y los permite pasar sin llamar a la API.
</div>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 6 — SERVICIOS
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">6. Capa de Servicios Feature</h1>

<h2 class="sec">6.1 UserApiService</h2>
<p>
  Capa de acceso a datos pura. Solo sabe hablar con la API REST; no conoce el estado de la app.
  Todos los métodos devuelven <code>Observable</code>.
</p>
<table>
  <tr><th>Método</th><th>Endpoint</th><th>Descripción</th></tr>
  <tr><td><code>getUsers(params)</code></td><td>GET /users?limit=&amp;skip=</td><td>Lista paginada</td></tr>
  <tr><td><code>searchUsers(q, params)</code></td><td>GET /users/search?q=</td><td>Búsqueda por texto</td></tr>
  <tr><td><code>getUsersByRole(role, params)</code></td><td>GET /users/filter?key=role&amp;value=</td><td>Filtro por rol</td></tr>
  <tr><td><code>getUserById(id)</code></td><td>GET /users/:id</td><td>Detalle individual</td></tr>
  <tr><td><code>createUser(dto)</code></td><td>POST /users/add</td><td>Crear (simulado)</td></tr>
  <tr><td><code>updateUser(id, dto)</code></td><td>PUT /users/:id</td><td>Actualizar (simulado)</td></tr>
  <tr><td><code>deleteUser(id)</code></td><td>DELETE /users/:id</td><td>Eliminar (simulado)</td></tr>
</table>
<p>
  Cada método aplica un <code>tap()</code> para loggear la respuesta, y un <code>map()</code>
  para transformar el DTO de DummyJSON al modelo interno. El interceptor añade la base URL y
  maneja los errores HTTP.
</p>
<pre>
getUsers(params: GetUsersParams): Observable&lt;PaginatedResponse&lt;User&gt;&gt; {
  const httpParams = new HttpParams()
    .set('limit', params.limit)
    .set('skip', params.skip);
  return this.http.get&lt;DummyJsonUsersResponse&gt;('/users', { params: httpParams }).pipe(
    tap(r =&gt; this.logger.debug('getUsers', { total: r.total })),
    map(r =&gt; ({
      data:  r.users.map(mapDummyJsonUser),
      total: r.total,
      skip:  r.skip,
      limit: r.limit,
    })),
  );
}
</pre>

<h2 class="sec">6.2 UserStoreService — State Management con Signals</h2>
<p>
  El corazón de la aplicación. Gestiona <strong>todo el estado de usuarios</strong> usando Angular Signals.
  Sigue el patrón <strong>Command-Query Separation</strong>: las señales son inmutables desde fuera;
  los métodos de acción son los únicos que las modifican.
</p>

<h3 class="sub">Estado privado (WritableSignals)</h3>
<table class="signal-table">
  <tr><th>Signal</th><th>Tipo</th><th>Descripción</th></tr>
  <tr><td><code>_users</code></td><td><code>User[]</code></td><td>Lista de usuarios de la página actual</td></tr>
  <tr><td><code>_loading</code></td><td><code>boolean</code></td><td>Indicador de carga</td></tr>
  <tr><td><code>_error</code></td><td><code>string | null</code></td><td>Mensaje de error actual</td></tr>
  <tr><td><code>_total</code></td><td><code>number</code></td><td>Total de usuarios (para paginación)</td></tr>
  <tr><td><code>_page</code></td><td><code>number</code></td><td>Página actual (0-indexed)</td></tr>
  <tr><td><code>_pageSize</code></td><td><code>number</code></td><td>Elementos por página (default: 10)</td></tr>
  <tr><td><code>_search</code></td><td><code>string</code></td><td>Texto de búsqueda activo</td></tr>
  <tr><td><code>_roleFilter</code></td><td><code>UserRole | ''</code></td><td>Filtro de rol activo</td></tr>
  <tr><td><code>_activeFilter</code></td><td><code>boolean | null</code></td><td>Filtro de estado activo</td></tr>
  <tr><td><code>_selectedUser</code></td><td><code>User | null</code></td><td>Usuario seleccionado (detalle/edición)</td></tr>
  <tr><td><code>_localCreated</code></td><td><code>User[]</code></td><td>Usuarios creados localmente (no persistidos)</td></tr>
  <tr><td><code>_localUpdated</code></td><td><code>Map&lt;number, User&gt;</code></td><td>Overrides locales de usuarios editados</td></tr>
  <tr><td><code>_localDeleted</code></td><td><code>Set&lt;number&gt;</code></td><td>IDs de usuarios eliminados localmente</td></tr>
</table>

<h3 class="sub">Estado público (read-only) y computed signals</h3>
<pre>
// Read-only (expuestos al exterior)
readonly users         = this._users.asReadonly();
readonly loading       = this._loading.asReadonly();
readonly total         = this._total.asReadonly();
readonly selectedUser  = this._selectedUser.asReadonly();
// ...

// Señales derivadas (computed)
readonly isEmpty  = computed(() =&gt; !this._loading() &amp;&amp; this._users().length === 0 &amp;&amp; !this._error());
readonly hasError = computed(() =&gt; !this._loading() &amp;&amp; this._error() !== null);
</pre>

<h3 class="sub">Método loadUsers — lógica de selección de endpoint</h3>
<pre>
loadUsers(): void {
  this._loading.set(true);
  this._error.set(null);

  const params = { limit: this._pageSize(), skip: this._page() * this._pageSize() };

  // Selecciona el endpoint según los filtros activos
  const source$ = this._search()
    ? this.userApi.searchUsers(this._search(), params)
    : this._roleFilter()
      ? this.userApi.getUsersByRole(this._roleFilter(), params)
      : this.userApi.getUsers(params);

  source$.pipe(
    catchError(err =&gt; {
      this._error.set(err.message);
      return EMPTY;
    }),
    finalize(() =&gt; this._loading.set(false)),
  ).subscribe(response =&gt; {
    this.applyResponseToState(response);
  });
}
</pre>

<h3 class="sub">applyResponseToState — fusión con cambios locales</h3>
<p>
  Cada vez que llega una respuesta de la API, se fusiona con el estado local para que los
  cambios no persistidos (crear/editar/eliminar) sobrevivan a las recargas:
</p>
<pre>
private applyResponseToState(response: PaginatedResponse&lt;User&gt;): void {
  const deleted = this._localDeleted();   // Set&lt;number&gt;
  const updates = this._localUpdated();   // Map&lt;number, User&gt;

  let users = response.data
    .filter(u =&gt; !deleted.has(u.id))       // Excluir eliminados
    .map(u =&gt; updates.get(u.id) ?? u);     // Aplicar overrides locales

  // Añadir creados localmente solo en pág. 0 sin filtros
  if (this._page() === 0 &amp;&amp; !this._search() &amp;&amp; !this._roleFilter()) {
    users = [...this._localCreated(), ...users];
  }

  // Filtro de activo/inactivo (local, no disponible en la API)
  const activeFilter = this._activeFilter();
  if (activeFilter !== null) {
    users = users.filter(u =&gt; u.active === activeFilter);
  }

  this._users.set(users);
  this._total.set(response.total + this._localCreated().length - deleted.size);
}
</pre>

<h2 class="sec">6.3 ToastService</h2>
<p>Wrapper de <code>MatSnackBar</code> con 3 niveles de notificación:</p>
<pre>
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string): void { this.show(message, 'success-snackbar', 3000); }
  error(message: string):   void { this.show(message, 'error-snackbar',   5000); }
  info(message: string):    void { this.show(message, 'info-snackbar',    4000); }

  private show(message: string, panelClass: string, duration: number): void {
    this.snackBar.open(message, this.translate.instant('TOAST.DISMISS'), {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [panelClass],
    });
  }
}
</pre>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 7 — ROUTING Y GUARDS
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">7. Routing y Guards</h1>

<h2 class="sec">7.1 Rutas raíz (app.routes.ts)</h2>
<pre>
export const routes: Routes = [
  { path: '',      redirectTo: 'users', pathMatch: 'full' },
  {
    path: 'users',
    loadChildren: () =&gt;           // Lazy loading del feature completo
      import('./features/users/users.routes').then(m =&gt; m.usersRoutes),
  },
  { path: '**', redirectTo: 'users' },  // Fallback
];
</pre>
<p>
  Se usa <code>loadChildren</code> (en vez de <code>loadComponent</code>) para cargar todo el
  sub-árbol de rutas del feature <code>users</code> como un chunk separado.
</p>

<h2 class="sec">7.2 Rutas del feature users (users.routes.ts)</h2>
<table>
  <tr><th>Path</th><th>Componente</th><th>Guard</th><th>Descripción</th></tr>
  <tr><td><code>/users</code></td><td>UserListComponent</td><td>—</td><td>Lista paginada con filtros</td></tr>
  <tr><td><code>/users/new</code></td><td>UserFormComponent</td><td>—</td><td>Formulario de creación</td></tr>
  <tr><td><code>/users/:id</code></td><td>UserDetailComponent</td><td>userExistsGuard</td><td>Detalle del usuario</td></tr>
  <tr><td><code>/users/:id/edit</code></td><td>UserFormComponent</td><td>userExistsGuard</td><td>Formulario de edición</td></tr>
</table>
<p>
  Todas las rutas usan <code>loadComponent</code> — <strong>code splitting por componente</strong>.
  Angular CLI genera un chunk JS separado para cada componente lazy. Esto reduce el bundle inicial.
</p>
<p>
  Se activan dos features del router: <code>withComponentInputBinding()</code> (parámetros de ruta
  como <code>@Input</code>) y <code>withViewTransitions()</code> (animaciones nativas con View Transitions API).
</p>

<h2 class="sec">7.3 userExistsGuard</h2>
<p>
  Guard funcional (<code>CanActivateFn</code>) que verifica que el usuario existe antes de
  renderizar el detalle o el formulario de edición:
</p>
<pre>
export const userExistsGuard: CanActivateFn = (route) =&gt; {
  const router   = inject(Router);
  const userApi  = inject(UserApiService);
  const id       = Number(route.paramMap.get('id'));

  if (!id || isNaN(id)) {
    router.navigate(['/users']);
    return false;
  }

  // Usuarios con ID negativo = creados localmente, siempre existen
  if (id &lt; 0) return true;

  // Verificar con la API
  return userApi.getUserById(id).pipe(
    map(() =&gt; true),
    catchError(() =&gt; {
      router.navigate(['/users']);
      return EMPTY;           // Navegación cancelada silenciosamente
    }),
  );
};
</pre>
<p>
  El guard devuelve un <code>Observable&lt;boolean&gt;</code>. Angular Router espera a que el
  observable emita antes de activar la ruta. Si la API devuelve error (404, red, etc.),
  el guard redirige a <code>/users</code>.
</p>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 8 — COMPONENTES
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">8. Componentes</h1>

<h2 class="sec">8.1 App (shell)</h2>
<p>
  Componente raíz que renderiza la toolbar global y el <code>&lt;router-outlet&gt;</code>.
  Gestiona el modo oscuro añadiendo/quitando la clase <code>dark-theme</code> en <code>document.body</code>:
</p>
<pre>
export class App implements OnInit {
  private readonly renderer = inject(Renderer2);  // Para manipular el DOM sin romper SSR
  readonly langService = inject(LanguageService);
  readonly isDarkMode  = signal(false);           // Signal local del componente

  ngOnInit(): void {
    const saved = localStorage.getItem('darkMode');
    if (saved === 'true') this.enableDark();
  }

  toggleDarkMode(): void {
    this.isDarkMode() ? this.disableDark() : this.enableDark();
  }

  private enableDark(): void {
    this.isDarkMode.set(true);
    this.renderer.addClass(document.body, 'dark-theme');   // Activa CSS del tema oscuro
    localStorage.setItem('darkMode', 'true');
  }
}
</pre>

<h2 class="sec">8.2 UserListComponent</h2>
<p>El componente más complejo. Combina múltiples responsabilidades de presentación:</p>
<ul>
  <li><strong>Tabla</strong> con <code>mat-table</code>, columnas: avatar, nombre, usuario, correo, rol, estado, acciones</li>
  <li><strong>Filtros reactivos</strong>: <code>FormControl</code> con <code>debounceTime(400)</code> para búsqueda</li>
  <li><strong>Paginación</strong>: <code>mat-paginator</code> sincronizado con el store</li>
  <li><strong>Menú de acciones</strong>: <code>mat-menu</code> con opciones toggle/delete</li>
  <li><strong>Diálogos de confirmación</strong>: antes de acciones destructivas</li>
</ul>

<pre>
// Búsqueda con debounce
ngOnInit(): void {
  this.store.loadUsers();

  this.searchControl.valueChanges.pipe(
    debounceTime(400),          // Espera 400ms tras el último keystroke
    distinctUntilChanged(),     // Solo dispara si el valor cambió
    takeUntil(this.destroy$),   // Cancela al destruir el componente
  ).subscribe(query =&gt; this.store.setSearch(query));
}
</pre>

<h3 class="sub">Estados de la tabla</h3>
<table>
  <tr><th>Estado</th><th>Condición</th><th>Componente mostrado</th></tr>
  <tr><td>Cargando</td><td><code>store.loading()</code></td><td>SkeletonLoaderComponent (5 filas)</td></tr>
  <tr><td>Error</td><td><code>store.hasError()</code></td><td>ErrorStateComponent + botón reintentar</td></tr>
  <tr><td>Vacío</td><td><code>store.isEmpty()</code></td><td>EmptyStateComponent con mensaje contextual</td></tr>
  <tr><td>Con datos</td><td>en cualquier otro caso</td><td>mat-table + mat-paginator</td></tr>
</table>

<h2 class="sec">8.3 UserDetailComponent</h2>
<p>Muestra el perfil completo del usuario seleccionado:</p>
<ul>
  <li>Avatar (imagen o iniciales si no hay imagen)</li>
  <li>Nombre completo, username con @, chip de rol y estado</li>
  <li><code>&lt;dl&gt;</code> con campos: ID, email, fechas (creación / actualización)</li>
  <li>Botones: Editar usuario, Volver, Desactivar/Activar, Eliminar</li>
</ul>
<pre>
ngOnInit(): void {
  const id = Number(this.route.snapshot.paramMap.get('id'));
  this.store.loadUserById(id);   // Carga el usuario (o lo busca localmente si id &lt; 0)
}

ngOnDestroy(): void {
  this.store.clearSelectedUser();  // Limpia el estado al salir
}
</pre>

<h2 class="sec">8.4 UserFormComponent</h2>
<p>
  Componente dual: actúa como formulario de <strong>creación</strong> o <strong>edición</strong>
  según si hay un parámetro <code>:id</code> en la ruta. Lo detecta en <code>ngOnInit</code>:
</p>
<pre>
ngOnInit(): void {
  const idParam = this.route.snapshot.paramMap.get('id');
  if (idParam) {
    this.isEditMode = true;
    this.userId = Number(idParam);
    this.store.loadUserById(this.userId);
    setTimeout(() =&gt; this.patchFormFromStore(), 0);  // Espera un tick Angular
  }
}
</pre>

<h3 class="sub">Estructura del formulario reactivo</h3>
<table>
  <tr><th>Campo</th><th>Validadores</th><th>Error personalizado</th></tr>
  <tr><td>first_name</td><td>required, maxLength(50)</td><td>—</td></tr>
  <tr><td>last_name</td><td>required, maxLength(50)</td><td>—</td></tr>
  <tr><td>username</td><td>required, minLength(3), maxLength(30), noSpaces</td><td><code>noSpaces</code> — no permite espacios</td></tr>
  <tr><td>email</td><td>required, email, maxLength(100)</td><td>—</td></tr>
  <tr><td>role</td><td>required, validRole</td><td><code>invalidRole</code> — debe ser admin/user/guest</td></tr>
  <tr><td>active</td><td>—</td><td>Toggle (default: true)</td></tr>
</table>

<div class="callout code">
  <strong>Validadores personalizados:</strong>
  <code>noSpaces</code> — retorna <code>{ noSpaces: true }</code> si el valor contiene espacios.
  <code>validRole</code> — retorna <code>{ invalidRole: true }</code> si el rol no es válido.
  Ambos son funciones puras que reciben un <code>AbstractControl</code>.
</div>

<h2 class="sec">8.5 ConfirmDialogComponent</h2>
<p>
  Diálogo de confirmación genérico, reutilizable para cualquier acción destructiva. Recibe sus
  datos vía <code>MAT_DIALOG_DATA</code>:
</p>
<pre>
export interface ConfirmDialogData {
  title:          string;    // Título del diálogo
  message:        string;    // Mensaje descriptivo
  confirmLabel?:  string;    // Texto botón confirmar (default: 'Confirmar')
  cancelLabel?:   string;    // Texto botón cancelar (default: 'Cancelar')
  danger?:        boolean;   // Si true: botón rojo + icono warning
}

export class ConfirmDialogComponent {
  readonly data = inject&lt;ConfirmDialogData&gt;(MAT_DIALOG_DATA);
  // El diálogo cierra con true (confirmar) o false (cancelar) vía mat-dialog-close
}
</pre>
<p>
  Se abre con <code>MatDialog.open()</code> y el resultado se obtiene con <code>.afterClosed()</code>.
  Si el usuario confirma, se ejecuta la acción (toggle/delete); si cancela, se ignora.
</p>

<h2 class="sec">8.6 Componentes Shared</h2>
<div class="arch-grid">
  <div class="arch-card">
    <h4>SkeletonLoaderComponent</h4>
    <p>Muestra filas animadas durante la carga. Acepta <code>rowCount</code> (default: 5) y <code>showActions</code>. Usa CSS animation <code>shimmer</code>.</p>
  </div>
  <div class="arch-card">
    <h4>EmptyStateComponent</h4>
    <p>Estado vacío configurable: <code>icon</code>, <code>title</code>, <code>message</code>, <code>actionLabel</code>. Emite <code>(action)</code> al hacer click en el botón.</p>
  </div>
  <div class="arch-card">
    <h4>ErrorStateComponent</h4>
    <p>Estado de error con icono, mensaje y botón "Reintentar". Emite <code>(retry)</code> al hacer click. Usa role="alert" para accesibilidad.</p>
  </div>
  <div class="arch-card">
    <h4>ToastService</h4>
    <p>No es un componente visual sino un servicio. Usa mat-snack-bar con 3 niveles: success (3s), error (5s), info (4s).</p>
  </div>
</div>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 9 — I18N
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">9. Internacionalización (i18n)</h1>

<h2 class="sec">9.1 ngx-translate setup</h2>
<p>
  Se usa <strong>ngx-translate v17</strong> con el nuevo API standalone (<code>provideTranslateService</code>),
  sin <code>TranslateModule.forRoot()</code> (deprecado). El loader es un objeto literal simple
  que hace GET a los archivos JSON de traducción:
</p>
<pre>
// Loader manual — evita conflictos de DI con provideTranslateHttpLoader
function createTranslateLoader(http: HttpClient): TranslateLoader {
  return {
    getTranslation: (lang: string) =&gt; http.get&lt;TranslationObject&gt;(\`/i18n/\${lang}.json\`),
  };
}

// APP_INITIALIZER para cargar el idioma antes del primer render
function initTranslations(translate: TranslateService): () =&gt; Promise&lt;void&gt; {
  return () =&gt; {
    const saved = localStorage.getItem('lang');
    const lang = saved === 'en' ? 'en' : 'es';
    return translate.use(lang).toPromise().then(() =&gt; undefined);
  };
}
</pre>
<p>
  Los archivos de traducción se sirven como estáticos desde <code>public/i18n/</code>.
  El interceptor HTTP los deja pasar (prefix <code>/i18n/</code> en <code>PASSTHROUGH_PREFIXES</code>).
</p>

<h2 class="sec">9.2 Estructura de traducciones</h2>
<p>Las claves siguen una jerarquía por dominio:</p>
<table>
  <tr><th>Namespace</th><th>Contenido</th></tr>
  <tr><td>NAV.*</td><td>Labels de la toolbar (idioma, modo oscuro)</td></tr>
  <tr><td>USERS.*</td><td>Labels de la lista, columnas, filtros, acciones</td></tr>
  <tr><td>ROLES.*</td><td>Nombres de roles (Administrador, Usuario, Invitado)</td></tr>
  <tr><td>USER_DETAIL.*</td><td>Labels del componente de detalle</td></tr>
  <tr><td>FORM.*</td><td>Labels y errores del formulario</td></tr>
  <tr><td>DIALOG.*</td><td>Textos del diálogo de confirmación</td></tr>
  <tr><td>TOAST.*</td><td>Mensajes de notificación (éxito/error)</td></tr>
  <tr><td>ERROR.*</td><td>Mensajes de error de la app y HTTP</td></tr>
</table>
<p>Uso en templates: <code>{{ 'USERS.TITLE' | translate }}</code></p>
<p>Uso en TypeScript: <code>this.translate.instant('TOAST.DELETED')</code></p>
<p>Con interpolación: <code>{{ 'TOAST.UPDATED' | translate: { name: 'Ana' } }}</code></p>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 10 — THEMING
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">10. Theming y Dark Mode</h1>

<h2 class="sec">10.1 Angular Material theming (M3)</h2>
<p>
  Se usa la API SCSS de Angular Material con <strong>Material Design 3</strong>:
</p>
<pre>
// src/styles.scss
@use '@angular/material' as mat;

$light-theme: mat.define-theme((
  color: (
    theme-type: light,
    primary:   mat.$azure-palette,   // Azul Material
    tertiary:  mat.$rose-palette,    // Rosa para acentos
  ),
  typography: ( brand-family: 'Roboto, sans-serif' ),
  density:    ( scale: 0 ),
));

$dark-theme: mat.define-theme((
  color: ( theme-type: dark, primary: mat.$azure-palette, tertiary: mat.$rose-palette ),
));

:root {
  @include mat.core();
  @include mat.all-component-themes($light-theme);   // Tema claro por defecto
}

.dark-theme {
  @include mat.all-component-themes($dark-theme);    // Sobrescribe cuando .dark-theme está en body
}
</pre>

<h2 class="sec">10.2 CSS Custom Properties por tema</h2>
<p>
  Además del tema de Material, se definen tokens propios para uso en estilos de componentes:
</p>
<table>
  <tr><th>Token</th><th>Claro</th><th>Oscuro</th></tr>
  <tr><td><code>--app-text-primary</code></td><td>rgba(0,0,0,0.87)</td><td>rgba(255,255,255,0.87)</td></tr>
  <tr><td><code>--app-surface</code></td><td>#ffffff</td><td>superficie dark de Material</td></tr>
  <tr><td><code>--chip-admin-bg</code></td><td>#e3f2fd (azul claro)</td><td>#0d47a1 (azul oscuro)</td></tr>
  <tr><td><code>--chip-active-bg</code></td><td>#e8f5e9 (verde claro)</td><td>#1b5e20 (verde oscuro)</td></tr>
</table>
<p>
  El toggle de dark mode añade la clase <code>dark-theme</code> a <code>document.body</code> vía
  <code>Renderer2</code>, activando tanto el tema de Material como las custom properties.
</p>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 11 — OPTIMISTIC UPDATES
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">11. Optimistic Updates</h1>

<h2 class="sec">11.1 Patrón snapshot-revert</h2>
<p>
  Las acciones rápidas (<code>toggleActive</code>, <code>deleteUser</code>) aplican el cambio
  <strong>inmediatamente en la UI</strong> antes de esperar la respuesta de la API. Si la API
  falla, se revierte el estado al snapshot previo:
</p>
<div class="flow">
  <div class="flow-box">1. Snapshot</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">2. Aplica cambio en signals</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">3. Llama API</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">4a. Éxito: confirmar</div>
</div>
<div class="flow" style="padding-left:240px">
  <div class="flow-box" style="background:#c62828">4b. Error: restaurar snapshot</div>
  <span class="flow-arrow">→</span>
  <div class="flow-box">Toast de error</div>
</div>

<h2 class="sec">11.2 deleteUser — implementación</h2>
<pre>
deleteUser(id: number, onSuccess?: () =&gt; void): void {
  // 1. Snapshot de todos los signals afectados
  const prevUsers        = this._users();
  const prevLocalCreated = this._localCreated();
  const prevLocalDeleted = this._localDeleted();
  const prevTotal        = this._total();
  const prevSelected     = this._selectedUser();

  // 2. Aplicar eliminación optimista en la UI
  this._localDeleted.update(s =&gt; new Set([...s, id]));
  this._localCreated.update(list =&gt; list.filter(u =&gt; u.id !== id));
  this._users.update(list =&gt; list.filter(u =&gt; u.id !== id));
  this._total.update(t =&gt; Math.max(0, t - 1));
  if (this._selectedUser()?.id === id) this._selectedUser.set(null);

  // 3. Llamada API
  this.userApi.deleteUser(id).pipe(
    catchError(err =&gt; {
      // 4b. Revertir al estado previo
      this._users.set(prevUsers);
      this._localCreated.set(prevLocalCreated);
      this._localDeleted.set(prevLocalDeleted);
      this._total.set(prevTotal);
      this._selectedUser.set(prevSelected);
      this.toast.error(err.message);
      return EMPTY;
    }),
  ).subscribe(() =&gt; { onSuccess?.(); });  // 4a. Éxito (API confirmó)
}
</pre>

<div class="callout tip">
  <strong>¿Por qué optimistic updates?</strong> La API de DummyJSON responde en ~200-500ms.
  Sin optimistic updates, el usuario ve un loading spinner y la fila desaparece con retraso.
  Con optimistic updates, la acción se refleja instantáneamente, dando sensación de app nativa.
</div>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 12 — TESTING
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">12. Testing E2E con Playwright</h1>

<h2 class="sec">12.1 Configuración (playwright.config.ts)</h2>
<pre>
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',  // Warmup de rutas antes de los tests
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'ng serve --port 4200',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
</pre>
<p>
  <code>globalSetup</code> visita todas las rutas con un browser headless antes de ejecutar los tests,
  forzando a Vite a optimizar todos los deps y evitando errores de "Outdated Optimize Dep".
</p>

<h2 class="sec">12.2 Estructura de tests</h2>
<table>
  <tr><th>Archivo</th><th>Tests</th><th>Escenarios cubiertos</th></tr>
  <tr>
    <td>user-list.spec.ts</td><td>6</td>
    <td>Título, filas, búsqueda (waitForResponse), limpiar filtros, navegación al detalle, paginación</td>
  </tr>
  <tr>
    <td>user-detail.spec.ts</td><td>5</td>
    <td>Datos del usuario, campos, navegación a edición, botón volver, diálogo toggle</td>
  </tr>
  <tr>
    <td>user-form.spec.ts</td><td>8</td>
    <td>Título crear/editar, errores validación, error email, crear exitoso, cancelar, pre-relleno, guardar cambios</td>
  </tr>
</table>

<h3 class="sub">Estrategias de espera</h3>
<ul>
  <li><code>waitForSelector('table.users-table')</code> — espera la tabla antes de interactuar</li>
  <li><code>waitForResponse(res =&gt; res.url().includes('search'))</code> — espera la respuesta real de la API tras buscar</li>
  <li><code>page.waitForURL(/\/users\/\d+/)</code> — espera la navegación SPA</li>
  <li><code>expect(locator).toBeVisible()</code> — aserción automática con retry</li>
</ul>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 13 — STORYBOOK
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">13. Storybook</h1>

<h2 class="sec">13.1 Setup y stories</h2>
<p>
  Storybook 10 para Angular está configurado en <code>.storybook/</code>. El archivo
  <code>preview.ts</code> usa <code>applicationConfig</code> para proveer todos los
  providers necesarios (animaciones, HTTP, translate) sin depender del dev server:
</p>
<pre>
// .storybook/preview.ts
const preview: Preview = {
  decorators: [
    applicationConfig({
      providers: [
        provideAnimationsAsync(),
        provideHttpClient(),
        provideTranslateService({
          loader: { provide: TranslateLoader, useClass: InlineLoader },
        }),
      ],
    }),
  ],
};
</pre>
<p>
  Las traducciones en Storybook usan un <code>InlineLoader</code> con las claves hardcodeadas,
  para que las stories funcionen sin dev server.
</p>

<h3 class="sub">Stories disponibles</h3>
<table>
  <tr><th>Componente</th><th>Stories</th></tr>
  <tr><td>SkeletonLoaderComponent</td><td>Default, ManyRows, WithoutActions, SingleRow</td></tr>
  <tr><td>EmptyStateComponent</td><td>Default, WithAction, CustomIcon, NoUsers</td></tr>
  <tr><td>ErrorStateComponent</td><td>Default, NetworkError, NotFound, ServerError</td></tr>
  <tr><td>ConfirmDialogComponent</td><td>DangerDialog, SafeDialog, DeleteDialog, ActivateDialog</td></tr>
</table>

<!-- ════════════════════════════════════════════════════════════════
     CAPÍTULO 14 — TOOLING
════════════════════════════════════════════════════════════════ -->
<div class="page-break"></div>
<h1 class="ch">14. Tooling</h1>

<h2 class="sec">14.1 ESLint 10 (flat config)</h2>
<p>
  Se usa ESLint 10 con el nuevo formato <strong>flat config</strong> (<code>eslint.config.js</code>).
  Incluye:
</p>
<ul>
  <li><strong>@angular-eslint</strong>: reglas específicas de Angular (v21), incluyendo <code>prefer-inject</code>
    que obliga a usar <code>inject()</code> en vez de constructor injection</li>
  <li><strong>@typescript-eslint</strong>: linting con type-awareness (parserOptions.project)</li>
  <li><strong>@angular-eslint/template-parser</strong>: linting de templates HTML</li>
  <li><strong>eslint-config-prettier</strong>: desactiva reglas de formato que conflictúan con Prettier</li>
  <li>Bloque separado para stories (sin type-aware, ya que no están en tsconfig)</li>
</ul>

<h2 class="sec">14.2 Prettier + Husky + lint-staged</h2>
<p>
  <strong>Prettier</strong> formatea automáticamente TS, HTML, SCSS y JSON.
  <strong>Husky</strong> instala un hook <code>pre-commit</code> que ejecuta <code>lint-staged</code>:
</p>
<pre>
# .husky/pre-commit
npx lint-staged

# package.json lint-staged config
"lint-staged": {
  "src/**/*.{ts,html}":          "eslint --fix",
  "src/**/*.{ts,html,scss,json}": "prettier --write"
}
</pre>
<p>
  Esto garantiza que <strong>ningún commit puede entrar con código mal formateado o con errores de linting</strong>.
  Si ESLint o Prettier fallan, el commit se aborta.
</p>

<h2 class="sec">14.3 Scripts npm disponibles</h2>
<table>
  <tr><th>Script</th><th>Comando</th><th>Descripción</th></tr>
  <tr><td><code>npm start</code></td><td>ng cache clean &amp;&amp; ng serve</td><td>Dev server con cache limpio</td></tr>
  <tr><td><code>npm run start:fast</code></td><td>ng serve</td><td>Dev server reutilizando cache</td></tr>
  <tr><td><code>npm run build</code></td><td>ng build</td><td>Build de producción</td></tr>
  <tr><td><code>npm run lint</code></td><td>eslint src/**</td><td>Analisis estático</td></tr>
  <tr><td><code>npm run lint:fix</code></td><td>eslint src/** --fix</td><td>Auto-fix de linting</td></tr>
  <tr><td><code>npm run format</code></td><td>prettier --write</td><td>Formatear todo el código</td></tr>
  <tr><td><code>npm run e2e</code></td><td>playwright test</td><td>Ejecutar tests E2E</td></tr>
  <tr><td><code>npm run storybook</code></td><td>ng run ...:storybook</td><td>Iniciar Storybook</td></tr>
  <tr><td><code>npm test</code></td><td>ng test</td><td>Tests unitarios (Vitest)</td></tr>
</table>

</body>
</html>`;

// Generate PDF
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle' });

const pdfPath = resolve(ROOT, 'docs', 'UserHub-Documentacion.pdf');
await page.pdf({
  path: pdfPath,
  format: 'A4',
  printBackground: true,
  margin: { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
});

await browser.close();
console.log(`\n✅  PDF generado: ${pdfPath}\n`);
