/* What the banks must never say wrong again (panel round 1): the demonstrative agrees with the
 * noun, a wrong plural is never a real plural, a form is spelled as the next word needs it, and
 * the cue names what the sentence cannot. */
const fs = require('fs'), path = require('path');
module.exports = ({ AR, eq, ROOT }) => {
  const D = path.join(ROOT, 'arabiya', 'data'), S = AR.strip;
  global.window = { AR_BANK: [] };
  ['afal', 'jumu', 'damair', 'harakat', 'mutabaqa', 'jidhr'].forEach(k => { const f = path.join(D, `gaps-${k}.js`); delete require.cache[f]; require(f); });
  const all = window.AR_BANK, V = require(path.join(D, 'verbs.js')), W = require(path.join(D, 'words.js'));
  const OK = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'ar', 'src', 'plural-ok.json'), 'utf8'));
  const gender = {}; W.forEach(w => { if (w.pos === 'n' && !gender[w.ar]) gender[w.ar] = w.g; });
  const order = s => s.replace(/([ً-ِْ])ّ/g, 'ّ$1');
  let n = 0;
  // damair: هٰذَا for a masculine noun, هٰذِهِ for a feminine one; no vowel on a joining alif after it
  all.filter(x => x.t === 'poss').forEach(x => {
    n++;
    eq(x.q, (gender[x.n] === 'f' ? 'هٰذِهِ' : 'هٰذَا') + ' ___', 'poss demonstrative agrees with ' + x.n);
    eq(/^اِ/.test(x.a), false, 'poss: no vowel on a joining alif ' + x.a);
    eq(/أُ(نَا|هُ|هُمْ|هَا|كَ|كُمْ|كِ)$/.test(x.a) && /خَطَأ/.test(x.a), false, 'poss: hamza on wāw ' + x.a);
  });
  // the five nouns: أَخُوهُ, never أَخُهُ, in any bank, card or phrase; a plural English noun has "These are"; no country or direction is owned (panel round 3)
  all.forEach(x => [x.a].concat(x.o || [], x.q).forEach(z => eq(/(^| )(أَبُ|أَخُ)(كَ|كِ|هُ|هَا|نَا|كُم|هُم)/.test(String(z)), false, 'brother and father take a long ū: ' + z)));
  all.filter(x => x.t === 'poss').forEach(x => { eq(/^This is .*(toes|anas|nges|sers|thes|asses)\.$/.test(x.e), false, 'poss: These are ' + x.e); eq(/ (Syria|Lebanon|human being|north|south|east|west|cloud|imperative)$|their (wife|husband)$/.test(x.c), false, 'poss: nonsense ' + x.c); });
  // harakat: no option Arabic is never written with; kana: the future is no wrong option, and the cue names the tense (panel round 2)
  all.filter(x => x.k === 'harakat').forEach(x => x.o.forEach(o => eq(o !== x.a && /أّ?ِ|إّ?[َُ]|[ُِ]ّ?[اة]/.test(order(o)), false, 'harakat: impossible spelling ' + o)));
  all.filter(x => x.k === 'afal' && (x.t === 'kana' || x.t === 'mudari')).forEach(x => {
    eq(/ · (used to, was doing|present), /.test(x.c), true, x.t + ' cue names the tense: ' + x.c);
    if (x.t === 'kana') x.o.forEach(o => eq(/^سَ[أيتن]/.test(o) && x.o.some(z => 'سَ' + z === o), false, 'kana: a future that fits ' + x.q + ' ' + o));
  });
  // jumu: no wrong option is a real plural; the ending is spelled one way; no impossible spellings
  const jumu = all.filter(x => x.k === 'jumu');
  const atOk = new Set(OK.at.map(S));
  jumu.forEach(x => {
    const sing = S(x.q.split(' ')[0]);
    if (atOk.has(sing)) x.o.filter(o => o !== x.a).forEach(o => eq(/َات$/.test(order(o)) && S(o).replace(/ات$/, '').indexOf(sing.replace(/ة$/, '')) === 0, false, 'jumu: a real plural offered as wrong: ' + x.q + ' ' + o));
    const ends = x.o.filter(o => /ُونَ?$/.test(o)).map(o => /ُونَ$/.test(o));
    eq(new Set(ends).size <= 1, true, 'jumu: ـُونَ written two ways in one item ' + x.q);
    x.o.forEach(o => eq(/[َُِ]{2}|[اىآ]َات|[اىآ]ُون/.test(order(o)), false, 'jumu: impossible spelling ' + o));
    eq(x.o.filter(o => o === x.a).length, 1, 'jumu: answer once ' + x.q);
  });
  // collectives are not plurals of one thing
  jumu.forEach(x => { const s = S(x.q.split(' ')[0]); eq(/ة$/.test(s) && S(x.a) === s.replace(/ة$/, ''), false, 'jumu: a collective is not a plural ' + x.q); });
  // the same question never has two answers
  const byQ = new Map();
  all.forEach(x => { const k = x.k + '|' + x.q + '|' + x.c; if (byQ.has(k) && byQ.get(k).a !== x.a && !(x.i && byQ.get(k).i)) eq(x.q, null, 'same question and cue, two answers: ' + x.q); byQ.set(k, x); });
  // afal: a passive says its tense and an order says it is an order; silent endings meet the next word
  const afal = all.filter(x => x.k === 'afal');
  afal.forEach(x => {
    if (x.t === 'majhul') eq(/passive, (past|present),/.test(x.c), true, 'afal: passive cue names the tense ' + x.q);
    if (x.t === 'amr') eq(/order, /.test(x.c), true, 'afal: order cue ' + x.q);
    if (/___ (ال|ا(?=[ً-ْ]))/.test(x.q)) x.o.forEach(o => eq(/َتْ$/.test(o), false, 'afal: ـَتْ before the article ' + x.q + ' ' + o));
    x.o.forEach(o => eq(/هَذَا|هَذِهِ|ذَلِكَ/.test(x.q), false, 'afal: small alif of the demonstrative ' + x.q));
    x.o.forEach(o => eq(/تُم$/.test(o), false, 'afal: plural ending without its sukūn ' + o));
    eq(x.o.length, 4, 'afal: four options ' + x.q);
  });
  // verbs: doubled verbs, come, the plural past
  const vb = new Map(V.map(v => [v.v, v]));
  const dbl = V.filter(v => /[َّ]{2}$/.test(v.f.madi.huwa));
  dbl.forEach(v => { Object.keys(v.f.majzum || {}).forEach(p => { if (/^(ana|anta|huwa|hiya|nahnu)$/.test(p)) eq(/[ّ]/.test(v.f.majzum[p]), true, 'doubled verb jussive ' + v.v + ' ' + v.f.majzum[p]); }); });
  eq(order(vb.get('رَدَّ').f.majzum.huwa), order('يَرُدَّ'), 'jussive of رَدَّ');
  eq(order(vb.get('رَدَّ').f.amr.anta), order('رُدَّ'), 'order of رَدَّ');
  eq(vb.get('جَاءَ').f.amr.anta, 'تَعَالَ', 'come (to a man)');
  eq(vb.get('جَاءَ').f.amr.antum, 'تَعَالَوْا', 'come (all of you)');
  V.forEach(v => ['madi', 'madi_m'].forEach(t => { const f = (v.f[t] || {}).antum; if (f) eq(/تُ\u0651?مْ$|تّ\u064f?مْ$/.test(f), true, 'past ending ' + v.v + ' ' + f); }));
  // the article does not show a hamza on the desk: al-ab
  eq(AR.translit('الْأَب'), 'al-ab', 'al-ab');
  return `${n} possessives, ${jumu.length} plurals, ${afal.length} verb items held to the panel's rules`;
};
