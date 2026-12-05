#!/usr/bin/env bash
# Первичная установка сайта (Ubuntu 24.04, Caddy уже установлен).
# Запуск: bash /opt/wedoonline/deploy/setup.sh
# Ничего не удаляет. Старый Caddyfile сохраняется в /etc/caddy/Caddyfile.bak-<дата>.
set -euo pipefail
cd /opt/wedoonline
apt-get update -y
apt-get install -y git ca-certificates curl
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "node $(node -v)"
(cd lead && npm ci --omit=dev --no-audit --no-fund)

if [ ! -f /etc/wedoonline-lead.env ]; then
  printf 'TG_CHAT_ID=127770388\nTG_BOT_TOKEN=\nALLOWED_ORIGIN=https://wedoonline.ru\n' > /etc/wedoonline-lead.env
  chmod 600 /etc/wedoonline-lead.env
fi
cp deploy/wedoonline-lead.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now wedoonline-lead

cp /etc/caddy/Caddyfile "/etc/caddy/Caddyfile.bak-$(date +%F-%H%M)"
cp deploy/Caddyfile.test /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
systemctl reload caddy
echo "Готово. Откройте http://$(hostname -I | awk '{print $1}')/"
