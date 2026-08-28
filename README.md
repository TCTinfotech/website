# Astro Starter Kit: Minimal

```sh
pnpm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?


Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Accessibility checks (Lighthouse)

Every Netlify deploy runs Lighthouse via `@netlify/plugin-lighthouse` (configured in `netlify.toml`, report-only; scores are in the deploy log and the deploy's Lighthouse tab).

Locally, `pnpm build:dev` builds the site and audits every page in `dist/` (except `/admin/`) with Lighthouse CI, failing if accessibility drops below 1.0 and warning on best-practices/SEO below 0.9. Reports land in `.lighthouseci/` (gitignored).

One-time setup — Lighthouse needs a Chrome binary. Install the headless shell and point `CHROME_PATH` at it (the full `chrome` build fails with `NO_FCP` on some Linux setups; the headless shell works):

```sh
npx @puppeteer/browsers install chrome-headless-shell@stable   # prints the binary path
export CHROME_PATH=/path/printed/above/chrome-headless-shell
pnpm build:dev
```

Note: `pnpm install` lets `puppeteer` run its post-install Chrome download because the Netlify plugin needs it on the build image (`pnpm.onlyBuiltDependencies` in `package.json`). Skip it locally with `PUPPETEER_SKIP_DOWNLOAD=1 pnpm install`.
