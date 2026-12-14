# SEO Audit — Bongoboti Frontend (Next.js)

**Last updated:** 2026-05-30  
**Audited by:** Claude Code  

---

## Summary

All High and most Medium issues have been resolved. The remaining items are either infrastructure decisions, accessibility enhancements, or content strategy work that requires input beyond code changes.

| Severity | Count |
|----------|-------|
| Medium | 5 |
| Low | 5 |

---

## Medium Severity

### M1 — No Redirect Strategy for URL Changes
**File:** [next.config.js](next.config.js)  
No `middleware.ts` and no `redirects` array in `next.config.js`. If any slugs change (product renames, page moves), there is no 301 redirect mechanism, which causes permanent SEO equity loss.

**Fix:** Add a `redirects()` function to `next.config.js` for any known URL changes. For dynamic cases (slug renames tracked in the DB), add a `middleware.ts`.

---

### M2 — No Trailing-Slash or www Normalization
**File:** [next.config.js](next.config.js)  
No `trailingSlash` config and no www → non-www redirect. Both `bongoboti.com` and `www.bongoboti.com` may be independently indexable, splitting link equity.

**Fix:** Set `trailingSlash: false` in `next.config.js` consistently and enforce canonical www/non-www at the hosting/CDN level.

---

### M3 — Icon-Only Buttons Missing `aria-label`
**Files:** Navigation and UI components  
Cart, wishlist, search, and menu toggle buttons are icon-only with no `aria-label`. Screen readers announce them as unlabelled buttons. Accessibility is an indirect ranking factor via user-experience signals.

**Fix:** Add `aria-label="View cart"`, `aria-label="Open search"`, etc. to all icon-only interactive elements.

---

### M4 — Search and Contact Form Inputs Missing `aria-label`
**Files:** Search and contact form components  
Form inputs lack `<label>` elements or `aria-label` attributes. This affects both accessibility and how Google parses form-heavy pages.

**Fix:** Add visible `<label htmlFor>` or `aria-label` to every input and textarea.

---

### M5 — Filter Results Have No ARIA Live Region
**Files:** Products listing components  
When users apply filters, results update dynamically with no `aria-live` announcement. This is an accessibility gap and can affect how search engine renderers understand dynamic content.

**Fix:** Add `aria-live="polite"` to the results container that updates when filters change.

---

## Low Severity

### L1 — No `Review` Schema Objects on Product Pages
**File:** [src/app/product/\[slug\]/page.tsx](src/app/product/[slug]/page.tsx)  
Customer review text exists in the UI but no individual `Review` schema items are included in the Product JSON-LD. Rich star snippets benefit from explicit review objects alongside `aggregateRating`.

**Fix:** Map available reviews into `Review` schema objects inside the Product JSON-LD `review` array.

---

### L2 — No Internal Linking from Blog Posts to Related Products
**Blog detail components**  
Blog posts about fabrics or styling have no links to relevant product pages. Internal links distribute PageRank and improve crawl depth.

**Fix:** Add a "Related Products" section at the bottom of blog posts, linking to products tagged with the same categories or keywords as the blog.

---

### L3 — No Favicon or Web App Manifest
**Project `public/` directory**  
No `manifest.json` or comprehensive favicon set (192 px, 512 px PNG, Apple Touch Icon). Needed for PWA signals and branded appearance in mobile SERPs.

**Fix:** Generate favicons (use [realfavicongenerator.net](https://realfavicongenerator.net)) and add a `manifest.json` to `public/`. Reference them in [src/app/layout.tsx](src/app/layout.tsx).

---

### L4 — External Links May Be Missing `rel="noopener noreferrer"`
**Footer and blog components**  
Outbound `<a>` links should use `rel="noopener noreferrer"` for security and to avoid passing unintended referral signals.

**Fix:** Audit all `<a target="_blank">` elements and add `rel="noopener noreferrer"`.

---

### L5 — No Bengali (`bn`) Language Alternate or hreflang
Bongoboti targets Bangladesh. A Bengali version with `hreflang="bn"` would improve local search visibility on Google.com.bd. Currently the site is English-only.

**Fix (when Bengali content is ready):** Add `hreflang` alternates in metadata and sitemap once a `/bn/` route exists.

---

## What Was Fixed

All items below were resolved in the two fix sessions.

| Issue | Fix |
|-------|-----|
| `/reviews` — missing full metadata | Added keywords, canonical, robots, OG, Twitter, authors |
| Blog detail — no `BlogPosting` JSON-LD | Added schema with author, dates, publisher |
| Sitemap — blog posts missing | Fetches and maps all blog slugs |
| Sitemap — author pages missing | Extracts unique author IDs from blog list |
| Product schema — duplicate `shippingDetails` | Removed top-level duplicate block |
| Product schema — fake 4.9 rating fallback | `aggregateRating` now omitted unless real data exists |
| Product page — duplicate `organizationSchema` | Removed redundant injection (already in root layout) |
| ShopLayout — navbar not in `<nav>` | Wrapped in `<nav aria-label="Main navigation">` |
| Blog content — not wrapped in `<article>` | Replaced outer `<div>` with `<article>` |
| 404 page — no metadata | Added `noindex, nofollow` + descriptive title |
| next.config.js — dead commented rewrites | Removed stale comment block |
| layout.tsx — missing preconnect hints | Added GTM, GA, and Clarity preconnect/dns-prefetch |
| Category page — OG missing url/siteName/type | Added all three fields |
| Brand page — OG missing url/siteName/type | Added all three fields |
| About-us — broken logo URL in schema | Changed to CDN URL |
| About-us — missing robots/OG image/authors | Added all missing fields |
| FAQ page — missing robots + FAQPage schema | Added robots directive + 12-item FAQPage JSON-LD |
| Shipping/Return/Privacy/Terms — missing robots | Added `robots` + `canonical` to all four pages |
| Contact-us — missing keywords + robots | Added both |
| Blogs listing — incomplete robots directive | Added full `googleBot` string |
| Author page — missing authors/publisher/creator | Added all three |
| Sitemap — all pages using `new Date()` | Static pages now use fixed dates; dynamic entries use `updatedAt` from API |
| Footer — section headings `<h2>` | Changed to `<h3>` for correct heading hierarchy |
| Footer — generic logo alt text | Updated to descriptive alt text |
