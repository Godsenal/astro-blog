#!/bin/bash
port="${1:-4397}"
root="$(cd "$(dirname "$0")/../../../.." && pwd)"
[ -f "$root/dist/index.html" ] || { echo "doctor: no dist, run npm run build"; exit 1; }
pid=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null | head -1)
[ -n "$pid" ] || { echo "doctor: nothing listens on $port"; exit 1; }
pidfile="$root/artifacts/verify/serve.pid"
[ ! -f "$pidfile" ] || [ "$(cat "$pidfile")" = "$pid" ] || { echo "doctor: $port is served by pid $pid, not by this run's $(cat "$pidfile")"; exit 1; }
ps -o command= -p "$pid" | grep -q "serve.mjs $port" || { echo "doctor: $port is owned by another process: $(ps -o command= -p "$pid")"; exit 1; }
served=$(curl -sI "http://127.0.0.1:$port/" | tr -d '\r' | awk -F': ' 'tolower($1)=="x-verify-dist"{print $2}')
[ "$served" = "$(node -e 'console.log(encodeURI(process.argv[1]))' "$root/dist")" ] || { echo "doctor: $port serves $served, not $root/dist"; exit 1; }
curl -s "http://127.0.0.1:$port/" | cmp -s - "$root/dist/index.html" || { echo "doctor: served / differs from dist/index.html"; exit 1; }
[ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/blog/2")" = 301 ] || { echo "doctor: _redirects not applied"; exit 1; }
echo "doctor: ok, pid $pid serves $root/dist on $port"
