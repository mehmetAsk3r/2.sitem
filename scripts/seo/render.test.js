const test = require("node:test");
const assert = require("node:assert/strict");
const { renderPage } = require("./render");

// CRA'nın küçülttüğü build/index.html biçimi
const TEMPLATE =
  '<!doctype html><html lang="tr"><head><meta charset="utf-8"/><meta name="seo-head"/>' +
  '<title>Mehmet Aşker | Software Developer</title></head><body><div id="root"></div>' +
  '<script src="/static/js/main.js"></script></body></html>';

const page = (over = {}) => ({
  path: "/about",
  title: "About | Mehmet Aşker",
  description: "About Mehmet Aşker.",
  jsonLd: [{ "@context": "https://schema.org", "@type": "WebPage", name: "About" }],
  body: "<header>Mehmet Aşker</header><main><h1>About</h1></main>",
  lastmod: "2026-12-01",
  theme: "dark",
  ...over,
});

test("renderPage injects head and body", () => {
  const out = renderPage(TEMPLATE, page());
  assert.ok(out.includes('<link rel="canonical" href="https://mehmetasker.com/about">'));
  assert.ok(out.includes("<title>About | Mehmet Aşker</title>"));
  assert.equal((out.match(/<title>/g) || []).length, 1);
  assert.ok(!out.includes("seo-head"));
  assert.ok(out.includes('<meta property="og:locale" content="en_US">'));
  assert.ok(out.includes('<meta name="description" content="About Mehmet Aşker.">'));
  assert.match(out, /<div id="root">(<div [^>]*>){1,2}<header>/);
  assert.ok(out.includes('<script src="/static/js/main.js"></script>'));
  const ld = out.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.equal(JSON.parse(ld[1])["@type"], "WebPage");
});

test("root canonical keeps trailing slash", () => {
  const out = renderPage(TEMPLATE, page({ path: "/" }));
  assert.ok(out.includes('<link rel="canonical" href="https://mehmetasker.com/">'));
});

test("renderPage escapes", () => {
  const out = renderPage(
    TEMPLATE,
    page({ title: 'A "B" <C> & D', jsonLd: [{ "@type": "WebPage", name: "x</script><b>" }] })
  );
  assert.ok(out.includes("<title>A &quot;B&quot; &lt;C&gt; &amp; D</title>"));
  assert.ok(out.includes('content="A &quot;B&quot; &lt;C&gt; &amp; D"'));
  assert.ok(out.includes("x\\u003c/script>\\u003cb>"));
  const scripts = (out.match(/<\/script>/g) || []).length;
  assert.equal(scripts, 2); // JSON-LD + main.js
});

test("og:image only when given", () => {
  assert.ok(!renderPage(TEMPLATE, page()).includes("og:image"));
  const out = renderPage(TEMPLATE, page(), { ogImage: "https://mehmetasker.com/og-image.jpg" });
  assert.ok(out.includes('<meta property="og:image" content="https://mehmetasker.com/og-image.jpg">'));
  assert.ok(out.includes('<meta name="twitter:card" content="summary_large_image">'));
});

test("writes utf-8", () => {
  const out = renderPage(TEMPLATE, page());
  assert.ok(out.includes("Aşker"));
  assert.equal(Buffer.from(out, "utf8").toString("utf8"), out);
});

test("missing marker fails loudly", () => {
  assert.throws(() => renderPage("<html><head></head><body></body></html>", page()), /seo-head/);
});

test("prerendered box is hidden from humans until React mounts, revealed later without JS", () => {
  const out = renderPage(TEMPLATE, page());
  assert.match(out, /<div id="root"><div class="seo-prerender"/);
  const style = out.match(/<style>([^<]*seo-prerender[^<]*)<\/style>/);
  assert.ok(style, "head'de seo-prerender stili yok");
  assert.match(style[1], /opacity:\s*0/);
  assert.match(style[1], /animation:[^;}]*3s/);
  // Metin HTML'de durur: botlar okur.
  assert.ok(out.includes("<h1>About</h1>"));
});
