#!/usr/bin/env bash
# Включение домена и SSL. Запускать ТОЛЬКО после того, как A-записи wedoonline.ru и www указывают на этот сервер.
set -euo pipefail
cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak-$(date +%F-%H%M)"
cp /opt/wedoonline/deploy/Caddyfile.prod /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl reload caddy
echo "Домен включён. Проверьте https://wedoonline.ru/ через минуту."
