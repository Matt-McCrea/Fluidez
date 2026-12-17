#!/usr/bin/env node
/* node tools/el/build-desk-pages.js   writes desk/el/data/lookup.js (window.DESK_LOOKUP = {forms, names, add}) for desk/core/hand.js.
 * The cards of the desk's look-up and the Verbs page come from the phone app's data (ellinika/data: words, nouns, verbs) through desk/el/lang.js
 * (every verb with its full tables, nouns with all forms and the article, adjectives in three genders). This script adds what that data does not know,
 * found by running the real look-up over every text of the course (desk/el/data/ch) and listing the running words with no card:
 *   names    a capital letter in the middle of a sentence, grouped by stem (Νίκος, Νίκο, Νίκου: one card)
 *   function words by hand below (σας, τις, στα, έναν, κι ...), the forms a learner meets before the tables teach them
 *   forms    a word whose beginning is a word of words.js or verbs.js (φωτογράφισε of φωτογραφίζω): "a form of ..."
 * Nothing else is typed. It prints how many running words are still without a card (tools/test-desk-lookup.js wants fewer than 1 in 100). */
'use strict';
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..') + '/', OUT = R + 'desk/el/data/lookup.js';
const bare = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').toLowerCase().replace(/ς/g, 'σ');

/* function words and forms of the first units, by hand: lower-case form = [Greek, English, note] cards */
const HAND = {
  'σας': [['σας', 'you, your (to you, of you)', 'weak pronoun: polite or plural']],
  /* the article's object and genitive forms (tools/el/src/function-words.json), also weak pronouns */
  'την': [['την', 'the (feminine, object); her', 'article, or weak pronoun']], 'τη': [['τη(ν)', 'the (feminine, object); her', 'την before most consonants']],
  'της': [['της', 'of the (feminine); her, to her', 'article, or weak pronoun']], 'τον': [['τον', 'the (masculine, object); him', 'article, or weak pronoun']],
  'του': [['του', 'of the (masculine, neuter); his, him, to him', 'article, or weak pronoun']], 'τους': [['τους', 'the (masculine plural, object); them, their', 'article, or weak pronoun']],
  'οι': [['οι', 'the (masculine and feminine plural)', 'article']], 'τα': [['τα', 'the (neuter plural); them', 'article, or weak pronoun']],
  'τις': [['τις', 'the (feminine plural, object); them (feminine)', 'article or weak pronoun']],
  'στα': [['στα', 'in the, at the, to the (neuter plural)', 'σε + τα']],
  'στους': [['στους', 'in the, at the, to the (masculine plural)', 'σε + τους']],
  'έναν': [['έναν', 'one, a (masculine, object)', 'ένας as an object']],
  'ενός': [['ενός', 'of one, of a (masculine, neuter)', 'ένας in the genitive']],
  'μιας': [['μιας', 'of one, of a (feminine)', 'μία in the genitive']],
  'κι': [['κι', 'and', 'και before a vowel']],
  'όλα': [['όλα', 'all, everything', 'όλος, neuter plural']],
  'όλο': [['όλο', 'whole, all (of); all the time', 'όλος, neuter']],
  'άλλο': [['άλλο', 'other, another, else', 'άλλος, neuter']],
  'άλλοι': [['άλλοι', 'others, other people', 'άλλος, masculine plural']],
  'άλλης': [['άλλης', 'of another', 'άλλη in the genitive']],
  'μη': [['μη(ν)', 'do not (with a command); lest', 'μην before a vowel']],
  'όσο': [['όσο', 'as much as, as long as', '']],
  'όσοι': [['όσοι', 'all who, those who', '']], 'όσες': [['όσες', 'as many as (feminine)', '']], 'όσα': [['όσα', 'all that, everything that', '']], 'όσους': [['όσους', 'as many as (masculine, object)', '']],
  'ποιον': [['ποιον', 'whom, which (masculine, object)', 'ποιος as an object']],
  'αυτόν': [['αυτόν', 'him, this one (object)', 'αυτός as an object']],
  'αυτή': [['αυτή', 'she, this (feminine)', 'αυτός, feminine']],
  'αυτοί': [['αυτοί', 'they, these (masculine)', 'αυτός, plural']], 'αυτές': [['αυτές', 'they, these (feminine)', 'αυτός, plural']], 'αυτούς': [['αυτούς', 'them, these (masculine, object)', 'αυτός as an object']],
  'εκείνον': [['εκείνον', 'him, that one (object)', 'εκείνος as an object']], 'εκείνοι': [['εκείνοι', 'they, those', 'εκείνος, plural']], 'εκείνα': [['εκείνα', 'those (neuter)', 'εκείνος, plural']],
  'εσάς': [['εσάς', 'you (object, after a preposition)', 'strong pronoun, plural or polite']],
  'κανένα': [['κανένα', 'no, none, any (neuter)', 'κανένας']], 'κανέναν': [['κανέναν', 'nobody, no one (object)', 'κανένας as an object']],
  'κάποιον': [['κάποιον', 'someone (object)', 'κάποιος as an object']], 'κάποιοι': [['κάποιοι', 'some, some people', 'κάποιος, plural']],
  'όποιον': [['όποιον', 'whoever (object)', '']],
  'δικό': [['δικό', 'own, of one’s own (neuter)', 'δικός, as in το δικό μου']], 'δικά': [['δικά', 'own (neuter plural)', 'δικός']], 'δικούς': [['δικούς', 'own (masculine plural, object)', 'δικός']],
  'εκ': [['εκ', 'from, out of', 'old form, in fixed phrases']],
  'τριών': [['τριών', 'of three', 'τρία in the genitive']],
  'πόσες': [['πόσες', 'how many (feminine)', '']], 'πόσους': [['πόσους', 'how many (masculine, object)', '']], 'πόσοι': [['πόσοι', 'how many (masculine)', '']],
  'τέτοιες': [['τέτοιες', 'such, like this (feminine plural)', '']],
  'μισό': [['μισό', 'half', 'μισός, neuter']], 'μισά': [['μισά', 'half (plural)', 'μισός, neuter plural']],
  'εκατόν': [['εκατόν', 'a hundred (before another number)', 'εκατόν είκοσι']],
  'τριακόσια': [['τριακόσια', 'three hundred (neuter)', '']], 'τριακόσιες': [['τριακόσιες', 'three hundred (feminine)', '']], 'πεντακόσια': [['πεντακόσια', 'five hundred (neuter)', '']], 'εξακόσια': [['εξακόσια', 'six hundred (neuter)', '']], 'εννιακόσια': [['εννιακόσια', 'nine hundred (neuter)', '']],
  'δεκατέσσερις': [['δεκατέσσερις', 'fourteen (masculine, feminine)', '']],
  'έκτη': [['έκτη', 'sixth (feminine)', 'έκτος']], 'έκτο': [['έκτο', 'sixth (neuter)', 'έκτος']], 'ένατο': [['ένατο', 'ninth (neuter)', 'ένατος']], 'ένατου': [['ένατου', 'ninth (of the)', 'ένατος']], 'δέκατο': [['δέκατο', 'tenth (neuter)', 'δέκατος']], 'δέκατου': [['δέκατου', 'tenth (of the)', 'δέκατος']], 'δωδέκατη': [['δωδέκατη', 'twelfth (feminine)', 'δωδέκατος']],
  'αξιότιμε': [['αξιότιμε', 'dear, esteemed (to a man)', 'the vocative of αξιότιμος, in a formal letter']],
  'χαίρω': [['χαίρω', 'I am glad', 'χαίρω πολύ: pleased to meet you']],
  'αληθώς': [['αληθώς', 'truly', 'formal']]
};
/* places among the names (the stem of the card, no accents) */
const PLACES = { χανι: 'a city on Crete', σκωτι: 'Scotland', λαρισ: 'a city in Thessaly', παγκρατ: 'a district of Athens', εδιμβουργ: 'Edinburgh', μοναστηρακ: 'a district of Athens', συρ: 'an island, Syros', λαμι: 'a city in central Greece', καρντιφ: 'Cardiff', μπριστολ: 'Bristol', ιρλανδι: 'Ireland', ερμουπολ: 'the main town of Syros', ανδρ: 'an island, Andros', μαντσεστερ: 'Manchester', σουνι: 'a cape in Attica', ναξ: 'an island, Naxos', αιγαι: 'the Aegean' };

