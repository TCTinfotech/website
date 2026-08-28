# ADR-0001: Native `<dialog>` is the single popup primitive

Date: 2026-08-28 · Status: accepted

## Context

The site needs four popups: service details, contact form, discovery-call scheduler, privacy policy. An earlier Services popup (`737923f`) was a hand-rolled fixed `div` overlay with an inline script: no focus trap, no focus return, no close button, cards as `<div role="button">`. It was reverted on `master` (`329e56b`). A later untracked draft built the new popups on `<dialog>` but ignored the overlay entirely, leaving two frameworks.

## Decision

One `src/components/Modal.astro` wrapping a native `<dialog>`; one delegated opener script in `src/layouts/Layout.astro` implementing:

- `[data-open-modal="<name>"]` closes any open dialog, then `showModal()` on `#<name>-modal` and dispatches `modal:open`.
- `[data-modal-stack]` on a trigger skips the close-others step.
- `[data-close-modal]`, backdrop click, and Escape close.
- `#<name>` hash route for dialogs marked `data-hash-open` (open on load and `hashchange`; `history.replaceState` clears the hash on close).
- Body scroll lock via `body:has(dialog[open])` plus scrollbar-width padding on `body` and `#main-header` so the fixed header does not jump.

The Services popup is rebuilt on this primitive; cards become `<button>`s.

## Consequences

- Focus trapping, inert background, top-layer stacking and Escape come from the browser, which is what Lighthouse/axe check for.
- Components never manage open/close state; they only react to `modal:open` / `modal:close` custom events dispatched by the opener (`modal:close` is normalised from the browser's `close`/`toggle`, since some Chromium builds were observed delivering only `toggle`).
- Styling is custom CSS inside `Modal.astro` (Tailwind is not running).
- Alpine.js stays only for the mobile nav; no popup depends on it.
