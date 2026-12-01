const test = require("node:test");
const assert = require("node:assert/strict");
const { loadContent } = require("./content");

const SAME_AS = [
  "https://github.com/mehmetAsk3r",
  "https://www.facebook.com/profile.php?id=717434260",
  "https://twitter.com/MehmetAsker10",
  "https://www.instagram.com/m3hm3t_ask3r/",
];

test("profile has fixed identity", () => {
  const { profile } = loadContent();
  assert.equal(profile.name, "Mehmet Aşker");
  assert.equal(profile.jobTitle, "Software Developer");
  assert.ok(profile.alternateName.includes("Mehmet Asker"));
  assert.deepEqual(profile.sameAs, SAME_AS);
  assert.ok(profile.tagline.trim().length > 0);
  assert.ok(profile.bio.trim().length > 0);
});

test("blogs are valid", () => {
  const { blogs } = loadContent();
  assert.ok(blogs.length > 0);
  const ids = blogs.map((b) => b.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const b of blogs) {
    assert.equal(typeof b.id, "number");
    assert.match(b.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    for (const k of ["name", "summary", "description"]) {
      assert.ok(String(b[k] || "").trim().length > 0, `blog ${b.id}.${k} boş`);
    }
  }
});

test("works are valid", () => {
  const { works } = loadContent();
  assert.ok(works.length > 0);
  const ids = works.map((w) => w.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const w of works) {
    assert.ok(
      !w.github || w.github.startsWith("https://github.com/mehmetAsk3r/"),
      `work ${w.id} github: ${w.github}`
    );
  }
});

test("no forbidden titles", () => {
  assert.doesNotMatch(JSON.stringify(loadContent()), /MLM|multi-level|Yaşam Koç|Agile Coach|Yazılım Geliştirici/);
});

test("manifest carries the single identity", () => {
  const manifest = require("../../public/manifest.json");
  assert.doesNotMatch(JSON.stringify(manifest), /MLM|Yaşam Koç|Agile Coach/);
  assert.equal(manifest.lang, "en");
  assert.match(manifest.name, /Mehmet Aşker/);
});
