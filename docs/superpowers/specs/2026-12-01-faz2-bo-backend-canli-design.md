# Faz 2 — bo-backend + BO paneli canlıya (Hostinger)

Tarih: 01.12.2026 · Durum: **kullanıcı onayladı (01.12.2026)**

## Niyet
mehmetasker.com içerikleri kullanıcının kendi yönetim panelinden yönetilsin. Site, kendisi için yazılmış `bo-backend` API'sinden veri çeksin. Hedef: mevcut verilerle (boş başlangıç) **çalışır bir sistem**.

## Kararlar (kullanıcı)
- API: `Test AI/mehmetasker/bo-backend` (.NET 10, PostgreSQL, JWT). `PortfolyoAppMehmetAsker` ve `MaskerBlogServer` kullanılmıyor.
- Panel: `Test AI/MaskerBoControl` (Next.js 14, standalone).
- Sunucu: mevcut Hostinger VPS `31.97.78.24`. Veri yok, sistem boş başlar.
- Hizmetler, randevu ve bülten bölümlerine dokunulmaz; API'de oldukları gibi kalır.

## Hedefler
1. `api.mehmetasker.com` → API, `panel.mehmetasker.com` → panel; HTTPS mevcut Caddy (`/opt/proxy`) üzerinden.
2. PostgreSQL 16 ayrı compose'da (`/opt/mehmetasker`), kalıcı birim, dışarıya port yok; ortak `web` ağı.
3. Gizli değerler sunucuda yeni üretilir, `/opt/mehmetasker/.env` (600, root). Açık depodaki düz metin şifreler kaldırılır.
4. API açılışta migration'ları uygular; CORS kökenleri ortam değişkeninden okunur.
5. Yönetici hesabını kullanıcı `/api/admin/bootstrap` ile kendisi oluşturur (şifreyi Claude görmez). Dönen `siteId` sitenin `REACT_APP_SITE_ID`'sine yazılır.
6. Site `REACT_APP_API_URL=https://api.mehmetasker.com` ile yeniden yayınlanır.

## Hedef dışı
pgAdmin canlıda yok · yedekleme (ayrı adım, n8n yedek kalıbı) · Faz 1 prerender'ın API'den okuması · hizmet/randevu/bülten geliştirmesi.

## Kaçınılacaklar
Sunucuda n8n/Caddy'nin bozulması · gizli değerlerin depoya, sohbete ya da günlüğe düşmesi · onaysız sunucu, DNS ya da push adımı.

## Yaklaşım
Kod sunucuya kopyalanır (panel deposu GitHub'da açık değil), imajlar sunucuda `docker compose build` ile derlenir. Değerlendirilen alternatifler: imajı yerelde derleyip taşımak (Docker Desktop kapalı, 2× aktarım) · sunucuda git clone (panel deposu erişilemez). Reddedildi.

## Onay noktaları
Her sunucu adımı · Netlify DNS kayıtları · site için `master` push.
