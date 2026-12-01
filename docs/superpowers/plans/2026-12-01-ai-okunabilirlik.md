# mehmetasker.com Okunabilirlik (Faz 1) — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Her adresin ilk HTML yanıtında Türkçe içerik, sayfaya özel meta etiketleri ve schema.org kimlik verisi bulunsun. Bunun sayesinde Google ve yapay zekâ tarayıcıları siteyi JavaScript çalıştırmadan okusun.

**Architecture:** İçerik tek kaynaktan, `src/content/*.json` dosyalarından gelir. React bileşenleri bu dosyaları okur. Bağımlılığı olmayan bir Node betiği `postbuild` adımında `build/index.html`'i şablon olarak kullanır ve her adres için içeriği dolu `build/<adres>/index.html` dosyasını, ayrıca `sitemap.xml`, `llms.txt` ve `llms-full.txt` dosyalarını yazar. React 17 `ReactDOM.render` ile `#root`'u yeniden çizdiği için insan ziyaretçi bugünkü siteyi görmeye devam eder.

**Tech Stack:** CRA 4 (`react-scripts 4.0.3`), React 17, Node 18 (Netlify) / Node 26 (yerel), `node:test`, Netlify.

**Spec:** `docs/superpowers/specs/2026-12-01-ai-okunabilirlik-design.md`

## Global Constraints

- Betik **sıfır npm bağımlılığı** kullanır (yalnızca `node:fs`, `node:path`, `node:test`, `node:assert`). Hem Node 18 hem Node 26'da çalışmalıdır. Node 20+'ya özgü API kullanılmaz.
- Site adresi: `https://mehmetasker.com`. Canonical adreslerde sonda `/` olmaz (`/about`). Kökün adresi `https://mehmetasker.com/` olur.
- Ad: `name` = `"Mehmet Aşker"`, `alternateName` = `["Mehmet Asker"]`.
- Unvan: **`"Yazılım Geliştirici"`**, her yerde tek unvan. "MLM", "Yaşam Koçu", "Agile Coach", "Eğitmen" ifadeleri meta, JSON-LD ve arayüz metinlerinde geçmez.
- Dil: `lang="tr"`, `og:locale` = `tr_TR`. Görünen bütün metin Türkçedir.
- `sameAs`: `https://github.com/mehmetAsk3r`, `https://www.facebook.com/profile.php?id=717434260`, `https://twitter.com/MehmetAsker10`, `https://www.instagram.com/m3hm3t_ask3r/`. Son üçü bugünkü `index.html`'den alındı.
- Adresler değişmez: `/`, `/about`, `/blog`, `/blog/:id`, `/work`, `/skills`, `/services`, `/music`.
- Bota ve insana aynı metin gösterilir. Kullanıcı ajanına bakan hiçbir kod yazılmaz.
- `og:image` ancak `public/og-image.jpg` gerçekten varsa yazılır. Bugün o adres HTML döndürüyor, dosya yok.
- Commit'ler yerelde atılır. **`git push`, canlı yayını tetiklediği için kullanıcı onayıyla yapılır** (Görev 7).

## Review Focus

1. **Özel karakterli başlık:** `"`, `<`, `&` içeren bir blog başlığı. Beklenen: `<title>` ve `content="…"` içinde kaçışlı yazılır. JSON-LD'de `</script>` dizisi JSON-LD'yi kapatmaz (`<` karakteri `<` olarak yazılır). → Görev 4 testi `renderPage escapes`.
2. **Türkçe karakter:** "Aşker", "Hakkımda". Beklenen: üretilen dosyalar UTF-8 yazılır ve karakterler bozulmadan okunur. → Görev 4 testi `writes utf-8`.
3. **Sonda `/` olan adres:** `/about/` ve `/about`. Beklenen: ikisi de içerikli HTML'i döndürür, canonical sonda `/` olmadan yazılır. → Görev 6, yerel `curl` doğrulaması.
4. **Olmayan blog adresi:** `/blog/999`. Beklenen: SPA'ya düşer (bugünkü davranış), site haritasında yer almaz. → Görev 5 testi `sitemap lists only known pages`.
5. **React yüklenince çift içerik ya da parlama:** Beklenen: React yüklendiğinde hazır içerik kaybolur, aynı anda iki içerik görünmez, beyaz zemin parlaması olmaz. → Görev 6, tarayıcı karşılaştırması.

