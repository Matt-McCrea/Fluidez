/* Writes desk/el/look.js from the research (pieces.json, meta.json), the traced files (out dir, sizes.txt) and the hand tables (tables.json); copies the traces to desk/el/look/.
   node make-look.js <outdir> */
'use strict';
const fs = require('fs'), path = require('path');
const H = __dirname, R = path.resolve(H, '../../..'), OUT = path.join(H, process.argv[2] || 'out3');
const P = require(H + '/pieces.json'), M = require(H + '/meta.json'), T = require(H + '/tables.json'), spec = require(H + '/spec.json');
const sizes = {}; fs.readFileSync(H + '/sizes.txt', 'utf8').trim().split('\n').forEach(l => { const m = l.match(/^(\S+) \((\d+), (\d+)\)/); if (m) sizes[m[1]] = [+m[2], +m[3]]; });
const byN = {}; P.forEach(p => { byN[p.n] = p; });
/* the schematic of the Antikythera mechanism (no. 78) is a second file for piece 18 */
byN[78] = Object.assign({}, byN[18], { n: 78, fileurl: 'https://commons.wikimedia.org/wiki/File:Antikythera_mechanism.svg' }); M[78] = { license: 'Public domain' };
const ids = Object.keys(spec).filter(id => sizes[id] && fs.existsSync(path.join(OUT, id + '.webp')));
const pieces = {};
ids.forEach(id => {
  const p = byN[spec[id].n], m = M[spec[id].n] || {};
  if (!/^(Public domain|CC0)$/i.test(m.license || '')) { console.error('skip, licence not confirmed:', id, m.license); return; }
  const [w, h] = sizes[id];
  pieces[id] = { title: p.title, caption: p.caption, src: p.src, file: p.fileurl, lic: m.license, w, h, native: T.native[id] };
});
const has = id => !!pieces[id];
/* units, stories (<unit>-s1), texts (<unit>-t1, -t2): hand tables; texts from the band's pool, never the unit's or the story's piece, never the same twice running */
const units = {}, stories = {}, texts = {};
/* the reading shelf's texts (lib-<band>-<shelf>): hand set */
Object.keys(T.library || {}).forEach(k => { if (!has(T.library[k])) throw new Error('library ' + k + ' ' + T.library[k]); texts[k] = T.library[k]; });
Object.keys(T.units).forEach(u => { if (!has(T.units[u])) throw new Error('unit ' + u + ' piece ' + T.units[u]); units[u] = T.units[u]; });
Object.keys(T.stories).forEach(u => { if (!has(T.stories[u])) throw new Error('story ' + u + ' ' + T.stories[u]); stories[u + '-s1'] = T.stories[u]; stories[u + '-story'] = T.stories[u]; });
const cur = {}; let last = '';
Object.keys(T.units).forEach(u => {
  const band = u.slice(0, 2), pool = T.textpool[band].filter(has); cur[band] = cur[band] || 0;
  ['-t1', '-t2'].forEach(t => {
    for (let k = 0; k < pool.length; k++) { const c = pool[(cur[band]++) % pool.length]; if (c !== units[u] && c !== stories[u + '-s1'] && c !== last) { texts[u + t] = c; last = c; break; } }
  });
});
/* neighbours must differ */
const ul = Object.keys(units); ul.forEach((u, i) => { if (i && units[ul[i - 1]] === units[u]) throw new Error('neighbours share ' + u); if (stories[u + '-s1'] === units[u]) throw new Error('story = unit ' + u); });
const parts = T.parts; Object.values(parts).forEach(v => { if (!has(v)) throw new Error('part ' + v); });
const used = {}; [units, stories, texts, parts].forEach(o => Object.values(o).forEach(v => { used[v] = (used[v] || 0) + 1; }));
Object.keys(pieces).forEach(id => { if (!used[id]) console.error('unused piece', id); });

