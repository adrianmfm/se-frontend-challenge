# Session 3 — Angular Signals store design

## Goal
Implement the `UserStoreService` using Angular Signals as a service-based state store, including the in-memory persistence overlay needed because DummyJSON doesn't persist mutations.

## Prompts sent

> Write `UserStoreService` using Angular Signals. It must:
> - Hold `users`, `loading`, `error`, `total`, `page`, `pageSize`, `search`, `roleFilter`, `activeFilter`, `selectedUser` as signals
> - Expose all signals as readonly via `.asReadonly()`
> - Have `computed()` signals for `isEmpty` and `hasError`
> - Implement `loadUsers()`, `loadUserById()`, `setPage()`, `setPageSize()`, `setSearch()`, `setRoleFilter()`, `setActiveFilter()`
> - Implement `createUser()`, `updateUser()`, `deleteUser()`, `toggleActive()` with optional success callbacks
>
> DummyJSON does NOT persist mutations. Maintain an in-memory overlay with three signals:
> - `_localCreated: signal<User[]>` — users created this session
> - `_localUpdated: signal<Map<number, User>>` — overrides for edited users
> - `_localDeleted: signal<Set<number>>` — IDs deleted this session
>
> On every API response, apply the overlay before setting `_users`.

## What I accepted
- The three-overlay pattern structure
- The `catchError + finalize` pattern for loading state management
- `applyResponseToState()` private helper

## What I discarded
- AI initially used `BehaviorSubject` for the local overlay maps — I insisted on Signals throughout for consistency
- AI suggested a `resetStore()` method for logging out — not needed here

## What I modified
- **Negative IDs for created users**: AI used a random UUID string for `id`. I changed it to a decrementing integer counter (`localIdCounter--`) because our `User.id` is typed as `number`, and negative integers can never collide with DummyJSON's positive IDs
- AI's `setRoleFilter()` triggered a redundant reload even when the role was unchanged — I kept it simple and always reload, but noted this could be optimised with `distinctUntilChanged`
- The `refilterCurrentUsers()` method was my addition — AI's version always did a full API reload when the active filter changed, which is unnecessary since it's a client-side filter
