# Build Progress Log

A running log of incremental daily work on the CUS Solution website & AI assistant.

## Day 43 — 2026-12-11
- **Per-page social share images** — closes the "Per-page share images" Next-up item. Links to the four service practices and the eight Insights articles now preview on LinkedIn/X with their own card instead of the generic site image.
  - 12 new 1200×630 cards in `assets/og/` (one per service-detail page and Insights article): CUS logo + wordmark, a cyan "Services" / "Insights · <topic>" pill, the page's headline in Sora, a tag line of that practice's real capabilities (service pages), and the site URL — matching the existing `og-image.png` look. ~50 KB each after palette compression (from ~245 KB).
  - Each page's `og:image`, `twitter:image` and JSON-LD `image` now point at its own card, and `og:image:alt` describes that card. Publisher logo in JSON-LD and all other pages are unchanged.
  - New `scripts/share-images.config.json` (page, kicker, title, tags, alt), `scripts/make-share-images.mjs` (Playwright renderer using the self-hosted Sora/Inter fonts inlined as data URLs; fails if fonts don't load or text overflows the card; rewrites the page tags) and `scripts/optimize-share-images.py` (Pillow 256-colour quantize). README gains a "Social share images" section.
  - `scripts/check-site.mjs` now also fails when a configured page doesn't use its own `assets/og/<slug>.png`, when an image in `assets/og/` isn't in the config, or when two pages share an `og:image:alt`. Sitemap `lastmod` bumped for the 12 pages.
- Verified: viewed rendered cards (correct fonts, no overflow); `npm run check` passes (25 pages, 1,579 links/assets, 0 errors; the existing 1200×630 size check covers the new PNGs); a mutated copy with a page reverted to the default image, a stray PNG and a duplicated alt reported all 4 errors and exited 1; `node --check` on all scripts and `js/main.js`.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Share cards for the remaining hub pages (About, Services, Industries, Careers, Students, Insights index) so every page previews with its own headline.

## Day 42 — 2026-12-08
- **Social share image check** — closes the "og:image exists and is 1200×630" Next-up item, so a page can no longer ship with a blank or cropped LinkedIn/X preview.
  - `scripts/check-site.mjs` now fails when a page has no `og:image`, `og:image:width`/`height` or `og:image:alt`; when the image URL is not an absolute URL under the site; when the file is missing or not a PNG/JPEG; when its real pixel size (read from the PNG IHDR or JPEG SOF header, still zero dependencies) is not 1200×630 or differs from the declared width/height (or a declared `og:image:type` is wrong); when it is over 5 MB; when `twitter:image` is missing or differs from `og:image`; or when `twitter:card` is not `summary_large_image`. Each image file is read once and cached across pages.
  - README "Site checks" section updated. No pages needed changes: all 25 already share `assets/og-image.png` (1200×630).
- Verified: `npm run check` passes (25 pages, 1,579 links/assets, 0 errors); a mutated copy with a wrong declared width, a removed `og:image`, a missing image file, a removed `twitter:image`, a `summary` card and a 600×315 image reported all eight resulting errors and exited 1; `node --check` on the script.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Per-page share images (e.g. one per service practice and Insights article) now that the checker guards their size.

## Day 41 — 2026-12-07
- **Search-length page titles + an enforced title check** — closes the "Review `<title>` lengths" Next-up item.
  - 13 of 25 pages had `<title>`s over ~60 characters (up to 103), which search results cut off. Rewrote them to 34–59 characters, each ending in "| CUS Solution": Careers, Contact, Industries, Services, Students and all eight Insights articles (the " | CUS Solution Insights" suffix is dropped). On-page `<h1>`s, JSON-LD headlines and `feed.xml` titles are unchanged.
  - Insights articles' `og:title`/`twitter:title` now carry the full article headline (38–79 chars) without the old suffix, so LinkedIn/X previews show the real headline. Other pages' social titles were already short and are unchanged.
  - `scripts/check-site.mjs` now fails when a `<title>` is outside 15–60 characters (entity-decoded, counted as code points), when two pages share a title, or when an `og:title`/`twitter:title` is empty or over 90. README "Site checks" updated; sitemap `lastmod` bumped for the 13 retitled pages.
- Verified: `npm run check` passes (25 pages, 1,579 links/assets, 0 errors); a mutated copy with a 74-char title, a 3-char title, a duplicated title and an empty `og:title` reported all four and exited 1; `node --check` on the scripts and `js/main.js`.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Add a check that each page's `og:image` file exists and is 1200×630, and that every page sets one.

## Day 40 — 2026-12-02
- **Search-snippet-length meta descriptions + an enforced limit** — closes the top "Next up" item.
  - Rewrote all 22 meta descriptions that were over 160 characters to 131–150 characters, keeping each page's key services/terms and the brand name up front. Where a page's `og:description`, `twitter:description` or JSON-LD `description` reused the same long text (service-detail pages and Insights articles), they were updated to match, so link previews and structured data agree with the snippet.
  - `scripts/check-site.mjs` now fails the build when a meta description is over 160 or under 50 characters, or when an `og:description`/`twitter:description` is empty or over 200 (counted as Unicode code points). README "Site checks" section updated.
- Verified: `npm run check` passes (25 pages, 1,579 links/assets, 0 errors); a mutated copy with a 170-char description, an empty `og:description` and a 5-char description reported all three and exited 1; `node --check` on both scripts.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Review `<title>` lengths (keep under ~60 characters) and add a matching check.

## Day 39 (follow-up 2) — 2026-12-01
- **Deploy-time cache busting.** Snehith tested the chat-memory change right after it went live and still saw the old behavior. GitHub Pages serves `js/` and `css/` with `max-age=600`, so a browser that loaded the site before the deploy keeps running the old `main.js` for up to 10 minutes. `deploy.yml` now stamps every local stylesheet/script URL in the published HTML with the commit (`js/main.js?v=<sha7>`), so each deploy is fetched fresh. Source HTML in the repo is unchanged.
- Re-verified on the live site (Chromium): clicking an answer button inside the chat ("Explore services") and then a header nav link both keep the conversation and the open panel. Also works from `file://`.

## Day 39 (follow-up) — 2026-12-01
- **AI assistant remembers the conversation for the whole browser session** (requested by Snehith). Previously every page navigation reloaded the widget and wiped the chat.
  - `js/main.js`: the transcript (messages, action buttons, latest follow-up chips), the RAG `history` and the panel's open/closed state are saved to `sessionStorage` (`cus-assistant-session-v1`, capped at 60 messages) after every message and toggle, and restored on each page load. If the chat was open it reopens on the next page without stealing focus. Storage access is wrapped in try/catch so the chat still works in memory where storage is blocked.
  - New "New chat" button in the assistant header (injected by `main.js`, so no page markup changed) clears the saved conversation and restarts with the greeting. Styles in `css/styles.css` (`.chat-head-actions`, `.chat-reset`).
  - Privacy Policy sections 2 and 5 now say the chat is kept in session storage for that tab only, never sent anywhere, and cleared on tab close or "New chat"; last-updated date and sitemap `lastmod` bumped.
- Verified with Playwright: a two-question chat on the home page reappears identically on about.html with the panel open and one set of follow-up chips; a closed panel stays closed across navigation; history keeps growing across pages; "New chat" resets to the greeting and stays reset after reload; a fresh browser session starts empty; no page errors. `node --check js/main.js` and `npm run check` (0 errors) pass.

## Day 39 — 2026-12-01
- **Automated site checks in CI** — closes the "automated link/HTML validation step" Next-up item, so the manual checks every past entry described now run on every push and pull request.
  - New `scripts/check-site.mjs` (zero dependencies, Node >= 18): HTML tag balance with line numbers; `<html lang>`, viewport, meta description and canonical present; canonical and `og:url` match the page's real URL; exactly one `<title>` and one `<h1>`; no duplicate ids; every `<img>` has `alt`; `target="_blank"` links carry `rel="noopener"`; JSON-LD parses; every local `href`/`src`/`srcset` resolves and every `#fragment` exists on its target page; root-relative URLs are rejected (they break under the `/CUS_AI_Website/` Pages path); `.html` links inside `js/main.js` (assistant actions) exist; `sitemap.xml` lists every indexable page, no `noindex` pages, no duplicates, valid `lastmod`; `robots.txt` points at the sitemap; `feed.xml` item links exist; both `lighthouserc*.json` files audit every page.
  - New `.github/workflows/site-checks.yml` runs `node --check` on the JS plus the validator (no install, seconds).
  - `npm run check` script; README gains a "Site checks" section.
- Current site passes clean: 25 pages, 1,579 links/assets, 0 errors.
- Verified the checker actually catches problems with a mutated copy of the site: a typo'd nav link, a missing `#fragment`, an unclosed `<section>`, a wrong sitemap URL, a page dropped from the mobile Lighthouse config, a broken assistant link, an `<img>` without alt and an unsafe `target="_blank"` were each reported with file and line, and the script exited 1.
- Observation (not enforced): 19 pages have meta descriptions over 160 characters, which search results may truncate.

### Next up
- Tighten the 19 meta descriptions over ~160 characters, then add a length check to `check-site.mjs`.
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).

