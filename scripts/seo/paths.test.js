const test = require("node:test");
const assert = require("node:assert/strict");
const { outputFiles } = require("./paths");

// Netlify /about'u hem about.html hem about/index.html'den yönlendirmesiz sunabilsin diye iki dosya.
test("root writes only index.html", () => {
  assert.deepEqual(outputFiles("/"), ["index.html"]);
});

test("pages write flat file and directory index", () => {
  assert.deepEqual(outputFiles("/about"), ["about.html", "about/index.html"]);
  assert.deepEqual(outputFiles("/blog/1"), ["blog/1.html", "blog/1/index.html"]);
});
