#!/bin/bash
# Double click: starts the review copy of the Spanish desk and opens it in the browser.
cd "$(dirname "$0")/../.." || exit 1
for d in /opt/homebrew/bin /usr/local/bin; do [ -x "$d/node" ] && export PATH="$d:$PATH"; done
if ! command -v node >/dev/null 2>&1; then echo "Node was not found. Ask Claude to fix this."; read -r -p "Press Return to close" _; exit 1; fi
node tools/review/serve.js
read -r -p "The review copy has stopped. Press Return to close" _
