#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "==> Installing dependencies..."
npm install

echo "==> Setting up environment..."
if [ ! -f .env ]; then
  cat > .env <<'EOF'
DATABASE_URL="file:./dev.db"
AUTH_SECRET="$(openssl rand -base64 32)"
AUTH_TRUST_HOST=true
EOF
  # Generate a real random secret
  SECRET=$(openssl rand -base64 32 2>/dev/null || echo "dev-secret-change-me-in-production-$(date +%s)")
  sed -i "s|\$(openssl rand -base64 32)|$SECRET|" .env
  echo "    Created .env with generated AUTH_SECRET"
else
  echo "    .env already exists, skipping"
fi

echo "==> Running database migrations..."
npx prisma migrate dev --name init --skip-generate 2>/dev/null || npx prisma migrate deploy

echo "==> Generating Prisma client..."
npx prisma generate

echo "==> Seeding database..."
npx prisma db seed

echo ""
echo "Setup complete!"
echo ""
echo "Test accounts:"
echo "  Admin: admin@cloudcatalog.dev / admin123"
echo "  User:  user@cloudcatalog.dev / user123"
echo ""
echo "Start the app with:"
echo "  bash start.sh        # development server"
echo "  bash start.sh prod   # production server"
