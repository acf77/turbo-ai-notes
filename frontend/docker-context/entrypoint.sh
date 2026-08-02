#!/bin/sh
set -e

# Bind-mounting the repo can hide image node_modules or leave a volume
# with macOS binaries. Ensure Linux-native deps (lightningcss) exist.
if ! node -e "require('lightningcss')" >/dev/null 2>&1; then
  echo "Installing frontend dependencies for Linux container..."
  npm ci
fi

exec "$@"
