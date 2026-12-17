#!/usr/bin/env node
/* Áptaista's running spiral band (Akrotiri theme, docs/greek/research-theme.md, P1): the Aegean
 * double armed spiral after Evans' bath room frieze at Knossos, as an inline SVG data URI.
 *   node tools/el/make-pattern.js            print the data URI and write a preview SVG to --svg PATH
 *   node tools/el/make-pattern.js --write    put it in ellinika/css/aptaista.css (--spiral property) */
'use strict';
const fs = require('fs'), path = require('path');
const BLUE = '#2f5d8a', RED = '#a8432a', BLACK = '#1f1a17';
const P = 24, H = 24, CY = 12, R0 = 8, R1 = 1.6, TURNS = 1.25;
const f = n => +n.toFixed(2);
function arm(cx, rot) {           // from outside (bottom) winding clockwise on screen to the centre
  const pts = [], N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N, r = R0 + (R1 - R0) * t, a = Math.PI / 2 + rot + t * TURNS * 2 * Math.PI;  // y down: +angle is clockwise
    pts.push([cx + r * Math.cos(a), CY + r * Math.sin(a)]);
  }
  return 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
}
function dots(cx) {
  let s = '', len = 0, prev = null;
  const N = 400;
  for (let i = 0; i <= N; i++) {
    const t = 0.3 + 0.7 * i / N, r = R0 + (R1 - R0) * t + 1.28, a = Math.PI / 2 + t * TURNS * 2 * Math.PI;
    if (r < 1.2) continue;
    const p = [cx + r * Math.cos(a), CY + r * Math.sin(a)];
    if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    if (!prev || len >= 2.2) { s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r=".45"/>`; len = 0; }
    prev = p;
  }
  return s;
}
function unit(cx) {
  return `<path d="${arm(cx, 0)}"/><path d="${arm(cx, Math.PI)}"/>` +
    `<path d="M${cx},${CY - 8}C${cx + 9},${CY - 8} ${cx + 15},${CY + 8} ${cx + 24},${CY + 8}"/>` +
    `<circle cx="${cx}" cy="${CY}" r="1.3" fill="${RED}" stroke="none"/>`;
}
function svg() {
  const cx = 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${P}" height="${H}" viewBox="0 0 ${P} ${H}">` +
    `<g fill="none" stroke="${BLUE}" stroke-width="1.2" stroke-linecap="round">${unit(cx)}` +
    `<path d="M${cx - 24},${CY - 8}C${cx - 15},${CY - 8} ${cx - 9},${CY + 8} ${cx},${CY + 8}"/></g>` +
    `<g fill="${BLACK}">${dots(cx)}</g></svg>`;
}
const s = svg();
const uri = 'url("data:image/svg+xml,' + s.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
const a = process.argv;
if (a.includes('--svg')) { const p = a[a.indexOf('--svg') + 1]; fs.writeFileSync(p, `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="96" viewBox="0 0 120 24"><rect width="120" height="24" fill="#fffaf1"/>${[0,1,2,3,4].map(i => `<g transform="translate(${i * 24})">${s.replace(/<\/?svg[^>]*>/g, '')}</g>`).join('')}</svg>`); }
if (a.includes('--write')) {
  const cssPath = path.join(__dirname, '..', '..', 'ellinika', 'css', 'aptaista.css');
  let css = fs.readFileSync(cssPath, 'utf8');
  if (!/--spiral:/.test(css)) throw new Error('no --spiral property in the sheet');
  css = css.replace(/--spiral:[^;]*;/, () => '--spiral:' + uri + ';');
  fs.writeFileSync(cssPath, css);
  console.log('spiral written (' + uri.length + ' chars)');
} else if (!a.includes('--svg')) console.log(uri);
