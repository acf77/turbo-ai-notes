#!/bin/sh
set -e

# Trapiche (and most PaaS) inject PORT; default to 3000 for this platform.
PORT="${PORT:-3000}"

# Persist SQLite under /app/data when using the default DATABASE_URL.
mkdir -p /app/data 2>/dev/null || true

python manage.py migrate --noinput

# If a single string was passed as one argv (some compose runtimes), run via shell.
if [ "$#" -eq 0 ]; then
  exec gunicorn config.wsgi:application --bind "0.0.0.0:${PORT}" --workers 2
elif [ "$#" -eq 1 ] && [ "${1#* }" != "$1" ]; then
  exec sh -c "$1"
else
  exec "$@"
fi
