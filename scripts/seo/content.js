// İçeriğin tek giriş noktası. Faz 2'de bu fonksiyon JSON yerine BO API'sini okuyacak.
const path = require("path");

const CONTENT_DIR = path.join(__dirname, "..", "..", "src", "content");

function loadContent() {
  return {
    profile: require(path.join(CONTENT_DIR, "profile.json")),
    blogs: require(path.join(CONTENT_DIR, "blogs.json")),
    works: require(path.join(CONTENT_DIR, "works.json")),
  };
}

module.exports = { loadContent };
