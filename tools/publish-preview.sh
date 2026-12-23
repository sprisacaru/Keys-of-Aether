#!/bin/bash
# Publishes the current checkout as the preview Stefan opens on the iPad (<site>/preview/).
# It adds one commit to main that changes preview/index.html and nothing else: the live game is untouched.
# KOA_PREVIEW=b3 publishes a second preview at <site>/preview-b3/ and leaves the first one alone.
# Run tools/tests/t68.py first (with the same KOA_PREVIEW). Usage: tools/publish-preview.sh ["label shown on the banner"]
set -euo pipefail
cd "$(dirname "$0")/.."
DIR="preview${KOA_PREVIEW:+-$KOA_PREVIEW}"
BR=$(git rev-parse --abbrev-ref HEAD); SHA=$(git rev-parse --short HEAD)
LABEL="${1:-$BR, $(date -u '+%d %b %H:%M') UTC}"
WT=$(mktemp -d); OUT=$(mktemp -d)
trap 'git worktree remove --force "$WT" >/dev/null 2>&1 || true; rm -rf "$OUT"' EXIT
python3 tools/preview.py "$OUT" "$LABEL"
git fetch origin main
git worktree add --detach "$WT" origin/main >/dev/null
mkdir -p "$WT/$DIR"; cp "$OUT/index.html" "$WT/$DIR/index.html"
git -C "$WT" add "$DIR/index.html"
CHANGED=$(git -C "$WT" status --porcelain)
if [ "$CHANGED" != "A  $DIR/index.html" ] && [ "$CHANGED" != "M  $DIR/index.html" ]; then echo "refusing: main would change beyond $DIR/index.html:"; echo "$CHANGED"; exit 1; fi
git -C "$WT" commit -q -m "Preview build of $BR ($SHA); the live game is unchanged"
git -C "$WT" push origin HEAD:main
echo "published: preview of $BR ($SHA)"
