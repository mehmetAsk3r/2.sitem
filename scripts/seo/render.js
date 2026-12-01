// Üretilen sayfayı CRA'nın build/index.html şablonuna yerleştirir.
const { escapeHtml: e, jsonLdScript } = require("./escape");
const { url } = require("./pages");

const MARKER = /<meta name="seo-head"\s*\/?>/;
const TITLE = /<title>[\s\S]*?<\/title>/;
const ROOT = '<div id="root"></div>';

// Sitenin tema renkleri (src/components/Themes.js). React gelince bu kutu yerini React'e bırakır.
const THEMES = {
  light: { bg: "#FCF6F4", fg: "#000000" },
  dark: { bg: "#000000", fg: "#FCF6F4" },
};

function head(page, opts) {
  const u = url(page.path);
  const t = e(page.title);
  const d = e(page.description);
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    `<link rel="canonical" href="${u}">`,
    `<meta property="og:type" content="${page.path.startsWith("/blog/") ? "article" : "website"}">`,
    `<meta property="og:url" content="${u}">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:site_name" content="Mehmet Aşker">`,
    `<meta name="twitter:card" content="${opts.ogImage ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${d}">`,
  ];
  if (opts.ogImage) {
    tags.push(`<meta property="og:image" content="${e(opts.ogImage)}">`, `<meta name="twitter:image" content="${e(opts.ogImage)}">`);
  }
  const hide =
    "<style>.seo-prerender>*{opacity:0;animation:seo-show 0s 3s forwards}" +
    "@keyframes seo-show{to{opacity:1}}</style>";
  return tags.join("") + hide + page.jsonLd.map(jsonLdScript).join("");
}

function renderPage(template, page, opts = {}) {
  if (!MARKER.test(template)) throw new Error('şablonda <meta name="seo-head"> işareti yok');
  if (!template.includes(ROOT)) throw new Error(`şablonda ${ROOT} yok`);
  const { bg, fg } = THEMES[page.theme] || THEMES.dark;
  // Zemin hemen görünür; metin React gelene kadar gizli (insan için ~1 sn'lik sade sayfa parlaması olmasın).
  // Metin HTML'de durur, botlar okur. JS çalışmazsa 3 sn sonra görünür olur.
  const box =
    `<div class="seo-prerender" style="min-height:100vh;background:${bg};color:${fg};font-family:'Source Sans Pro',sans-serif;` +
    `line-height:1.6;padding:2rem 1.25rem;box-sizing:border-box"><div style="max-width:46rem;margin:0 auto">` +
    `${page.body}</div></div>`;
  return template
    .replace(TITLE, "")
    .replace(MARKER, () => head(page, opts))
    .replace(ROOT, () => `<div id="root">${box}</div>`);
}

module.exports = { renderPage };
