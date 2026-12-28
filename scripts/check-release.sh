#!/bin/bash
# Every check of a release, on this machine: nothing of it runs on GitHub. `pnpm check:release` before a push or a tag.
# Needs Node 22 (what the committed dist/ is built with) and `pnpm --filter yunui-site exec playwright install`.
set -u
cd "$(dirname "$0")/.."
out=$(mktemp -d); port=3000 # the accessibility sweep asks for this one
case "$(node -v)" in v22.*) ;; *) echo "Node 22 is needed, this is $(node -v)"; exit 1 ;; esac
[ -z "$(git status --porcelain)" ] || { echo "Commit first: what is checked is what is committed."; git status --short | head; exit 1; }
if lsof -ti ":$port" -sTCP:LISTEN >/dev/null; then echo "Port $port is taken"; exit 1; fi
# try <name> <command…>: quiet when it passes, its last lines when it does not
try() { local name=$1; shift; if "$@" > "$out/$name.txt" 2>&1; then echo "ok    $name"; else echo "FAIL  $name ($out/$name.txt)"; tail -15 "$out/$name.txt"; touch "$out/failed"; fi; }

try install pnpm install --frozen-lockfile
try build pnpm build
try agents pnpm agents:check
try generated node scripts/check-generated.mjs
try types pnpm typecheck & try design pnpm check:design & try sizes node scripts/check-perf.mjs & try package pnpm exec publint & try site pnpm --filter yunui-site build & wait
try unit pnpm test
try classes bash -c "node scripts/check-emitted-css.mjs \$(find site/.next/static -name '*.css' | head -5)"
[ -e "$out/failed" ] && { echo "Stopped before the browsers."; exit 1; }

(cd site && exec node node_modules/next/dist/bin/next start -p "$port") > "$out/serve.txt" 2>&1 & server=$!
trap 'kill $server 2>/dev/null' EXIT
for _ in $(seq 60); do curl -sf "http://localhost:$port/docs" >/dev/null && break; sleep 1; done
try accessibility pnpm --filter yunui-site a11y
browsers() { VISUAL_PORT=$port pnpm --filter yunui-site exec playwright test --project="$1" --workers=4 --reporter=line --output="$out/$1"; }
try chromium browsers chromium & one=$!
try webkit browsers webkit & wait $one $!
grep -hE "^ +[0-9]+ (passed|failed|flaky)" "$out/chromium.txt" "$out/webkit.txt"
[ -e "$out/failed" ] && exit 1
[ -z "$(git status --porcelain)" ] || { echo "The checks changed files:"; git status --short | head; exit 1; }
echo "All checks passed for $(git rev-parse --short HEAD)."