## Day 38 — 2026-11-23
- **Mobile Lighthouse pass + full-site coverage for the quality gate** — closes the "mobile-preset Lighthouse pass" Next-up item.
  - New `lighthouserc.mobile.json`: same assertions as desktop but with Lighthouse's default mobile emulation (Moto G-class viewport, simulated slow-4G + 4x CPU throttling).
  - `.github/workflows/lighthouse.yml` now runs a `desktop` / `mobile` matrix (`fail-fast: false`, per-form-factor job names and report artifacts `lighthouse-reports-desktop` / `-mobile`), so a phone-only regression shows as its own failed check.
  - Both configs now audit **all 25 pages** (was 9), including the 404, privacy, terms, FAQ, students, industries, the four service-detail pages and all eight Insights articles.
  - Performance score >= 90 promoted from warning to **error** on both form factors (every page scored 100 locally on both, with LCP ~1.66 s and TBT <= 44 ms on throttled mobile). LCP/TBT remain warnings.
  - Switched to `assertMatrix`: the 404 page is intentionally `noindex`, so for it the SEO category score is replaced by the individual SEO audits (title, meta description, status code, link text, crawlable anchors, robots.txt, hreflang, canonical) with only `is-crawlable` off.
  - `npm run lighthouse` (desktop), `lighthouse:mobile`, `lighthouse:all` scripts; README quality-gate section rewritten.
- No site pages changed — the mobile audit found no accessibility, SEO, best-practice or performance issues to fix.
- Verified: `lhci autorun` with both committed configs over all 25 pages exits 0 (all 50 runs: performance/accessibility/best-practices/SEO 100, except the expected 404 SEO score handled by the matrix); workflow YAML and all JSON configs parse; Tailwind rebuild produced no CSS diff.
- Note: when a new page is added, add its URL to both `lighthouserc.json` and `lighthouserc.mobile.json`.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Automated link/HTML validation step in CI (tag balance, local href/src sweep, sitemap coverage) so the manual checks run on every push.

## Day 37 — 2026-11-19
- **Lighthouse CI quality gate** — closes the top "Next up" item. New `.github/workflows/lighthouse.yml` runs on every push to `main`, every pull request and on demand: builds the Tailwind CSS, then `@lhci/cli@0.15.1 autorun` audits nine representative pages (home, about, services, cloud-solutions, careers, contact, booking, insights, one article) with the desktop preset. Reports are uploaded as the `lighthouse-reports` artifact. Kept separate from the Pages deploy so a regression shows as a failed check without blocking a hotfix deploy.
  - `lighthouserc.json` thresholds: accessibility = 100 and SEO = 100 (errors), best practices >= 95, CLS < 0.1; page-weight budgets via `resource-summary` (total < 450 KB, JS < 60 KB, CSS < 40 KB, fonts < 160 KB, images < 200 KB, 0 third-party requests). Performance >= 90, LCP < 2.5 s and TBT < 200 ms are warnings (CI runners are noisy). `npm run lighthouse` runs it locally; `.lighthouseci/` is git-ignored.
- **Accessibility fixes the gate surfaced (all 25 pages):**
  - Header wordmark "Solution" moved from `brand-400` to a new `brand-300` (#82a5ff) token for stronger contrast on the translucent navy header.
  - Footer column headings changed from `<h4>` to `<h2>` (same classes, no visual change) — fixes skipped heading levels.
  - Category pills on light "Related reading"/article cards now use `text-brand-600` / `text-cyan-700` (were below 3:1, now >= 4.5:1).
  - `services.html` "Learn more" links get visually hidden context ("about Technology Consulting", etc.) for descriptive link text.
  - **Visible bug fixed on `insights.html`:** the Featured article card is a dark card but sat in a white section, so its white headline was invisible. The section is now `section-dark` (cyan label, padded card). The "Browse by topic" pills used the dark-surface `.chip` style on white; they now use a light pill with a navy label.
- Note: an earlier attempt at this change today was prepared but never reached the repo; it was re-applied on top of the current `main` and the Tailwind CSS rebuilt.
- Verified: full `lhci autorun` with the committed config on the nine gated pages exits 0 (all error-level assertions pass); `node --check js/main.js`; HTML tag-balance + local href/src sweep clean on all 25 pages; rebuilt `css/tailwind.css` contains the new `brand-300`, `cyan-700` and pill utilities.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Add a mobile-preset Lighthouse pass (and possibly raise the performance warning to an error once CI scores are stable).

## Day 36 — 2026-11-17
- **Self-hosted the Inter and Sora web fonts (performance + privacy)** — closes the "self-host the fonts" half of the performance Next-up item. Every page previously loaded a render-path stylesheet from `fonts.googleapis.com` and then woff2 files from `fonts.gstatic.com` (two extra third-party DNS/TLS connections plus a print/onload swap trick and a `<noscript>` fallback).
  - Added `fonts/` with the variable woff2 files Google serves (Inter v20 and Sora v17, `latin` + `latin-ext` subsets, ~170 KB total; a browser only downloads the subset a page needs) plus each family's SIL OFL 1.1 license (`OFL-Inter.txt`, `OFL-Sora.txt`).
  - New `css/fonts.css` declares the four `@font-face` rules with weight ranges (Inter 400–700, Sora 600–800), the same `unicode-range` splits and `font-display: swap`.
  - All 25 pages (incl. 404) now `preload` the two latin woff2 files and link `css/fonts.css`; the Google Fonts preconnects, async stylesheet and noscript fallback were removed. No page makes a third-party request at load any more.
  - Privacy Policy section 4 updated (no longer says the browser requests fonts from Google), last-updated date and sitemap `lastmod` bumped. README structure lists `css/fonts.css` and `fonts/`.
- Verified: Playwright full-page screenshots of all 25 pages at 1280px and 390px, before vs. after — 46/50 pixel-identical; the 4 with small diffs were re-shot and matched (the baseline itself varied run-to-run on those pages, i.e. render noise, not the font swap). `document.fonts` shows Inter + Sora loaded from the self-hosted files with 0 font requests to Google. HTML tag-balance + local href/src sweep clean on all 25 pages; font URLs in `css/fonts.css` resolve; sitemap.xml parses; `node --check js/main.js` passes (no JS changed).

### Next up
- Add a Lighthouse CI budget check (performance/accessibility/SEO thresholds) to the deploy workflow.
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).

## Day 35 — 2026-11-12
- **Terms of Use page (`terms.html`)** — closes the top "Next up" item. Plain-language terms in the same layout as `privacy.html` (hero with Home / Terms of Use breadcrumb, BreadcrumbList JSON-LD, OG/Twitter meta, canonical), covering: agreement to terms, acceptable use, information-is-general (no professional/legal advice, no client relationship), the AI Assistant (automated answers, confirm with the team), careers (no job offers or placement guarantees on the site, no candidate fees), intellectual property (short quotes with attribution welcome), third-party links/services, disclaimers and limitation of liability, changes, and contact. Last-updated stamp + "not legal advice" note.
- **Wired into the site:** "Terms of Use" link added next to "Privacy Policy" in the footer bottom bar on all 25 pages (including 404); `terms.html` added to `sitemap.xml`.
- **Privacy Policy refresh:** section 4 still said pages load the Tailwind CSS CDN — corrected now that styling is precompiled and self-hosted (only Google Fonts is third-party); added a cross-link to the Terms; bumped last-updated date and sitemap `lastmod`.
- **Assistant:** new `terms` intent in `CUS_KB` (terms of use/service, acceptable use, disclaimer, copyright, quoting articles) with a "Read the terms of use" action and follow-up chips.
- Verified: `node --check js/main.js`; Node routing harness (terms / quoting / privacy / services questions all route as intended); HTML tag-balance clean on all 25 pages; local href/src sweep found 0 broken links; JSON-LD and sitemap.xml parse; Tailwind rebuild produced no CSS diff (page reuses existing classes).

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Performance: self-host the Inter/Sora fonts (drop the Google Fonts round-trip) and add a Lighthouse CI budget check to the deploy workflow.

