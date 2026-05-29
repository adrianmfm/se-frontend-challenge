# UserHub — Frontend Engineer Challenge

A Single Page Application for user management built with **Angular 21**, **Angular Material**, and **Angular Signals**.

---

## Screenshots

| Lista de usuarios | Búsqueda en tiempo real |
|:-----------------:|:-----------------------:|
| ![Lista de usuarios](screenshots/01-user-list.png) | ![Búsqueda](screenshots/02-user-list-search.png) |

| Detalle de usuario | Editar usuario |
|:-----------------:|:--------------:|
| ![Detalle](screenshots/03-user-detail.png) | ![Editar](screenshots/05-user-edit.png) |

| Crear usuario | Modo oscuro |
|:-------------:|:-----------:|
| ![Crear](screenshots/04-user-create.png) | ![Modo oscuro](screenshots/06-dark-mode.png) |

---

## Getting started

### Prerequisites

- Node.js 18+ (LTS recommended)
- Angular CLI 17+: `npm install -g @angular/cli`

### Install

```bash
git clone <your-repo-url>
cd user-management-challenge
npm install
```

### Run locally

```bash
ng serve
# App available at http://localhost:4200
```

### Production build

```bash
ng build
# Output in dist/user-management-challenge/
```

The production build uses AOT compilation, tree-shaking, and lazy-loaded routes automatically via the `@angular/build:application` builder.

---

## Configuration

### API base URL

Configured in `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://dummyjson.com',
  enableLogging: true,
};
```

For production, `src/environments/environment.prod.ts` is swapped in via `fileReplacements` in `angular.json`.

---

## API choice: DummyJSON

**URL:** `https://dummyjson.com/users`

Chosen because it has the closest data shape to the challenge schema, supports pagination (`limit`/`skip`), full-text search (`/users/search?q=`), role filtering (`/users/filter?key=role&value=admin`), and simulated CRUD (`POST /users/add`, `PUT /users/:id`, `DELETE /users/:id`).

### Field mapping

| DummyJSON field | Our model field | Notes |
|----------------|-----------------|-------|
| `firstName` | `first_name` | renamed |
| `lastName` | `last_name` | renamed |
| `role` | `role` | `moderator` → `guest` |
| *(none)* | `active` | defaults to `true`; toggled locally |
| *(none)* | `created_at` | derived from `id` (stable date offset from 2023-01-01) |
| *(none)* | `updated_at` | set to `Date.now()` on load; updated on mutations |

Because DummyJSON does **not persist mutations**, an **in-memory overlay** is maintained in `UserStoreService`:
- `_localCreated` — newly created users (negative IDs to avoid collisions)
- `_localUpdated` — map of `id → User` for edited users
- `_localDeleted` — set of deleted IDs

The overlay is applied on every API response, giving the illusion of persistence for the session.

---

## Architecture decisions

### State management: Service-based store with Angular Signals

Chosen over NgRx because:
- Domain complexity is low (one entity type, CRUD operations)
- Angular Signals (stable in Angular 17+) provide fine-grained reactivity without extra packages
- `computed()` signals replace NgRx selectors; `signal.set()` replaces dispatching actions
- The store (`UserStoreService`) is the single source of truth; components read signals directly

### Folder structure

```
src/app/
├── core/
│   ├── interceptors/    # apiInterceptor (base URL + error handling)
│   └── services/        # LoggerService
├── features/
│   └── users/
│       ├── components/  # UserList, UserDetail, UserForm, ConfirmDialog
│       ├── guards/      # userExistsGuard
│       ├── models/      # User interface, DTOs, DummyJSON mapping
│       └── services/    # UserApiService (HTTP), UserStoreService (state)
└── shared/
    ├── components/      # SkeletonLoader, EmptyState, ErrorState
    └── services/        # ToastService
```

---

## Endpoint usage by view

| View | Endpoint | Method |
|------|----------|--------|
| List (no filter) | `/users?limit=N&skip=M` | GET |
| List (search) | `/users/search?q=…&limit=N&skip=M` | GET |
| List (role filter) | `/users/filter?key=role&value=…` | GET |
| Detail | `/users/:id` | GET |
| Create | `/users/add` | POST |
| Edit | `/users/:id` | PUT |
| Delete | `/users/:id` | DELETE |

---

## Running tests

```bash
npm test
# or in watch mode:
npm run test:watch
```

Key test files:
- `src/app/core/services/logger.service.spec.ts`
- `src/app/features/users/services/user-api.service.spec.ts`
- `src/app/features/users/services/user-store.service.spec.ts`

---

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | Angular 21 (standalone components, control flow) |
| UI library | Angular Material 21 (M3 theme) |
| State management | Angular Signals service-based store |
| HTTP | `HttpClient` with functional interceptor |
| Forms | Angular Reactive Forms |
| Styling | Angular Material + component SCSS |
| Tests | Karma + Jasmine (Angular default) |
| Linting | ESLint + `@typescript-eslint` |
| Formatting | Prettier |

---

## Accessibility (WCAG 2.1 AA)

- All form fields have explicit `<mat-label>` labels
- `aria-label` on every icon button
- `role="alert"` on error state; `role="status"` on skeleton/empty state
- `aria-live="polite"` on the total badge
- Angular Material handles focus rings and keyboard navigation
- Color contrast of role/status chips meets AA ratio (verified against Material spec)
