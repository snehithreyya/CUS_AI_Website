#!/usr/bin/env node
// Static site checks for the CUS Solution website. Zero dependencies (Node >= 18).
//
// Run with `npm run check`. Exits non-zero when any error is found, so CI can gate on it.
//
// What it checks:
//   1. HTML structure: balanced tags, one <title>, one <h1>, <html lang>, meta description,
//      meta description length (50-160 chars; og/twitter descriptions <= 200),
//      <title> length (15-60 chars) and uniqueness across pages, og/twitter titles <= 90,
//      viewport, canonical URL, no duplicate ids, every <img> has an alt attribute,
//      JSON-LD blocks parse, target="_blank" links carry rel="noopener".
//      Social share image: every page sets og:image (+ width/height/alt) and a matching
//      twitter:image with a summary_large_image card; the image is a local PNG/JPEG under
//      the site URL, exists, is 1200x630 as declared, and is under 5 MB.
//   2. Links: every local href/src (pages, CSS, JS, images, fonts, feeds) resolves to a file,
//      and every #fragment link points at an id that exists on the target page.
//   3. Assistant links: every *.html page referenced from js/main.js exists.
//   4. Sitemap: every indexable page is listed, every listed URL exists, XML parses.
//   5. RSS feed: every local article link in feed.xml exists.
//   6. Lighthouse configs: every page is audited by both lighthouserc*.json files.
//   7. Per-page share images: every page in scripts/share-images.config.json uses its own
//      assets/og/<slug>.png for og:image and twitter:image, every generated image is used,
//      and no two pages share an og:image:alt.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..'));
const SITE_URL = 'https://snehithreyya.github.io/CUS_AI_Website/';
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link',
  'meta', 'param', 'source', 'track', 'wbr']);
// Elements whose end tag HTML lets you omit; we still require them, but never auto-close others.
const RAW_TEXT = new Set(['script', 'style']);

// Meta description length limits (characters, counted as Unicode code points).
const DESC_MIN = 50;
const DESC_MAX = 160;
const SOCIAL_DESC_MAX = 200;
// <title> length limits: search results cut titles at roughly 60 characters (~600px).
const TITLE_MIN = 15;
const TITLE_MAX = 60;
const SOCIAL_TITLE_MAX = 90;
// Share image: the size LinkedIn, Facebook and X all render as a large card without cropping.
const OG_W = 1200;
const OG_H = 630;
const OG_MAX_BYTES = 5 * 1024 * 1024;
const ogImageInfo = new Map(); // local path -> { width, height, bytes, type } | { error }

// Read pixel dimensions from a PNG (IHDR) or JPEG (first SOFn marker) without dependencies.
function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47 && buf.toString('ascii', 12, 16) === 'IHDR') {
    return { type: 'png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: 'jpeg', height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

function inspectOgImage(path) {
  if (ogImageInfo.has(path)) return ogImageInfo.get(path);
  let info;
  const abs = join(ROOT, path);
  if (!existsSync(abs)) info = { error: `file ${path} does not exist` };
  else {
    const buf = readFileSync(abs);
    const size = imageSize(buf);
    info = size ? { ...size, bytes: buf.length } : { error: `${path} is not a PNG or JPEG image` };
  }
  ogImageInfo.set(path, info);
  return info;
}

const decodeEntities = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
const titleOwners = new Map();

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

// ---------------------------------------------------------------- parsing helpers

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

function parseAttrs(src) {
  const attrs = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(src))) attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}

/** Tokenise an HTML document into start/end tags plus raw-text blocks. */
function parse(html) {
  const tags = [];
  const scripts = [];
  let i = 0;
  let line = 1;
  const re = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;
  let m;
  while ((m = re.exec(html))) {
    line += (html.slice(i, m.index).match(/\n/g) || []).length;
    i = m.index;
    if (m[1]) {
      tags.push({ type: 'end', name: m[1].toLowerCase(), line });
    } else if (m[2]) {
      const name = m[2].toLowerCase();
      const attrs = parseAttrs(m[3] || '');
      tags.push({ type: 'start', name, attrs, selfClosing: !!m[4], line });
      if (RAW_TEXT.has(name)) {
        const close = html.toLowerCase().indexOf(`</${name}`, re.lastIndex);
        if (close === -1) { tags.push({ type: 'unclosed-raw', name, line }); break; }
        scripts.push({ name, attrs, body: html.slice(re.lastIndex, close), line });
        re.lastIndex = close;
      }
    }
  }
  return { tags, scripts };
}

