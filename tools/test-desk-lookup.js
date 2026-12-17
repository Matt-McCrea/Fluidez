// Desk look-up: what a click on a word shows, the verb look-up, and what a typed question finds, in all seven desks.
// Run: nice -n 15 node tools/test-desk-lookup.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..') + '/';
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.error('  FAIL ' + m); } };

/* ---- Spanish: every word of the course ---- */
const C = require('./desk/es-corpus'), L = C.load(true), ES = global.ES_LANG;
const FIRST = { de: 'de', la: 'la', el: 'el', 'él': 'él', en: 'en', y: 'y', mi: 'mi', su: 'su', me: 'me', un: 'un', una: 'una', por: 'por', ay: 'ay', don: 'don', favor: 'el favor', 'sí': 'sí', no: 'no', del: 'del', al: 'al', es: 'ser', o: 'o', con: 'con', te: 'te', se: 'se', le: 'le', lo: 'lo', tu: 'tu', que: 'que', si: 'si', para: 'para', como: 'como', fue: 'ser', vino: 'venir', sobre: 'sobre', 'sé': 'saber', este: 'este', esta: 'esta', tarde: 'la tarde', visto: 'ver', hecho: 'hacer', sea: 'ser', da: 'dar', casas: 'la casa', mejores: 'mejor', varias: 'varias',
  'dámelo': 'dar', 'viéndolo': 'ver', 'decírselo': 'decir', levantarme: 'levantarse', 'siéntese': 'sentarse', 'vámonos': 'irse', 'acuérdate': 'acordarse', abierta: 'abierto', escrita: 'escribir', voces: 'la voz', 'jóvenes': 'joven', profesora: 'la profesora', roja: 'rojo', hubiese: 'haber', 'midió': 'medir', cabe: 'caber', suele: 'soler', 'reúne': 'reunir', pidieron: 'pedir', 'tomás': 'Tomás', 'bogotá': 'Bogotá', rosa: 'Rosa', constructores: 'el constructor', cafecito: 'el café', 'buenísimo': 'bueno' };
Object.keys(FIRST).forEach(w => { const c = L.cards(w)[0]; ok(c && c.x === FIRST[w], 'es card of "' + w + '": ' + (c && c.x) + ', want ' + FIRST[w]); });
[['fue', 'ir'], ['como', 'comer'], ['para', 'parar'], ['sobre', 'el sobre'], ['vino', 'el vino'], ['sé', 'ser'], ['vale', 'Vale'], ['mañana', 'la mañana']].forEach(([w, x]) => ok(L.cards(w).some(c => c.x === x), 'es "' + w + '" also shows ' + x));
const cnt = C.count(C.texts()); let unk = 0, junk = [];
cnt.low.forEach((k, w) => {
  const cs = L.cards(w); if (!cs.length && !(cnt.cap.get(w) * 2 >= k)) unk += k;
  /* no card may be there only because its first letters are the same */
  const b = L.build(); cs.forEach(c => { if (c.info === 'name' || b.hand[w] || c.info.indexOf('"') >= 0) return; const x = L.deacc(L.bare(c.x)); if (x !== L.deacc(w) && x !== w + 'se') junk.push(w + ' > ' + c.x); });
  cs.forEach(c => { if (!c.en || /[–—]|undefined/.test(c.en + c.info)) junk.push(w + ' > empty or dash in ' + c.x); });
});
ok(unk / cnt.n < 0.005, 'es: ' + unk + ' of ' + cnt.n + ' running words have no card'); ok(!junk.length, 'es cards with no reason: ' + junk.slice(0, 8).join(', '));
[['he dicho', 'decir'], ['hubieran dicho', 'decir'], ['habría hablado', 'hablar'], ['estoy comiendo', 'comer'], ['estas comiendo', 'comer'], ['voy a ir', 'ir'], ['se lo he dado', 'dar'], ['me he levantado', 'levantarse'], ['se me cayó', 'caerse'], ['tengo que irme', 'irse'], ['hay que comer', 'comer'], ['no lo habíamos visto', 'ver'], ['comiendo', 'comer'], ['dámelo', 'dar'], ['midió', 'medir'], ['dijeron', 'decir'], ['to be', 'ser'], ['ser', 'ser'], ['to go', 'ir'], ['dijese', 'decir']].forEach(([q, inf]) => { const h = ES.conj.find(q)[0]; ok(h && h.inf === inf, 'es verb of "' + q + '": ' + (h && h.inf)); });
ok(ES.conj.tables('medir').length > 10, 'es medir has its tables'); ok(!ES.conj.find('por').length, 'es "por" is no verb'); ok(/present perfect, I/.test((ES.lookup('he dicho')[0] || {}).info), 'es he dicho is named');
ok(ES.lookup('come', { word: true }).every(c => c.x === 'comer'), 'a clicked come is only comer'); ok(ES.lookup('house')[0].x === 'la casa', 'house is la casa');
/* the tables of the added verbs, spot-checked */
[['medir', 'preterito', 2, 'midió'], ['soler', 'presente', 0, 'suelo'], ['almorzar', 'presente', 0, 'almuerzo'], ['confiar', 'presente', 0, 'confío'], ['actuar', 'presente', 0, 'actúo'], ['inscribir', 'participio', 0, 'inscrito'], ['sostener', 'preterito', 2, 'sostuvo'], ['requerir', 'preterito', 2, 'requirió'], ['sustituir', 'presente', 2, 'sustituye'], ['mentir', 'preterito', 2, 'mintió']].forEach(([v, t, i, f]) => { const o = L.build().verb[v], g = t === 'participio' ? global.ENGINE.participle(o) : global.ENGINE.conjugate(o, t)[i]; ok(g === f, v + ' ' + t + ': ' + g); });

