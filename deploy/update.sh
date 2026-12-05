#!/usr/bin/env bash
# Обновление сайта до свежей версии из ветки deploy. Запуск: sudo bash /opt/wedoonline/deploy/update.sh
set -euo pipefail
cd /opt/wedoonline
git fetch -q origin deploy && git reset -q --hard origin/deploy
(cd lead && npm ci --omit=dev --no-audit --no-fund)
systemctl restart wedoonline-lead
caddy validate --config deploy/Caddyfile --adapter caddyfile && cp deploy/Caddyfile /etc/caddy/Caddyfile && systemctl reload caddy
echo "Обновлено: $(git log -1 --format='%h %s')"
