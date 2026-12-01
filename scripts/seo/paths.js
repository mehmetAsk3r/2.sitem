// Bir adres için build/ altında yazılacak dosyalar.
// "/about" → about.html + about/index.html: Netlify iki biçimi de (/about, /about/) yönlendirmesiz sunar,
// canonical ve site haritası sonda "/" olmayan biçimi kullanır.
function outputFiles(pagePath) {
  if (pagePath === "/") return ["index.html"];
  const rel = pagePath.replace(/^\/+|\/+$/g, "");
  return [`${rel}.html`, `${rel}/index.html`];
}

module.exports = { outputFiles };
