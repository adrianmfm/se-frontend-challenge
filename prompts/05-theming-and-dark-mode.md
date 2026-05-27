# Session 5 — Angular Material theming & dark mode

## Goal
Set up the Angular Material M3 theme, global styles, and a dark mode toggle that persists to localStorage.

## Prompts sent

> Set up `styles.scss` with Angular Material M3 theming. Requirements:
> - Light theme as default via `:root`
> - Dark theme toggled by adding class `.dark-theme` to `<body>`
> - Dark mode preference persisted in localStorage
> - Custom snackbar panel classes for success/error/info toasts
> - WCAG-compliant focus ring styles
> - Skeleton loader shimmer animation works in both themes

> Write the `App` root component that:
> - Has a sticky toolbar with the app brand and a dark mode toggle button
> - Reads dark mode preference from localStorage on `ngOnInit`
> - Uses `Renderer2` to add/remove the `.dark-theme` class on `document.body`
> - Exposes `isDarkMode` as a signal for the template to consume

## What I accepted
- The `Renderer2`-based approach for body class toggling
- The `localStorage` key pattern for persistence
- The snackbar panel class CSS variable overrides

## What I discarded
- AI suggested using `OverlayContainer` from Angular CDK to apply the dark theme — this only affects Material overlays (dialogs, menus), not the page background. I kept the simple body-class approach.

## What I modified
- **Wrong palette name**: AI used `mat.$indigo-palette` which does not exist in Angular Material 21 (M3 only has palettes like `$azure-palette`, `$violet-palette` etc). Build error: `Undefined variable`. Fixed by using `mat.$azure-palette`.
- AI's `mat.all-component-colors($dark-theme)` call should be `mat.all-component-themes($dark-theme)` to also update typography/density tokens in dark mode
- Added `color-scheme: dark` CSS property to `.dark-theme` so the browser renders native form controls in dark mode as well
