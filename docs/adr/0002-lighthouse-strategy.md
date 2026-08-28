# ADR-0002: Lighthouse via the Netlify plugin on deploys and LHCI on local dev builds

Date: 2026-08-28 · Status: accepted

## Context

We want accessibility signal on every deploy and every local build without a failing gate. Facts checked 2026-08-28: `@netlify/plugin-lighthouse` audits only listed paths (default `/`), bundles Lighthouse 9, runs post-deploy against the live deploy in every context unless scoped, and only fails a deploy when `fail_deploy_on_score_thresholds` is set. `@lhci/cli` uses Lighthouse 12, auto-discovers a static `dist/`, and can assert per category. The site has one public page (`/`); `/admin/` is the Decap CMS shell and is noise.

## Decision

- **Deploys:** `@netlify/plugin-lighthouse` configured in `netlify.toml` for all contexts (production, branch deploys, previews) with warn-only thresholds accessibility 0.95 / best-practices 0.9 / seo 0.9. Deploys never fail on score. Scores appear in the Netlify deploy log and UI.
- **Local:** `pnpm build:dev` = `astro build && lhci autorun`. `lighthouserc.cjs` discovers `dist/**/*.html` minus `admin/`, runs accessibility/best-practices/seo, asserts accessibility ≥ 1.0 (error) and the others ≥ 0.9 (warn), writes HTML reports to `.lighthouseci/` (gitignored), uploads nothing. Chrome is supplied via `CHROME_PATH` (documented one-time `@puppeteer/browsers` install of `chrome-headless-shell`).
- **No GitHub Action.** One deploy-time mechanism plus one local command is enough for a one-page site.

## Consequences

- Adding a second public page means adding an `[[plugins.inputs.audits]]` entry in `netlify.toml`; the local run picks it up automatically.
- Performance is never asserted (too noisy in CI).
- Reports are not published anywhere public.
