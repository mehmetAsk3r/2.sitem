# mehmetasker.com — Google ve Yapay Zekâ Okunabilirliği (Faz 1)

Tarih: 01.12.2026 · Depo: `Aksakallar/2.sitem` · Durum: **onay bekliyor**

## Niyet

Google'da veya bir yapay zekâ asistanında (ChatGPT, Claude, Perplexity, Gemini) "Mehmet Asker / Mehmet Aşker" arandığında Mehmet'in bilgileri ve mehmetasker.com öne çıksın.

**Bugünkü engel:** Site Create React App ile yapılmış, tarayıcıda çizilen bir SPA. Sunucunun gönderdiği HTML'de içerik yok, yalnızca `<div id="root"></div>` var. JavaScript çalıştırmayan botlar (yapay zekâ tarayıcılarının çoğu) boş sayfa görüyor ve "JS çalıştır" uyarısı veriyor. Google JS'i çalıştırıyor ama gecikmeli ve eksik.

## Fazlar

- **Faz 1 (bu doküman):** Okunabilirlik. Veri kaynağı bugünkü statik içerik. API'ye, Docker'a, sunucuya dokunulmaz.
- **Faz 2 (ayrı doküman):** Veri kaynağı `PortfolyoAppMehmetAsker` (MVC/BO) API'sine bağlanır. SQL Server Docker'da çalışır, `api.mehmetasker.com` canlıya alınır. Faz 1'in betiği o zaman yalnızca veri kaynağını değiştirir.

## Hedefler

1. Her adres (`/`, `/about`, `/blog`, `/blog/:id`, `/work`, `/skills`, `/services`, `/music`) ilk HTML yanıtında **içeriğin metnini** taşır: başlık, paragraflar, listeler, bağlantılar.
2. Her sayfanın kendi `<title>`, `meta description`, `canonical` ve Open Graph etiketleri olur. Bugün sekiz sayfanın hepsi aynı başlığı taşıyor.
3. Ana sayfa ve `/about`'ta `Person` JSON-LD kimlik kartı olur: `name`, `alternateName` (Asker/Aşker), `jobTitle`, `url`, `image`, `sameAs`. Blog yazılarında `BlogPosting` ve `author` → Person bulunur.
4. `llms.txt` (site özeti ve bağlantılar) ve `llms-full.txt` (tam biyografi ve yazı metinleri) üretilir.
5. `sitemap.xml` her derlemede üretilir ve her blog yazısını içerir. Bugünkü dosyada `/services`, `/music` ve yazılar yok; tarihleri de Şubat'ta kalmış.
6. `robots.txt` yapay zekâ botlarına (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) açıkça izin verir.
7. İnsan ziyaretçi için görünüm **değişmez**. React yüklenince bugünkü animasyonlu site gelir.

## Hedef dışı

Faz 2 kapsamı (API, Docker, VPS, BO), Next.js'e geçiş, görsel tasarım değişikliği (çeviri dışında), hizmet ve randevu verisinin derleme anında üretilmesi (yalnızca API'de var), site dışı görünürlük (LinkedIn, GitHub profilleri).

## Kaçınılacaklar

- **Bota ve insana farklı içerik göstermek.** Hazır HTML, React'in gösterdiği metnin aynısıdır; tek kaynaktan gelir. Kullanıcı ajanına göre ayrım yapılmaz.
- Görünür bir bozulma, örneğin React yüklenmeden önce beyaz zemin üzerinde düz metin parlaması.
- Bu süreçte depoya yeni bir sır veya anahtar girmesi.

## Kısıtlar

- `react-scripts 4.0.3`, React 17, Netlify'da Node 18 ve `--openssl-legacy-provider`.
- `src/index.js` `ReactDOM.render` kullanıyor, `hydrate` değil. React, `#root` içindekini **siler ve yeniden çizer**; hazır HTML'in React çıktısıyla birebir eşleşmesi gerekmez.
- Netlify'da `_redirects` `/* /index.html 200` kuralını içeriyor. Netlify, var olan bir dosyayı kuraldan önce sunar, yani `build/about/index.html` `/about` için servis edilir. **Doğrulanacak.**

## Değerlendirilen yaklaşımlar

| Yol | Ödünleşim | Karar |
|---|---|---|
| **Derleme sonrası betik, tarayıcısız HTML üretimi** | Küçük ve sağlam. React kodu neredeyse aynı kalır. Yeni içerik için yeniden derleme gerekir. | **Seçildi** |
| Next.js'e taşıma (gerçek SSR) | En temiz yol, ama 8 sayfa, yönlendirme ve eski kütüphaneler yeniden yazılır; haftalar sürer | Reddedildi |
| Botlara MVC'den ayrı sayfa (dinamik render) | Aldatma riski var, React'in Netlify'dan çıkması gerekir | Reddedildi |
| react-snap / Puppeteer ile gerçek render | Canvas, parçacık ve ses kullanan bileşenlerde kırılgan; CRA 4 ile bakımsız | Reddedildi |

