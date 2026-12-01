#!/usr/bin/env bash
# api.mehmetasker.com + bo.mehmetasker.com bloklarını /opt/proxy/Caddyfile'a ekler.
# Yedek alır, doğrular; doğrulama geçmezse yedeği geri koyar. Bloklar zaten varsa hiçbir şey yapmaz.
set -euo pipefail
F=/opt/proxy/Caddyfile
if grep -q "^api.mehmetasker.com" "$F"; then echo "Bloklar zaten var, değişiklik yok."; exit 0; fi
B="$F.bak-$(date +%Y%m%d-%H%M%S)"
cp "$F" "$B"
cat >> "$F" <<'BLOK'

# mehmetasker.com BO (Faz 2) — /opt/mehmetasker
api.mehmetasker.com {
	reverse_proxy ma_api:8080
}

bo.mehmetasker.com {
	reverse_proxy ma_panel:3000
}
BLOK
if docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
  docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
  echo "TAMAM — yedek: $B"
else
  cp "$B" "$F"
  echo "GERI ALINDI — doğrulama başarısız, Caddyfile eski hâline döndü."
  exit 1
fi