## Day 34 — 2026-11-11
- **Privacy Policy restored and shipped:** the Nov 9 Privacy Policy work never reached the repo (the GitHub token had expired), and the Tailwind precompile run later overwrote the local footer/JS/sitemap changes. Re-applied on top of the precompiled build: `privacy.html` now links `css/tailwind.css` (CDN script, inline config and CDN preconnects removed); "Privacy Policy" link restored in the footer bottom bar on all 23 other pages; `privacy` intent, action button and follow-up chips restored in `CUS_KB` (`js/main.js`); `privacy.html` entry added to `sitemap.xml`. Rebuilt `css/tailwind.css` so it includes the privacy page's classes.
- Token renewed in `.github-token`; the precompiled-Tailwind build files (css/tailwind.css, tailwind.config.js, src/, package.json, lockfile, workflow build step) were pushed separately after a brief window where the pages linked a stylesheet that wasn't yet in the repo.
- Verified: `node --check js/main.js`; HTML tag-balance + local href/src sweep clean on all 24 pages; JSON-LD, sitemap.xml and feed.xml parse.

### Next up
- Terms of Use page (footer link next to Privacy Policy).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).

## Day 33 — 2026-11-11
- **Replaced the Tailwind Play CDN with a precompiled stylesheet (performance):** closes the long-standing "pin a compiled Tailwind build" Next-up item. Every page previously loaded `cdn.tailwindcss.com` (a ~400 KB JavaScript compiler that generates CSS in the browser at runtime, causing an unstyled flash and blocking render) plus an inline `tailwind.config` script. All 23 pages now link a static, minified `css/tailwind.css` (~18 KB) instead, and the CDN `preconnect`/`dns-prefetch` hints were removed.
  - Added `tailwind.config.js` (identical brand theme: navy/brand/cyan colors, Inter/Sora fonts; content globs `./*.html` + `./js/**/*.js`), `src/tailwind.css` entry, and `package.json` (pinned `tailwindcss@3.4.19`, `build:css` / `watch:css` scripts) with a lockfile. `node_modules/` was already git-ignored.
  - Deploy workflow now runs `npm ci && npm run build:css` before uploading the Pages artifact (then removes `node_modules`), so deployed CSS can never go stale even if a local rebuild is forgotten. README documents the build.
- Verified: visual regression — full-page Playwright screenshots of all 23 pages at desktop (1280px) and mobile (390px), before (CDN) vs. after (compiled), were pixel-identical (0 differing pixels above threshold across 46 comparisons); compiled CSS hash matched between two independent builds; HTML tag-balance + local href/src sweep clean on all pages; no JS touched.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Performance follow-ups: self-host the Inter/Sora fonts (drop the Google Fonts round-trip) and add a Lighthouse CI budget check to the deploy workflow.

## Day 32 — 2026-10-28
- **Assistant routing + follow-up chips (`js/main.js`, `css/styles.css`):** `matchKB` now weights each keyword hit by its word count, so specific multi-word keys (e.g. "cloud cost", "contract to hire") outrank broad single words instead of tying on KB order — closes the Day 31 scoring item. Each answer now also renders up to three on-topic follow-up question chips (chosen from the answer's primary action page via a `FOLLOWUPS` map); clicking one submits it and clears the previous chips. RAG-backend replies are unaffected (no chips unless supplied).
- Verified: `node --check js/main.js` passes; a Node harness ran six sample questions through the new scoring and follow-up lookup, all routed as intended; no HTML touched.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section (real, attributable quotes only — none available yet).
- Further performance: pin a compiled Tailwind build to drop the runtime CDN compiler (needs a light build step).

## Day 31 — 2026-10-27
- **Expanded the AI assistant's grounded knowledge base (`CUS_KB` in `js/main.js`) with seven topic-specific intents**, closing the Day 30 "Next up" item and connecting the assistant to every Insights article (previously only the security article was reachable from a chat answer):
  - **Regulated industries / compliance** (HIPAA, SOX, PCI, GDPR, SOC 2, audit, FDA/GxP, data privacy) → `insights-regulated-industries.html` + Industries + booking.
  - **Cloud cost / FinOps** (cloud spend, right-sizing, reserved instances, savings plans) → `insights-cloud-cost.html` + Cloud Solutions.
  - **Enterprise AI adoption** (pilot to production, GenAI/LLM, AI governance, MLOps) → `insights-ai-adoption.html`.
  - **Legacy modernization** (mainframe, monolith, strangler-fig, tech debt) → `insights-legacy-modernization.html` + Technology Consulting.
  - **SRE / reliability** (uptime, outages, SLOs, error budgets, observability, on-call) → `insights-sre-reliability.html` + Cloud Solutions.
  - **Staffing models** (contract, contract-to-hire, direct hire, C2C/W2) → `insights-tech-staffing.html` + booking.
  - **New-grad portfolio / job search** (resume, side projects, interview prep) → `insights-new-grad-portfolio.html` + Students + Careers.
  - New intents are inserted ahead of the general Cybersecurity entry and use multi-word, high-signal keys so they outscore the broad practice intents on specific questions, while generic questions ("zero trust security", "cloud migration on AWS", "what jobs are open") still route to the original answers. Answers paraphrase each article's published summary — no new claims (no certifications or client names).
  - Refreshed the general Insights answer to list all eight article topics.
- Verified: `node --check js/main.js` passes; a Node routing harness ran 12 sample questions through the assistant's exact scoring logic (12/12 routed as intended — one initial miss on "AI pilot" vs. the Data & AI intent was fixed by adding a `pilot` key); every `href` referenced by the KB's action buttons resolves to an existing file; HTML tag-balance check clean across all pages (no HTML touched this run).

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).
- Assistant: consider weighting multi-word keys above single-word keys in `matchKB` scoring (currently every substring hit scores 1, so ties fall to KB order), and suggested follow-up chips under answers.

## Day 30 — 2026-10-22
- **Published an eighth Insights article: `insights-regulated-industries.html`** ("Compliance Isn't a Checkbox: Building Technology That Fits Regulated Industries") — closes a real content gap: of the seven "Browse by topic" chips on `insights.html` (Cloud, Software, AI & Data, Engineering, Security, Careers & Staffing, Industries), "Industries" was the only one with zero backing article in the "Latest articles" grid. The new piece covers what genuinely changes by sector (PHI/audit trails in healthcare, SOC 2/PCI reconciliation accuracy in finance, OT/IT traceability in manufacturing), what doesn't (testing, least-privilege access, observability), and a three-part framework — compliance-aware by design, domain-fluent staffing, outcome-focused delivery — lifted directly from `industries.html`'s existing "How We Serve" trio so the article and the service page stay consistent. Carries full BreadcrumbList + BlogPosting JSON-LD, OG/Twitter meta, and canonical tag matching every other article.
- **Wired the new article into the site:** added it as the lead card in `insights.html`'s "Latest articles" grid; added reciprocal Related Reading cards to `insights-cybersecurity-resilience.html` and `insights-tech-staffing.html` (widened both grids from `md:grid-cols-2` to `md:grid-cols-3`) so the cross-link graph is symmetric from day one, following the same pattern used for the Security article's rollout; added the new item to `feed.xml` (newest-first) and a new `sitemap.xml` entry, bumping `lastmod` on `insights.html`, `insights-tech-staffing.html`, and `insights-cybersecurity-resilience.html` to reflect their content changes.
- Verified: `node --check js/main.js` passes (unchanged, no JS touched this run); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 23 pages (22 existing + the new article); a local href/src resolution sweep found zero broken links; all 36 JSON-LD blocks site-wide (34 existing + 2 new) parse as valid JSON; `feed.xml` and `sitemap.xml` both parse as valid XML (`sitemap.xml` now lists 22 URLs).

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).
- Consider expanding the assistant's `CUS_KB` in `js/main.js` with an explicit "regulated industries / compliance" intent that surfaces the new article alongside the existing Industries page.

