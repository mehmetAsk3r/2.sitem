// Derleme sonrası (postbuild): her adres için içeriği dolu HTML, sitemap.xml, llms.txt ve llms-full.txt üretir.
// Hata olursa 1 ile çıkar; Netlify derlemesi kırmızı görünür, eksik yayın sessizce çıkmaz.
const fs = require("fs");
const path = require("path");
const { loadContent } = require("./seo/content");
const { buildPages, SITE } = require("./seo/pages");
const { renderPage } = require("./seo/render");
const { buildSitemap, buildLlmsTxt, buildLlmsFullTxt } = require("./seo/discovery");
const { outputFiles } = require("./seo/paths");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");

function main() {
  const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
  const content = loadContent();
  const pages = buildPages(content);
  const opts = fs.existsSync(path.join(ROOT, "public", "og-image.jpg")) ? { ogImage: `${SITE}/og-image.jpg` } : {};

  for (const page of pages) {
    const html = renderPage(template, page, opts);
    for (const rel of outputFiles(page.path)) {
      const file = path.join(BUILD, ...rel.split("/"));
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html, "utf8");
    }
  }
  fs.writeFileSync(path.join(BUILD, "sitemap.xml"), buildSitemap(pages), "utf8");
  fs.writeFileSync(path.join(BUILD, "llms.txt"), buildLlmsTxt(content, pages), "utf8");
  fs.writeFileSync(path.join(BUILD, "llms-full.txt"), buildLlmsFullTxt(content), "utf8");
  console.log(`prerender: ${pages.length} sayfa yazıldı`);
}

try {
  main();
} catch (err) {
  console.error("prerender HATA:", err.message);
  process.exit(1);
}
