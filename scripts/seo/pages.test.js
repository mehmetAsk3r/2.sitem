const test = require("node:test");
const assert = require("node:assert/strict");
const { loadContent } = require("./content");
const { buildPages, SITE } = require("./pages");

const content = loadContent();
const pages = buildPages(content);
const byPath = Object.fromEntries(pages.map((p) => [p.path, p]));
const findType = (page, type) => page.jsonLd.find((o) => o["@type"] === type);

test("buildPages produces all routes", () => {
  const expected = [
    "/", "/about", "/blog",
    ...content.blogs.map((b) => `/blog/${b.id}`),
    "/work", "/skills", "/services", "/music",
  ];
  assert.deepEqual(pages.map((p) => p.path), expected);
  assert.equal(SITE, "https://mehmetasker.com");
});

test("person identity", () => {
  const person = findType(byPath["/"], "Person");
  assert.equal(person["@id"], "https://mehmetasker.com/#person");
  assert.equal(person.name, "Mehmet Aşker");
  assert.equal(person.jobTitle, "Software Developer");
  assert.equal(person.sameAs.length, 4);
  assert.ok(findType(byPath["/"], "WebSite"));
  assert.equal(findType(byPath["/about"], "ProfilePage").mainEntity["@id"], person["@id"]);
});

test("blog posting links author", () => {
  const post = findType(byPath["/blog/1"], "BlogPosting");
  assert.equal(post.author["@id"], "https://mehmetasker.com/#person");
  assert.equal(post.datePublished, content.blogs.find((b) => b.id === 1).datePublished);
  assert.ok(findType(byPath["/blog/1"], "BreadcrumbList"));
  assert.equal(byPath["/blog/1"].lastmod, post.datePublished);
});

test("work lists source code", () => {
  const list = findType(byPath["/work"], "ItemList");
  assert.equal(list.itemListElement.length, content.works.length);
  assert.equal(list.itemListElement[0].item["@type"], "SoftwareSourceCode");
});

test("every body has one h1 and nav to all pages", () => {
  for (const p of pages) {
    assert.equal((p.body.match(/<h1[\s>]/g) || []).length, 1, p.path);
    for (const href of ["/", "/about", "/blog", "/work", "/skills", "/services", "/music"]) {
      assert.ok(p.body.includes(`href="${href}"`), `${p.path} → ${href}`);
    }
  }
  for (const b of content.blogs) assert.ok(byPath["/blog"].body.includes(`href="/blog/${b.id}"`));
});

test("titles and descriptions", () => {
  assert.equal(byPath["/"].title, "Mehmet Aşker | Software Developer");
  assert.equal(byPath["/about"].title, "About | Mehmet Aşker");
  for (const p of pages) {
    assert.ok(p.description.length > 0 && p.description.length <= 160, `${p.path}: ${p.description.length}`);
    assert.ok(p.theme === "light" || p.theme === "dark");
  }
});

test("blog posting image only from own site", () => {
  for (const b of content.blogs) {
    const post = findType(byPath[`/blog/${b.id}`], "BlogPosting");
    if (post.image !== undefined) assert.ok(post.image.startsWith(`${SITE}/`), post.image);
  }
});
