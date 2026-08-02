#!/bin/sh
set -e

python manage.py migrate --noinput

# Apple container-compose (and some runtimes) may pass the whole command
# as a single argv string. Detect that and run via shell.
if [ "$#" -eq 0 ]; then
  exec python manage.py runserver 0.0.0.0:8000
elif [ "$#" -eq 1 ] && [ "${1#* }" != "$1" ]; then
  exec sh -c "$1"
else
  exec "$@"
fi
