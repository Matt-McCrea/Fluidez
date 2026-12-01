'use strict';
/* Runs desk/core/search.js on one desk's data without a browser. make(lang) -> search(q) -> Promise of {Grammar:[labels], gid:[page ids], Lessons:[...], 'Verbs: all the forms':[...], Dictionary:[...]} */
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.resolve(__dirname, '../..') + '/';
exports.make = function (lang) {
  const el = (t, c, x) => ({ tag: t, cls: c || '', text: x || '', kids: [], dataset: {}, style: {}, attrs: {}, on: {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild(k) { this.kids.push(k); return k; }, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute() {}, addEventListener(e, f) { this.on[e] = f; }, focus() {}, blur() {}, select() {}, contains() { return false; }, scrollIntoView() {} });
  const go = [], W = { addEventListener() {} }, made = [];
  const D = { el, clear(n) { n.kids = []; }, script: () => Promise.resolve(), course: () => W.DESK_COURSE, courseChapter: id => W.DESK_COURSE.chapters.find(c => c.id === id), unitName: c => 'Unit ' + c.n, partName: p => p, lang: { bcp: lang, dir: 'ltr', lookup: () => [], conj: null }, announce() {}, go: h => go.push(h), rooms: [], dock: {} };
  W.Desk = D;
  const ctx = vm.createContext({ window: W, document: { createElement: el, addEventListener() {} }, navigator: { platform: 'Mac' }, clearTimeout, setTimeout, Promise, console });
  ['course', 'grammar', 'search'].forEach(f => vm.runInContext(fs.readFileSync(R + 'desk/' + lang + '/data/' + f + '.js', 'utf8'), ctx));
  vm.runInContext(fs.readFileSync(R + 'desk/core/search.js', 'utf8'), ctx);
  const top = el('div'); D.search.mount(top);
  const input = top.kids[0].kids[0], box = top.kids[0].kids[2];
  const find = (n, out) => { n.kids.forEach(k => { if (/\bshit\b/.test(k.cls)) out.push(k); else find(k, out); }); return out; };
  return async q => {
    box.kids = []; D.search.run(q); for (let i = 0; i < 12; i++) await null; await new Promise(r => setTimeout(r, 0));
    const out = { gid: [] };
    box.kids.forEach(g => { const t = g.attrs['aria-label'] || ''; out[t] = find(g, []).map(b => (b.kids[0] || {}).text); if (t === 'Grammar') find(g, []).forEach(b => { b.on.click(); const h = go.pop(); out.gid.push(h.replace('#/grammar/', '')); box.hidden = false; }); });
    return out;
  };
};
exports.queries = () => fs.readFileSync(R + 'tools/desk/search-queries.txt', 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const m = /^(\S+) (\S+) = (.*)$/.exec(l); return m && m[3].trim() ? { lang: m[1], page: m[2], qs: m[3].split('|').map(s => s.trim()).filter(Boolean) } : null; }).filter(Boolean);
