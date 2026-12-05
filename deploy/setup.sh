#!/usr/bin/env bash
# Первичная установка сайта на сервер (Ubuntu). Запуск: sudo bash /opt/wedoonline/deploy/setup.sh
# Ничего не удаляет. Секреты не трогает: их Алла вписывает сама в /etc/wedoonline-lead.env.
set -euo pipefail
cd /opt/wedoonline
apt-get update -y
apt-get install -y nginx git certbot python3-certbot-nginx ca-certificates curl
# Node.js 22 LTS из официального репозитория NodeSource, если системный node старше 20
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node -v
(cd lead && npm ci --omit=dev --no-audit --no-fund)

if [ ! -f /etc/wedoonline-lead.env ]; then
  cat > /etc/wedoonline-lead.env <<'ENV'
TG_CHAT_ID=127770388
TG_BOT_TOKEN=
ALLOWED_ORIGIN=https://wedoonline.ru
ENV
  chmod 600 /etc/wedoonline-lead.env
fi

cp deploy/wedoonline-lead.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now wedoonline-lead

cp deploy/nginx.conf /etc/nginx/sites-available/wedoonline
ln -sf /etc/nginx/sites-available/wedoonline /etc/nginx/sites-enabled/wedoonline
[ -e /etc/nginx/sites-enabled/default ] && mv /etc/nginx/sites-enabled/default /root/nginx-default.disabled || true
nginx -t
systemctl enable nginx
systemctl reload nginx || systemctl restart nginx
echo "Готово. Откройте http://$(hostname -I | awk '{print $1}')/"
