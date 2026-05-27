# Session 2 — User model, DummyJSON mapping, and API service

## Goal
Define the User model that matches the challenge schema, write a mapping function for DummyJSON's response shape, and implement the typed `UserApiService`.

## Prompts sent

> DummyJSON returns users with `firstName`, `lastName`, `role` (values: admin/moderator/user), and no `active` or `created_at` fields. The challenge requires `first_name`, `last_name`, `role` (admin/user/guest), `active`, `created_at`, and `updated_at`.
>
> Write:
> 1. A `User` interface matching the challenge schema exactly
> 2. A `DummyJsonUser` interface matching what the API actually returns
> 3. A `mapDummyJsonUser()` function that converts one to the other, including:
>    - renaming firstName/lastName
>    - mapping "moderator" role to "guest"
>    - deriving a stable `created_at` from the user's `id`
>    - defaulting `active` to `true`

> Now write `UserApiService` with these methods:
> - `getUsers(params)` — paginated list
> - `searchUsers(query, params)` — full-text search via /users/search
> - `getUsersByRole(role, params)` — via /users/filter
> - `getUserById(id)`
> - `createUser(dto)`
> - `updateUser(id, dto)`
> - `deleteUser(id)`
>
> All methods must be typed. Use `map()` + `mapDummyJsonUser()` on GET responses. Log with LoggerService.

## What I accepted
- The `mapDummyJsonUser()` function structure
- All HTTP method implementations in `UserApiService`
- The `CreateUserDto` / `UpdateUserDto` types

## What I discarded
- AI added a `password` field to `CreateUserDto` — DummyJSON accepts it but the challenge schema doesn't include it

## What I modified
- Changed `created_at` derivation: AI used `new Date(dto.id * 86400000)` which gave dates in January 1970. I changed it to offset from `2023-01-01` so dates are plausible
- AI sent `PATCH` for updates; changed to `PUT` to match the challenge spec (full update)
