/* What the Russian banks must never say again (panel round 3). prilag: no мой after Я and no наш after Мы (Russian says свой there),
 * Мы идём к only with people, nothing nobody says; glagoly: "look" where one looks at something, "be liked". The lists of the desk
 * hold only words that exist. */
const fs = require('fs'), path = require('path');
module.exports = ({ RU, eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'); global.window = global.window || {};
  const bank = k => { window.RU_BANK = []; const f = path.join(R, 'russkiy/data/gaps-' + k + '.js'); delete require.cache[f]; require(f); return window.RU_BANK; };
  const J = JSON.parse(fs.readFileSync(path.join(R, 'tools/ru/src/prilag.json'), 'utf8')), N = require(path.join(R, 'russkiy/data/nouns.js'));
  const things = new Set(); J.nouns.filter(n => n.k !== 'P').forEach(n => ['sg', 'pl'].forEach(g => (N[n.n][g] || []).forEach(x => things.add(RU.strip(x)))));
  const bad = [];
  bank('prilag').forEach(x => {
    const s = RU.strip(x.q).toLowerCase(), noun = (/___ ([а-яё]+)/.exec(s) || [])[1];
    if (/^я (?!и мы)/.test(s) && RU.strip(x.v) === 'мой') bad.push('мой after я: ' + x.q);
    if (/^мы /.test(s) && RU.strip(x.v) === 'наш') bad.push('наш after мы: ' + x.q);
    if (/^мы идём к /.test(s) && things.has(noun)) bad.push('towards a thing: ' + x.q);
    if (/^где ___ /.test(s) && /^(хорош|плох|красив|интересн|добр|умн|холодн|т[её]мн)/.test(RU.strip(x.a)) || /^где ___ (стран|город)/.test(s)) bad.push('nobody asks: ' + x.q + ' ' + x.a);
    if (/^мы говорим об? ___ (стол|окн|чашк|тарелк|стул|суп|ча[ею]|хлеб|мяс|молок|вод|рыб|яблок)/.test(s)) bad.push('nobody talks about: ' + x.q);
  });
  bank('glagoly').forEach(x => {
    if (/смотр/.test(RU.strip(x.v)) && /___ (на|в окно)/.test(RU.strip(x.q)) && !/^look/.test(x.c)) bad.push('look: ' + x.q);
    if (/нравиться/.test(RU.strip(x.v)) && !/^be liked/.test(x.c)) bad.push('be liked: ' + x.q);
  });
  eq(bad.slice(0, 8).join('; '), '', 'Russian banks say what Russians say');
  // About you: what must tick and what must not
  const M = require(R + '/tools/desk/lite-run.js').make('ru'), f = M.lang.fold, off = [];
  M.W.Desk.loaded = () => M.chapters.slice(0, 6);
  const WC = '[0-9A-Za-zЀ-ӿ]', WB = '(?:(?<=' + WC + ')(?!' + WC + ')|(?<!' + WC + ')(?=' + WC + '))', flat = s => ' ' + f(s).replace(/[.,;:!?…«»()]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const check = (k, t) => { if (M.lang.latin.only(t)) t = M.lang.latin.cyr(t); return k.type === 'regex' ? new RegExp(k.pattern.replace(/\\b/g, WB), k.flags).test(t) : k.any.some(x => flat(t).includes(flat(x))); };
  [['a1-03-l3', 'where the thing is', 'Я живу в Дублине.', 0], ['a1-03-l3', 'where the thing is', 'Я живу в Дублине. Мой ключ на столе.', 1], ['a1-03-l3', 'where the thing is', 'Ya zhivu v Dubline. Moy klyuch na stole.', 1],
    ['a1-06-l1', 'what it is like', 'Мой дом большый. Кухня синая.', 0], ['a1-06-l1', 'what it is like', 'Мой дом большой.', 1], ['a1-06-l1', 'what it is like', 'Кухня хорошее.', 1],
    ['a1-06-l2', 'a colour', 'Я вижу синюю чашку.', 1], ['a1-06-l2', 'a colour', 'Этот дом новый, а тот старый.', 0],
    ['a1-06-l4', 'now, with в', 'Зимой я живу в доме.', 0], ['a1-06-l4', 'now, with в', 'Сейчас я в джинсах.', 1], ['a1-06-l4', 'now, with в', 'Сегодня я ношу шарф.', 0],
    ['a1-07-l1', 'someone else has', 'У Веры есть кот.', 1], ['a1-07-l1', 'someone else has', 'У меня есть кот.', 0], ['a1-07-l1', 'someone else has', 'У моего друга есть кот.', 1],
    ['a1-08-l2', 'a time', 'В субботу в девять я работаю.', 1], ['a1-08-l2', 'a time', 'В субботу я работаю.', 0], ['a1-09-l2', 'got done', 'Я позвонила маме.', 1],
    ['a1-10-l4', 'nights', 'Добрый день! У меня бронь.', 0], ['a1-10-l4', 'nights', 'У меня бронь на две ночи.', 1], ['a1-12-l3', 'invite', 'Пойдёмте в театр!', 1], ['a1-12-l3', 'see you', 'Увидимся!', 1]
  ].forEach(([id, label, text, want]) => { let k = null; M.chapters.forEach(c => c.lessons.forEach(l => { if (l.id === id) l.sets.forEach(s => { if (s.kind === 'personal') s.items.forEach(it => it.checks.forEach(z => { if (z.label === label) k = z; })); }); })); if (!k || check(k, text) !== !!want) off.push(id + ' ' + label + ': ' + text); });
  eq(off.join('; '), '', 'About you ticks what it asks for');
  // words of the About you lists (the vendor lists are not in the repo: skipped without them)
  const V = path.join(R, 'tools/ru/vendor'); if (!fs.existsSync(V + '/adjectives.csv')) return;
  const b = s => String(s).normalize('NFC').replace(/[\u0301']/g, '').toLowerCase(), known = new Set(['арабски', 'со', 'поедемте', 'забронирован', 'антона']);
  const take = s => (b(s).match(/[а-яё]+/g) || []).forEach(w => known.add(w).add(w.replace(/ё/g, 'е')));
  ['adjectives', 'nouns', 'verbs', 'others'].forEach(f => take(fs.readFileSync(V + '/' + f + '.csv', 'utf8')));
  ['words', 'nouns', 'verbs', 'phrases'].forEach(f => take(fs.readFileSync(path.join(R, 'russkiy/data/' + f + '.js'), 'utf8')));
  ['него', 'неё'].forEach(w => known.add(w)); const none = [];
  for (let i = 1; i <= 12; i++) (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === 'object') { if (o.type && (o.any || o.all)) (o.any || o.all).forEach(x => (b(x).match(/[а-яё]+/g) || []).forEach(z => { if (!known.has(z)) none.push(i + ' ' + z); })); Object.values(o).forEach(w); } })(JSON.parse(fs.readFileSync(path.join(R, 'tools/desk/src/ru/ch' + String(i).padStart(2, '0') + '.json'), 'utf8')));
  eq(none.slice(0, 8).join('; '), '', 'the lists of the Russian desk hold words that exist');
};
