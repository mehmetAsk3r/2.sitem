#!/usr/bin/env bash
# /opt/mehmetasker/.env dosyasını üretir. Varsa DOKUNMAZ. Değerleri ekrana basmaz.
set -euo pipefail
cd "$(dirname "$0")"
if [ -f .env ]; then
  echo ".env zaten var, dokunulmadı."
  exit 0
fi
umask 077
{
  echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"
  echo "JWT_SECRET=$(openssl rand -base64 64 | tr -d '\n=+/')"
} > .env
chmod 600 .env
echo ".env üretildi (600): $(grep -c '=' .env) değer."