/* the ornaments drawn here: the anthemion frieze (Reading's headpiece) and the row of Athenian house fronts (the foot of Grammar) */
function leaf(bx, by, ang, len, wid) {
  const a = ang * Math.PI / 180, tx = bx + len * Math.sin(a), ty = by - len * Math.cos(a), mx = bx + len * 0.55 * Math.sin(a), my = by - len * 0.55 * Math.cos(a), px = Math.cos(a) * wid, py = Math.sin(a) * wid;
  const f = v => +v.toFixed(1);
  return 'M' + f(bx) + ' ' + f(by) + 'Q' + f(mx + px) + ' ' + f(my + py) + ' ' + f(tx) + ' ' + f(ty) + 'Q' + f(mx - px) + ' ' + f(my - py) + ' ' + f(bx) + ' ' + f(by) + 'Z';
}
function anthemion(n) {
  let d = '', s = '';
  for (let i = 0; i < n; i++) {
    const x = i * 40 + 10, y = 19;
    [-66, -44, -22, 0, 22, 44, 66].forEach((g, k) => { d += leaf(x, y, g, [9, 11, 12.5, 13.5, 12.5, 11, 9][k], 1.9); });   /* the palmette, seven lobes */
    const lx = x + 20; d += leaf(lx, y, 0, 11, 1.6);                                                                     /* the lotus: an upright petal */
    s += 'M' + (lx - 1) + ' ' + y + 'C' + (lx - 5) + ' ' + (y - 3) + ' ' + (lx - 6) + ' ' + (y - 8) + ' ' + (lx - 3.5) + ' ' + (y - 11) + 'M' + (lx + 1) + ' ' + y + 'C' + (lx + 5) + ' ' + (y - 3) + ' ' + (lx + 6) + ' ' + (y - 8) + ' ' + (lx + 3.5) + ' ' + (y - 11);
    /* the S volutes that join palmette to lotus, curling under each */
    s += 'M' + (x + 2) + ' ' + (y + 1.5) + 'C' + (x + 8) + ' ' + (y + 6) + ' ' + (x + 14) + ' ' + (y + 6) + ' ' + (x + 19) + ' ' + (y + 2) + 'M' + (x + 21) + ' ' + (y + 2) + 'C' + (x + 26) + ' ' + (y + 6) + ' ' + (x + 32) + ' ' + (y + 6) + ' ' + (x + 38) + ' ' + (y + 1.5);
    s += 'M' + (x - 2.5) + ' ' + (y + 1) + 'c-2.6 0 -3.4 -3 -1.2 -3.6c1.6 -.4 2.2 1.2 1 1.6M' + (x + 2.5) + ' ' + (y + 1) + 'c2.6 0 3.4 -3 1.2 -3.6c-1.6 -.4 -2.2 1.2 -1 1.6';
  }
  return '<svg viewBox="0 0 ' + n * 40 + ' 27" focusable="false" preserveAspectRatio="xMinYMid slice"><path d="' + d + '" fill="var(--hp-fill)" stroke="var(--hp-ink)" stroke-width=".6"/><path d="' + s + '" fill="none" stroke="var(--hp-ink)" stroke-width=".8" stroke-linecap="round"/><path d="M0 25.5H' + n * 40 + '" stroke="var(--hp-ink)" stroke-width=".8"/></svg>';
}
function houses() {
  const G = 150; let d = '', f = '';
  const row = [[0, 128, 104, 'p'], [134, 108, 96, ''], [248, 150, 112, 'b'], [404, 116, 100, 'p'], [526, 136, 106, '']];
  row.forEach(([x0, w, h, kind]) => {
    const top = G - h, mid = G - Math.round(h * 0.5), bay = w / 3, r = v => +v.toFixed(1);
    d += 'M' + x0 + ' ' + G + 'V' + top + 'H' + (x0 + w) + 'V' + G;                                  /* the front */
    d += 'M' + (x0 - 4) + ' ' + top + 'H' + (x0 + w + 4) + 'M' + (x0 - 2) + ' ' + (top + 4) + 'H' + (x0 + w + 2);  /* the cornice */
    for (let ax = x0 + 3; ax < x0 + w - 2; ax += 11) d += 'M' + r(ax) + ' ' + top + 'q2.5 -7 5 0';  /* antefixes along the eaves */
    if (kind === 'p') d += 'M' + (x0 - 4) + ' ' + top + 'L' + r(x0 + w / 2) + ' ' + r(top - w / 8) + 'L' + (x0 + w + 4) + ' ' + top;  /* a low pediment, 1 in 8 */
    d += 'M' + x0 + ' ' + mid + 'H' + (x0 + w) + 'M' + x0 + ' ' + (G - 6) + 'H' + (x0 + w);          /* string course and plinth */
    for (let b = 0; b < 3; b++) {
      const cx = x0 + bay * b + bay / 2, ww = Math.min(14, bay * 0.42);
      /* upper floor: tall windows with a small cornice */
      d += 'M' + r(cx - ww / 2) + ' ' + (mid - 6) + 'V' + (top + 12) + 'H' + r(cx + ww / 2) + 'V' + (mid - 6) + 'M' + r(cx - ww / 2 - 2) + ' ' + (top + 9) + 'H' + r(cx + ww / 2 + 2);
      /* ground floor: a door with a pediment in the middle bay, windows either side */
      if (b === 1) d += 'M' + r(cx - 8) + ' ' + (G - 6) + 'V' + (mid + 12) + 'H' + r(cx + 8) + 'V' + (G - 6) + 'M' + r(cx - 11) + ' ' + (mid + 10) + 'L' + r(cx) + ' ' + (mid + 4) + 'L' + r(cx + 11) + ' ' + (mid + 10) + 'Z';
      else d += 'M' + r(cx - ww / 2) + ' ' + (G - 14) + 'V' + (mid + 10) + 'H' + r(cx + ww / 2) + 'V' + (G - 14) + 'M' + r(cx - ww / 2 - 2) + ' ' + (mid + 8) + 'H' + r(cx + ww / 2 + 2);
    }
    /* the marble balcony on brackets, with its railing */
    const bl = kind === 'b' ? x0 + 6 : x0 + bay - 4, br = kind === 'b' ? x0 + w - 6 : x0 + 2 * bay + 4, by = mid - 6;
    f += 'M' + r(bl) + ' ' + by + 'H' + r(br) + 'V' + (by + 3) + 'H' + r(bl) + 'Z';
    for (let k = bl + 6; k < br - 3; k += 22) d += 'M' + r(k) + ' ' + (by + 3) + 'l2 6l2 -6';
    d += 'M' + r(bl + 1) + ' ' + (by - 11) + 'H' + r(br - 1);
    for (let k = bl + 1; k <= br - 1; k += 3.5) d += 'M' + r(k) + ' ' + by + 'V' + (by - 11);
  });
  return '<svg viewBox="-6 20 680 134" focusable="false"><path d="' + f + '" fill="var(--hp-fill)" stroke="var(--hp-ink)" stroke-width=".9"/><path d="' + d + '" fill="none" stroke="var(--hp-ink)" stroke-width=".9" stroke-linejoin="round"/><path d="M-6 150.5H674" stroke="var(--hp-ink)" stroke-width="1.4"/></svg>';
}
const HEAD = anthemion(18), FOOT = houses();

