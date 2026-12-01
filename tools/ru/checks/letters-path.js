/* Panel round 2: units 1 and 2 of the Russian desk never ask the learner to read a letter that was not taught without
 * showing how it sounds, the letters lessons take Russian letters only, and Latin answers are never called right silently. */
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = ({ eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), load = n => JSON.parse(fs.readFileSync(path.join(R, 'tools/desk/src/ru/ch0' + n + '.json'), 'utf8'));
  const chs = [1, 2, 3].map(load), taught = new Set();
  const unknown = s => [...String(s).toLowerCase().replace(/[^а-яё]/g, '')].some(c => !taught.has(c));
  const hasLatin = s => /[a-z]/i.test(s);
  const bad = [];
  const item = (kind, it, where) => {
    if (kind === 'type' || kind === 'personal') return;
    if (kind === 'choose') {
      it.options.forEach(o => { if (unknown(o) && !hasLatin(o)) bad.push(where + ' option ' + o); });
      if (it.x && unknown(it.x) && !hasLatin(it.q)) bad.push(where + ' ' + it.x);
      if (/___/.test(it.q) && unknown(it.q) && !hasLatin(it.en || '')) bad.push(where + ' ' + it.q);
    }
    if (kind === 'match' && unknown(it.x) && !hasLatin(it.x)) bad.push(where + ' ' + it.x);
    if (kind === 'gap' && unknown(it.q) && !/\(.*[a-z].*\)/i.test(it.en || '')) bad.push(where + ' ' + it.q);
    if (kind === 'order' && unknown(it.x)) bad.push(where + ' ' + it.x);
  };
  chs.forEach((ch, n) => {
    ch.lessons.forEach(l => {
      const letters = /-l1$/.test(l.id);
      if (letters) l.blocks.filter(b => b.t === 'table').forEach(b => b.rows.forEach(r => { const m = /^([А-ЯЁ]) ([а-яё])$/.exec(r[0]); if (m) taught.add(m[2]); }));
      l.sets.forEach(s => s.items.forEach(it => {
        if (letters && n < 2 && s.kind === 'type' && unknown(it.x)) bad.push(l.id + ' type ' + it.x);
        if (letters && n < 2 && s.kind === 'gap' && unknown(it.q.replace(/\(.*/, '') + it.x)) bad.push(l.id + ' gap ' + it.q);
        if (letters && (s.kind === 'type' || s.kind === 'gap') && it.tr) bad.push(l.id + ' takes Latin: ' + it.x);
        if (!letters || s.kind === 'choose' || s.kind === 'match') item(s.kind, it, l.id);
      }));
    });
    ch.test.forEach(t => { if (/-l1$/.test(t.lesson)) { if (t.kind !== 'choose' && t.tr) bad.push('test takes Latin: ' + t.x); } else item(t.kind, t, 'test ' + ch.id); });
  });
  eq(bad.join('; '), '', 'letters taught before they are needed, or read out in Latin');
  eq(taught.size, 33, 'all 33 letters taught by unit 3');
  const w = { RU: require(path.join(R, 'russkiy/js/ru-text.js')) }; w.window = w; w.Desk = { hash: x => x }; vm.createContext(w);
  ['desk/core/lite.js', 'desk/ru/lang.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), w));
  const g = w.Desk.lang.grade;
  eq(g('mama', { x: 'ма́ма', tr: undefined }).ok, false, 'Latin is refused in the letters lessons');
  eq(/Russian letters/.test(g('mama', { x: 'ма́ма', tr: undefined }).note), true, 'and the note says why');
  eq(g('мама', { x: 'ма́ма' }).ok, true, 'Russian letters are right');
  eq(/In Russian letters/.test(g('privet', { x: 'Приве́т!', tr: 'Privét!' }).note), true, 'Latin elsewhere: the Russian is shown');
};
