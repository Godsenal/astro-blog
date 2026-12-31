#!/bin/bash
# The script reads globalThis.ARGS (base, out, ...), globalThis.SPACE and globalThis.HERE (this folder). ego-browser does not pass env or argv.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
script="$1"; args="$2"
status=0
space="verify-blog-$(date +%H%M%S)-$$"
{ printf 'globalThis.ARGS = %s;\nglobalThis.SPACE = %s;\nglobalThis.HERE = %s;\n' "$args" "\"$space\"" "\"$here\""; cat "$script"; } | ego-browser nodejs || status=$?
ego-browser nodejs <<JS >/dev/null
const s = (await listTaskSpaces()).find((s) => s.name === "$space");
if (s && s.ownership !== "user") await (await useTaskSpace("$space")).finish({ keep: [] });
JS
exit $status
