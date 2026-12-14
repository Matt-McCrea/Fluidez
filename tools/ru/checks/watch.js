/* Panel round 3 (learner-ru-ar 1, 3, 14, 16): a mistake a lesson warns of ("Я говорю́ ру́сский is wrong") gets the lesson's own line,
 * typed in Russian or in Latin letters; another real form is never "Right, but look at the spelling"; every Latin reading the desk
 * prints under a line is taken for that line. */
const path = require('path');
module.exports = ({ RU, eq, ROOT }) => {
  const R = ROOT || path.resolve(__dirname, '../../..'), LR = require(R + '/tools/desk/lite-run.js'), M = LR.make('ru'), G = M.lang.grade, lat = M.lang.latin;
  const pl = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ʹ/g, '');
  // every watch line of every unit, each bad form in both scripts, against its good form
  const bad = []; let n = 0;
  M.chapters.forEach(c => { M.at(c); lat.watchLines(c).forEach(w => { if (!w.gx.length) return; const it = { x: w.gx[0], alts: w.gx.slice(1), tr: RU.translit(w.gx[0]) };
    w.bx.forEach(b => [b, pl(RU.translit(b))].forEach(a => { n++; const r = G(a, it); if (r.ok || r.note !== w.say) bad.push(c.id + ' ' + a + ' => ' + (r.ok ? 'taken' : r.note)); })); }); });
  eq(bad.slice(0, 6).join('; '), '', 'every Watch out mistake gets its line, ' + n + ' answers'); eq(n > 60, true, 'enough Watch out mistakes tried');
  // the learner's own answers (round 3)
  const at = id => M.at(M.chapters.find(c => c.id === id)), T = (id, a, x, re, ok) => { at(id); const r = G(a, { x, tr: RU.translit(x) }); eq((ok ? r.ok : !r.ok && re.test(r.note)), true, a + ' for ' + x + ': ' + r.ok + ' ' + r.note); };
  T('a1-04', 'я немного говорю русский', 'Я немно́го говорю́ по-ру́сски.', /Я говорю́ ру́сский is wrong/);
  T('a1-04', 'Эмма говорит английский и русский', 'Э́мма говори́т по-англи́йски и по-ру́сски.', /Я говорю́ ру́сский is wrong/);
  T('a1-04', 'ya nemnogo govoryu russkiy', 'Я немно́го говорю́ по-ру́сски.', /Я говорю́ ру́сский is wrong/);
  T('a1-04', 'это мой книги', 'Э́то мои́ кни́ги.', /more than one, my is мои, not мой/);
  T('a1-04', 'eto moy knigi', 'Э́то мои́ кни́ги.', /more than one, my is мои, not мой/);
  T('a1-04', 'где твой ключи', 'Где твои́ ключи́?', /твои, not твой/);
  T('a1-04', 'Она говорить по-русски', 'Она́ говори́т по-ру́сски.', /another form/);
  T('a1-01', 'я незнаю', 'Я не зна́ю.', /two words/);
  T('a1-01', 'паппа', 'па́па', /spelling/); T('a1-03', 'улитса', 'у́лица', /spelling/);
  T('a1-01', 'czto eto', 'Что э́то?', null, true); T('a1-03', 'ya zhyvu v Irlandii', 'Я живу́ в Ирла́ндии.', null, true);
  T('a1-04', 'shto vy delayete sichas', 'Что вы де́лаете сейча́с?', null, true); T('a1-01', 'da svidaniya', 'До свида́ния!', null, true); T('a1-01', 'pazhalsta', 'Пожа́луйста.', null, true);
  T('a1-01', 'privet kak dila', 'Приве́т! Как дела́?', null, true);
  eq(/may be right/.test(G('eto moy dom', { x: 'Где мой ключ?', tr: 'x' }).note), false, 'never "Yours may be right" from the Latin hints');
  // every Latin reading the desk prints (words lists, texts, sets, dictation, translation) typed back plainly is right
  // (a line with Latin words left in it, as the case labels of A2 word entries 'с + instr', English in a B2 text or XIX, gets no reading: desk/core/sound.js put() skips it)
  const miss = []; let k = 0; const seen = new Set();
  const tryIt = (x, tr, c) => { if (!x || !/[Ѐ-ӿ]{2}/.test(x)) return; x = x.replace(/ \([^()]*[a-z][^()]*\)/gi, ''); if (/[a-z]{2}/i.test(x)) return; [].concat(tr || []).concat(M.lang.sound(x) || []).filter(Boolean).forEach(t => { const g = pl(t), key = x + '|' + g; if (seen.has(key)) return; seen.add(key); k++; M.at(c); if (!lat.match(g, { x })) miss.push(c.id + ': ' + g + ' for ' + x); }); };
  M.chapters.forEach(c => { LR.texts([c]).forEach(o => tryIt(o.t, null, c)); c.lessons.forEach(L => { (L.words || []).forEach(w => tryIt(w.x, w.tr, c)); (L.sets || []).forEach(s => (s.items || []).forEach(it => { if (/type|order/.test(s.kind)) tryIt(it.x, it.tr, c); else if (s.kind === 'gap') tryIt(it.x, null, c); })); });
    (c.translate || []).concat(c.dictation || []).forEach(t => (t.lines || []).forEach(it => tryIt(it.x, it.tr, c))); });
  eq(miss.slice(0, 6).join('; '), '', 'every printed Latin line is taken, ' + k + ' lines'); eq(k > 1500, true, 'enough printed lines tried');
};
