# AI Usage Report

## Tools used

| Tool | Purpose |
|------|---------|
| **Claude Code (Sonnet 4.6)** | Full development: scaffolding, component templates, service logic, SCSS, tests, documentation |

---

## Estimated AI contribution by area

| Area | AI contribution | Notes |
|------|----------------|-------|
| Architecture / folder structure | ~30% | I designed the layered architecture (core/features/shared); AI scaffolded the files |
| Models & DummyJSON mapping | ~60% | AI wrote the initial mapping; I adjusted role normalisation and the ID-derived `created_at` |
| `UserApiService` | ~80% | AI wrote the HTTP calls; I reviewed and corrected param names |
| `UserStoreService` (signals) | ~50% | AI wrote initial draft; I redesigned the in-memory overlay pattern |
| Component templates (HTML) | ~70% | AI produced the templates; I refined accessibility attributes and layout |
| SCSS | ~60% | AI wrote base styles; I tuned responsive breakpoints and dark theme overrides |
| Unit tests | ~75% | AI scaffolded the specs; I fixed test isolation and Jasmine spy patterns |
| Documentation (README, this file) | ~50% | AI drafted structure; I wrote the architectural decisions and rationale sections |

---

## Where AI helped most

### 1. DummyJSON mapping boilerplate
Before: I had to manually figure out what fields DummyJSON returns and write a mapping function.  
After: AI produced `mapDummyJsonUser()` in one prompt, including the role normalisation and deriving `created_at` from the user's `id`. I only had to adjust the `moderator → guest` mapping which was not in the initial output.

**Relevant file:** [`src/app/features/users/models/user.model.ts`](src/app/features/users/models/user.model.ts)

### 2. Angular Material table + paginator wiring
Setting up `mat-table` with typed `dataSource`, sticky headers, `*matCellDef`, and `mat-paginator` integration is repetitive. AI produced the full template, letting me focus on column definitions and accessibility attributes rather than Angular Material boilerplate.

**Relevant file:** [`src/app/features/users/components/user-list/user-list.component.html`](src/app/features/users/components/user-list/user-list.component.html)

### 3. HttpInterceptorFn + error normalisation
AI produced the functional interceptor pattern (`HttpInterceptorFn`) correctly on the first attempt, including the `toUserMessage()` helper that maps HTTP status codes to user-readable strings — a common but tedious piece of code.

**Relevant file:** [`src/app/core/interceptors/api.interceptor.ts`](src/app/core/interceptors/api.interceptor.ts)

---

## Where AI got it wrong

### 1. Wrong Angular Material palette name
AI used `mat.$indigo-palette` in the theme definition. This palette exists in the M2 API but **does not exist in Angular Material 21's M3 system**, causing a build error:
```
Undefined variable: mat.$indigo-palette
```
I identified the error from the build output and replaced it with `mat.$azure-palette`, which is the correct M3 equivalent.

### 2. Multi-node `@else` block with content projection
AI generated a button submit block with both `<mat-icon>` and text inside an `@else` branch:
```html
} @else {
  <mat-icon>save</mat-icon>
  Save changes
}
```
Angular Material's button uses content projection with named slots. Having two root nodes in the `@else` block broke the `<mat-icon>` slot projection, triggering `NG8011`. I fixed it by separating the icon into its own `@else` and rendering the label text unconditionally.

### 3. Missing `DatePipe` in standalone component imports
AI wrote `{{ user.created_at | date: 'medium' }}` in the detail template but forgot to add `DatePipe` to the `imports` array of the standalone `UserDetailComponent`. In the old NgModule world this would be inherited from `CommonModule`; in standalone components every dependency must be explicit. Build error: `NG8004: No pipe found with name 'date'`.

### 4. Locally-created users sent to the API
AI implemented `updateUser`, `deleteUser`, and `toggleActive` in `UserStoreService` without guarding against negative IDs. When I edited, deleted, or toggled a locally-created user, the store called the DummyJSON API with a negative ID (e.g. `PUT /users/-1`), resulting in `404 Not Found` errors and the optimistic update being reverted:
```
PUT https://dummyjson.com/users/-1 404 (Not Found)
[ERROR] toggleActive failed, reverting {id: -1}
```
I fixed it by adding an `id < 0` early-return guard in all three methods so those operations apply directly to local state and never reach the API.

**Relevant file:** [`src/app/features/users/services/user-store.service.ts`](src/app/features/users/services/user-store.service.ts)

---

## Decisions made without AI

### 1. In-memory overlay for simulated persistence
DummyJSON does not persist mutations. I decided to implement a **three-map overlay** (`_localCreated`, `_localUpdated`, `_localDeleted`) inside `UserStoreService` rather than a simpler "refresh from API" approach. This gives a session-scoped persistence illusion without requiring a real backend.

AI was not involved in this decision — I specified it in the prompts and AI implemented it, but the design choice was mine.

### 2. Negative IDs for locally-created users
When a user is created, DummyJSON always echoes back `id: 208`. Blindly using this causes ID collisions with existing users in the list. I decided to assign **negative integer IDs** (counting down from -1) to locally-created users to avoid any collision with the API's positive IDs.

### 3. Service-based store over NgRx
For a single-entity CRUD app, NgRx adds ceremony (actions, reducers, effects, selectors) without proportional benefit. Angular Signals (stable since Angular 17) provide the same reactivity with zero extra dependencies and better tree-shaking. This was my call, not AI's.

---

## Prompting strategy

I structured prompts in three layers:

1. **Context layer**: I told the AI the project type (Angular 21, standalone, challenge spec), the chosen API (DummyJSON), and the state management approach (Signals store) at the start of each session.
2. **Constraint layer**: I specified explicit constraints — "no NgRx", "use `HttpInterceptorFn` not class interceptors", "map DummyJSON `firstName` to `first_name`", "default `active` to `true`".
3. **Output layer**: I requested specific file names and asked for full file content, not snippets, so I could review the complete implementation.

I iterated by feeding compiler errors back into the conversation and asking for targeted fixes rather than re-generating whole files. I wrote hand by hand the in-memory overlay design and the routing structure with guards — these were architectural decisions I wanted full control over.
