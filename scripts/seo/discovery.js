// Arama motorları ve yapay zekâ tarayıcıları için keşif dosyaları: sitemap.xml, llms.txt, llms-full.txt
const { stripHtml } = require("./escape");
const { url, SITE } = require("./pages");

const xmlEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function buildSitemap(pages) {
  const rows = pages.map((p) => `<url><loc>${xmlEsc(url(p.path))}</loc><lastmod>${p.lastmod}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

// llmstxt.org biçimi: başlık, alıntı satırı, serbest metin, bağlantı listeleri.
function buildLlmsTxt({ profile, blogs }, pages) {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.name} (${profile.alternateName.join(", ")}) — ${profile.jobTitle}. ${profile.tagline}`,
    "",
    ...profile.bio.split("\n").filter((p) => p.trim()).flatMap((p) => [p, ""]),
    "",
    "## Pages",
    "",
    ...pages.filter((p) => !p.path.startsWith("/blog/")).map((p) => `- [${p.title}](${url(p.path)}): ${p.description}`),
    "",
    "## Blog",
    "",
    ...blogs.map((b) => `- [${b.name}](${url(`/blog/${b.id}`)}): ${b.date}. ${b.summary}`),
    "",
    "## Profiles",
    "",
    ...profile.sameAs.map((u) => `- ${u}`),
    "",
    "## Optional",
    "",
    `- [Full text](${SITE}/llms-full.txt): biography, the full text of every blog post, and projects`,
    "",
  ];
  return lines.join("\n");
}

function buildLlmsFullTxt({ profile, blogs, works }) {
  const parts = [
    `# ${profile.name} — ${profile.jobTitle}`,
    "",
    `Also written as: ${profile.alternateName.join(", ")}. Website: ${SITE}/`,
    "",
    "## About",
    "",
    profile.bio,
    "",
    "## Blog posts",
    "",
  ];
  for (const b of blogs) {
    parts.push(`### ${b.name}`, "", `${b.date} · ${b.tags.join(", ")} · ${url(`/blog/${b.id}`)}`, "", b.summary, "", stripHtml(b.description), "");
  }
  parts.push("## Projects", "");
  for (const w of works) {
    parts.push(`- ${w.name}: ${w.description}${w.demo ? ` Demo: ${w.demo}` : ""}${w.github ? ` Source: ${w.github}` : ""}`);
  }
  parts.push("", "## Profiles", "", ...profile.sameAs.map((u) => `- ${u}`), "");
  return parts.join("\n");
}

module.exports = { buildSitemap, buildLlmsTxt, buildLlmsFullTxt };
