'use strict';
// What a question of a unit test asks and shows: used by es-tests.js and gate.js (all languages).
// what a question asks, the same wherever it is asked (as in desk/core/level.js)
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/\([^()]*\)/g, ' ').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
const filled = it => norm(String(it.q || '').replace(/_{2,}/, () => it.x || ''));
function sense(kind, it) { return kind === 'gap' ? filled(it) : kind === 'choose' ? norm((it.x || '') + ' ' + (it.q || '')) + '|' + norm((it.options || [])[it.answer]) : norm(it.x); }
// the sentence a learner has made when the answer is right, and all that can be read on screen before that
const made = it => { const k = it.kind || 'choose'; return k === 'gap' ? filled(it) : k === 'choose' ? (/_{2,}/.test(it.q || '') ? norm(it.q.replace(/_{2,}/, () => it.options[it.answer])) : norm(it.options[it.answer])) : norm(it.x); };
const seen = it => { const k = it.kind || 'choose'; return k === 'choose' ? [norm(it.x), filled({ q: it.q, x: it.options[it.answer] })].concat(it.options.map(norm)) : k === 'gap' ? [filled(it)] : k === 'fix' ? [norm(it.bad)] : []; };
const inside = (a, b) => (' ' + b + ' ').indexOf(' ' + a + ' ') >= 0;
// does one of two questions give the answer of the other away?
function tells(a, b) { const x = made(a), y = made(b), long = s => s.split(' ').length >= 3; if (x === y && x.split(' ').length > 1) return true; return (long(x) && seen(b).concat(y).some(s => inside(x, s))) || (long(y) && seen(a).concat(x).some(s => inside(y, s))); }
// what a test must not hold: [what is wrong, item, item]. A word or a sound may come back, a sentence or a whole question may not
function faults(ch) {
  const asked = Object.create(null), out = [], n = s => s.split(' ').length;
  (ch.lessons || []).forEach(l => (l.sets || []).forEach(s => (s.items || []).forEach(i => { if (i && (i.x || i.q)) asked[sense(s.kind, i)] = l.id; })));
  (ch.test || []).forEach((a, i) => {
    const k = a.kind || 'choose', s = sense(k, a);
    if (asked[s] && k !== 'match' && (k === 'choose' ? n(norm(a.x)) !== 1 || !a.x : n(s) >= 3)) out.push(['repeat', i, 'repeats a question of lesson ' + asked[s] + ': ' + (a.x || a.q)]);
    ch.test.slice(i + 1).forEach((b, j) => { if (made(a) === made(b) && n(made(a)) > 1) out.push(['same', i, 'and test ' + (i + 1 + j) + ' make the same sentence: ' + made(a)]); });
  });
  return out;
}
module.exports = { norm, sense, made, seen, tells, faults };
