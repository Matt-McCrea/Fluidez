#!/bin/sh
# Fetch the Greek (el) sources into tools/el/vendor (gitignored). Run under nice.
set -e
H="$(cd "$(dirname "$0")" && pwd)"
D="$H/vendor"
mkdir -p "$D"
T=https://downloads.tatoeba.org/exports/per_language

# English Wiktionary, Greek entries, all words (221 MB, CC BY-SA)
[ -s "$D/kaikki-greek.jsonl" ] || curl -L -o "$D/kaikki-greek.jsonl" https://kaikki.org/dictionary/Greek/kaikki.org-dictionary-Greek.jsonl

# Greek Wiktionary (el.wiktionary), Greek entries. The raw file is 1.1 GB, so it is
# streamed through a filter (Modern Greek, useful parts of speech, slim fields).
[ -s "$D/elwikt-greek.jsonl" ] || curl -sL https://kaikki.org/elwiktionary/Greek/kaikki.org-dictionary-Greek.jsonl | node "$H/filter-elwikt.js" > "$D/elwikt-greek.jsonl.tmp" && [ -s "$D/elwikt-greek.jsonl.tmp" ] && mv "$D/elwikt-greek.jsonl.tmp" "$D/elwikt-greek.jsonl"

# Frequency list (OpenSubtitles 2018)
[ -s "$D/el_50k.txt" ] || curl -L -o "$D/el_50k.txt" https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/el/el_50k.txt

# Tatoeba: Greek sentences, Greek-English links, English sentences filtered to linked ids (CC BY 2.0 FR)
if [ ! -s "$D/tatoeba-el-en.tsv" ]; then
  curl -sL $T/ell/ell_sentences.tsv.bz2 | bzcat > "$D/tatoeba-ell.tsv"
  curl -sL $T/ell/ell-eng_links.tsv.bz2 | bzcat > "$D/tatoeba-ell-eng-links.tsv"
  curl -sL $T/eng/eng_sentences.tsv.bz2 | bzcat | node "$H/join-tatoeba.js" "$D/tatoeba-ell.tsv" "$D/tatoeba-ell-eng-links.tsv" > "$D/tatoeba-el-en.tsv"
  rm -f "$D/tatoeba-ell.tsv" "$D/tatoeba-ell-eng-links.tsv"
fi
ls -l "$D"