---

## Dosya Haritası

| Dosya | Sorumluluk |
|---|---|
| `src/content/profile.json` | Ad, unvan, biyografi, `sameAs`, kısa tanıtım |
| `src/content/blogs.json` | Blog yazıları. Bugünkü `Blogs` dizisiyle aynı alanlar, ek olarak `datePublished` (ISO) |
| `src/content/works.json` | Projeler. Bugünkü `Work` dizisiyle aynı alanlar |
| `scripts/seo/content.js` | `loadContent()`: JSON'ları okur. Faz 2'de API'ye dönecek tek nokta |
| `scripts/seo/escape.js` | HTML ve JSON-LD kaçışı |
| `scripts/seo/pages.js` | `buildPages(content)`: adres başına başlık, açıklama, JSON-LD ve gövde |
| `scripts/seo/render.js` | `renderPage(template, page)`: şablona yerleştirme |
| `scripts/seo/discovery.js` | `buildSitemap`, `buildLlmsTxt`, `buildLlmsFullTxt` |
| `scripts/prerender.js` | Giriş noktası. Okur, üretir, `build/`'e yazar |
| `scripts/seo/*.test.js` | `node --test` testleri |
| `public/index.html` | `<!--seo:head-->` işareti, sadeleşmiş `<head>` |
| `public/robots.txt` | Yapay zekâ botlarına açık izin |
| `public/sitemap.xml` | **Silinir**, artık üretiliyor |
| `src/data/BlogData.js`, `src/data/WorkData.js` | **Silinir**, yerini JSON alıyor |

---

### Görev 1: Türkçe tek içerik kaynağı

**Files:**
- Create: `src/content/profile.json`, `src/content/blogs.json`, `src/content/works.json`, `scripts/seo/content.js`, `scripts/seo/content.test.js`
- Modify: `src/components/AboutPage.js:119-125` (`FALLBACK` → `profile.json`), `src/hooks/useBlogApi.js:2`, `src/components/WorkPage.js:14`, `package.json` (`"test:seo": "node --test \"scripts/seo/*.test.js\""`; Node 21+ glob kalıbı, yalnızca yerelde koşar)
- Delete: `src/data/BlogData.js`, `src/data/WorkData.js`

**Interfaces:**
- Produces: `loadContent(): { profile, blogs, works }`
  - `profile`: `{ name: "Mehmet Aşker", alternateName: ["Mehmet Asker"], jobTitle: "Yazılım Geliştirici", tagline: string, bio: string /* \n ile paragraflar */, sameAs: string[], email?: string }`
  - `blogs[]`: `{ id: number, name, tags: string[], date /* "3 Ekim 2025" */, datePublished /* "2025-10-03" */, imgSrc, summary, description /* HTML */ }`
  - `works[]`: `{ id: number, name, description, tags: string[], demo, github }`
- React tarafı: `AboutPage` `FALLBACK` yerine `{ fullName: profile.name, title: profile.jobTitle, bio: profile.bio }` kullanır.

- [ ] **Step 1: Testi yaz** — `scripts/seo/content.test.js`:
  - `profile has fixed identity`: `name === "Mehmet Aşker"`, `jobTitle === "Yazılım Geliştirici"`, `alternateName` `"Mehmet Asker"`'ı içerir, `sameAs` Global Constraints'teki 4 adresin aynısı.
  - `blogs are valid`: `id`'ler tekil ve sayı. `datePublished` `/^\d{4}-\d{2}-\d{2}$/` kalıbına uyar. `name`, `summary` ve `description` boş değil.
  - `works are valid`: `id` tekil. `github` `https://github.com/mehmetAsk3r/` ile başlar ya da boştur.
  - `no forbidden titles`: `JSON.stringify(loadContent())` içinde `/MLM|Yaşam Koçu|Agile Coach/` geçmez.
