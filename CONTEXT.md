# CONTEXT.md — TCT Infotech website

Single-context repo: a one-page Astro 5 marketing site for TCT Infotech Group LLC (Texas IT services), deployed on Netlify from `master`; work happens on `dev`.

## Glossary

- **Popup** — the user-facing word for anything opened over the page. In code it is a **Modal**: `src/components/Modal.astro` renders a native `<dialog id="<name>-modal" class="modal">`. Never say "overlay" — that was the reverted hand-rolled implementation.
- **Trigger** — any element carrying `data-open-modal="<name>"`. The single opener script in `src/layouts/Layout.astro` handles every trigger; components never call `showModal()` themselves. Components react to the `modal:open` and `modal:close` events the opener dispatches on the `<dialog>` (not to the raw `close` event).
- **Stacked open** — a trigger with `data-modal-stack` opens its popup on top of the current one instead of closing it (used by the privacy link inside the contact form).
- **Hash route** — a popup whose `<dialog>` has `data-hash-open` also opens when the URL hash is `#<name>` (only `privacy` today), so `/#privacy` is a shareable link.
- **The four popups** — `service` (details for a service card), `contact` (the contact/quote form), `schedule` (discovery-call booking), `privacy` (the privacy policy accordion).
- **Scheduler** — the Google Calendar appointment-schedule page embedded in the `schedule` popup. Its URL lives in `src/config/site.ts` (`schedulerUrl`); when empty, scheduling triggers open `contact` instead.
- **Contact form** — the Netlify Forms form named `contact`. Its "What would you like help with?" field is `name="subject"` because Netlify uses that as the notification email subject.
- **Site config** — `src/config/site.ts`: name, contact email, scheduler URL. Components import it rather than hard-coding the email.
- **Content pass** — the editorial review of `src/data/privacy-policy.md` that happens after the popup ships; queue in `.scratch/contact-scheduling-legal/content-pass.md`.
- **Cookie audit** — `docs/cookie-audit.md`: what the live site actually sets, and how to re-check. Netlify injects analytics that are not in this repo, so the repo alone is not the source of truth.

## Things that are not what they look like

- Tailwind is not running. `src/styles/index.css` is precompiled Tailwind v3 output; new UI uses custom CSS or classes that already exist there.
- Alpine.js (CDN, in `Header.astro`) is only for the mobile nav.

## Decisions

See `docs/adr/`.