## Day 29 — 2026-10-19
- **Site-wide RSS feed link in the footer:** closed the Day 28 "Next up" item noting `feed.xml` was only discoverable from `insights.html`'s inline "Subscribe via RSS" link (plus the `<link rel="alternate">` autodiscovery tag already on every page's `<head>`). Added a visible "RSS Feed" link to the footer's "Connect" column, right after Instagram, across all 22 pages — so the feed is reachable from anywhere on the site, not just the blog index, matching how LinkedIn/Instagram/email are already surfaced there.
- No JS, JSON-LD, or page content otherwise touched — a single, additive footer-link change applied identically everywhere.
- Verified: `node --check js/main.js` passes (unchanged); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 22 pages; confirmed the new "RSS Feed" link is present on all 22 pages; a local href/src resolution sweep found zero broken links (including the footer's new `feed.xml` reference, which already existed at the repo root).

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 28 — 2026-10-15
- **Added a real RSS feed for the Insights blog (`feed.xml`):** RSS 2.0 with all 7 published articles (title, link, guid, pubDate, description, category), sorted newest-first by `datePublished`, plus an `atom:link rel="self"` and channel image. This gives the blog an actual subscription mechanism — the existing "Subscribe" form only composes a `mailto:` request, which the UI already flags as not storing any data, so the feed is a zero-maintenance, no-backend way to let readers (and feed readers/aggregators) follow new posts without handing over an email address.
- **Wired RSS autodiscovery site-wide:** added `<link rel="alternate" type="application/rss+xml" href="feed.xml">` to the `<head>` of all 22 pages (same pattern as the Day 26 favicon rollout), so browsers and feed readers can discover the feed from any page. Added a visible "Subscribe via RSS" link next to the newsletter form on `insights.html` for readers who'd rather not share an email address.
- **Added `prefers-reduced-motion` support to `css/styles.css`:** users who have asked their OS/browser to minimize motion now get `scroll-behavior: auto`, no scroll-reveal transition/transform, and no industries marquee animation — a small, sitewide accessibility gap (the reveal-on-scroll and marquee animations had no reduced-motion fallback anywhere in the stylesheet) closed in one shared file.
- Verified: `node --check js/main.js` passes (unchanged); CSS brace balance 84/84; an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 22 pages; all 34 JSON-LD blocks site-wide still parse as valid JSON; a local href/src resolution sweep found zero broken links (including the new `feed.xml` references); `feed.xml` and `sitemap.xml` both parse as valid XML.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).
- Consider adding `feed.xml` as a secondary nav/footer link site-wide (currently only linked from the Insights page) if readers ask for it elsewhere.

## Day 27 — 2026-10-12
- **Added `Service` structured data (schema.org JSON-LD) to all four service-detail pages** (`technology-consulting.html`, `software-development.html`, `cloud-solutions.html`, `engineering-services.html`) — closes the Day 26 "Next up" item flagging that these pages carried only `BreadcrumbList` JSON-LD while every other content type (Organization, FAQPage, BlogPosting) already had matching structured data.
  - Each block mirrors the page's visible content exactly: `name`/`serviceType` match the `<h1>` practice name, `description` matches the page's meta description, `provider` is the CUS Solution `Organization` (name, url, email, phone), `areaServed` is the United States, and `url` is the page's own canonical URL.
  - A `hasOfferCatalog` (`OfferCatalog`) lists all six visible capability cards from each page's "What We Deliver" grid as `Offer` → `itemOffered` `Service` entries, with `name`/`description` copied verbatim from the on-page `<h3>`/`<p>` text (24 capabilities total across the four pages) — so the markup can never drift from what a reader sees.
  - Inserted as a second `<script type="application/ld+json">` block on each page, immediately after the existing `BreadcrumbList` block and before `</head>`. No visible markup, CSS, or JS changed.
- Verified: an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 22 pages; all 34 JSON-LD blocks site-wide (30 existing + 4 new `Service` blocks) parse as valid JSON; a local href/src resolution sweep found zero broken links; `node --check js/main.js` passes (unchanged, no JS touched this run).

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 26 — 2026-10-08
- **Added a complete site favicon and app-icon set** — the site previously shipped zero favicon references anywhere, so every browser tab, bookmark, and mobile home-screen add fell back to a generic blank-page icon. Built a brand-accurate icon matching the header/footer globe mark (the circle + meridian glyph on the brand-500→brand-600 gradient square): a scalable `favicon.svg` (hand-authored, matches the mark's exact paths), raster fallbacks generated with Pillow (`favicon-16.png`, `favicon-32.png`, `favicon.ico` multi-size, `apple-touch-icon.png` at 180×180 with a solid non-transparent background per Apple's guidance, and `android-chrome-192/512.png`), and a `site.webmanifest` (name, theme/background color `#0a1633`, icon list) for Android "Add to Home Screen" support.
- **Wired the full icon set into all 21 existing pages** — inserted the same six `<link rel="icon"/"apple-touch-icon"/"manifest">` tags immediately after each page's existing `theme-color` meta tag, so every page now resolves a tab icon instead of a 404 on the implicit `/favicon.ico` request browsers make.
- **Added `404.html`** — GitHub Pages automatically serves a repo-root `404.html` for any unmatched path on project sites, and none existed, so broken/mistyped links previously hit GitHub's generic error page (off-brand, no way back into the site). Built one reusing the shared header, footer, and AI chat widget, with `noindex, follow` robots meta (error pages shouldn't rank), a short "this page wandered off" message, and quick-link cards back to Services, Careers, Industries, and FAQ. Confirmed it is intentionally excluded from `sitemap.xml` (still 21 URLs, unchanged) since `robots.txt`'s existing `Allow: /` already covers it with no edit needed.
- Verified: `node --check js/main.js` passes (unchanged); CSS brace balance 80/80 (unchanged); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 22 pages (21 existing + new `404.html`); a local href/src resolution sweep found zero broken links, confirming every new icon/manifest file reference resolves; `sitemap.xml` still parses as valid XML with 21 URLs and no 404.html entry; spot-checked the generated PNG icons visually (32px favicon and 180px apple-touch-icon) to confirm the gradient and globe glyph render cleanly and match the live header mark.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Add `Service` schema (schema.org) JSON-LD to the four service-detail pages (technology-consulting, software-development, cloud-solutions, engineering-services) — currently only BreadcrumbList is present there.
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 25 — 2026-10-05
- **Made the Insights cross-link graph symmetric** — closes the Day 24 "Next up" item flagging that the new Security article (`insights-cybersecurity-resilience.html`) was only linked *from* its two Related Reading picks (SRE Reliability, AI Adoption) but not *back from* them. Added a third Related Reading card for the Security article to both `insights-ai-adoption.html` and `insights-sre-reliability.html`, each with a context-specific blurb (AI piece: "the security foundation production AI systems also need"; SRE piece: "the security practices that complement reliability engineering") reusing the same cyan "Security" category chip and 6-min-read badge as the source article.
- **Grid layout:** widened the Related Reading section on both pages from `md:grid-cols-2` to `md:grid-cols-3` to fit the third card without disturbing the two existing cards or their copy.
- **SEO:** bumped `lastmod` to 2026-10-05 for `insights-ai-adoption.html` and `insights-sre-reliability.html` in `sitemap.xml` (both pages' visible content changed; no new URLs added, no other pages touched).
- Verified: `node --check js/main.js` passes (unchanged); CSS brace balance 80/80 (unchanged); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags, exactly one `<main>`, and zero SVGs missing `aria-hidden`/`role` across all 21 pages; a local href/src resolution sweep found zero broken links; all 30 JSON-LD blocks site-wide parse as valid JSON; `sitemap.xml` parses as valid XML (21 URLs); confirmed both new cross-links resolve to the existing Security article with no self-links.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 24 — 2026-10-02
- **Published a seventh Insights article: `insights-cybersecurity-resilience.html`** ("Zero Trust Isn't a Product: A Practical Cybersecurity Roadmap for Growing Enterprises") — fills the one specialized capability (Cybersecurity) that had service-page coverage but no Insights content, alongside Data & AI, Cloud, Engineering, Software, Staffing, and Careers. Covers identity-first zero trust, cloud misconfiguration as the real top risk, risk-assessment-driven compliance, and rehearsed incident response, with a Key Takeaways card and a Related Reading section cross-linking to the AI Adoption and SRE Reliability articles. Carries the full BreadcrumbList + BlogPosting JSON-LD, OG/Twitter meta, and canonical tag matching every other article.
- **Wired the new article into the site:** added it as the lead card in `insights.html`'s "Latest articles" grid and a new "Security" chip under "Browse by topic" (linking to a new `id="cybersecurity"` anchor added to the matching card in `services.html`'s Specialized Capabilities section, since Cybersecurity has no standalone service-detail page). Added the URL to `sitemap.xml` and bumped `lastmod` on `insights.html` and `services.html`.
- **Assistant KB:** expanded the existing `security/cyber/cybersecurity/...` intent in `js/main.js` with `zero trust`, `breach`, and `incident response` trigger keywords, and added a secondary "Read the security roadmap" action linking to the new article so security questions in the chat now surface both the service page and the write-up.
- Verified: `node --check js/main.js` passes; CSS brace balance (80/80); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 21 pages (20 existing + the new article); a local href/src resolution sweep found zero broken links; all JSON-LD blocks site-wide (including the two new ones) parse as valid JSON; confirmed the services.html `#cybersecurity` anchor resolves to the correct card.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Retrofit the new Security article into the existing Related Reading sections of `insights-ai-adoption.html` and `insights-sre-reliability.html` (currently only linked one-way) so the cross-link graph is symmetric.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 23 — 2026-09-28
- **Converged the homepage's inline FAQ with the standalone `faq.html`** — closes the Day 22 "Next up" item flagging that the two could drift. Confirmed the 4 questions shared between `index.html`'s 5-question inline FAQ and `faq.html`'s 16-question set already matched verbatim (question text and answer text identical, including the FAQPage JSON-LD), so no content rewrite was needed. Added a "View all FAQs" link (reusing the site's existing arrow-link pattern from the Services cards) directly under the homepage's FAQ accordion, pointing to `faq.html`, so the homepage is explicit that it shows a subset and readers can reach the full categorized list in one click.
- No JS, JSON-LD, or other pages touched — a single, additive markup change to `index.html`.
- Verified: `node --check js/main.js` passes (unchanged); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` across all 20 pages; a local href/src resolution sweep found zero broken links, including the new `faq.html` link.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 22 — 2026-09-25
- **Added `FAQPage` structured data to the homepage's inline `#faq` section** (`index.html`) — the last page on the site with visible FAQ content but no matching JSON-LD (the standalone `faq.html` already had it). The block mirrors the 5 visible `<details>/<summary>` Q&As exactly (What does CUS Solution do? / Do your consultants work on real client projects? / Why aren't your clients listed publicly? / What types of technology projects do you deliver? / How do I hire talent or explore careers?), sitting alongside the existing `Organization` JSON-LD just before `</head>`. Makes the homepage eligible for FAQ rich results in addition to the dedicated FAQ page.
- **Added `keywords` and `timeRequired` fields to all six `BlogPosting` JSON-LD blocks** (the Insights articles) — closes the Day 21 "Next up" item now that a lightweight taxonomy exists. `timeRequired` is an ISO 8601 duration (e.g. `PT6M`) taken directly from each article's own visible "N min read" badge, so it can never drift from what a reader sees. `keywords` is a short, grounded comma-separated list per article drawn from its real H2 headings/topic (e.g. cloud-cost: FinOps, right-sizing, commitment planning; SRE: SLOs, error budgets, blameless postmortems; new-grad portfolio: tech portfolio, early career, job search projects).
- Verified: `node --check js/main.js` passes (unchanged); every JSON-LD block across all 20 pages (22 total blocks) parses as valid JSON; an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags and exactly one `<main>` per page; a local href/src resolution sweep found zero broken links.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Converge the homepage's inline FAQ and the standalone `faq.html` content set (homepage currently shows a 5-question subset; consider linking out or expanding) so the two don't drift over time.
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 21 — 2026-09-24
- **Added `BlogPosting` structured data (schema.org JSON-LD) to all six published Insights articles** (`insights-cloud-cost.html`, `insights-tech-staffing.html`, `insights-ai-adoption.html`, `insights-sre-reliability.html`, `insights-legacy-modernization.html`, `insights-new-grad-portfolio.html`) — makes the articles eligible for Google article rich results (byline, publish date) instead of a bare blue link.
  - Each block mirrors the article's visible content exactly: `headline` matches the on-page `<h1>`, `description` matches the page's meta description, `datePublished`/`dateModified` match the visible byline date (converted to ISO 8601), `articleSection` matches the visible category chip (Cloud, Staffing, AI & Data, Engineering, Software, Careers), and `author`/`publisher` are both the CUS Solution `Organization` with the existing OG share image as the logo/image.
  - Inserted as a second `<script type="application/ld+json">` block alongside each page's existing `BreadcrumbList`, right before `</head>` — no visible markup, CSS, or JS changed.
