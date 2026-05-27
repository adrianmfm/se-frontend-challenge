# Session 1 — Project scaffolding & architecture

## Goal
Set up the Angular project skeleton, decide on state management approach, and establish the folder structure.

## Prompts sent

> I need to build a Frontend Engineer challenge SPA in Angular 21. Requirements:
> - User management CRUD with DummyJSON API (https://dummyjson.com/users)
> - Angular Signals-based state management (no NgRx)
> - Angular Material for UI
> - Standalone components throughout
> - Strict TypeScript
> - Lazy-loaded routes with guards
> - HttpInterceptorFn for base URL and error handling
> - LoggerService that wraps console and can be silenced in production
>
> Create the folder structure and list the files I need to create.

> Now generate the environment files, the LoggerService, and the HttpInterceptorFn interceptor. The interceptor must:
> 1. Prepend the base URL from environment.ts for relative requests
> 2. Map HTTP error status codes to user-readable messages
> 3. Use inject() not constructor injection

## What I accepted
- The three-layer folder structure (core / features / shared)
- The `LoggerService` implementation with `enableLogging` flag
- The functional `apiInterceptor` with `toUserMessage()` helper

## What I discarded
- AI suggested a `AuthInterceptor` as a separate interceptor class — DummyJSON doesn't need auth, so I skipped it
- AI proposed an `environment.staging.ts` — unnecessary for this challenge

## What I modified
- Added `enableLogging: true/false` flag to both environment files (AI had only `production: boolean`)
- Made `LoggerService.error()` always fire regardless of the `enableLogging` flag, since errors should always be recorded
