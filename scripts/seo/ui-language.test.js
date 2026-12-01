// Arayüz İngilizce: bileşenlerde (yorumlar hariç) Türkçe metin kalmamalı.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "..", "src");
const DIRS = ["components", "subComponents"];
const TURKISH_CHARS = /[çğıöşüÇĞİÖŞÜ]/;
const TURKISH_WORDS = /\b(Yorum|Yorumlar|Projeler|PROJELER|Yeteneklerim|Merhaba|Hakkımda|Randevu|Abone|Kapat|E-posta|Tarih|Telefon|Hizmet|HİZMETLER|Gönder|Bölüm)\b/;

// Satırdaki // ve {/* */} yorumlarını atar (URL'lerdeki :// korunur).
const stripComments = (line) =>
  line.replace(/\{\/\*.*?\*\/\}/g, "").replace(/(^|[^:])\/\/.*$/, "$1").replace(/\/\*.*?\*\//g, "");

test("components contain no Turkish UI text", () => {
  const hits = [];
  for (const d of DIRS) {
    for (const f of fs.readdirSync(path.join(SRC, d)).filter((f) => f.endsWith(".js") && !f.endsWith(".test.js"))) {
      fs.readFileSync(path.join(SRC, d, f), "utf8").split(/\r?\n/).forEach((line, i) => {
        const code = stripComments(line);
        if (/^\s*(\*|\/\*)/.test(line)) return;
        if (TURKISH_CHARS.test(code) || TURKISH_WORDS.test(code)) hits.push(`${d}/${f}:${i + 1}: ${code.trim().slice(0, 80)}`);
      });
    }
  }
  assert.deepEqual(hits, []);
});