- [ ] **Step 2: Çalıştır** — `node --test scripts/seo/content.test.js` → FAIL (`Cannot find module './content'`).
- [ ] **Step 3: JSON'ları yaz.** `BlogData.js` (3 yazı) ve `WorkData.js` Türkçeye çevrilir. Biyografi `AboutPage` `FALLBACK`'tan çevrilir. `github.com/Aksaka7/...` bağlantıları `mehmetAsk3r` olarak güncellenir. `loadContent()` `require` ile üç JSON'u döndürür.
- [ ] **Step 4: ⛔ KULLANICI KONTROLÜ** — Türkçe metinleri (biyografi, 3 yazının başlık ve özeti, proje açıklamaları) kullanıcıya göster. Onay gelmeden devam etme.
- [ ] **Step 5: React'i bağla, eski dosyaları sil.** `useBlogApi.js`'te `import Blogs from "../content/blogs.json"`, `WorkPage.js`'te `import Work from "../content/works.json"`, `AboutPage.js`'te `import profile from "../content/profile.json"`.
- [ ] **Step 6: Doğrula** — `npm run test:seo` → PASS. `npm run build` → "Compiled successfully" (uyarılar kabul).
- [ ] **Step 7: Commit** — `git commit -m "feat(content): Türkçe tek içerik kaynağı (src/content)"`

### Görev 2: Arayüz metinleri Türkçe

**Files:**
- Modify: `src/components/Main.js:229-352`, `src/components/Profil.js:143-145`, `AnaTitle` çağrıları: `AboutPage.js:158`, `MySkillsPage.js:413`, `WorkPage.js:135`, `MusicPage.js:315`

**Interfaces:** Yok (yalnızca metin).

