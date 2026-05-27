# Session 4 — Component templates and styles

## Goal
Generate the four main feature components: UserList, UserDetail, UserForm, and ConfirmDialog.

## Prompts sent

> Write `UserListComponent` as a standalone Angular component. Requirements:
> - mat-table with columns: avatar, name, username, email, role (chip), status (chip), actions
> - Sticky header row
> - mat-paginator wired to store pagination signals
> - Search input with 400ms debounce via FormControl
> - Role and status dropdowns for filtering
> - Skeleton loader while loading, empty state when empty, error state on failure
> - Confirm dialog before deactivating or deleting
> - All interactive elements have aria-label
> - Use @if / @for control flow (not *ngIf / *ngFor)

> Write `UserFormComponent` for both create and edit modes. It should:
> - Use Angular Reactive Forms with `fb.nonNullable.group()`
> - Validate: email format, username required + minLength(3) + no spaces, role in enum, first/last name required
> - Show field-level error messages only after field is touched
> - Submit calls `store.createUser()` or `store.updateUser()` based on `isEditMode`
> - Show a spinner inside the submit button while loading

## What I accepted
- The full `UserListComponent` template and SCSS structure
- Form validation setup with `noSpaces` custom validator
- The `ConfirmDialogComponent` with `MAT_DIALOG_DATA` injection

## What I discarded
- AI generated a separate `UserCardComponent` for mobile view — I simplified to a single responsive table with CSS media queries instead
- AI's form used `markAsDirty()` on submit; I changed to `markAllAsTouched()` which correctly shows errors on all untouched fields at once

## What I modified
- **Multi-node `@else` bug**: AI put `<mat-icon>` and the label text as two root nodes inside an `@else` block. Angular Material's content projection only allows one root node per slot. I restructured to keep the icon in `@else` and render the text unconditionally with a ternary
- Added `@if` on email column `<td>` to hide on mobile via CSS rather than in template
- Changed AI's `(ngSubmit)="submit()"` callback to inline call `onSubmit()` after adding `novalidate` to the form element