- Verified: all 12 JSON-LD blocks across the six articles (6 BreadcrumbList + 6 new BlogPosting) parse as valid JSON; `node --check js/main.js` passes (unchanged); an HTML well-formedness pass (Python `html.parser` tag-balance check) found zero mismatched tags on all six pages; a local href/src resolution sweep found zero broken links; each page still has exactly one `<head>`, one `<main>` open/close, and one `</html>`.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only — none available yet).
- Add FAQ structured data to the homepage's inline `#faq` section too, or converge it with faq.html.
- Add `Article`/`BlogPosting` reading-time (`timeRequired`) and `keywords` fields once a content taxonomy is defined.

## Day 20 — 2026-09-22
- **Added `BreadcrumbList` structured data (schema.org JSON-LD) to all 19 interior pages** — a site-wide SEO improvement that makes the site eligible for Google breadcrumb rich results (the trail shown under a search result instead of the bare URL). Only `index.html` (Organization) and `faq.html` (FAQPage) previously carried any structured data.
  - Each page's JSON-LD **mirrors its visible breadcrumb trail exactly** (name + resolved URL, sequential `position`), as Google requires structured data to match on-page content: two-level trails for hub/top pages (Home → About/Services/Industries/Careers/Contact/FAQ/Insights) and three-level trails for nested pages (Home → Services → each of the four practices; Home → Careers → Students; Home → Contact → Book a Consultation; Home → Insights → each of the six articles' category).
  - URLs are absolute (`https://snehithreyya.github.io/CUS_AI_Website/…`), resolved from each relative breadcrumb `href`, with the leaf item pointing at the page's own canonical URL. No visible markup, CSS, or JS changed — the block is inserted just before `</head>`.
- Verified: all 21 JSON-LD blocks in the repo parse as valid JSON (19 new BreadcrumbList + existing Organization + FAQPage); every BreadcrumbList has sequential positions and every `item` URL resolves to an existing local file; HTML well-formedness holds on all pages (exactly one `<main>` and one `</head>` each). No JS touched, so `js/main.js` is unchanged.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).
- Add `Article`/`BlogPosting` structured data to the six Insights articles (headline, author, datePublished) for article rich results.
- Add FAQ structured data to the homepage's inline `#faq` section too, or converge it with faq.html.


## Day 19 — 2026-09-17
- **Built a dedicated FAQ page (`faq.html`) with FAQPage structured data** — a content + SEO improvement that consolidates the questions previously only in the homepage `#faq` section into a comprehensive, standalone, Google rich-result-eligible page.
  - **16 categorized Q&As** across four groups — About CUS Solution, Services & Engagements, Hiring & Careers, and Getting Started — covering what we do, engagement models, pricing/timeline framing, hiring, students/careers, industries, and how to reach the team. Answers reuse existing, grounded facts (info@cussolution.com, +1 (307) 313-5867, the four core practices) and link into the relevant service/careers/students/booking/contact pages.
  - **FAQPage JSON-LD** (`schema.org/FAQPage`) with all 16 questions, each answer's text kept in sync with the visible `<details>/<summary>` copy so it qualifies for FAQ rich results. Full title/description/canonical/OG/Twitter meta, the shared preconnect/non-blocking-font/`defer` performance setup, and the standard header/footer/AI-chat chrome.
- **Site-wide navigation:** repointed the "FAQ" nav + mobile-menu links from the homepage `index.html#faq` anchor to the new `faq.html` on all 18 interior pages (the homepage keeps its on-page FAQ section and `#faq` anchor), and added a "FAQ" link to the footer **Company** column on every page (20 total).
- **AI assistant:** added an `ACTION.faq` CTA and a distinctive-keyword FAQ intent (`faq`, `faqs`, `frequently asked`, `common question(s)`, `help center`) to the grounded `CUS_KB` in `js/main.js`, routing FAQ questions to the new page + contact.
- **SEO:** added `faq.html` to `sitemap.xml` (20 URLs) with `lastmod` 2026-09-17.
- Verified: HTML well-formedness parsed on all 20 pages (balanced tags, exactly one `<main>` each, every SVG carries aria-hidden, all local hrefs/srcs resolve, styles.css + main.js + skip link present); FAQPage JSON-LD parses and all 16 questions match a visible summary; `sitemap.xml` parses as valid XML; `node --check js/main.js` passes; ran an intent-routing harness confirming the four FAQ phrasings route to faq.html and existing intents (services/hiring/pricing/company/blog/booking) are unaffected.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).
- Add FAQ structured data to the homepage's inline `#faq` section too, or converge it with faq.html.
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler.

## Day 18 — 2026-09-16
- **Render-blocking resources performance pass across all 19 pages** — targets Lighthouse's "Eliminate render-blocking resources" and connection-setup opportunities without touching the no-build-step Tailwind-CDN architecture:
  - **Preconnect + dns-prefetch to `https://cdn.tailwindcss.com`** (the single largest render-blocking resource, previously un-hinted) so the TLS/connection handshake overlaps earlier work and the critical Tailwind script fetches sooner. Non-CORS preconnect to match the plain `<script src>` fetch.
  - **Made the Google Fonts stylesheet non-blocking** via `media="print" onload="this.media='all'"` with a `<noscript>` fallback, removing it from the critical rendering path; `display=swap` was already set so text paints immediately in the fallback face and swaps with no invisible-text period. Existing `fonts.gstatic.com` preconnect keeps font-file fetches fast.
  - **Added `defer` to `js/main.js`** on every page for correct non-parser-blocking semantics (the assistant still inits on `DOMContentLoaded`).
