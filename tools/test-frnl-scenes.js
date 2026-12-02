// French and Dutch conversations: every y reply of tools/desk/src/<fr|nl>/scenes.txt is accepted by the desk page's own code, every n reply refused.
// node tools/test-frnl-scenes.js [fr|nl] [unit ...]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/', S = require('./fr/scenes');
const pg = fs.readFileSync(R + 'desk/core/pages.js', 'utf8'), co = fs.readFileSync(R + 'desk/core/core.js', 'utf8');
const cut = (src, name) => { const a = src.search(new RegExp('\\n\\s*function ' + name + '\\(')); if (a < 0) throw new Error('no ' + name); let d = 0, i = src.indexOf('{', a); for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && !--d) break; } return src.slice(a, i + 1); };
const sc = pg.slice(pg.indexOf("D.screen('part:scene'")), line = v => (new RegExp('\\n\\s*var ' + v + ' = .*;').exec(sc) || [''])[0];
let errors = 0, n = 0; const bad = m => { errors++; console.log('  ' + m); };
const argL = process.argv.slice(2).filter(a => /^(fr|nl)$/.test(a)), argU = process.argv.slice(2).filter(a => /^a1/.test(a));
(async () => {
  for (const lang of argL.length ? argL : ['fr', 'nl']) {
    const ctx = {}; ctx.window = ctx; vm.createContext(ctx); const app = { fr: 'francais', nl: 'nederlands' }[lang], run0 = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx, { filename: f });
    ctx.Desk = { script: f => { run0(f.replace('../../', '')); return Promise.resolve(); } };
    run0(app + '/js/' + lang + '-text.js'); run0('desk/core/lite.js'); run0('desk/' + lang + '/lang.js'); ctx.Desk.sets = {}; ctx.Desk.inCourse = () => false; ctx.Desk.screen = () => {}; run0('desk/core/lesson.js');
    const D = ctx.Desk; await D.lang.ready(); D.grade = (g, it) => String(g || '').trim() ? D.lang.grade(g, it) : { ok: false };
    /* D.check, cut out of desk/core/core.js */
    const ca = co.indexOf('  D.check = function (c, text) {'); let d = 0, ci = co.indexOf('{', ca); for (; ci < co.length; ci++) { if (co[ci] === '{') d++; else if (co[ci] === '}' && !--d) break; }
    const WB = /var WC = .*WB = .*;/.exec(co)[0];
    new Function('D', 'window', WB + cut(co, 'wordsOf') + co.slice(ca, ci + 1))(D, ctx);
    const run = new Function('D', cut(pg, 'fold') + cut(pg, 'toks') + line('STOP') + line('NUMEN') + cut(sc, 'contentWords') + cut(sc, 'covers') + cut(sc, 'numberMissing') + cut(sc, 'accentFixes') + cut(sc, 'accepted') + '\nreturn accepted;')(D);
    const src = S.parse(lang);
    for (let k = 1; k <= 12; k++) {
      const ch = JSON.parse(fs.readFileSync(S.SRC + lang + '/ch' + String(k).padStart(2, '0') + '.json', 'utf8')); if (argU.length && !argU.includes(ch.id)) continue;
      const before = JSON.stringify(ch.scenes); S.put(ch, src); if (JSON.stringify(ch.scenes) !== before && !process.argv.includes('--draft')) bad(ch.id + ': the chapter is behind scenes.txt, run node tools/fr/scenes.js ' + lang);
      ch.scenes[0].turns.forEach((t, i) => {
        const o = src[ch.id] && src[ch.id][i + 1], at = lang + ' ' + ch.id + ' t' + (i + 1) + ': '; if (!o) { bad(at + 'no checks'); return; }
        o.drop.forEach(x => { if (t.accept.includes(x)) bad(at + 'drop'); });
        if (o.y.length < 5) bad(at + 'five y replies'); if (o.n.length < 3) bad(at + 'three n replies'); if (t.accept.length < 2) bad(at + 'two models'); if (new Set(o.y.concat(o.n)).size < o.y.length + o.n.length) bad(at + 'a reply twice');
        const why = r => (r.missing || []).map(m => m.label).join('; ') + (r.thin ? ' thin' : '') + (r.note ? ' ' + r.note : '');
        o.y.forEach(y => { n++; if (t.accept.includes(y)) bad(at + 'y is a model: ' + y); const r = run(t, y); if (!r.ok) bad(at + 'REFUSED "' + y + '" (' + why(r) + ')'); });
        t.accept.forEach(y => { n++; t.require.forEach(q => { if (!D.check(q, y).pass) bad(at + 'a MODEL fails "' + q.label + '": ' + y); }); if (!run(t, y).ok) bad(at + 'MODEL refused ' + y); });
        o.n.forEach(y => { n++; if (run(t, y).ok) bad(at + 'ACCEPTED wrong "' + y + '"'); });
      });
    }
    /* a name spelt with the letter names the course teaches (panel r4 learner-four M4) */
    { const SP = { fr: ['01', ["double vé, a, elle, esse, hache", "Ça s'écrit double ve, a, elle, esse, hache."]], nl: ['02', ['dee, oo, ij, el, ee', 'dee oo ypsilon el ee']] }[lang];
      if (!argU.length || argU.includes('a1-' + SP[0])) { const ch = JSON.parse(fs.readFileSync(S.SRC + lang + '/ch' + SP[0] + '.json', 'utf8')), t = ch.scenes[0].turns.find(x => /^Spell/.test(x.intent));
        SP[1].forEach(y => { n++; if (!run(t, y).ok) bad(lang + ' letter names refused: ' + y); }); } }
  }
  console.log(n + ' replies checked, ' + errors + ' problems'); process.exit(errors ? 1 : 0);
})();
