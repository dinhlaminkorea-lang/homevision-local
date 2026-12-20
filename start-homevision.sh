#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

if [ ! -d "node_modules" ]; then
  echo "Đang cài đặt thư viện lần đầu..."
  npm install
fi

PORT=5173
URL="http://localhost:${PORT}"

# Mở trình duyệt sau khi server sẵn sàng
(
  sleep 2
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 || true
  fi
) &

echo "Đang khởi động HomeVision Local tại $URL ..."
exec npx vite --port "$PORT"
