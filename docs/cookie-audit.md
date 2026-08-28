# Cookie audit

What https://tctinfotech.com actually sets in a visitor's browser, and how to re-check it. The repo alone is not the source of truth: Netlify injects analytics at deploy time that never appear in `src/`. Re-run the procedure whenever a third-party script, embed, or Netlify post-processing setting changes (spec D7). There is no consent banner (spec D14); the privacy policy text is the opt-out reference.

## Procedure (curl only, no browser)

Run from a scratch directory. Every step is a shell command; the only judgement calls are in step 5.

1. Fetch the document with headers and look for cookies set by the server.

   ```sh
   curl -sSD - -o body.html -A "Mozilla/5.0" https://tctinfotech.com/ | grep -i '^set-cookie' || echo "no Set-Cookie on document"
   ```

2. List what the live HTML loads: external scripts, inline scripts, `<link>`s, iframes.

   ```sh
   grep -oiE '<script[^>]*src="[^"]*"' body.html
   perl -0ne 'while(/<script(?![^>]*src=)[^>]*>(.*?)<\/script>/gs){print "---\n$1\n"}' body.html   # inline bodies
   grep -oiE '<link[^>]*>' body.html
   grep -oiE '<iframe[^>]*>' body.html || echo "no iframes"
   grep -oiE '(src|href)="https?://[^/"]+' body.html | sed -E 's/.*="//' | sort -u          # unique third-party hosts
   ```

3. Diff against the repo. Anything in the live HTML that is not in `src/` was added by Netlify.

   ```sh
   grep -rnE '<script[^>]*src=|<link[^>]*href=|<iframe' src/
   grep -rniE 'gtag|googletagmanager|netlify/scripts' src/ netlify.toml || echo "not in repo => Netlify injection"
   ```

4. HEAD every asset for `Set-Cookie`. Resolve the real `fonts.gstatic.com` file from the Google Fonts CSS first (the bare host 404s).

   ```sh
   CSS='https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap'
   FONT=$(curl -sS -A "Mozilla/5.0" "$CSS" | grep -oE 'https://fonts\.gstatic\.com/[^)]+' | head -1)
   for u in https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js \
            https://tctinfotech.com/js/faq-toggle.js \
            https://tctinfotech.com/.netlify/scripts/rum \
            'https://www.googletagmanager.com/gtag/js?id=G-LCB9VPY49K' \
            "$CSS" "$FONT"; do
     echo "== $u"; curl -sSI -A "Mozilla/5.0" "$u" | grep -iE '^(HTTP|set-cookie)'
   done
   ```

5. JS-set cookies do not show up in headers. For each first-party script, grep the source for storage APIs; for Google Analytics, cite Google's cookie documentation instead (https://developers.google.com/analytics/devguides/collection/ga4/cookies-user-id and https://support.google.com/analytics/answer/11397207).

   ```sh
   curl -sS https://tctinfotech.com/.netlify/scripts/rum | grep -oE 'document\.cookie|localStorage|sessionStorage|indexedDB|https?://[a-zA-Z0-9.-]+' | sort | uniq -c
   curl -sS https://tctinfotech.com/js/faq-toggle.js | grep -cE 'document\.cookie|localStorage|sessionStorage'
   ```

6. If an iframe exists (the scheduler, once `schedulerUrl` in `src/config/site.ts` is set), repeat steps 1 and 5 against the iframe `src` URL and cite the embed provider's cookie documentation.

Where the injected snippets live in Netlify (not in this repo):

- GA4 tag: **Site configuration → Build & deploy → Post processing → Snippet injection** (inserted before `</head>`).
- RUM script: **Site configuration → Analytics** (Netlify Analytics / Real User Metrics toggle). It appears in HTML as `<script async id="netlify-rum-container" src="/.netlify/scripts/rum">`.

## Results, 2026-08-28

Document response: `HTTP/2 200`, `server: Netlify`, no `Set-Cookie` header. Scripts on the page: Alpine.js from `cdn.jsdelivr.net`, `/js/faq-toggle.js`, `/.netlify/scripts/rum`, `googletagmanager.com/gtag/js?id=G-LCB9VPY49K`, plus one inline gtag bootstrap (`dataLayer` / `gtag('config', 'G-LCB9VPY49K')`). Links: `fonts.googleapis.com` stylesheet and preconnects to `fonts.googleapis.com` / `fonts.gstatic.com`. Iframes: none. Neither `gtag` nor `netlify/scripts` appears anywhere in `src/`. None of the six assets in step 4 returned `Set-Cookie`.

| Service | How it gets on the page | Cookies | Notes |
|---|---|---|---|
| Google Analytics 4 `G-LCB9VPY49K` | Netlify snippet injection (not in repo) | `_ga`, `_ga_LCB9VPY49K` (first-party, JS-set, up to 2 years) | traffic measurement only |
| Netlify hosting | — | none | server logs; `__cf_bm`-style cookies not observed |
| Netlify RUM (`/.netlify/scripts/rum`) | Netlify injection | none (no `document.cookie`/storage) | beacons to `ingesteer.services-prod.nsvcs.net` |
| Netlify Forms | contact form (04) | none | submissions stored in Netlify |
| Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) | repo | none | receives IP |
| jsDelivr (Alpine.js) | repo | none | receives IP |
| Google Calendar appointment schedule | iframe, only after the scheduler popup opens (05) | Google `NID` (6 months) — **once `schedulerUrl` is set** | re-run audit after 11 |

- First-party cookies set by the site itself: none.
- The Google Calendar row is **pending**: `schedulerUrl` was empty on this date, so no iframe was rendered and nothing from `calendar.google.com` loaded. Scheduling triggers currently open the contact popup instead (spec D12). Re-run the procedure, including step 6, after issue 11 sets the URL and update this row with what is observed.

## Policy cross-reference

The privacy policy (`src/data/privacy-policy.md`, shown in the `privacy` popup) is deliberately generic (spec D7): it describes categories of processing rather than naming cookies, so it does not need editing every time a vendor changes a cookie. This document is the specific record behind it. The table supports:

- **§2 (Google Analytics)** — GA4 `G-LCB9VPY49K` row: what it is, that it is the only analytics tool, and that it is Netlify-injected rather than shipped in the repo.
- **§3 (Cookies)** — the `_ga` / `_ga_LCB9VPY49K` cookies are the only cookies set today; the site sets none of its own; opt-out is via browser settings because there is no consent banner (spec D14).
- **§4 (Scheduling)** — the Google Calendar row; once the scheduler is live, the `NID` cookie is the only cookie expected from that embed.
- **§15 (Third-party providers)** — the full list of parties that receive a visitor's IP or data: Netlify (hosting, RUM, Forms), Google (Analytics, Fonts, Calendar), jsDelivr.

If a re-run of the procedure changes the table, check whether §2, §3, §4, or §15 still describe the site truthfully before merging; that review belongs to the content pass (`.scratch/contact-scheduling-legal/content-pass.md`), not to this file.
