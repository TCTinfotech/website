// Lists every page in dist/ for the local Lighthouse run (see lighthouserc.cjs).
// /admin/ is the Decap CMS shell — a bare <div> that loads the CMS from a CDN — and is skipped.
// The host/port here is a placeholder: LHCI swaps in its own static server's port.
const { readdirSync, statSync } = require('node:fs');
const { join, relative, sep } = require('node:path');

const DIST = join(__dirname, '..', 'dist');
const SKIP = ['admin'];

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return SKIP.includes(name) && dir === DIST ? [] : htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

module.exports = function lighthouseUrls() {
  return htmlFiles(DIST)
    .map((file) => relative(DIST, file).split(sep).join('/'))
    .map((route) => route.replace(/index\.html$/, '').replace(/\.html$/, '/'))
    .sort()
    .map((route) => `http://localhost/${route}`);
};

if (require.main === module) console.log(module.exports().join('\n'));