function checkBalance(file, tags) {
  const stack = [];
  for (const t of tags) {
    if (t.type === 'unclosed-raw') { err(file, `<${t.name}> opened on line ${t.line} is never closed`); continue; }
    if (t.type === 'start') {
      if (!VOID.has(t.name) && !t.selfClosing) stack.push(t);
      continue;
    }
    if (VOID.has(t.name)) { err(file, `line ${t.line}: stray end tag </${t.name}> for a void element`); continue; }
    const top = stack[stack.length - 1];
    if (top && top.name === t.name) { stack.pop(); continue; }
    const idx = stack.map((s) => s.name).lastIndexOf(t.name);
    if (idx === -1) {
      err(file, `line ${t.line}: </${t.name}> has no matching open tag`);
    } else {
      for (const open of stack.splice(idx).slice(1)) {
        err(file, `line ${open.line}: <${open.name}> is not closed before </${t.name}> on line ${t.line}`);
      }
    }
  }
  for (const open of stack) err(file, `line ${open.line}: <${open.name}> is never closed`);
}

// ---------------------------------------------------------------- per-page checks

const idsByPage = new Map();
const linksByPage = new Map();
const pageMeta = new Map();

for (const file of pages) {
  const html = read(file);
  const { tags, scripts } = parse(html);
  checkBalance(file, tags);

  const starts = tags.filter((t) => t.type === 'start');
  const byName = (n) => starts.filter((t) => t.name === n);

  const htmlTag = byName('html')[0];
  if (!htmlTag?.attrs.lang) err(file, '<html> is missing a lang attribute');

  const titles = byName('title');
  if (titles.length !== 1) err(file, `expected exactly 1 <title>, found ${titles.length}`);
  const titleText = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')
    .replace(/\s+/g, ' ').trim());
  if (!titleText) err(file, 'empty <title>');
  else {
    const len = [...titleText].length;
    if (len > TITLE_MAX) err(file, `<title> is ${len} characters (max ${TITLE_MAX}); search results will truncate it`);
    if (len < TITLE_MIN) err(file, `<title> is ${len} characters (min ${TITLE_MIN}); too short to describe the page`);
    if (titleOwners.has(titleText)) err(file, `<title> "${titleText}" duplicates ${titleOwners.get(titleText)}`);
    else titleOwners.set(titleText, file);
  }

  const h1s = byName('h1');
  if (h1s.length !== 1) err(file, `expected exactly 1 <h1>, found ${h1s.length}`);

  const metas = byName('meta');
  const metaNamed = (n) => metas.find((t) => (t.attrs.name || '').toLowerCase() === n);
  if (!metaNamed('viewport')) err(file, 'missing <meta name="viewport">');
  const desc = metaNamed('description');
  if (!desc?.attrs.content?.trim()) err(file, 'missing or empty <meta name="description">');
  else {
    // Search results truncate snippets at roughly 155-160 characters; very short ones get replaced.
    const len = [...desc.attrs.content.trim()].length;
    if (len > DESC_MAX) err(file, `meta description is ${len} characters (max ${DESC_MAX}); search results will truncate it`);
    if (len < DESC_MIN) err(file, `meta description is ${len} characters (min ${DESC_MIN}); too short to be a useful snippet`);
  }
  for (const key of ['og:description', 'twitter:description']) {
    const tag = metas.find((t) => t.attrs.property === key || t.attrs.name === key);
    const len = tag ? [...(tag.attrs.content || '').trim()].length : 0;
    if (tag && !len) err(file, `empty <meta ${key}>`);
    if (len > SOCIAL_DESC_MAX) err(file, `${key} is ${len} characters (max ${SOCIAL_DESC_MAX}); link previews will truncate it`);
  }
  for (const key of ['og:title', 'twitter:title']) {
    const tag = metas.find((t) => t.attrs.property === key || t.attrs.name === key);
    const len = tag ? [...decodeEntities(tag.attrs.content || '').trim()].length : 0;
    if (tag && !len) err(file, `empty <meta ${key}>`);
    if (len > SOCIAL_TITLE_MAX) err(file, `${key} is ${len} characters (max ${SOCIAL_TITLE_MAX}); link previews will truncate it`);
  }
  // Social share image: link previews fall back to a random page image (or none) without it.
  const metaVal = (key) => {
    const tag = metas.find((t) => t.attrs.property === key || t.attrs.name === key);
    return tag ? (tag.attrs.content || '').trim() : undefined;
  };
  const ogImage = metaVal('og:image');
  if (!ogImage) err(file, 'missing or empty <meta property="og:image">');
  else {
    if (!ogImage.startsWith(SITE_URL)) err(file, `og:image ${ogImage} is not an absolute URL under ${SITE_URL}`);
    else {
      const imgPath = decodeURIComponent(ogImage.slice(SITE_URL.length).split(/[?#]/)[0]);
      const info = inspectOgImage(imgPath);
      if (info.error) err(file, `og:image: ${info.error}`);
      else {
        if (info.width !== OG_W || info.height !== OG_H) {
          err(file, `og:image ${imgPath} is ${info.width}x${info.height}, expected ${OG_W}x${OG_H}`);
        }
        if (info.bytes > OG_MAX_BYTES) err(file, `og:image ${imgPath} is ${info.bytes} bytes (max ${OG_MAX_BYTES})`);
        const w = metaVal('og:image:width');
        const h = metaVal('og:image:height');
        if (w === undefined || h === undefined) err(file, 'og:image is missing og:image:width / og:image:height');
        else if (Number(w) !== info.width || Number(h) !== info.height) {
          err(file, `og:image:width/height say ${w}x${h}, but ${imgPath} is ${info.width}x${info.height}`);
        }
        const declaredType = metaVal('og:image:type');
        if (declaredType && declaredType !== `image/${info.type}`) {
          err(file, `og:image:type is ${declaredType}, but ${imgPath} is image/${info.type}`);
        }
      }
    }
    if (!metaVal('og:image:alt')) err(file, 'missing or empty <meta property="og:image:alt">');
    const twImage = metaVal('twitter:image');
    if (!twImage) err(file, 'missing <meta name="twitter:image"> (X falls back to no image)');
    else if (twImage !== ogImage) err(file, `twitter:image (${twImage}) differs from og:image (${ogImage})`);
    const card = metaVal('twitter:card');
    if (card !== 'summary_large_image') err(file, `twitter:card is ${card ?? 'missing'}, expected summary_large_image for a 1200x630 image`);
  }
  const robots = (metaNamed('robots')?.attrs.content || '').toLowerCase();
  const noindex = robots.includes('noindex');

  const canonical = byName('link').find((t) => (t.attrs.rel || '').split(/\s+/).includes('canonical'));
  if (!canonical) {
    if (!noindex) err(file, 'missing <link rel="canonical">');
  } else {
    const expected = file === 'index.html' ? SITE_URL : SITE_URL + file;
    if (canonical.attrs.href !== expected) err(file, `canonical is ${canonical.attrs.href}, expected ${expected}`);
  }
  const ogUrl = metas.find((t) => t.attrs.property === 'og:url');
  if (!noindex && ogUrl && canonical && ogUrl.attrs.content !== canonical.attrs.href) {
    err(file, `og:url (${ogUrl.attrs.content}) does not match canonical (${canonical.attrs.href})`);
  }

  const ids = new Map();
  for (const t of starts) {
    if (t.attrs.id === undefined) continue;
    if (ids.has(t.attrs.id)) err(file, `line ${t.line}: duplicate id="${t.attrs.id}" (first on line ${ids.get(t.attrs.id)})`);
    else ids.set(t.attrs.id, t.line);
  }
  idsByPage.set(file, new Set(ids.keys()));

  for (const img of byName('img')) {
    if (img.attrs.alt === undefined) err(file, `line ${img.line}: <img src="${img.attrs.src}"> has no alt attribute`);
  }

  for (const a of byName('a')) {
    if ((a.attrs.target || '') === '_blank' && !/noopener|noreferrer/.test(a.attrs.rel || '')) {
      err(file, `line ${a.line}: target="_blank" link to ${a.attrs.href} lacks rel="noopener"`);
    }
  }

  for (const s of scripts) {
    if ((s.attrs.type || '') !== 'application/ld+json') continue;
    try { JSON.parse(s.body); } catch (e) { err(file, `line ${s.line}: JSON-LD does not parse (${e.message})`); }
  }

  const links = [];
  for (const t of starts) {
    for (const attr of ['href', 'src', 'poster']) {
      if (t.attrs[attr] !== undefined) links.push({ url: t.attrs[attr], line: t.line, tag: t.name });
    }
    if (t.attrs.srcset) {
      for (const part of t.attrs.srcset.split(',')) {
        const url = part.trim().split(/\s+/)[0];
        if (url) links.push({ url, line: t.line, tag: t.name });
      }
    }
  }
  linksByPage.set(file, links);
  pageMeta.set(file, { noindex });
}

// ---------------------------------------------------------------- link resolution

function resolveLocal(fromFile, url, where) {
  if (!url || /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(url)) return;
  if (url.startsWith('/')) { err(where, `root-relative URL "${url}" breaks on the /CUS_AI_Website/ Pages path`); return; }
  const [pathPart, frag] = url.split('#');
  const path = decodeURIComponent(pathPart.split('?')[0]);
  let target = path === '' ? fromFile : normalize(join(dirname(fromFile), path));
  if (target.startsWith('..')) { err(where, `"${url}" points outside the site`); return; }
  const abs = join(ROOT, target);
  if (!existsSync(abs)) { err(where, `broken local link "${url}"`); return; }
  if (statSync(abs).isDirectory()) {
    target = join(target, 'index.html');
    if (!existsSync(join(ROOT, target))) { err(where, `"${url}" is a directory without index.html`); return; }
  }
  if (frag && frag !== 'top' && target.endsWith('.html')) {
    const ids = idsByPage.get(target);
    if (ids && !ids.has(decodeURIComponent(frag))) err(where, `"${url}" points at #${frag}, which does not exist on ${target}`);
  }
}

for (const [file, links] of linksByPage) {
  for (const l of links) {
    if (l.url === '#') continue;
    resolveLocal(file, l.url, `${file} line ${l.line}`);
  }
}

// ---------------------------------------------------------------- assistant (js/main.js)

if (existsSync(join(ROOT, 'js/main.js'))) {
  const js = read('js/main.js');
  const refs = new Set(js.match(/[\w-]+\.html(?:#[\w-]+)?/g) || []);
  for (const ref of refs) resolveLocal('index.html', ref, 'js/main.js');
}

// ---------------------------------------------------------------- sitemap + feed

const indexable = pages.filter((p) => !pageMeta.get(p).noindex);
const urlToFile = (u) => {
  if (!u.startsWith(SITE_URL)) return null;
  const rest = u.slice(SITE_URL.length);
  return rest === '' ? 'index.html' : rest;
};

if (existsSync(join(ROOT, 'sitemap.xml'))) {
  const xml = read('sitemap.xml');
  if (!/^<\?xml[^>]*\?>\s*<urlset[\s>]/.test(xml) || !/<\/urlset>\s*$/.test(xml)) err('sitemap.xml', 'not a well-formed <urlset> document');
  const opens = (xml.match(/<url>/g) || []).length;
  const closes = (xml.match(/<\/url>/g) || []).length;
  if (opens !== closes) err('sitemap.xml', `${opens} <url> vs ${closes} </url>`);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const listed = new Set();
  for (const loc of locs) {
    const f = urlToFile(loc);
    if (!f) { err('sitemap.xml', `<loc> ${loc} is not under ${SITE_URL}`); continue; }
    if (listed.has(f)) err('sitemap.xml', `${loc} is listed twice`);
    listed.add(f);
    if (!existsSync(join(ROOT, f))) err('sitemap.xml', `${loc} has no matching file`);
    else if (pageMeta.get(f)?.noindex) err('sitemap.xml', `${loc} is noindex and should not be listed`);
  }
  for (const p of indexable) if (!listed.has(p)) err('sitemap.xml', `indexable page ${p} is missing`);
  for (const m of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) err('sitemap.xml', `lastmod "${m[1]}" is not YYYY-MM-DD`);
  }
} else {
  err('sitemap.xml', 'file is missing');
}

if (existsSync(join(ROOT, 'robots.txt')) && !/Sitemap:\s*\S+sitemap\.xml/i.test(read('robots.txt'))) {
  err('robots.txt', 'does not point crawlers at sitemap.xml');
}

if (existsSync(join(ROOT, 'feed.xml'))) {
  const feed = read('feed.xml');
  for (const m of feed.matchAll(/<link>([^<]+)<\/link>/g)) {
    const f = urlToFile(m[1].trim());
    if (f !== null && !existsSync(join(ROOT, f))) err('feed.xml', `item link ${m[1]} has no matching file`);
  }
}

// ---------------------------------------------------------------- Lighthouse coverage

for (const cfg of ['lighthouserc.json', 'lighthouserc.mobile.json']) {
  if (!existsSync(join(ROOT, cfg))) continue;
  let urls = [];
  try { urls = JSON.parse(read(cfg)).ci.collect.url || []; } catch (e) { err(cfg, `does not parse (${e.message})`); continue; }
  const audited = new Set(urls.map((u) => u.replace(/^https?:\/\/[^/]+\//, '')));
  for (const p of pages) if (!audited.has(p)) err(cfg, `page ${p} is not audited (add http://localhost/${p})`);
  for (const a of audited) if (!pages.includes(a)) err(cfg, `audits ${a}, which does not exist`);
}

// ---------------------------------------------------------------- report

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
const linkCount = [...linksByPage.values()].reduce((n, l) => n + l.length, 0);
// 7. Per-page share images (scripts/share-images.config.json -> assets/og/<slug>.png).
const SHARE_CFG = 'scripts/share-images.config.json';
if (existsSync(join(ROOT, SHARE_CFG))) {
  let shareCfg = null;
  try { shareCfg = JSON.parse(read(SHARE_CFG)); } catch (e) { err(SHARE_CFG, `invalid JSON: ${e.message}`); }
  const used = new Set();
  const alts = new Map();
  for (const e of shareCfg?.images ?? []) {
    const rel = `assets/og/${e.slug}.png`;
    used.add(`${e.slug}.png`);
    if (!existsSync(join(ROOT, e.page))) { err(SHARE_CFG, `${e.page} does not exist`); continue; }
    const html = read(e.page);
    const want = `${SITE_URL}${rel}`;
    for (const [attr, name] of [['property', 'og:image'], ['name', 'twitter:image']]) {
      const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`));
      if (!m || m[1] !== want) err(e.page, `${name} should be its own share image ${rel} (see ${SHARE_CFG})`);
    }
    const alt = html.match(/<meta property="og:image:alt" content="([^"]*)"/)?.[1];
    if (alt) {
      if (alts.has(alt)) err(e.page, `og:image:alt duplicates ${alts.get(alt)}; describe this page's image`);
      else alts.set(alt, e.page);
    }
  }
  if (existsSync(join(ROOT, 'assets/og'))) {
    for (const f of readdirSync(join(ROOT, 'assets/og'))) {
      if (f.endsWith('.png') && !used.has(f)) err(`assets/og/${f}`, `not listed in ${SHARE_CFG} (unused share image)`);
    }
  }
}

console.log(`\nChecked ${pages.length} pages, ${linkCount} links/assets: ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
