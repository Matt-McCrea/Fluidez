#!/bin/sh
# Fetch the Levantine sources into tools/lev/vendor (gitignored): the kaikki.org South Levantine Arabic
# extract of English Wiktionary, and word counts from the Jordanian and Palestinian parts of the Shami
# corpus (the corpus text is downloaded to a temporary folder, counted, and deleted; only counts are kept).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
D="$HERE/vendor"
mkdir -p "$D"
if [ ! -s "$D/kaikki-ajp.jsonl" ]; then
  curl -L -o "$D/kaikki-ajp.jsonl" "https://kaikki.org/dictionary/South%20Levantine%20Arabic/kaikki.org-dictionary-SouthLevantineArabic.jsonl"
  date -u +%Y-%m-%d > "$D/kaikki-ajp.date"
fi
if [ ! -s "$D/shami-counts.json" ]; then
  T="$(mktemp -d)"
  curl -L -o "$T/jordinian.txt" https://raw.githubusercontent.com/GU-CLASP/shami-corpus/master/Data/jordinian.txt
  curl -L -o "$T/Palestinian.txt" https://raw.githubusercontent.com/GU-CLASP/shami-corpus/master/Data/Palestinian.txt
  node "$HERE/shami-counts.js" "$T/jordinian.txt" "$T/Palestinian.txt"
  rm -rf "$T"
fi
ls -l "$D"