- No image tags exist on the site (all inline SVG), so no CLS-from-images work was needed; `main.js` content was untouched (attribute-only change).
- Verified: HTML well-formedness parsed on all 19 pages (balanced tags, exactly one `<main>` each, every SVG carries aria-hidden/role, all local hrefs/srcs resolve); `node --check js/main.js` passes.

### Next up
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).
- Further performance: self-host or pin a compiled Tailwind build to drop the runtime CDN compiler (would introduce a light build step — revisit if acceptable).

## Day 17 — 2026-09-14
- **Added a "Related reading" section to all six Insights articles** for stronger internal linking and lower bounce. Each article now ends (just above its service CTA) with a two-card grid linking to two thematically related siblings, chosen for topical adjacency:
  - AI adoption → Legacy modernization + Cloud cost; Cloud cost → SRE + AI adoption; Legacy modernization → SRE + AI adoption; New-grad portfolio → Tech staffing + SRE; SRE → Legacy modernization + Cloud cost; Tech staffing → New-grad portfolio + AI adoption.
- Each related card reuses the existing `.card` class plus the article's real category chip (matching color token), the real H1 as the card title, a one-line blurb, a "Read article" arrow affordance, and an `sr-only` read-time. No card links to its own page.
- Verified: HTML well-formedness parsed on all six changed pages (balanced tag stack, exactly one `<main>` each); each Related section has exactly two cards, no self-referencing link, every related `href` resolves to an existing file, and every inserted `<svg>` carries `aria-hidden`. No JS or CSS changed this run.

### Next up
- Performance polish (defer/async scripts, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).

## Day 16 — 2026-09-11
- **Published three new Insights articles**, clearing the entire "Coming soon" backlog on the blog hub (now 6 full published articles). Each reuses the shared header/footer/AI-chat chrome, breadcrumb, category chip, author/date/read-time meta, a "Key takeaways" card, and a related-service + booking CTA, and uses the `.article-prose` typography:
  - **`insights-sre-reliability.html`** — "Designing for Reliability: SRE Practices That Scale With You" (Engineering): SLOs, error budgets, taming toil, and blameless postmortems. CTA routes to Engineering Services.
  - **`insights-legacy-modernization.html`** — "Modernizing Legacy Systems Without a Big-Bang Rewrite" (Software): why rewrites fail, the strangler-fig pattern, finding seams with characterization tests, and sequencing by value. CTA routes to Software Development.
  - **`insights-new-grad-portfolio.html`** — "Building a Standout Tech Portfolio as a New Graduate" (Careers): depth over breadth, solving a real problem, README-first, and shipping live. CTA routes to Students & New Grads.
- **Converted the three "Coming soon" cards on `insights.html` into real linked article cards** (read-time + date + Read affordance), matching the existing published-card markup. Zero "Coming soon" placeholders remain on the hub.
- **SEO:** added all three new URLs to `sitemap.xml` (19 total) with `lastmod` 2026-09-11 and bumped the insights hub's lastmod to match; each new page carries full title/description/canonical/OG/Twitter meta.
- Verified: HTML well-formedness parsed on all four changed pages; each has exactly one `<main>`, the skip link, styles.css + main.js, no `<svg>` missing `aria-hidden`, and all local hrefs/srcs resolve (no broken links); `node --check js/main.js` passes; CSS brace balance 80/80; sitemap.xml parses as valid XML.

### Next up
- Performance polish (defer/async scripts, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).
- Add article-to-article "related reading" links across the Insights set for stronger internal linking.

## Day 15 — 2026-09-10
- **Expanded the grounded AI assistant knowledge base (`js/main.js`)** with seven new intents so the chat handles common conversational and sales questions that previously fell through to the generic fallback — grew `CUS_KB` from 21 to 28 entries:
  - **Greeting / "what can you do":** a friendly orientation reply that introduces the assistant and offers services/booking, so a bare "hello" or "how can you help" now lands well.
  - **Thanks / closing:** a warm acknowledgement with the direct contact + booking CTAs for follow-through.
  - **Timeline / turnaround / availability:** answers "how long", "how soon can you start", "typical timeline" with a realistic, scope-dependent framing and a scoping-call CTA.
  - **QA / testing:** routes quality-assurance and test-automation questions to the Software Development practice.
  - **Partnerships / vendor / collaboration:** an open-to-partnership reply routing to Contact + booking.
  - **Existing-client support / maintenance:** routes current clients to the right support channel (delivery contact / email / phone).
  - **Social channels:** grounded LinkedIn (`/company/cus-solution`) + Instagram (`@cus_solution`) answer, cross-linking the Insights blog.
- Each new intent reuses the existing `ACTION` CTA buttons (book / contact / services / insights / software-development) and distinctive, low-collision keyword triggers to avoid stealing matches from existing intents.
- Verified: `node --check js/main.js` passes; ran an intent-routing harness over 24 queries confirming all seven new intents fire on their primary phrasings, existing intents (company/services/cloud/hiring/booking/pricing/careers/industries/insights) still route correctly, and only genuinely unrelated queries reach the grounded fallback. No HTML changed this run.