/* write look.js */
const q = s => JSON.stringify(s);
let js = `/* Áptaista desk look: the Iliou Melathron, Athens 1880 (theme D1 of docs/greek/research-theme.md; built 17 Dec 2026). Data only; the shell is in theme.css.
   ${Object.keys(pieces).length} pieces, each a faint line tracing (desk/el/look/<id>.webp, an ink mask the theme colours) after the public domain or CC0 Wikimedia Commons file named
   in the comment before it, whose licence was read on its file page (Commons API, LicenseShortName). Captions are the research's checked captions; the source of every fact is in the
   same comment. Left out: the Elytis photograph (weak licence), Hosios Loukas (saints in the vault), Bouboulina (a flag), and pictures that traced poorly.
   Units, stories (<unit>-s1) and texts (<unit>-t1, -t2) are hand set from the plan's outlines (docs/greek/PLAN.md: Kypseli, the summer cinema, Chania and the White Mountains,
   Ermoupoli); set them again once the units are written. Home shows the waiting unit's piece large; Reading has an anthemion headpiece; Grammar a row of Athenian house fronts at its foot. */
(function () {
  if (!window.Desk || !Desk.look) return;
  var P = {};
`;
Object.keys(pieces).forEach(id => {
  const p = pieces[id];
  js += '  /* ' + p.src.join(' ') + ' ; image: ' + p.file + ' (' + p.lic + ') */\n';
  js += '  P[' + q(id) + '] = { title: ' + q(p.title) + (p.native ? ', native: ' + q(p.native) : '') + ', caption: ' + q(p.caption) + ', img: ' + q('look/' + id + '.webp') + ', svg: ' + q('<svg viewBox="0 0 ' + p.w + ' ' + p.h + '" focusable="false"></svg>') + ' };\n';
});
js += `  /* the plate: a painted panel (a black rule, an ochre rule inside) with the tracing drawn in the theme's ink through its mask */
  function frame(svg, p) {
    if (!p || !p.img) return '<div class="pm"><div class="pi">' + svg + '</div></div>';
    var m = 'url(' + p.img + ')', r = (svg.match(/viewBox="0 0 (\\d+) (\\d+)"/) || [0, 4, 3]);
    return '<div class="pm"><div class="pi"><i class="tr' + (+r[1] > +r[2] * 1.15 ? ' tw' : '') + '" style="-webkit-mask-image:' + m + ';mask-image:' + m + ';aspect-ratio:' + r[1] + '/' + r[2] + '"></i></div></div>';
  }
  var HEAD = ${q(HEAD)};
  var FOOT = ${q(FOOT)};
  Desk.look.set({
    pieces: P, nlang: 'el', slots: { home: 1, plate: 1 }, frame: frame, headOn: ['story', 'texts', 'reading'],
    bands: { head: HEAD, foot: function (id, part) { return part === 'grammar' ? '<div class="gf">' + FOOT + '</div>' : ''; } },
    units: ${q(units)},
    stories: ${q(stories)},
    texts: ${q(texts)},
    parts: ${q(parts)}
  });
})();
`;
fs.writeFileSync(R + '/desk/el/look.js', js);
fs.mkdirSync(R + '/desk/el/look', { recursive: true });
let tot = 0; Object.keys(pieces).forEach(id => { const b = fs.readFileSync(path.join(OUT, id + '.webp')); fs.writeFileSync(R + '/desk/el/look/' + id + '.webp', b); tot += b.length; });
console.log(Object.keys(pieces).length + ' pieces, look/ ' + Math.round(tot / 1024) + ' KB, look.js ' + Math.round(js.length / 1024) + ' KB');
