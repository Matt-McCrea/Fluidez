/* Panel round 3 (learner-ru-ar 1, 2, 3, 9, 16): a mistake a lesson warns of ("lā hunā is wrong") gets the lesson's own line, typed in
 * Arabic or in Latin letters; al- in the wrong place, hādhā for hādhihi and laysa for laysat are named; -ka and -ki are "who it is"
 * only on a word about you; a right Latin answer shows the Arabic; every Latin reading the desk prints is taken for its line. */
const path = require('path');
module.exports = ({ AR, eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), LR = require(R + '/tools/desk/lite-run.js'), M = LR.make('ar'), G = M.lang.grade, lat = M.lang.latin;
  const pl = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʿʾ]/g, '');
  /* a mistake in long marks or last vowels only (lam yaqūl for lam yaqul, ikhtārtu for ikhtartu) reads in plain Latin as the right form does:
   * no checker can tell them apart there, so it is tried in Arabic letters, with its marks, alone */
  const key = s => pl(s).toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
  const same = (a, gx) => gx.some(g => [AR.sentence(g), AR.translit(g)].some(z => key(z) === key(a)));
  const bad = []; let n = 0;
  M.chapters.forEach(c => { M.at(c); lat.watchLines(c).forEach(w => { if (!w.gx.length) return; const it = { x: w.gx[0], alts: w.gx.slice(1), tr: AR.sentence(w.gx[0]) };
    w.bx.forEach(b => (/[ؠ-ي]/.test(b) ? [b].concat(same(pl(AR.sentence(b)), w.gx) ? [] : [pl(AR.sentence(b))]) : [pl(b)]).forEach(a => { n++; const r = G(a, it); if (r.ok || r.note !== w.say) bad.push(c.id + ' ' + a + ' => ' + (r.ok ? 'taken' : r.note)); })); }); });
  eq(bad.slice(0, 6).join('; '), '', 'every Watch out mistake gets its line, ' + n + ' answers'); eq(n > 40, true, 'enough Watch out mistakes tried');
  const item = (id, re) => { let out = null; const c = M.chapters.find(z => z.id === id); c.lessons.forEach(L => (L.sets || []).forEach(s => (s.items || []).forEach(it => { if (!out && /type|gap/.test(s.kind) && re.test(it.en || '')) out = it; }))); M.at(c); return out; };
  const T = (id, en, a, re) => { const it = item(id, en); if (!it) return eq('no item', '', id + ' ' + en); const r = G(a, it); eq(re === true ? r.ok : !r.ok && re.test(r.note), true, a + ' for ' + it.en + ': ' + r.ok + ' ' + r.note); return r; };
  T('a1-03', /^Sami is not here/, 'sami la huna', /lā hunā\) is wrong/); T('a1-03', /^Sami is not here/, 'سامي لا هنا', /lā hunā\) is wrong/);
  T('a1-03', /^I am from the city/, 'ana fi al-madina', /check the preposition/);
  T('a1-02', /^The sun is beautiful\.$/, 'al shams jamil', /vowels and the end/); T('a1-02', /^The sun is beautiful\.$/, 'ash-shams jamila', true);
  T('a1-02', /^This is a picture/, 'hadha sura', /hādhihi for a woman/); T('a1-02', /^This is a picture/, 'هذا صورة', /hādhihi \(هٰذِهِ\) for a woman/);
  T('a1-02', /^Who is this\? \(a woman\)/, 'man hadha', /hādhihi for a woman/);
  T('a1-02', /^This is a house\.$/, 'hadha al-bayt', /No al- here/); T('a1-02', /^This is a house\.$/, 'هذا البيت', /No الْ \(al-\) here/);
  T('a1-04', /Our family is big/, 'العائلتنا كبيرة', /with an ending/); T('a1-04', /Our family is big/, 'al-ailatuna kabira', /with an ending/);
  T('a1-04', /Sami's book/, 'هذا الكتاب سامي', /last noun of the pair/);
  T('a1-01', /^Welcome/, 'sahlan', /missing at the start/);
  T('a1-01', /\(ṣabāḥu l-___\)/, 'khair', true); T('a1-01', /\(ṣabāḥu l-___\)/, 'kheir', true); T('a1-01', /^Good morning\. \(you speak first\)$/, '9aba7 el 5eir', true);
  const r = T('a1-03', /^There is a chair here/, 'hunak kursi huna', true);
  eq(/-ka to a man/.test(r.note || ''), false, 'hunāka is not you'); eq(/In Arabic letters: هُنَاكَ/.test(r.note || ''), true, 'a right Latin answer shows the Arabic: ' + r.note);
  eq(/may be right/.test(G('ana min hunak', { x: 'أَنَا مِنْ هُنَا', tr: 'anā min hunā' }).note), false, 'never "Yours may be right" from the Latin hints');
  const miss = []; let k = 0; const seen = new Set();
  const tryIt = (x, tr, c) => { if (!x || x.replace(/[^ؠ-يٱ]/g, '').length < 2) return; x = x.replace(/ \([^()]*[a-z][^()]*\)/gi, ''); [].concat(tr || []).concat(M.lang.sound(x) || []).filter(Boolean).forEach(t => { const g = pl(t), key = x + '|' + g; if (seen.has(key)) return; seen.add(key); k++; M.at(c); if (!lat.match(g, { x })) miss.push(c.id + ': ' + g + ' for ' + x); }); };
  M.chapters.forEach(c => { LR.texts([c]).forEach(o => tryIt(o.t, null, c)); c.lessons.forEach(L => { (L.words || []).forEach(w => tryIt(w.x, w.tr, c)); (L.sets || []).forEach(s => (s.items || []).forEach(it => { if (/type|order/.test(s.kind)) tryIt(it.x, it.tr, c); else if (s.kind === 'gap') tryIt(it.x, null, c); })); });
    (c.translate || []).concat(c.dictation || []).forEach(t => (t.lines || []).forEach(it => tryIt(it.x, it.tr, c))); });
  eq(miss.slice(0, 6).join('; '), '', 'every printed Latin line is taken, ' + k + ' lines'); eq(k > 1500, true, 'enough printed lines tried');
  // phone banks: Pronouns at A1 ask the endings of desk lesson 4.1 (their from A2); Verbs at A1 ask I, you, he, she, we
  const bank = f => { const W = { window: {} }; W.window = W; require('vm').runInNewContext(require('fs').readFileSync(R + '/arabiya/data/' + f, 'utf8'), W); return W.AR_BANK || W.window.AR_BANK || []; };
  const D = bank('gaps-damair.js').filter(i => i.t === 'poss'), A = bank('gaps-afal.js');
  eq(D.filter(i => i.b === 'A1' && /^their |\byour \(pl\)/.test(i.c)).map(i => i.c).join(', '), '', 'no their at A1 in Pronouns');
  eq(D.filter(i => /^(?:our|their) (?:wife|husband|hat|shirt|dress|coat|shoe)|^your \(f\) wife/.test(i.c)).map(i => i.c).join(', '), '', 'no their hat, your (f) wife');
  eq(D.filter(i => i.b === 'A1').every(i => /ـُنَا\* our/.test(i.w) || /أَخُوهُ/.test(i.w)), true, 'the A1 rule line names our');
  eq(A.filter(i => i.b === 'A1' && !/^(?:ana|anta|anti|huwa|hiya|nahnu)$/.test(i.p)).length, 0, 'Verbs at A1 ask only I, you, he, she, we');
  eq(A.filter(i => /^(?:hum|antum|hunna|antunna)$/.test(i.p) && /^(?:Now or usually|A finished action|An order)/.test(i.w) && !/For /.test(i.w)).length, 0, 'plural verb notes name their ending');
};
