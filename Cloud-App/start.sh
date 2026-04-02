#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

MODE="${1:-dev}"

if [ ! -d node_modules ]; then
  echo "Dependencies are missing. Run 'bash setup.sh' first."
  exit 1
fi

case "$MODE" in
  dev)
    echo "==> Starting development server..."
    exec npm run dev
    ;;
  prod)
    echo "==> Building app..."
    npm run build
    echo "==> Starting production server..."
    exec npm run start
    ;;
  *)
    echo "Usage: bash start.sh [dev|prod]"
    exit 1
    ;;
esac
