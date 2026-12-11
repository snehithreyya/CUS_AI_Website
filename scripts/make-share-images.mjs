#!/usr/bin/env node
// Renders per-page social share images (1200x630 PNG) into assets/og/ from
// scripts/share-images.config.json, using the site's own self-hosted Sora/Inter
// fonts and logo, then points each page's og:image / twitter:image /
// og:image:alt (and its JSON-LD "image") at the new file.
//
// Usage: node scripts/make-share-images.mjs [--no-html]
//        python3 scripts/optimize-share-images.py   (256-colour palette, ~5x smaller)
// Needs Playwright with Chromium (npx playwright install chromium). Not run in CI:
// the PNGs are committed, and scripts/check-site.mjs validates their size.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://snehithreyya.github.io/CUS_AI_Website/';
const DEFAULT_IMG = `${SITE_URL}assets/og-image.png`;
const cfg = JSON.parse(readFileSync(join(ROOT, 'scripts/share-images.config.json'), 'utf8'));
const updateHtml = !process.argv.includes('--no-html');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Fonts are inlined as data: URLs: a page set with setContent() cannot load file:// fonts.
const font = (f) => `data:font/woff2;base64,${readFileSync(join(ROOT, 'fonts', f)).toString('base64')}`;

function card({ kicker, title, tags }) {
  const size = title.length > 52 ? 58 : title.length > 34 ? 66 : 84;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Sora;font-weight:600 800;src:url(${font('sora-latin.woff2')}) format('woff2')}
@font-face{font-family:Inter;font-weight:400 700;src:url(${font('inter-latin.woff2')}) format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;
 background:linear-gradient(180deg,#0a1633 0%,#0f2350 100%);position:relative}
.orb{position:absolute;right:-120px;top:-230px;width:640px;height:560px;border-radius:50%;
 background:radial-gradient(circle at 40% 60%,#14306e 0%,#13285c 60%,transparent 61%)}
.wrap{position:absolute;inset:0;padding:84px 90px 64px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:18px;font-family:Sora;font-weight:700;font-size:38px}
.brand svg{width:72px;height:72px}.brand b{color:#5b8bff;font-weight:700}
.kicker{margin-top:64px;display:inline-block;align-self:flex-start;padding:8px 18px;border-radius:999px;
 border:1px solid rgba(56,189,248,.45);background:rgba(56,189,248,.1);color:#7dd3fc;font-weight:600;font-size:22px;letter-spacing:.02em}
h1{margin-top:26px;font-family:Sora;font-weight:800;font-size:${size}px;line-height:1.08;letter-spacing:-.015em;max-width:1000px}
.bar{margin-top:26px;width:250px;height:7px;border-radius:4px;background:#38bdf8}
.tags{margin-top:22px;font-size:29px;color:#a9bbe0}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:22px;color:#6f86bd}
</style></head><body><div class="orb"></div><div class="wrap">
<div class="brand"><svg viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f6bff"/><stop offset="1" stop-color="#1e56d6"/></linearGradient></defs><rect width="32" height="32" rx="7" fill="url(#g)"/><g transform="translate(8,8) scale(0.6667)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></g></svg>CUS <b>Solution</b></div>
<div class="kicker">${esc(kicker)}</div>
<h1>${esc(title)}</h1><div class="bar"></div>
${tags ? `<div class="tags">${esc(tags)}</div>` : ''}
<div class="foot"><span>snehithreyya.github.io/CUS_AI_Website</span><span>Technology Consulting &amp; Staffing</span></div>
</div></body></html>`;
}

const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
mkdirSync(join(ROOT, 'assets/og'), { recursive: true });

for (const e of cfg.images) {
  await page.setContent(card(e), { waitUntil: 'load' });
  const fontsOk = await page.evaluate(async () => { await document.fonts.ready;
    return document.fonts.check('800 40px Sora') && document.fonts.check('400 20px Inter'); });
  if (!fontsOk) throw new Error(`${e.slug}: Sora/Inter web fonts failed to load`);
  const overflow = await page.evaluate(() => document.querySelector('.foot').getBoundingClientRect().bottom > 630);
  if (overflow) throw new Error(`${e.slug}: text overflows the 1200x630 card; shorten the title`);
  const out = join(ROOT, 'assets/og', `${e.slug}.png`);
  await page.screenshot({ path: out, type: 'png' });

  if (updateHtml) {
    const file = join(ROOT, e.page);
    let html = readFileSync(file, 'utf8');
    const url = `${SITE_URL}assets/og/${e.slug}.png`;
    const before = html;
    html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${url}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${url}$2`)
      .replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${esc(e.alt)}$2`)
      .replace(new RegExp(`("image": ")${DEFAULT_IMG.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(")`), `$1${url}$2`);
    if (!html.includes(`twitter:image" content="${url}"`)) throw new Error(`${e.page}: could not update share tags`);
    if (html !== before) writeFileSync(file, html);
  }
  console.log(`assets/og/${e.slug}.png  <-  ${e.page}`);
}
await browser.close();
