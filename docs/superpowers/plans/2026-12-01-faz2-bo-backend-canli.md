# Faz 2 — bo-backend + panel canlıya — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** `api.mehmetasker.com` (bo-backend) ve `panel.mehmetasker.com` (MaskerBoControl), PostgreSQL ile Hostinger VPS'te çalışsın; mehmetasker.com veriyi bu API'den çeksin.

**Architecture:** `/opt/mehmetasker` altında ayrı bir compose (postgres + api + panel), mevcut Caddy'nin `web` ağına bağlı, dışarıya port açmadan. İmajlar sunucuda derlenir. Gizli değerler sunucuda üretilir.

**Tech Stack:** .NET 10, EF Core + Npgsql, Next.js 14 standalone, PostgreSQL 16, Docker Compose, Caddy 2, Netlify.

**Spec:** `docs/superpowers/specs/2026-12-01-faz2-bo-backend-canli-design.md`

## Global Constraints
- Sunucu: `ssh -i ~/.ssh/hostinger_vps root@31.97.78.24`. **Her sunucu komut grubu öncesi kullanıcı onayı.** `/opt/proxy` ve `/opt/n8n`'e yalnızca Caddyfile'a blok ekleme dışında dokunulmaz.
- Gizli değerler (DB şifresi, JWT anahtarı) depoya, sohbete ve günlüğe yazılmaz. Sunucuda `openssl rand` ile üretilir, `/opt/mehmetasker/.env` (600, root).
- Konteyner adları: `ma_postgres`, `ma_api`, `ma_panel`. API iç portu 8080, panel 3000. Ağlar: `web` (dış, mevcut) + `ma_internal`.
- API ortamı: `ConnectionStrings__DefaultConnection`, `Jwt__Secret`, `AllowedOrigins__BOPanel=https://panel.mehmetasker.com`, `AllowedOrigins__ReactSite=https://mehmetasker.com`, `ASPNETCORE_ENVIRONMENT=Production`.
- Panel: `NEXT_PUBLIC_API_URL=https://api.mehmetasker.com` **derleme anında** (build arg).

## Review Focus
1. API ilk açılışta veritabanı hazır değilken başlarsa: `depends_on: condition: service_healthy` ile beklemeli, migration hatası konteyneri yeniden başlatmalı (restart: unless-stopped).
2. Caddy'ye blok eklerken n8n bloğu bozulmamalı: `caddy validate` başarısızsa reload yapılmaz.
3. Bootstrap ucu herkese açık ve tek seferlik: kullanıcı hemen çalıştırmalı (ilk çağıran yönetici olur).
4. `www.mehmetasker.com` kökenli istekler CORS'ta reddedilir; Netlify'ın www→kök yönlendirmesi doğrulanır.
5. Netlify DNS'te yanlış kayıt n8n'i etkilemesin: yalnız `api` ve `panel` eklenir.

---

