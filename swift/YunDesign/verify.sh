#!/bin/bash
# The acceptance gate for YunDesign. Exit codes decide; output is for people.
#   ./verify.sh                 build, test, offscreen render
# Never greps output for success.
set -u
cd "$(dirname "$0")"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode-beta.app/Contents/Developer}"

OUT=build/gallery
status=0
declare -a ran

step() {
  local name="$1"; shift
  echo "==> $name"
  if "$@"; then ran+=("PASS  $name"); else ran+=("FAIL  $name"); status=1; return 1; fi
}

step "swift build" swift build || { printf '%s\n' "${ran[@]}"; echo "build failed: nothing after this means anything"; exit 1; }
step "swift test (token parity vs YunUI css, selected state, meters, motion)" swift test
rm -rf "$OUT"
step "offscreen render: light, dark, midnight" swift run YunDesignGallery "$OUT"

# The renderer exits 0 only if every image was written and none was blank; this
# additionally proves the files exist on disk.
expected=90
actual=$(ls "$OUT"/*.png 2>/dev/null | wc -l | tr -d ' ')
echo "==> gallery PNG count: $actual (expected $expected)"
if [ "$actual" -ne "$expected" ]; then ran+=("FAIL  gallery PNG count $actual != $expected"); status=1; else ran+=("PASS  gallery PNG count"); fi

echo
echo "================ summary ================"
printf '%s\n' "${ran[@]}"
echo
echo "NOT checked by this gate:"
echo "  - Looking at the PNGs in $OUT. Rendering without error is not the same as looking right."
echo "  - Live interaction: hover, focus ring, press, sheet and popover presentation, tooltip delay."
echo "  - Glass style (a material has nothing to sample offscreen); only .flat is rendered."
echo "  - Reduce Motion behaviour at runtime (the token values are tested, the views are not driven)."
echo "  - The real AppKit text field: the gallery draws fields as static text (ImageRenderer cannot host them)."
echo "  - Consumers: YunAudio and Pocket3-Controller have not been built against this version."
[ $status -eq 0 ] && echo "RESULT: PASS" || echo "RESULT: FAIL"
exit $status