/* the look-up as the learner meets it, without our list */
fs.writeFileSync(OUT, 'window.DESK_LOOKUP={"forms":{},"names":{},"add":[]};\n');
const LITE = require(R + 'tools/desk/lite-run'), D = LITE.make('el');
global.window = global; global.self = global;
const WORDS = require(R + 'ellinika/data/words.js'), VERBS = require(R + 'ellinika/data/verbs.js');
const ART = { m: 'ο ', f: 'η ', n: 'το ' };

(async () => {
  await D.lang.ready(); D.at(null);
  const cnt = new Map(), at = new Map(), mid = new Map(), midCap = new Map(), capForms = new Map();
  LITE.texts(D.chapters).forEach(({ t, c }) => {
    const re = /[\p{L}\p{M}]+/gu; let m;
    while ((m = re.exec(t))) {
      const w = m[0], k = w.toLowerCase().normalize('NFC'), first = !t.slice(0, m.index).trim() || /[.!?;:…«»"“”—–]\s*$/.test(t.slice(0, m.index)), cap = w !== k;
      cnt.set(k, (cnt.get(k) || 0) + 1); if (!at.has(k)) at.set(k, c);
      if (!first) { mid.set(k, (mid.get(k) || 0) + 1); if (cap) { midCap.set(k, (midCap.get(k) || 0) + 1); const f = capForms.get(k) || {}; f[w] = (f[w] || 0) + 1; capForms.set(k, f); } }
    }
  });
  const run = [...cnt.values()].reduce((a, b) => a + b, 0), miss = [];
  cnt.forEach((n, w) => { D.at(at.get(w)); if (!D.lang.cards(w).length) miss.push(w); });
  /* lemmas for the "a form of" rule: a noun or adjective stem and a plausible ending, or a verb stem (its last consonant may change: γράφω, έγραψα) */
  const lem = [];
  const NEND = /^(ο|οσ|ου|ουσ|ων|α|ασ|εσ|οι|ι|ια|ιου|ιων|η|ησ|εισ|ηδεσ|αδεσ|ε|οτερ(ο|οσ|η|α|εσ|οι|ου|ων|ησ|ουσ)?|ματα|ματοσ|ικ(ο|α|η|εσ|οσ|οι|ου))$/;
  WORDS.forEach(w => { if (/^[Α-Ωα-ωά-ώ]+$/.test(w.el) && !/^(part|prep|conj|art|pron|intj)$/.test(w.pos)) { const b = bare(w.el), s = b.replace(/(οσ|ησ|ασ|εσ|ουσ|ο|η|α|ι|ου|ισ|υσ|ωσ)$/, ''); if (s.length >= 5) lem.push({ x: (w.pos === 'noun' ? ART[w.g] || '' : '') + w.el, en: w.en, s, verb: false, r: w.r }); } });
  VERBS.forEach(v => { const b = bare(v.v), s0 = b.replace(/(ω|ομαι|ουμαι|αω|ιεμαι)$/, ''), s = s0.length > 6 ? s0.slice(0, -1) : s0; if (s.length >= 5) lem.push({ x: v.v, en: v.en, s, verb: true, r: v.r }); });
  /* the words the units list (and the glosses of their texts) are lemmas too, and what they put in brackets are forms of them */
  const exact = {};
  D.chapters.forEach(c => {
    const l = []; (c.lessons || []).forEach(x => l.push(...(x.words || []))); (c.story || []).concat(c.texts || [], c.hear || []).forEach(x => l.push(...(x.gloss || [])));
    l.forEach(w => {
      if (!w.x || !w.en || /[^\p{L}\p{M}\s,()'’\-/]/u.test(w.x)) return;
      const head = w.x.replace(/\s*\(.*?\)/g, '').trim(), card = [head, w.en.replace(/\s*\(never changes\)/, ''), '']; if (!head || head.split(/\s+/).length > 4) return;
      head.split(/,\s*/).forEach(h => { const b = bare(h.replace(/^(ο|η|το|οι|τα) /, '')); if (/\s/.test(b)) return; const v = /(ω|ομαι|ουμαι|αω|ιεμαι)$/.test(b), s0 = b.replace(/(ω|ομαι|ουμαι|αω|ιεμαι)$/, ''), s = v ? (s0.length > 6 ? s0.slice(0, -1) : s0) : b.replace(/(οσ|ησ|ασ|εσ|ουσ|ο|η|α|ι|ου|ισ|υσ|ωσ)$/, ''); if (s.length >= 5) lem.push({ x: card[0], en: card[1], s, verb: v, r: -1 }); });
      (w.x.match(/\(([^)]*)\)/g) || []).forEach(g => g.slice(1, -1).split(/,\s*/).forEach(f => { f = f.replace(/^(θα|οι|ο|η|το|τα|του|της|των|να) /, '').trim(); if (f && !/\s/.test(f)) exact[f.toLowerCase().normalize('NFC')] = card; }));
    });
  });
  const formOf = t => {
    const b = bare(t); let best = null;
    lem.forEach(l => { if (!b.startsWith(l.s)) return; const rest = b.slice(l.s.length); if (!(l.verb ? rest.length <= 7 : NEND.test(rest) || (l.s.length >= 6 && rest.length <= 4))) return; if (!best || l.s.length > best.s.length || (l.s.length === best.s.length && l.r < best.r)) best = l; });
    return best;
  };
  const forms = {}, names = {}, groups = {}; let nHand = 0, nForm = 0, left = [];
  const stem = k => { let b = bare(k); const e = /(οσ|ουσ|ου|ο|ησ|ασ|ισ|α|η|ι|ε|σ)$/; return b.length > 3 && e.test(b) ? b.replace(e, '') : b; };
  miss.sort().forEach(k => {
    if (HAND[k]) { forms[k] = HAND[k]; nHand++; return; }
    if (/^[a-z]+$/i.test(k) || k.length < 2) return;
    const mc = midCap.get(k) || 0, mm = mid.get(k) || 0;
    if (mc && mc / mm >= 0.8) { (groups[stem(k)] = groups[stem(k)] || []).push(k); return; }
    if (exact[k]) { forms[k] = [exact[k].concat('')]; forms[k][0][2] = 'a form of ' + exact[k][0].split(/,\s*/)[0]; nForm++; return; }
    const f = formOf(k); if (f) { forms[k] = [[f.x, f.en, 'a form of ' + f.x.replace(/^(ο|η|το) /, '')]]; nForm++; return; }
    left.push(k);
  });
  /* the card shows the commonest form of the name in the texts, whether or not that form was itself missing */
  const tot = k => Object.values(capForms.get(k) || {}).reduce((a, b) => a + b, 0), top = {};
  capForms.forEach((f, k) => { if (midCap.get(k) / mid.get(k) < 0.8) return; const s = stem(k); if (!top[s] || tot(k) > tot(top[s])) top[s] = k; });
  Object.keys(groups).forEach(s => {
    const head = top[s] || groups[s][0], disp = Object.keys(capForms.get(head)).sort((a, b) => capForms.get(head)[b] - capForms.get(head)[a])[0];
    groups[s].forEach(k => { names[k] = [disp, PLACES[s] ? PLACES[s] : 'a name in the course']; });
  });
  /* what is left is counted, not guessed */
  let none = 0; left.forEach(k => { none += cnt.get(k); });
  fs.writeFileSync(OUT, '/* GENERATED by tools/el/build-desk-pages.js from the phone app data and the units. Do not edit. */\nwindow.DESK_LOOKUP=' + JSON.stringify({ forms, names, add: [] }) + ';\n');
  console.log('el look-up: ' + nHand + ' function words, ' + Object.keys(names).length + ' name forms (' + Object.keys(groups).length + ' names), ' + nForm + ' forms of a word; ' + left.length + ' words (' + none + ' of ' + run + ' running words) left with no card');
  if (process.argv.includes('--left')) console.log(left.map(k => k + ':' + cnt.get(k)).join(' '));
})();
