# /opt/mehmetasker — kurulum notu

Sunucu: Hostinger VPS 31.97.78.24 (Caddy `/opt/proxy`, ortak ağ `web`).

```
/opt/mehmetasker/
  docker-compose.yml   (bu klasörden)
  make-env.sh          (bu klasörden) → .env (600, root; DB şifresi + JWT anahtarı)
  src/bo-backend/      (2.sitem/bo-backend)
  src/panel/           (MaskerBoControl)
```

İlk kurulum: `./make-env.sh && docker compose config -q && docker compose build && docker compose up -d`
Güncelleme: `src/` altını yenile → `docker compose build && docker compose up -d`
Caddy: `Caddyfile.snippet` içeriği `/opt/proxy/Caddyfile`'a eklenir, `caddy validate` sonrası reload.
İlk yönetici: `POST https://api.mehmetasker.com/api/admin/bootstrap` (tek seferlik).
**.env kaybolursa** veritabanı şifresi ve oturum anahtarı gider: yedeğe dahil edilmeli.
