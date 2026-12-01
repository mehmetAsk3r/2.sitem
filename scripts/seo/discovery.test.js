const test = require("node:test");
const assert = require("node:assert/strict");
const { loadContent } = require("./content");
const { buildPages } = require("./pages");
const { buildSitemap, buildLlmsTxt, buildLlmsFullTxt } = require("./discovery");

const content = loadContent();
const pages = buildPages(content);

test("sitemap lists only known pages", () => {
  const xml = buildSitemap(pages);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, pages.length);
  assert.ok(locs.includes("https://mehmetasker.com/"));
  assert.ok(!locs.some((l) => l.includes("/blog/999")));
  assert.ok(locs.filter((l) => l !== "https://mehmetasker.com/").every((l) => !l.endsWith("/")));
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
});

test("sitemap lastmod", () => {
  const xml = buildSitemap(pages);
  const b1 = content.blogs.find((b) => b.id === 1);
  assert.match(xml, new RegExp(`<loc>https://mehmetasker.com/blog/1</loc><lastmod>${b1.datePublished}</lastmod>`));
});

test("llms.txt shape", () => {
  const txt = buildLlmsTxt(content, pages);
  assert.ok(txt.startsWith("# Mehmet Aşker\n"));
  assert.ok(txt.includes("Software Developer"));
  for (const b of content.blogs) assert.ok(txt.includes(`https://mehmetasker.com/blog/${b.id}`));
  assert.ok(txt.includes("https://github.com/mehmetAsk3r"));
});

test("llms-full strips html", () => {
  const txt = buildLlmsFullTxt(content);
  assert.doesNotMatch(txt, /<p>|<div|<h3>/);
  assert.ok(txt.includes("Hey there! Today I want to share one of my favorite projects with you."));
  assert.ok(txt.includes(content.profile.bio.split("\n")[0]));
});