/* ---- the five desks on lite.js: the first card of common words, and how many words have none ---- */
const LITE = require('./desk/lite-run'), SR = require('./desk/search-run');
const FIVE = {
  fr: { est: 'être', il: 'il', le: 'le', l: 'l’', j: 'j’', qu: 'qu’', a: 'avoir', 'à': 'à', de: 'de', du: 'du', et: 'et', nina: 'Nina', 'théo': 'Théo', porte: 'la porte', sur: 'sur', son: 'son', lettres: 'une lettre', petite: 'petite', allons: 'aller', trouvé: 'trouver', aujourd: 'aujourd’hui', pain: 'du pain', 'grises': 'gris' },
  nl: { een: 'een', is: 'zijn', het: 'het', ze: 'ze', zijn: 'zijn', clare: 'Clare', deventer: 'Deventer', grote: 'groot', blauwe: 'blauw', huizen: 'huis', onze: 'onze', regent: 'regenen', achtendertig: 'achtendertig', gegeten: 'gegeten', komt: 'komen' },
  ru: { 'есть': 'есть', 'ве́ра': 'Ве́ра', 'э́мма': 'Э́мма', 'её': 'её', 'до́ма': 'до́ма', 'ключа́': 'ключ', 'лет': 'год', 'идёт': 'идти́', 'ста́рая': 'ста́рый', 'мне': 'мне', 'и': 'и', 'в': 'в', 'меню́': 'меню́' },
  ar: { 'نُورَا': 'نُورَا', 'مِنْ': 'مِنْ', 'مَنْ': 'مَنْ', 'عِنْدِي': 'عِنْدِي', 'كِتَابًا': 'كِتَاب', 'الْبَيْتِ': 'بَيْت', 'الْمَدْرَسَةِ': 'مَدْرَسَة', 'وَهُوَ': 'هُوَ', 'شَقَّتِي': 'شَقَّة', 'أُرِيدُ': 'أَرَادَ', 'كُلَّ': 'كُلّ' },
  el: { 'είναι': 'είμαι', 'τετράδιο': 'το τετράδιο', 'ρένα': 'Ρένα', 'νίκο': 'Νίκος', 'σας': 'σας', 'στα': 'στα', 'έναν': 'έναν', 'κι': 'κι', 'καφέ': 'το καφέ', 'μεγάλα': 'μεγάλος', 'ωραίες': 'ωραίος', 'πάω': 'πάω', 'χανιά': 'Χανιά', 'έχω': 'έχω', 'μου': 'μου', 'κυρία': 'η κυρία' },
  ga: { an: 'an', a: 'a', ar: 'ar', go: 'go', 'bhí': 'bhí', leis: 'leis', dul: 'téigh', 'rá': 'abair', 'cur': 'cuir', 'fáil': 'faigh', 'mhór': 'mór', 'óga': 'óg', 'faoin': 'faoin', gur: 'gur', 'nóra': 'Nóra', 'thomáis': 'Tomás', bhfuil: 'bhfuil', dom: 'dom', "m'athair": "m'athair", litir: 'litir', tithe: 'tithe' }
};
(async () => {
  for (const l of Object.keys(FIVE)) {
    const D = LITE.make(l), cnt2 = new Map(), at = new Map(); let run = 0, none = 0, odd = [];
    LITE.texts(D.chapters).forEach(({ t, c }) => D.lang.words(t).forEach(w => { const k = l === 'ar' ? w.w : w.w.toLowerCase(); run++; cnt2.set(k, (cnt2.get(k) || 0) + 1); if (!at.has(k)) at.set(k, c); }));
    await D.lang.ready(); D.at(null);
    for (const w of Object.keys(FIVE[l])) { const c = (await D.lang.lookup(w, { word: true }))[0]; ok(c && c.x.normalize('NFC') === FIVE[l][w].normalize('NFC'), l + ' card of "' + w + '": ' + (c && c.x) + ', want ' + FIVE[l][w]); }
    cnt2.forEach((k, w) => { D.at(at.get(w)); const cs = D.lang.cards(w); if (!cs.length) none += k; cs.forEach(c => { if (!c.x || !c.en || /undefined|\u2014|\u2013/.test(c.x + c.en + c.info)) odd.push(w + ' > ' + c.x); }); });
    ok(none / run < 0.01, l + ': ' + none + ' of ' + run + ' running words have no card'); ok(!odd.length, l + ' bad cards: ' + odd.slice(0, 6).join(', '));
    console.log(l + ': ' + none + ' of ' + run + ' running words with no card');
  }
  const sr = {};
  for (const q of SR.queries()) { sr[q.lang] = sr[q.lang] || SR.make(q.lang); for (const t of q.qs) { const r = await sr[q.lang](t), i = r.gid.indexOf(q.page); ok(i >= 0 && i < 3, 'search ' + q.lang + ' "' + t + '" must find ' + q.page + ': ' + r.gid.slice(0, 3).join(', ')); } }
  console.log('desk look-up: ' + n + ' checks, ' + fails + ' failed, Spanish words with no card ' + unk + ' of ' + cnt.n);
process.exit(fails ? 1 : 0);
})();
