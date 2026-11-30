#!/bin/sh
# stamp a new version (the installed app checks version.json and reloads itself), then commit and push
cd "$(dirname "$0")" && printf '{"v":"%s"}\n' "$(date -u +%Y%m%d%H%M%S)" > version.json
git add -A && git commit -m "${1:-update}" && git push
