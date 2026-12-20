#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$APP_DIR"

if [ ! -d "node_modules" ]; then
  echo "Đang cài đặt thư viện lần đầu..."
  npm install
fi

PORT=5173
URL="http://localhost:${PORT}"

(sleep 2 && open "$URL") &

echo "Đang khởi động HomeVision Local tại $URL ..."
exec npx vite --port "$PORT"
