#!/usr/bin/env bash
set -euo pipefail

export VIDYUT_URL="${VIDYUT_URL:-http://127.0.0.1:5328}"
export CARD_URL="${CARD_URL:-http://127.0.0.1:5329}"

python3 /app/api/grammar.py &
python3 /app/api/card.py &

if [ ! -d /app/.next/server ]; then
  npm run migrate
  npx next build --webpack
fi

exec npx next start -p "${PORT:-3000}"
