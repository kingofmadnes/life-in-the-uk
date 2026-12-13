/* ============================================================
   STUDY GUIDE BUILDER

   Turns the page bodies in scripts/guide/pages/*.html into the static
   pages served at https://settlecitizen.app/guide/, and writes
   public/sitemap.xml and public/robots.txt to match.

     node scripts/guide/build.mjs

   Run it after editing any page body, then commit both the source and
   the generated files in public/. The web build (npm run build:web)
   copies public/ as it is; it does not run this script.

   Each page body starts with one JSON comment giving its metadata:
     <!--{"title": "...", "h1": "...", "description": "...", "lede": "..."}-->
   The rest of the file is the article HTML: h2/h3 sections, a
   "Key facts" summary and a "Test yourself" list. The builder adds
   the head (title, description, canonical, Open Graph, AdSense), the
   header nav, the app call-to-action box, previous/next links and
   the footer.
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(ROOT, "public", "guide");
const SITE = "https://settlecitizen.app";
const APP_STORE = "https://apps.apple.com/gb/app/id6812408995";
const ADSENSE =
  '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3527173535512943" crossorigin="anonymous"></script>';
const BRAND = "Life in the UK: Test Prep";

/* Reading order. The hub (index) lists them in this order too. */
export const ORDER = [
  "index",
  "test-format-and-booking",
  "chapter-1-values-and-principles",
  "chapter-2-what-is-the-uk",
  "chapter-3-history",
  "chapter-3-history-tudors-to-1800",
  "chapter-3-history-1800-to-today",
  "chapter-4-modern-society",
  "chapter-5-government-and-law",
  "key-dates-and-numbers",
  "how-to-pass-tips",
  "faq",
  "study-in-your-language",
];

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const urlFor = (slug) => (slug === "index" ? `${SITE}/guide/` : `${SITE}/guide/${slug}.html`);
const hrefFor = (slug) => (slug === "index" ? "/guide/" : `/guide/${slug}.html`);

function readPage(slug) {
  const raw = readFileSync(join(HERE, "pages", `${slug}.html`), "utf8");
  const m = raw.match(/^<!--(\{[\s\S]*?\})-->\s*/);
  if (!m) throw new Error(`${slug}: missing metadata comment`);
  return { slug, ...JSON.parse(m[1]), body: raw.slice(m[0].length).trim() };
}

const cta = `
      <aside class="cta" aria-label="Practise with the app">
        <h2>Practise with real-style questions</h2>
        <p>Over 500 practice questions written from the handbook, timed 24-question mock tests and chapter notes, in English with translations into 14 other languages.</p>
        <div class="cta-btns">
          <a class="btn" href="${APP_STORE}">Get the iPhone app</a>
          <a class="btn btn-alt" href="/">Open the free web app</a>
        </div>
      </aside>`;

function render(page, pages) {
  const i = ORDER.indexOf(page.slug);
  const prev = i > 0 ? pages[ORDER[i - 1]] : null;
  const next = i < ORDER.length - 1 ? pages[ORDER[i + 1]] : null;
  const isHub = page.slug === "index";
  const crumbs = isHub
    ? ""
    : `<nav class="crumbs" aria-label="Breadcrumb"><a href="/guide/">Study guide</a> › <span>${esc(page.nav || page.h1)}</span></nav>`;
  const pager = isHub
    ? ""
    : `
      <nav class="pager" aria-label="More guide pages">
        ${prev ? `<a href="${hrefFor(prev.slug)}"><small>Previous</small>${esc(prev.nav || prev.h1)}</a>` : "<span></span>"}
        ${next ? `<a class="next" href="${hrefFor(next.slug)}"><small>Next</small>${esc(next.nav || next.h1)}</a>` : "<span></span>"}
      </nav>`;

  return `<!doctype html>
<html lang="en-GB">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(page.title)}</title>
    <meta name="description" content="${esc(page.description)}" />
    <link rel="canonical" href="${urlFor(page.slug)}" />
    <meta property="og:type" content="${isHub ? "website" : "article"}" />
    <meta property="og:site_name" content="${BRAND}" />
    <meta property="og:title" content="${esc(page.title)}" />
    <meta property="og:description" content="${esc(page.description)}" />
    <meta property="og:url" content="${urlFor(page.slug)}" />
    <meta property="og:locale" content="en_GB" />
    <meta name="twitter:card" content="summary" />
    <link rel="stylesheet" href="/guide/guide.css" />
    ${ADSENSE}
  </head>
  <body>
    <header class="top">
      <div class="wrap top-in">
        <a class="brand" href="/guide/">Life in the UK <b>Study Guide</b></a>
        <nav class="top-nav" aria-label="Site">
          <a href="/guide/">Guide</a>
          <a href="/guide/test-format-and-booking.html">The test</a>
          <a href="/">Web app</a>
        </nav>
      </div>
    </header>
    <main class="wrap">
      ${crumbs}
      <article>
        <h1>${esc(page.h1)}</h1>
        <p class="lede">${page.lede}</p>
${page.body
  .split("\n")
  .map((l) => (l ? "        " + l : l))
  .join("\n")}
      </article>
${cta}
${pager}
    </main>
    <footer class="foot">
      <div class="wrap">
        <p><strong>Independent study resource, not affiliated with the Home Office or UK Government.</strong></p>
        <p>Facts are based on the handbook <em>Life in the United Kingdom: A Guide for New Residents</em>. Always check test rules at <a href="https://www.gov.uk/life-in-the-uk-test">gov.uk/life-in-the-uk-test</a>.</p>
        <p><a href="/guide/">Study guide</a> · <a href="/privacy.html">Privacy</a> · <a href="/support.html">Support</a> · <a href="/marketing.html">About the app</a></p>
      </div>
    </footer>
  </body>
</html>
`;
}

/* Words a reader sees in the article itself: no nav, CTA or footer. */
export function articleWords(html) {
  const a = html.match(/<article>([\s\S]*?)<\/article>/)[1];
  return a
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/g, " ")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

function sitemap(today) {
  const statics = ["/", "/marketing.html", "/support.html", "/privacy.html", "/delete-account.html"];
  const urls = [...statics.map((p) => SITE + p), ...ORDER.map(urlFor)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
}

const pages = Object.fromEntries(ORDER.map((s) => [s, readPage(s)]));
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "guide.css"), readFileSync(join(HERE, "guide.css"), "utf8"));
let total = 0;
for (const slug of ORDER) {
  const html = render(pages[slug], pages);
  writeFileSync(join(OUT, `${slug}.html`), html);
  const n = articleWords(html);
  total += n;
  console.log(String(n).padStart(5), slug, n < 600 || n > 1200 ? "  <-- outside 600-1200" : "");
}
console.log(String(total).padStart(5), "TOTAL");
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(ROOT, "public", "sitemap.xml"), sitemap(today));
writeFileSync(
  join(ROOT, "public", "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
);