### Next up
- Add 2–3 more Insights articles (Engineering/SRE, legacy modernization, new-grad portfolio) and convert the "Coming soon" cards.
- Performance polish (defer/async scripts, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth (using real, attributable quotes only).

## Day 14 — 2026-09-03
- **Built the Insights blog / content hub (`insights.html`) plus three full articles** — a new content-depth pillar for the site:
  - **Insights hub:** page hero + a featured-article spotlight (dark card), a responsive article grid (3 published + 3 "Coming soon" cards), a "browse by topic" chip row linking to the relevant service/careers/industries pages, and an email-subscribe CTA with inline JS validation that composes a `mailto:info@cussolution.com` subscribe request (no data stored on the site — noted in the UI).
  - **Three published articles**, each reusing the shared header/footer/AI-chat chrome with breadcrumb, category chip, author/date/read-time meta, a key-takeaways card, and a related-service + booking CTA: "Cutting Cloud Costs Without Slowing Teams Down" (Cloud/FinOps), "Contract, Contract-to-Hire, or Direct Hire: Choosing the Right Model" (Staffing), and "From Pilot to Production: A Realistic Path to Enterprise AI" (AI & Data).
  - **New `.article-prose` typography** added to css/styles.css (readable measure, paragraph rhythm, lead paragraph emphasis, list + link styling) — reuses the existing brand color tokens.
- **Site-wide navigation:** added an "Insights" link to the desktop nav, mobile menu, and footer Company column on all 12 existing pages (careers.html's active-state nav handled separately), and to the four new pages.
- **AI assistant:** added an `insights`/`blog`/`article` intent to the grounded `CUS_KB` in js/main.js and an `ACTION.insights` CTA so the chat routes readers to the new hub.
- **SEO:** added all four new URLs to sitemap.xml (16 total) with lastmod 2026-09-03; each new page carries full title/description/canonical/OG/Twitter meta.
- Verified: HTML well-formedness parsed on all 16 pages; each page has exactly one `<main>`, the skip link, styles.css + main.js, and zero `<svg>` without `aria-hidden`; all local hrefs/srcs resolve (no broken links); `node --check js/main.js` passes; CSS brace balance 80/80; sitemap.xml parses; assistant insights intent + ACTION confirmed present.

### Next up
- Add 2–3 more Insights articles (Engineering/SRE, legacy modernization, new-grad portfolio) and convert the "Coming soon" cards.
- Performance polish (defer/async scripts, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section for additional content depth.

## Day 13 — 2026-09-02
- **Color-contrast fixes for WCAG 2.1 AA (1.4.3 Contrast Minimum):** ran a DOM-aware contrast audit across all 12 pages (computing each muted-text element's contrast against its actual, inherited background) and fixed every genuine sub-4.5:1 body-text failure:
  - **Breadcrumb "/" separators (17 across 11 pages):** the `text-slate-600` slash separators sat on the dark page-hero (~1.65:1). Bumped to `text-slate-300` (8+:1) so the breadcrumb trail is legible.
  - **Muted labels/disclaimers on white (6 instances):** the contact page field labels (Email/Phone/Location) and its mailto disclaimer, the booking-form disclaimer, and the careers→students note used `text-slate-400` on white (2.56:1). Darkened to `text-slate-600` (7.58:1).
- Confirmed the audit's remaining flags are false positives — the nav (`text-slate-200` on the `bg-navy-900/90` sticky header) and the chat-widget header (`text-slate-300` on its dark CSS gradient) are both light-on-dark and pass; the auditor simply can't see CSS-defined backgrounds.
- Verified: DOM-aware contrast auditor re-run (zero real light-bg or dark-hero failures remain); HTML well-formedness parsed on all 12 pages; each page still carries exactly one `<main id="main-content">` and the skip link; `node --check js/main.js` passes.

### Next up
- Performance polish (defer/async scripts, image sizing, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.
- Testimonials/social-proof section and a blog/insights scaffold for content depth.

## Day 12 — 2026-09-01
- **WCAG 2.1 AA accessibility pass across all 12 pages (structure, landmarks, keyboard focus):**
  - **Skip link:** added a "Skip to main content" link as the first focusable element on every page; it is visually hidden until focused (new `.skip-link` styles in css/styles.css) and jumps to the main region — a WCAG 2.4.1 (Bypass Blocks) fix for keyboard and screen-reader users.
  - **Main landmark:** wrapped each page's content between the shared header and footer in a single `<main id="main-content" tabindex="-1">`, giving every page the header/main/footer landmark structure (WCAG 1.3.1 Info & Relationships) and a valid skip-link target.
  - **Decorative icons hidden from AT:** marked all inline decorative `<svg>` icons `aria-hidden="true" focusable="false"` (170+ across the site) so screen readers no longer announce empty graphics and the icons drop out of the tab order.
  - **Mobile menu button:** added `aria-controls="mobile-menu"` and a clearer `aria-label="Open menu"` to the nav toggle (its `aria-expanded` was already wired in js/main.js), completing the disclosure pattern (WCAG 4.1.2 Name, Role, Value).
  - **Visible keyboard focus:** added a global `:focus-visible` ring (cyan outline + offset) for links, buttons, inputs, selects, textareas, and `[tabindex]` elements so keyboard navigation is always visible (WCAG 2.4.7 Focus Visible), without affecting mouse users.
- Verified: `node --check js/main.js`; CSS brace balance (73/73); HTML well-formedness parsed on all 12 pages; each page carries exactly one `<main>` open/close, the skip link, css/styles.css + js/main.js; all local hrefs/srcs resolve; zero `<svg>` remain without `aria-hidden`.

### Next up
- Color-contrast audit and fixes (footer/muted slate text on navy, chip and secondary-button text) to meet the 4.5:1 AA ratio.
- Performance polish (defer/async scripts, image sizing, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.

## Day 11 — 2026-08-28
- **AI assistant upgraded with booking + lead-capture intents and a RAG backend hook (js/main.js):** expanded the grounded `CUS_KB` from 11 to 20 intents, adding dedicated entries for each core practice (technology-consulting, software-development, cloud-solutions, engineering-services), plus booking, lead/quote, pricing, engagement process, location, and students — and tightened the company-overview intent (dropped the over-greedy `what`/`do` keys that were hijacking unrelated queries like "random" and "industries").
- **Actionable in-chat CTAs:** answers can now render clickable action chips that route the user to the right page — every relevant reply surfaces "Book a consultation" (booking.html), "Contact the team" (contact.html), or the matching service/careers/students/industries page. Added `.chat-action` / `.chat-actions` styles to css/styles.css using the existing brand tokens, with a `.secondary` variant and a focus-visible outline for keyboard users.
- **RAG backend hook:** added `ASSISTANT_CONFIG.ragEndpoint` (null by default) and an async `queryRAG()` that POSTs the query plus a short rolling history with an AbortController timeout and gracefully falls back to the local KB on any error. The chat now resolves answers through an async `respond()` (RAG first, KB fallback) while preserving the typing-indicator UX.
- Verified: `node --check js/main.js`; CSS brace balance (69/69); all 12 pages include css/styles.css + js/main.js; every action-link target file exists; ran an intent-routing harness confirming booking/pricing/students/hiring/cloud/industries/company queries map to the right answers and unrelated queries fall through to the grounded fallback.

### Next up
- WCAG 2.1 AA accessibility pass (color contrast, focus states, aria labels, landmark/heading order, alt text).
- Performance polish (defer/async scripts, image sizing, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Wire `ASSISTANT_CONFIG.ragEndpoint` to a live retrieval backend when available; add streaming responses.

## Day 10 — 2026-08-27
- **SEO & social-sharing polish across the whole site:** added a consistent metadata block to the `<head>` of all 12 pages — `og:site_name`, per-page `og:url`, `og:image` (with width/height/alt), Twitter `summary_large_image` card tags (title/description/image), a self-referencing `<link rel="canonical">`, `robots` index/follow, and a `theme-color` — layered on top of the existing title/description/og:title/og:description without disturbing them.
- **Open Graph share image:** generated a branded 1200×630 `assets/og-image.png` (navy gradient, CUS Solution wordmark, headline, accent) and wired it as the og/twitter image on every page so link previews render properly on LinkedIn, Slack, iMessage, X, etc.
- **Structured data:** added an Organization JSON-LD block to index.html (name, url, logo, description, email, phone, LinkedIn/Instagram sameAs, and a contactPoint) for richer search results.
- **Crawl files:** added `sitemap.xml` (all 12 pages, with lastmod/changefreq/priority) and `robots.txt` (allow-all + Sitemap reference). Fixed the stale live-site URL in README to the correct GitHub Pages base (`https://snehithreyya.github.io/CUS_AI_Website/`), matching the canonical/sitemap URLs.
- Verified: node --check on js/main.js; sitemap.xml and the JSON-LD both parse; confirmed all 12 pages carry canonical + og:image + twitter:card; HTML well-formedness passed on every page.

### Next up
- WCAG 2.1 AA accessibility pass (color contrast, focus states, aria labels, landmark/heading order, alt text).
- Performance polish (defer/async scripts, image sizing, reduce layout shift, Lighthouse pass).
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Expand the assistant KB in js/main.js with lead-capture + booking intents (route users to booking.html); add RAG backend hook.

## Day 9 — 2026-08-25
- **Consultation booking flow built (booking.html):** page hero with Home / Contact / Book a Consultation breadcrumb + 3 stat highlights (30-min focused call, <1 business day to confirm, $0 / no obligation); a two-column "Pick a time" layout pairing a scheduler placeholder with a validated "Request your slot" form. The scheduler is a styled drop-in target (`#scheduler-embed` with `data-embed`/`data-embed-url` hooks) ready for a future Calendly/Cal.com embed, with a clear "coming soon" state and a jump link to the request form. Four meeting-type cards (Intro call, Project scoping, Staffing consult, Technical deep-dive) and a "What to expect" 4-step section — all reusing the shared header, footer, and AI chat widget.
- **Booking request form:** vanilla-JS inline validation (required-field, email + phone regex, consultation type, preferred date with a past-date guard via `min`, time window, and time zone) with per-field error messages, `.is-invalid` styling, focus management, and an aria-live status line; on valid submit it composes a prefilled `mailto:info@cussolution.com` capturing name, email, company, phone, consultation type, preferred date/window/timezone, and notes (no data stored on the site — noted in the UI). Added a "Book a Call" primary CTA to the header (desktop + mobile).
- **Footer nav normalized + booking link added across all 11 existing pages:** the Company column had drifted — several pages were missing the Industries link, carried a duplicate "Students" entry, and labeled the contact link "Inquiries." Rewrote the column to a single canonical block (About Us, Industries, Careers, Students & New Grads, Contact, Book a Consultation) on every page. Repointed contact.html's "Prefer to talk it through?" card from the on-page `#form` anchor to booking.html.
- Verified: node --check on js/main.js and the extracted inline booking-form script; HTML well-formedness + local link/asset existence checks passed on all 12 pages.

### Next up
- SEO polish: sitemap.xml (now including booking.html), robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Wire the booking scheduler placeholder to a real Calendly/Cal.com embed when an account URL is available.
- Expand the assistant KB in js/main.js with lead-capture + booking intents (route users to booking.html); add RAG backend hook.

## Day 8 — 2026-08-24
- **Contact page built (contact.html):** page hero with Home / Contact breadcrumb + 3 stat highlights (<1 business-day reply, US-based, 24/7 assistant); a two-column layout with a validated lead-capture form (full name, work email, company, phone, a topic <select> — project/consulting, hire talent/staffing, book a consultation, careers, partnership, general — and message) alongside a "Reach us directly" card (email, phone tel: link, location, LinkedIn/Instagram) and a "Prefer to talk it through?" consultation nudge; plus a 4-step "What happens next" flow (review → intro call → tailored plan → get moving) — all reusing the shared header, footer, and AI chat widget.
- **Static-friendly form handling:** vanilla-JS inline validation (required-field, email + phone regex, min-length message) with inline per-field error messages, `.is-invalid` styling, focus management, and an aria-live status line; on valid submit it composes a prefilled `mailto:info@cussolution.com` (no data stored on the site — noted in the UI). Added reusable `.form-input`, `select.form-input`, `.form-error`, and `.is-invalid` styles to css/styles.css using existing brand tokens.
- **Nav wired for consistency:** repointed every "Contact", "Hire Talent", and footer "Inquiries" link from the old `index.html#contact` anchor to the new contact.html across all 11 pages (desktop nav, mobile menu, hero CTAs, footer); fixed stale footer "Students" links to point to students.html; normalized the index.html footer Company column (About Us, Industries, Careers, Students & New Grads, Contact) and removed a duplicate entry.
- Verified: node --check on js/main.js and on the extracted inline contact-form script; HTML well-formedness + local link/asset existence checks passed on all 11 pages.

### Next up
- Consultation booking flow (form/calendar placeholder — e.g. Calendly embed or a scheduling-service hook).
- SEO polish: sitemap.xml, robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Expand the assistant KB in js/main.js with lead-capture + booking intents; add RAG backend hook.

## Day 7 — 2026-08-19
- **Students & New Graduates hub built (students.html):** page hero with Home / Careers / Students breadcrumb + 3 stat highlights (1:1 mentor from day one, live client projects, US-based), an "Early-career pathways" trio (Internships, New-grad rotation, Apprentice-style upskilling), a "What you'll gain" 6-card grid (mentored from day one, real client work, transferable skills, structured onboarding, cross-industry exposure, a path forward), a "Tracks open to students & new grads" 6-card grid (Software Development, Cloud & DevOps, Data & AI, Technology Consulting, QA & Cybersecurity, Engineering & Operations) linking back to all careers tracks, a 4-step "How to apply" process, a 4-item student FAQ, and an Apply CTA with a prefilled student mailto — all reusing the shared header, footer, and AI chat widget.
- **Nav wired for consistency:** added a "Students & New Grads" link to the footer Company column across all 9 existing pages (index, about, services, industries, careers, and the 4 service detail pages). Repointed the careers.html Students & New Graduates section from its "hub is on the way" placeholder to the live students.html hub (primary CTA + inline link).
- Verified: node --check on js/main.js; HTML well-formedness + local link/asset existence checks passed on all 10 pages.

### Next up
- contact.html with a validated lead form (mailto or form-service placeholder).
- Consultation booking flow (form/calendar placeholder).
- SEO polish: sitemap.xml, robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Expand the assistant KB in js/main.js with lead-capture + booking intents; add RAG backend hook.

## Day 6 — 2026-08-14
- **Careers page built (careers.html):** page hero with Home / Careers breadcrumb + 3 stat highlights (6+ talent tracks, US-based, 1:1 mentorship), a "Why CUS" culture grid (6 cards: meaningful work, mentorship, growth paths, flexibility, cross-industry exposure, always learning), a "Talent areas we're hiring for" grid (6 tracks: Software Development, Cloud & DevOps, Data & AI, Technology Consulting, Engineering & Operations, QA & Cybersecurity), a 4-step "How We Hire" process (Apply → Intro call → Skills interview → Offer & onboarding), an 8-item Benefits & Perks grid, a Students & New Graduates section (placeholder for a future students.html hub), and an Apply CTA with a prefilled mailto résumé link — all reusing the shared header, footer, and AI chat widget.
- **Nav wired for consistency:** added a "Careers" link to the desktop nav and mobile menu across all 8 existing pages (index, about, services, industries, and the 4 service detail pages); repointed the header "Explore Careers" button, the mobile "Careers" button, and the footer "Careers" link from index.html#contact to careers.html.
- Verified: node --check on js/main.js; HTML well-formedness + local link/asset existence checks passed on all 9 pages.

### Next up
- students.html — dedicated students & new-grad hub (internships, early-career pathways) linked from the careers page.
- contact.html with a validated lead form (mailto or form-service placeholder).
- SEO polish: sitemap.xml, robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Expand the assistant KB in js/main.js with lead-capture + booking intents; add RAG backend hook.

## Day 5 — 2026-08-12
- **Industries page built (industries.html):** page hero with Home / Industries breadcrumb, intro + 3 stat highlights (11+ industries, US-based, 24/7 assistant), a "Sectors we empower" grid of 11 industries (Information Technology, Healthcare, Finance & Banking, Insurance, Manufacturing, Retail, Supply Chain & Logistics, Telecommunications, Engineering Services, Pharmaceuticals, Biotechnology) each with an icon + description, plus a "Don't see your sector?" cross-industry card, a "How We Serve" trio (compliance-aware, domain-fluent teams, outcome-focused), and CTA — all reusing the shared header, footer, and AI chat widget.
- **Nav wired for consistency:** the "Industries" link in the desktop nav and mobile menu across all pages (index, about, services, and the 4 service detail pages) now points to industries.html instead of the index.html#industries on-page anchor. Footer "Company" column now includes an Industries link.
- Verified: node --check on js/main.js; HTML well-formedness + local link/asset existence checks passed on all 8 pages.

### Next up
- careers.html + students.html.
- contact.html with a validated lead form (mailto or form-service placeholder).
- SEO polish: sitemap.xml, robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Expand the assistant KB in js/main.js with lead-capture + booking intents; add RAG backend hook.

## Day 4 — 2026-08-11
- **Service detail pages built (4):** technology-consulting.html, software-development.html, cloud-solutions.html, engineering-services.html. Each has a hero with Home / Services / <page> breadcrumb, a "What we deliver" capabilities grid (6 items), a 4-step engagement model, a Tools & Technologies chip strip, a Related practice areas cross-link grid, and CTA — all reusing the shared header, footer, and AI chat widget.
- **Nav wired for consistency:** each services.html core-practice card now has a "Learn more" link to its detail page; footer "Verticals" links across index.html, about.html, and services.html now point to the four detail pages instead of the generic services.html.
- Verified: node --check on js/main.js; HTML well-formedness + local link/asset existence checks passed on all 7 pages.

### Next up
- industries.html (verticals overview).
- careers.html + students.html.
- contact.html with a validated lead form (mailto or form-service placeholder).
- SEO polish: sitemap.xml, robots.txt, Open Graph across all pages; WCAG 2.1 AA pass.
- Expand the assistant KB in js/main.js with lead-capture + booking intents; add RAG backend hook.

## Day 3 — 2026-08-10
- **Services overview page (services.html)** built end-to-end: page hero with breadcrumb, four core practice cards (Technology Consulting, Software Development, Cloud Solutions, Engineering Services) each with a capability list, a Specialized Capabilities strip (Cybersecurity, Data & AI, Staffing & Workforce), a 4-step engagement model (Discover → Design → Deliver → Scale), and CTA — reusing the shared header, footer, and AI chat widget.
- Nav made consistent across all pages: "Services" now links to services.html (desktop nav, mobile menu) on index.html and about.html. Footer "Verticals" links now point to services.html.
- Verified: node --check on JS, HTML well-formedness + asset-existence checks passed on all pages.

### Next up
- Service detail pages: technology-consulting, software-development, cloud-solutions, engineering-services (link them from the services.html cards).
- Industries, Careers/Students, Contact page with validated lead form.
- Replace assistant stub with a live RAG backend call.

## Day 2 — 2026-08-04
- **About page (about.html)** built end-to-end: page hero with breadcrumb, Our Story, Mission & Vision, Our Approach (6 principles), and CTA — reusing the shared header, footer, and AI chat widget.
- Nav updated across all pages: "About" now links to the dedicated about.html (desktop nav, mobile menu, footer). Cross-page links point back to index.html section anchors.
- Verified: node --check on JS, HTML well-formedness + asset-existence checks passed.

### Next up
- Services overview page (services.html) linking the four core practices.
- Service detail pages: technology-consulting, software-development, cloud-solutions, engineering-services.
- Industries, Careers/Students, Contact page with validated lead form.
- Replace assistant stub with a live RAG backend call.

## Day 1 — 2026-08-03
- Project scaffolded: static site (HTML + Tailwind CSS), design system with CUS brand tokens (navy/blue).
- **Home page** built end-to-end: sticky nav, hero, About, Services (4 core practices + 3 capabilities), Industries marquee, Why CUS, FAQ, Contact/CTA, footer.
- **AI Career Assistant** widget added — grounded client-side stub over CUS services/industries/FAQ, suggested prompts, typing indicator, graceful fallback to contact details.
- GitHub Actions workflow added to auto-deploy to GitHub Pages on push.
- Responsive across mobile/tablet/desktop; scroll-reveal animations; accessible nav.

### Next up
- Dedicated pages: About, Services detail, Industries, Careers, Contact (with real form).
- Contact/lead form with validation.
- Replace assistant stub with a live RAG backend call.
