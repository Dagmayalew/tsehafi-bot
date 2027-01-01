#!/bin/sh
# Hosts often mount /data owned by root. Fix that, then run without root rights.
if [ "$(id -u)" = 0 ]; then
  chown -R 1000:1000 "$DATA_DIR"
  exec setpriv --reuid=1000 --regid=1000 --clear-groups tsehafi
fi
exec tsehafi
