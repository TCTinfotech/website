// Local Lighthouse run over the built site: `pnpm build:dev` (see docs/adr/0002-lighthouse-strategy.md).
// Deploy-time audits are done by @netlify/plugin-lighthouse (netlify.toml), not by this file.
// Chrome: set CHROME_PATH (README → "Accessibility checks"); unset, LHCI looks for a system Chrome.
const lighthouseUrls = require('./scripts/lighthouse-urls.cjs');

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: lighthouseUrls(),
      numberOfRuns: 1,
      settings: {
        onlyCategories: ['accessibility', 'best-practices', 'seo'],
        chromePath: process.env.CHROME_PATH || undefined,
      },
    },
    assert: {
      assertions: {
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['warn', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
      reportFilenamePattern: 'page%%PATHNAME%%-%%DATETIME%%.report.%%EXTENSION%%',
    },
  },
};
