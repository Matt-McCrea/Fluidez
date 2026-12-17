# Greek desk look: build

fetch.py downloads the PD/CC0 images listed in pieces.json (from docs/greek/research-theme.md, parse.py) into img/; trace.py traces them to WebP in an out dir; make-look.js <outdir> writes desk/el/look.js and copies the traces to desk/el/look/; make-theme.js writes desk/el/theme.css. tables.json maps units, parts and stories to pieces. Images and out dirs are not kept in git (re-fetch).
