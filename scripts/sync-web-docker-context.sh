#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CTX="$ROOT/frontend/docker-context"

cp "$ROOT/frontend/package.json" "$CTX/package.json"
cp "$ROOT/frontend/package-lock.json" "$CTX/package-lock.json"
cp "$ROOT/frontend/docker-entrypoint.dev.sh" "$CTX/entrypoint.sh"

echo "Synced frontend package files into frontend/docker-context/"