Eşleme: `click here` → `tıkla` · `Contact` → `İletişim` · `Work` / `WORK` → `Projeler` / `PROJELER` · `About` → `Hakkımda` · `My Skills` → `Yeteneklerim` · `MUSIC` → `MÜZİK` · `Blog` ve `PODCAST` aynı kalır. `Profil.js`: `Merhaba!` / `Ben Mehmet Aşker` / `profile.tagline` (Görev 1'den).

- [ ] **Step 1:** Metinleri değiştir.
- [ ] **Step 2: Doğrula** — `grep -rnE ">\s*(click here|Contact|About|My Skills|Work)\s*<|text=\"(About|WORK|My Skills)\"" src` → çıktı boş. `npm run build` → başarılı.
- [ ] **Step 3: Görsel kontrol** — `npm start`, ana sayfada uzun Türkçe etiketlerin ("Yeteneklerim", "İletişim") taşmadığını 1440 px ve 390 px genişlikte gör.
- [ ] **Step 4: Commit** — `git commit -m "feat(ui): arayüz metinleri Türkçe"`

### Görev 3: `index.html` şablonu

**Files:**
- Modify: `public/index.html`

Değişiklikler:
- `<head>` içindeki `description`, `keywords`, `author`, `canonical`, OG, Twitter, JSON-LD ve `<title>` satırlarının yerine tek bir `<!--seo:head-->` işareti gelir. Ayrıca varsayılan olarak `<title>Mehmet Aşker | Yazılım Geliştirici</title>` kalır; `npm start` için gerekli, betik bunu değiştirir.
- Kalanlar: `charset`, `viewport`, `theme-color`, `favicon.svg`, `manifest`, font bağlantıları, `google-site-verification`, `robots`.
- `logo192.png` satırı silinir (dosya yok).
- `<noscript>Bu siteyi görüntülemek için JavaScript'i…</noscript>` satırı silinir. Yapay zekânın gördüğü "JS gerekli" uyarısı bu satırdan geliyor.
- `<div id="root"></div>` olduğu gibi kalır. Betik içini doldurur.

- [ ] **Step 1:** Düzenle.
- [ ] **Step 2: Doğrula** — `npm run build`, ardından `grep -c "seo:head" build/index.html` → `1`. `grep -c "noscript\|MLM" build/index.html` → `0`.
- [ ] **Step 3: Commit** — `git commit -m "chore(html): sayfa başı şablonu sadeleşti, seo işareti"`

### Görev 4: Sayfa üretimi ve yerleştirme

**Files:**
- Create: `scripts/seo/escape.js`, `scripts/seo/pages.js`, `scripts/seo/render.js`, `scripts/seo/pages.test.js`, `scripts/seo/render.test.js`

**Interfaces:**
- Consumes: `loadContent()` (Görev 1).
- Produces:
  - `escapeHtml(s: string): string` — `& < > " '` kaçışı.
  - `jsonLdScript(obj): string` — `<script type="application/ld+json">…</script>`, içerikte `<` karakteri `<` olur.
  - `SITE = "https://mehmetasker.com"`
  - `buildPages(content): Page[]`, burada `Page = { path: string, title: string, description: string, jsonLd: object[], body: string /* HTML */, lastmod: string /* YYYY-MM-DD */ }`
  - `renderPage(template: string, page: Page, opts?: { ogImage?: string }): string`

Sayfalar ve JSON-LD:

| path | title | JSON-LD |
|---|---|---|
| `/` | `Mehmet Aşker \| Yazılım Geliştirici` | `WebSite` + `Person` |
| `/about` | `Hakkımda \| Mehmet Aşker` | `ProfilePage` (`mainEntity`: Person) |
| `/blog` | `Blog \| Mehmet Aşker` | `Blog` (`blogPost[]`: başlık ve adres) |
| `/blog/<id>` | `<yazı adı> \| Mehmet Aşker` | `BlogPosting` (`headline`, `datePublished`, `author`: Person `@id`, `keywords` = tags) + `BreadcrumbList` |
| `/work` | `Projeler \| Mehmet Aşker` | `CollectionPage` + `ItemList` (`SoftwareSourceCode`: `name`, `codeRepository`, `url` = demo) |
| `/skills` | `Yeteneklerim \| Mehmet Aşker` | `WebPage` |
| `/services` | `Hizmetler \| Mehmet Aşker` | `WebPage` |
| `/music` | `Müzik ve Podcast \| Mehmet Aşker` | `WebPage` |

- Person nesnesi tek yerde kurulur. `@id` = `https://mehmetasker.com/#person`. Diğer sayfalar ona `{"@id": …}` ile bağlanır.
- `description` alanı içerikten türetilir (biyografinin ilk cümlesi, yazı `summary`'si) ve 160 karakterde kesilir.
- Gövde iskeleti her sayfada aynıdır: `<header>` (ad ve unvan) · `<nav>` (8 sayfanın hepsine Türkçe bağlantı) · `<main>` (`<h1>` ve içerik; blog yazısında `<article>` içinde `description` HTML'i, yazı listesinde her yazı için `<a href="/blog/<id>">`) · `<footer>` (`sameAs` bağlantıları). `/skills`, `/services` ve `/music` için tek paragraflık durağan açıklama yazılır (veri yalnızca API'de var).
- Satır içi stil: koyu zemin (sitenin `DarkTheme` zemin rengi), açık renk metin, okunur bir sütun genişliği. Ayrıntısı uygulayana bırakılır.
- `renderPage`: şablondaki `<title>…</title>` ile `<!--seo:head-->` işaretinin yerine `<title>`, `meta description`, `canonical`, `og:title` / `og:description` / `og:url` / `og:type` / `og:locale=tr_TR` / `og:site_name`, `twitter:card=summary`, gerekirse `og:image` ve JSON-LD script'leri gelir. `<div id="root"></div>` → `<div id="root">{body}</div>`.

- [ ] **Step 1: Testleri yaz.**
  - `pages.test.js`:
    - `buildPages produces all routes`: `path` listesi = `["/","/about","/blog","/blog/1","/blog/2","/blog/3","/work","/skills","/services","/music"]`, `blogs.json`'daki id'lere göre.
    - `person identity`: `/` sayfasındaki Person için `jobTitle === "Yazılım Geliştirici"`, `name === "Mehmet Aşker"`, `sameAs.length === 4`.
    - `blog posting links author`: `/blog/1`'de `BlogPosting.author["@id"] === "https://mehmetasker.com/#person"`.
    - `every body has one h1 and nav to all pages`: her `body` için `h1` sayısı 1, `href="/work"` var.
    - `descriptions <= 160`.
  - `render.test.js`:
    - `renderPage injects head and body`: çıktıda `<link rel="canonical" href="https://mehmetasker.com/about">` var, `seo:head` yok, `<div id="root"><header>` var.
    - `renderPage escapes`: `title = 'A "B" <C> & D'` ise çıktı `&quot;B&quot; &lt;C&gt; &amp;` içerir. `jsonLd` içinde `</script>` metni varsa çıktıda yalnızca betiklerin kendi `</script>` kapanışları sayılır (`</script>` olarak kaçmıştır).
    - `og:image only when given`: `opts` yoksa `og:image` geçmez.
    - `writes utf-8`: çıktı `"Aşker"` içerir ve `Buffer.from(out, "utf8").toString("utf8") === out`.
- [ ] **Step 2: Çalıştır** — `npm run test:seo` → FAIL.
- [ ] **Step 3: Uygula** — `escape.js`, `pages.js`, `render.js`.
- [ ] **Step 4: Çalıştır** — `npm run test:seo` → PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat(seo): sayfa başına içerik, meta ve JSON-LD üretimi"`

### Görev 5: Keşif dosyaları

**Files:**
- Create: `scripts/seo/discovery.js`, `scripts/seo/discovery.test.js`
- Modify: `public/robots.txt`
- Delete: `public/sitemap.xml`

**Interfaces:**
- Consumes: `Page[]` (Görev 4), `loadContent()`.
- Produces: `buildSitemap(pages: Page[]): string`, `buildLlmsTxt(content, pages): string`, `buildLlmsFullTxt(content): string`

- `llms.txt` (llmstxt.org biçimi): `# Mehmet Aşker` · `> Yazılım Geliştirici — <tagline>` · kısa biyografi · `## Sayfalar` (her sayfa `- [Başlık](tam adres): açıklama`) · `## Blog` (her yazı) · `## Profiller` (`sameAs`).
- `llms-full.txt`: tam biyografi, her yazının başlığı, tarihi ve HTML etiketlerinden arındırılmış tam metni, proje listesi.
- `robots.txt`: `User-agent: *` / `Allow: /`. Ayrıca `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-SearchBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended` için ayrı ayrı `Allow: /`. `Sitemap: https://mehmetasker.com/sitemap.xml`. `Crawl-delay` kaldırılır.

- [ ] **Step 1: Testleri yaz.**
  - `sitemap lists only known pages`: `<loc>` sayısı = `pages.length`, `/blog/999` yok, kök `https://mehmetasker.com/`, diğerlerinde sonda `/` yok.
  - `sitemap lastmod`: `/blog/1` için `lastmod` = o yazının `datePublished`'ı.
  - `llms.txt shape`: `# Mehmet Aşker` ile başlar, `Yazılım Geliştirici` içerir, her blog yazısının tam adresini içerir.
  - `llms-full strips html`: çıktıda `<p>` ya da `<div` geçmez, ilk yazının bir cümlesi geçer.
- [ ] **Step 2: Çalıştır** → FAIL.
- [ ] **Step 3: Uygula**, robots.txt'yi yaz, `public/sitemap.xml`'i sil.
- [ ] **Step 4: Çalıştır** → PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat(seo): sitemap, llms.txt, llms-full.txt, robots"`

### Görev 6: Derlemeye bağla ve yerelde uçtan uca doğrula

**Files:**
- Create: `scripts/prerender.js`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: Görev 1, 4 ve 5'teki her şey.
- `prerender.js`: `build/index.html`'i okur. `/` için `build/index.html`'in, diğerleri için `build/<path>/index.html`'in üzerine yazar. `sitemap.xml`, `llms.txt` ve `llms-full.txt`'yi `build/`'e yazar. `public/og-image.jpg` varsa `ogImage` = `https://mehmetasker.com/og-image.jpg` olur. Sonunda `prerender: <n> sayfa yazıldı` satırını basar. Herhangi bir hatada `process.exit(1)` ile çıkar, böylece Netlify derlemesi kırmızı görünür ve sessizce eksik yayın çıkmaz.
- `package.json`: `"postbuild": "node scripts/prerender.js"` (`test:seo` Görev 1'de eklendi).

- [ ] **Step 1: Uygula.**
- [ ] **Step 2: Derle** — `npm run build` → son satır `prerender: 10 sayfa yazıldı`.
- [ ] **Step 3: Dosya kontrolü** — Her `build/{about,blog,blog/1,work,skills,services,music}/index.html` dosyasında `application/ld+json` ve `<h1>` bulunur. `build/llms.txt` ve `build/sitemap.xml` vardır.
- [ ] **Step 4: Bot gözüyle sına** — `npx serve build -l 5055` (SPA modu değil). `curl -s -A "GPTBot" localhost:5055/about` → `Mehmet Aşker` ve `Yazılım Geliştirici` içerir. `curl -s localhost:5055/about/` aynı içeriği verir. `curl -s localhost:5055/blog/1` yazının başlığını içerir.
- [ ] **Step 5: İnsan gözüyle sına** — Aynı adresleri tarayıcıda aç. React yüklenince bugünkü site görünmeli, hazır HTML ile React aynı anda görünmemeli, beyaz parlama olmamalı (Review Focus 5). `/blog/1`'den React içinde gezinme ve yenileme çalışmalı.
- [ ] **Step 6: Commit** — `git commit -m "build: postbuild prerender adımı"`

### Görev 7: Yayın ve canlı doğrulama

- [ ] **Step 1: ⛔ KULLANICI ONAYI** — "`git push` mehmetasker.com'u yeniden yayınlayacak" diyerek onay iste.
- [ ] **Step 2:** `git push origin master`. Netlify deploy'u "Published" olana kadar izle. Derleme günlüğünde `prerender: 10 sayfa yazıldı` satırı görünmeli.
- [ ] **Step 3: Canlı bot testi** — `curl -s -A "GPTBot" https://mehmetasker.com/about`, `/blog/1`, `/llms.txt`, `/sitemap.xml`, `/robots.txt` → içerik dolu gelir, `/about` için `index.html` boş iskeleti dönmez.
- [ ] **Step 4: Netlify gölgeleme doğrulaması** — `curl -sI https://mehmetasker.com/about` → 200. Sonda `/` olan ve olmayan iki biçim de içerik döndürür (Review Focus 3).
- [ ] **Step 5: Kullanıcıya bırakılan dış adımlar** — Google Rich Results Test'te `/` ve `/blog/1` sınanır. Search Console'da `https://mehmetasker.com/sitemap.xml` gönderilir ve `/about` için "Dizine eklenmesini iste" kullanılır. `og-image.jpg` için kullanıcıdan 1200×630 bir fotoğraf ya da görsel istenir.
- [ ] **Step 6:** Kayıt: memory (`project_mehmetasker`), Obsidian oturum notu.