## Tasarım

1. **Tek içerik kaynağı:** `src/content/` altında JSON dosyaları: `profile.json` (ad, alternatif ad, unvan, biyografi, `sameAs`, görsel), `blogs.json`, `works.json`. `AboutPage`'deki `FALLBACK`, `BlogData.js` ve `WorkData.js` bu dosyalardan okur. React bileşenleri ve betik aynı veriyi kullanır.
2. **`scripts/prerender.js`** (Node, bağımlılıksız), `"postbuild"` ile `npm run build`'den sonra çalışır:
   - `build/index.html`'i şablon olarak okur.
   - Her adres için `<head>`'e başlık, açıklama, canonical, OG ve JSON-LD yazar, `#root` içine anlamsal HTML yazar (`<main><h1>…`, `<article>`, `<nav>` ile tüm sayfalara bağlantılar).
   - Çıktıyı `build/<adres>/index.html` olarak kaydeder. Kök adres `build/index.html`'in üzerine yazılır.
   - `build/sitemap.xml`, `build/llms.txt` ve `build/llms-full.txt` dosyalarını üretir.
3. **Görsel geçiş:** Hazır içerik, sitenin koyu paletinde küçük bir satır içi stille gösterilir; React gelince yerine geçer.
4. **Faz 2'ye hazırlık:** Betik veriyi `loadContent()` üzerinden alır. Faz 2'de bu fonksiyon JSON yerine MVC API'yi okur.
5. **Bugünkü `public/sitemap.xml`** silinir, artık üretiliyor. `robots.txt` güncellenir.

## Doğrulama

- `npm run build` sonrasında her `build/<adres>/index.html` dosyasında `<h1>`, gövde metni ve geçerli JSON-LD bulunduğu betikle kontrol edilir.
- Yerelde `npx serve build` ile insan görünümünün değişmediği tarayıcıda karşılaştırılır.
- Yayından sonra canlı adresler `curl -A "GPTBot"` ile okunur ve içeriğin geldiği görülür. Google Rich Results Test ile JSON-LD sınanır, site haritası Search Console'a gönderilir.

## Kullanıcı kararları (01.12.2026)

> **GÜNCELLEME (01.12.2026, aynı gün):** Kullanıcı "Siteyi İngilizce yap" dedi. Aşağıdaki 1. ve 2. maddenin yerini şu alır: **unvan "Software Developer", dil İngilizce** (`lang="en"`, `og:locale=en_US`). İçerik kullanıcının asıl İngilizce metinlerine döndü; onaylı düzeltmeler korundu (MLM → "network marketing", blog 3 tekrarı, kırık GitHub bağlantıları). Projede önceden Türkçe olan arayüz bölümleri de (hizmetler, randevu, müzik, yorumlar) İngilizceye çevrildi.

1. **Unvan: "Yazılım Geliştirici".** Meta, JSON-LD `jobTitle`, Hakkında sayfası ve OG başlığı bu tek unvanı kullanır. "MLM Eğitmeni / Yaşam Koçu / Agile Coach" ifadeleri kaldırılır. Biyografideki kariyer geçmişi metin olarak kalabilir.
2. **Dil: Türkçe.** Gerekçe: paylaşımlar Türkçe olacak. `lang="tr"`, `og:locale=tr_TR`. Bugün İngilizce olan içerik (biyografi, 3 blog yazısı, proje açıklamaları) ve arayüz etiketleri (sayfa başlıkları, menü, butonlar) Türkçeye çevrilir. *Claude'un kararı:* Çeviriyi Claude yapar, kullanıcı metinleri gözden geçirip onaylar. Bot ve insan aynı Türkçe metni görür.

## Kullanıcıdan gelecek bilgi

- **`sameAs` bağlantıları:** LinkedIn, YouTube, Instagram vb. GitHub için `github.com/Aksakallar` önerilir (2.sitem'in sahibi). `m3hmtA-k3r` organizasyon olduğu, `Aksaka7` de eski görünen ikinci bir hesap olduğu için eklenmez. **Bu bilgi gelene kadar `sameAs` yalnızca GitHub'la başlar; uygulamayı durdurmaz.**

## Builder'a bırakılanlar

HTML şablonunun ayrıntısı, satır içi stil, betiğin iç yapısı, adres başına açıklama metinleri (içerikten türetilecek).