### Task 1: Depodaki düz metin gizli değerleri temizle
**Files:** Modify `bo-backend/MehmetAsker.API/appsettings.json`, `docker-compose.yml`; Create `.env.example` (depo kökü); Modify `.gitignore` (`.env`).
- [ ] appsettings.json: `DefaultConnection` şifresiz yer tutucu, `Jwt:Secret` boş (ortamdan gelir; Development'ta `appsettings.Development.json` veya user-secrets).
- [ ] docker-compose.yml (yerel geliştirme): şifreler `${POSTGRES_PASSWORD}` / `${PGADMIN_PASSWORD}`; `.env.example` adları listeler.
- [ ] Doğrula: `git grep -nE "MehmetAsker2026|MehmetAskerAdmin2026|SecurePass"` → çıktı yok (kodda). `dotnet build` → 0 hata.
- [ ] Commit.

### Task 2: API — açılışta migration + Dockerfile
**Files:** Modify `bo-backend/MehmetAsker.API/Program.cs`; Create `bo-backend/Dockerfile`, `bo-backend/.dockerignore`.
- [ ] `app.Build()` sonrası scope içinde `db.Database.Migrate()`.
- [ ] Dockerfile: `mcr.microsoft.com/dotnet/sdk:10.0` → `dotnet publish MehmetAsker.API -c Release -o /app`; `mcr.microsoft.com/dotnet/aspnet:10.0`, `ASPNETCORE_URLS=http://+:8080`, root olmayan kullanıcı.
- [ ] .dockerignore: `**/bin`, `**/obj`, `publish`, `out`.
- [ ] Doğrula: `dotnet build` 0 hata. (Docker derlemesi sunucuda, Task 5.)
- [ ] Commit.

### Task 3: Panel Dockerfile
**Files:** Create `MaskerBoControl/Dockerfile`, `MaskerBoControl/.dockerignore`.
- [ ] Çok aşamalı: `node:20-alpine` deps (`npm ci`) → build (`ARG NEXT_PUBLIC_API_URL`) → runner (`.next/standalone`, `.next/static`, `public`; `node server.js`, `PORT=3000`, `HOSTNAME=0.0.0.0`).
- [ ] .dockerignore: `node_modules`, `.next`, `.env*`, `*.zip`.
- [ ] Doğrula: `npm run build` yerelde başarılı.
- [ ] Commit (MaskerBoControl deposu).

### Task 4: Kurulum paketi
**Files:** Create `deploy/mehmetasker/docker-compose.yml`, `deploy/mehmetasker/make-env.sh`, `deploy/mehmetasker/Caddyfile.snippet`, `deploy/mehmetasker/README.md`.
- [ ] compose: Global Constraints'teki adlar/ağlar/ortam; postgres healthcheck; api `depends_on: service_healthy`; `restart: unless-stopped`; build context'ler `./src/bo-backend`, `./src/panel`.
- [ ] make-env.sh: `.env` yoksa `openssl rand -base64` ile DB şifresi + 64 baytlık JWT anahtarı yazar, `chmod 600`; varsa dokunmaz; değerleri ekrana basmaz.
- [ ] Caddyfile.snippet: `api.mehmetasker.com { reverse_proxy ma_api:8080 }`, `panel.mehmetasker.com { reverse_proxy ma_panel:3000 }`.
- [ ] Doğrula: `bash -n make-env.sh`; compose sözdizimi sunucuda `docker compose config -q`.
- [ ] Commit.

### Task 5: ⛔ Sunucuya kur (onay)
- [ ] Önce sunucu durumu: `docker ps`, `docker network ls | grep web`, boş disk/RAM.
- [ ] Kaynakları kopyala: `/opt/mehmetasker/src/{bo-backend,panel}` + deploy dosyaları (`scp`/tar).
- [ ] `make-env.sh` → `docker compose config -q` → `docker compose build` → `up -d`.
- [ ] Doğrula: 3 konteyner `healthy/Up`; `docker exec ma_api` üzerinden değil, `docker run --rm --network web curlimages/curl http://ma_api:8080/api/settings/about -H "X-Site-ID: …"` benzeri iç istek 4xx/200 (5xx değil); günlükte migration "Applying" ve hata yok.

### Task 6: ⛔ DNS (onay)
- [ ] Netlify DNS `mehmetasker.com`: A `api` → 31.97.78.24, A `panel` → 31.97.78.24.
- [ ] Doğrula: `nslookup api.mehmetasker.com` → 31.97.78.24.

### Task 7: ⛔ Caddy (onay)
- [ ] Caddyfile'ın yedeği → snippet ekle → `caddy validate` → reload.
- [ ] Doğrula: `curl -sI https://api.mehmetasker.com/api/settings/about` sertifikalı yanıt; `https://panel.mehmetasker.com` 200; n8n hâlâ 200.

### Task 8: Kullanıcı — yönetici hesabı (bootstrap)
- [ ] Kullanıcıya `curl -X POST https://api.mehmetasker.com/api/admin/bootstrap` komutu (e-posta/şifre yer tutucu) verilir; kullanıcı çalıştırır, `siteId` döner.
- [ ] Doğrula: ikinci çağrı 409; panele giriş.

### Task 9: ⛔ Siteyi bağla (onay: master push)
- [ ] `2.sitem/.env.production`: `REACT_APP_API_URL=https://api.mehmetasker.com`, `REACT_APP_SITE_ID=<siteId>`.
- [ ] Push → Netlify Published → tarayıcıda ağ isteklerinin `api.mehmetasker.com`'a 200 döndüğü (veri boş) ve CORS hatası olmadığı görülür; iletişim formundan bir mesaj panelde görünür.
- [ ] Kayıt: memory + oturum notu.
