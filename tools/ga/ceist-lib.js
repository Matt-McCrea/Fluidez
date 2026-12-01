/* ============================================================================
 * ceist-lib.js: the Ceisteanna tile (question words, time, days, dates, how
 * long). Used by build-gaps.js. An author writes the sentence and the value;
 * this file works out the Irish, the options and the English number.
 *
 * Topics and source shapes (tools/ga/src/ceist/*.json):
 *   qw    { qw, rest, e, w, no? }   "___ rest"; options are other question words
 *   cen   { q: "Cén ___ (noun) ...", base, e }        noun shape after cén
 *   cbri  { q: "... ___ (verb) ...", v, tense, p, rel, e }  rel dir | ind
 *   clog  { q: "... ___ ...", e: "... {t} ...", at: ["7:30", ...], bare? }
 *   la    { q, e: "... {d} ...", f: de | adv | art | aran | gach | seq, d: [0..6] }
 *   data  { q, e: "... {n} {m} ...", f: an | aran | de | mi, v: [...] }
 *   fad   { q, e: "... {n} ...", u: unit, n: [...] }
 * ========================================================================== */
'use strict';
module.exports = function (D) {
  const GA = D.GA, byV = D.byV, uniq = D.uniq, shuffleSeed = D.shuffleSeed, genderOf = D.genderOf;
  // the letter that cannot take the mutation, named, so a learner knows why nothing changed
  const none = (w, k) => (k === 'urú' ? GA.eclipse(w) : k === 'dt' ? GA.lenite(w, { noDental: true }) : GA.lenite(w)) !== w ? '' : GA.isVowel(w.charAt(0)) ? 'a vowel shows none' : w.charAt(0).toLowerCase() + (k === 'dt' && /^[dts]/i.test(w) ? ' takes none' : ' shows none');
  const capE = s => s.charAt(0).toUpperCase() + s.slice(1);
  function four(a, pool, seed, keep) {
    const p = uniq(pool).filter(x => x && x !== a);
    const head = p.slice(0, keep || 0), tail = shuffleSeed(p.slice(keep || 0), seed);
    return [a].concat(head, tail).slice(0, 4);
  }

  /* ---- question words ---- */
  const QW = ['cé', 'cad', 'cá', 'cathain', 'conas', 'cén fáth', 'cé mhéad', 'cé leis', 'cá fhad'];
  const SAME = { cad: ['céard'], cathain: ['cén uair'], 'cé mhéad': ['cá mhéad'] };
  function qw(it, why) {
    if (!it.qw || !it.rest) return why('needs qw and rest');
    const pool = (it.no || QW).filter(x => x !== it.qw);
    let x = (it.same === false ? [] : SAME[it.qw] || []).concat(it.x || []);
    if (it.qw === 'cad' && /^(a|atá) /.test(it.rest + ' ')) x.push('cad é');
    if (it.qw === 'cén fáth' && /^(a|ar|nach|nár) /.test(it.rest)) x.push('cad chuige', 'cad ina thaobh');
    const o = four(it.qw, pool, it.rest);
    if (o.length < 4) return why('options');
    return { q: '___ ' + it.rest, a: it.qw, x: uniq(x), o, e: it.e, w: it.w, t: 'qw' };
  }

  /* ---- cén + noun: the noun as after an ---- */
  function cen(it, why) {
    const g = genderOf(it.base);
    if (!g) return why('no single gender for ' + it.base);
    const v = GA.isVowel(it.base.charAt(0)), s = /^s[aeiouáéíóúlnr]/i.test(it.base);
    const a = g === 'm' ? (v ? GA.tPrefix(it.base) : it.base)
      : v || /^[dt]/i.test(it.base) ? it.base : s ? GA.tsPrefix(it.base) : /^s/i.test(it.base) ? it.base : GA.lenite(it.base);
    if (!new RegExp('cén ___ \\(' + it.base + '\\)', 'i').test(it.q)) return why('cue must be "cén ___ (' + it.base + ')"');
    const o = four(a, GA.shapes(it.base), it.q);
    if (o.length < 2) return why('only one shape');
    return { q: it.q, a, o, e: it.e, t: 'cen',
      w: 'Cén is cé + an. ' + capE(it.base) + ' is ' + (g === 'm' ? 'masculine: ' + (v ? 't- on the vowel: ' + a : 'no change: ' + a) : 'feminine: ' + (/^ts/.test(a) && s ? 't on the s: ' : a !== it.base ? 'séimhiú: ' : 'séimhiú, but ' + none(it.base, 'dt') + ': ') + a) + '.' };
  }

  /* ---- the verb after a question word ---- */
  const TEN = { lait: 'present', caite: 'past', fhaist: 'future', coinn: 'conditional', gnathlait: 'habitual present' };
  function cbri(it, why) {
    const verb = byV[it.v];
    if (!verb || !verb.f[it.tense]) return why('verb ' + it.v);
    const dir = GA.formAfter('a', verb, it.tense, it.p), ind = GA.formAfter('go', verb, it.tense, it.p);
    const a = it.rel === 'dir' ? dir : ind;
    if (!a) return why('no form');
    if (it.q.indexOf('___ (' + it.v + ')') === -1) return why('cue');
    const slot = verb.f[it.tense][it.p];
    if (slot[2]) return why('synthetic person');
    const before = it.q.slice(0, it.q.indexOf('___')).trim().split(' ').pop().toLowerCase();
    const reg = it.tense === 'caite' && !GA.NI_PAST[it.v];
    const want = it.rel === 'dir' ? 'a' : /^cá/i.test(before) ? (reg ? 'cár' : 'cá') : before === 'nach' || before === 'nár' ? (reg ? 'nár' : 'nach') : reg ? 'ar' : 'a';
    if (before !== want) return why(`before the gap is "${before}", want "${want}"`);
    // wrong options are real forms: an irregular verb's other forms, a regular one's other front letters
    const irr = /^(bí|déan|feic|faigh|téigh|abair|tar|tabhair|ith|beir|clois)$/.test(it.v);
    const f = (part, t2) => verb.f[t2] && verb.f[t2][it.p] && !verb.f[t2][it.p][2] ? GA.formAfter(part, verb, t2, it.p) : null;
    const near = irr ? [it.rel === 'dir' ? ind : dir, f('', it.tense), f('ní', it.tense)] : [it.rel === 'dir' ? ind : dir, f('', it.tense), slot[0], GA.lenite(slot[0]), GA.eclipse(slot[0])];
    const far = (it.tense === 'caite' ? ['lait', 'fhaist'] : it.tense === 'fhaist' ? ['caite', 'lait'] : ['caite', 'fhaist']).map(t2 => f(it.rel === 'dir' ? 'a' : 'go', t2) || f('', t2));
    // cén fáth, cén chaoi, cén áit with the direct form are in common use: never offered as wrong
    const spoken = it.rel === 'ind' && /cén (fáth|chaoi|áit|tslí|bealach)/i.test(it.q) ? dir : null;
    const p2 = uniq(near.concat(far, [f('go', 'coinn'), f('go', 'fhaist'), f('go', 'gnath')])).filter(z => z && z !== a && z !== spoken).slice(0, 3);
    const o = [a].concat(p2);
    if (o.length < 3) return why('options');
    const qwd = it.q.slice(0, it.q.indexOf('___')).trim().split(' ').slice(0, -1).join(' ') || '', root = slot[0], rg = it.tense === 'caite' && reg;
    const dep = it.rel !== 'dir' && ((it.tense === 'caite' && GA.NI_PAST[it.v]) || (it.v === 'bí' && it.tense === 'lait'));
    const lead = it.rel === 'dir' ? capE(qwd) + ' takes the direct a' : before === 'nach' || before === 'nár' ? 'Why not: ' + before : /^cá/.test(before) ? (before === 'cár' ? 'Where, in the past: cár' : 'Where: cá') : 'After ' + qwd.toLowerCase() + ' the indirect ' + before + (rg ? ' (past)' : '');
    const how = dep ? ', with the dependent form: ' + a : /^d'/.test(a) ? ", then d'" + (/^d'f/.test(a) ? ' and séimhiú on f: ' : ' before a vowel: ') + a : it.rel === 'dir' || rg ? (/^(dúirt|deir|rug|fuair)/.test(a) ? ', but abair, beir and faigh take no séimhiú here: ' + a : ' and séimhiú' + (a === root && none(root, 'len') ? ' (' + none(root, 'len') + ')' : '') + ': ' + a) : ' and urú' + (none(root, 'urú') ? ' (' + none(root, 'urú') + ')' : '') + ': ' + a;
    const why2 = lead + how + '.';
    return { q: it.q, a, o, e: it.e, t: 'cbri', w: why2, v: it.v };
  }

  /* ---- the clock ---- */
  const HR = ['', 'a haon', 'a dó', 'a trí', 'a ceathair', 'a cúig', 'a sé', 'a seacht', 'a hocht', 'a naoi', 'a deich', 'a haon déag', 'a dó dhéag'];
  const ATTR = ['', 'aon', 'dhá', 'trí', 'ceithre', 'cúig', 'sé', 'seacht', 'ocht', 'naoi', 'deich', 'aon déag', 'dhá dhéag'];
  const EN = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const MIN = { 5: 'cúig', 10: 'deich', 15: 'ceathrú', 20: 'fiche', 25: 'fiche cúig' };
  const MEN = { 5: 'five', 10: 'ten', 15: 'a quarter', 20: 'twenty', 25: 'twenty five' };
  const wrapH = h => (h + 11) % 12 + 1;
  function timeGa(h, m) {
    if (m === 0) return HR[h];
    if (m === 30) return 'leathuair tar éis ' + HR[h];
    return m < 30 ? MIN[m] + ' tar éis ' + HR[h] : MIN[60 - m] + ' chun ' + HR[wrapH(h + 1)];
  }
  function timeEn(h, m) {
    if (m === 0) return EN[h];
    if (m === 30) return 'half past ' + EN[h];
    return m < 30 ? MEN[m] + ' past ' + EN[h] : MEN[60 - m] + ' to ' + EN[wrapH(h + 1)];
  }
  function clog(it, why) {
    const m = /^(\d+):(\d\d)$/.exec(it.at), h = m && +m[1], mi = m && +m[2];
    if (!m || h < 1 || h > 12 || (mi % 5)) return why('time ' + it.at);
    const oc = / a chlog/.test(it.q);
    if (oc && mi) return why('a chlog with minutes');
    const a = timeGa(h, mi);
    let o, w, x = [];
    if (!mi) {
      o = four(a, [ATTR[h], HR[wrapH(h + 1)], HR[wrapH(h + 11)], HR[wrapH(h + 2)]], it.q + it.at, 1);
      w = 'The hour is a counting number, with a before it (h on a vowel): ' + a + ' a chlog.';
      if (!oc) x.push(a + ' a chlog');
    } else {
      const otherH = mi <= 30 ? HR[wrapH(h + 1)] : HR[h], own = mi <= 30 ? HR[h] : HR[wrapH(h + 1)];
      if (mi === 30) {
        o = four(a, ['leathuair tar éis ' + otherH, 'ceathrú tar éis ' + own, 'ceathrú chun ' + own], it.q + it.at);
        w = 'Half past is leathuair tar éis, with the hour just gone.';
        x = ['leathuair i ndiaidh ' + own, 'leath i ndiaidh ' + own, 'leath tar éis ' + own, 'leathuair th’éis ' + own];
        x.pop();
      } else {
        const past = mi < 30, mn = past ? MIN[mi] : MIN[60 - mi], otherM = mn === 'ceathrú' ? 'deich' : 'ceathrú';
        o = four(a, [mn + (past ? ' chun ' : ' tar éis ') + own, mn + (past ? ' tar éis ' : ' chun ') + otherH, otherM + (past ? ' tar éis ' : ' chun ') + own], it.q + it.at);
        w = past ? 'Past the hour is tar éis, with the hour gone by: ' + own + '.' : 'To the hour is chun, with the hour to come: ' + own + '.';
        x = past ? [mn + ' i ndiaidh ' + own] : [mn + ' go dtí ' + own];
        if (mn !== 'ceathrú' && mn !== 'fiche cúig') x.push(mn + ' nóiméad' + (past ? ' tar éis ' : ' chun ') + own);
      }
    }
    return { q: it.q.replace('___', '___ (' + it.at + ')'), a, o, x, e: it.e.replace('{t}', timeEn(h, mi)), w, t: 'clog' };
  }

  /* ---- the days. [noun, gender, genitive (checked against BuNaMo), English] ---- */
  const DAYS = [['Luan', 'm', 'Luain', 'Monday'], ['Máirt', 'f', 'Máirt', 'Tuesday'], ['Céadaoin', 'f', 'Céadaoin', 'Wednesday'],
    ['Déardaoin', 'm', 'Déardaoin', 'Thursday'], ['Aoine', 'f', 'Aoine', 'Friday'], ['Satharn', 'm', 'Sathairn', 'Saturday'], ['Domhnach', 'm', 'Domhnaigh', 'Sunday']];
  const deForm = i => GA.hPrefix(DAYS[i][2]);                                   // Dé Luain, Dé hAoine
  const adv = i => i === 3 ? 'Déardaoin' : 'Dé ' + deForm(i);
  const artDay = i => DAYS[i][1] === 'f' ? GA.lenite(DAYS[i][0]) : DAYS[i][0];  // an Mháirt, an Chéadaoin, an Aoine
  const artNp = i => 'an ' + artDay(i);
  const others = (i, f) => [1, 2, 3, 4, 5, 6].map(k => f((i + k) % 7));
  function la(it, why) {
    const i = it.d, D0 = DAYS[i];
    if (!D0) return why('day');
    const cue = s => it.q.replace('___', '___ (' + s + ')');
    const e = it.e.replace('{d}', D0[3]);
    if (it.f === 'de') {
      if (i === 3) return why('Déardaoin takes no Dé');
      const a = deForm(i), own = uniq([D0[0], GA.lenite(D0[0]), i === 4 ? GA.eclipse(D0[0]) : '']).filter(z => z && z !== a).slice(0, 2);
      return { q: cue(D0[3]), a, o: four(a, own.concat(others(i, deForm).filter((z, k) => (i + k + 1) % 7 !== 3)), it.q + i, own.length), e, w: 'Dé takes the genitive of the day' + (GA.isVowel(D0[2].charAt(0)) ? ', with h on the vowel' : '') + (D0[2] !== D0[0] ? ' (' + D0[0] + ', ' + D0[2] + ')' : '') + ': Dé ' + a + '.', t: 'la' };
    }
    if (it.f === 'adv') { const a = adv(i); return { q: cue('on ' + D0[3]), a, o: four(a, others(i, adv), it.q + i), e, w: 'On ' + D0[3] + ' is ' + a + ', with no word for on.', t: 'la' }; }
    if (it.f === 'seq') { const a = artNp(i); return { q: it.q, a, o: four(a, others(i, artNp), it.q + i), e: it.e, w: D0[3] + ' as a name takes an: ' + a + '.', t: 'la' }; }
    if (it.f === 'art') {
      const a = artDay(i), own = uniq([D0[0], GA.lenite(D0[0]), D0[2], GA.eclipse(D0[0])]).filter(z => z !== a);
      return { q: cue(D0[3]), a, o: four(a, own.slice(0, 2).concat(others(i, artDay)), it.q + i, Math.min(2, own.length)), e, w: 'After an, ' + D0[0] + ' is ' + (D0[1] === 'f' ? 'feminine' + (a === D0[0] ? ', but a vowel shows no séimhiú' : ', so séimhiú') : 'masculine, so no change') + ': an ' + a + '.', t: 'la' };
    }
    if (it.f === 'aran') {
      const a = /^[dt]/i.test(D0[0]) || GA.isVowel(D0[0].charAt(0)) ? D0[0] : GA.eclipse(D0[0]);
      const alt = GA.lenite(D0[0]);
      const own = uniq([D0[2], D0[0]]).filter(z => z !== a);
      const sp = /^[dt]/i.test(D0[0]) || alt === a || D0[0].charAt(0) === 'S' ? [] : [alt];
      return { q: cue(D0[3]), a, x: sp, o: four(a, own.concat(others(i, k => DAYS[k][0]).filter(z => z !== 'Céadaoin')), it.q + i, own.length), e, w: 'Ar an and the day: on ' + D0[3] + 's. ' + (GA.isEclipsed(a) ? 'Urú after ar an' : 'No urú after ar an on ' + (GA.isVowel(a.charAt(0)) ? 'a vowel' : /^[dt]/i.test(a) ? 'd or t' : a.charAt(0).toLowerCase())) + ': ar an ' + a + '.', t: 'la' };
    }
    if (it.f === 'gach') { const a = D0[0], own = uniq([D0[2], GA.lenite(D0[0]), GA.eclipse(D0[0])]).filter(z => z !== a); return { q: cue(D0[3]), a, o: four(a, own.slice(0, 2).concat(others(i, k => DAYS[k][0])), it.q + i, Math.min(2, own.length)), e, w: 'Gach changes nothing: gach ' + a + '.', t: 'la' }; }
    return why('f ' + it.f);
  }

  /* ---- the dates ---- */
  const MON = [null, ['Eanáir', 'Eanáir', 'January'], ['Feabhra', 'Feabhra', 'February'], ['Márta', 'an Mhárta', 'March'], ['Aibreán', 'Aibreáin', 'April'],
    ['Bealtaine', 'na Bealtaine', 'May'], ['Meitheamh', 'an Mheithimh', 'June'], ['Iúil', 'Iúil', 'July'], ['Lúnasa', 'Lúnasa', 'August'],
    ['Meán Fómhair', 'Mheán Fómhair', 'September'], ['Deireadh Fómhair', 'Dheireadh Fómhair', 'October'], ['Samhain', 'na Samhna', 'November'], ['Nollaig', 'na Nollag', 'December']];
  const ORD = [null, 'céad', 'dara', 'tríú', 'ceathrú', 'cúigiú', 'séú', 'seachtú', 'ochtú', 'naoú', 'deichiú'];
  const CARD = [null, 'aon', 'dhá', 'trí', 'ceithre', 'cúig', 'sé', 'seacht', 'ocht', 'naoi', 'deich'];
  const OEN = [null, 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  const nth = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
  function data(it, why) {
    if (it.f === 'an' || it.f === 'aran') {
      const n = it.v; if (!ORD[n]) return why('ordinal ' + n);
      const b = ORD[n], v = GA.isVowel(b.charAt(0));
      const anF = n === 1 ? 'chéad' : v ? GA.tPrefix(b) : b;
      const arF = /^[dt]/.test(b) || v ? b : GA.eclipse(b);
      const a = it.f === 'an' ? anF : arF;
      const pool = uniq([n === 1 ? b : '', v ? b : '', v ? GA.tPrefix(b) : '', CARD[n], HR[n]]).filter(z => z && z !== a);
      const more = [2, 3, 5].map(k => ORD[n + k] || ORD[n - k]).filter(z => z && !/^(céad|ochtú)$/.test(z));
      return { q: it.q.replace('___', '___ (' + nth(n) + ')'), a, x: it.f === 'aran' && GA.isEclipsed(arF) ? [GA.lenite(b)] : [], o: four(a, pool.slice(0, 3).concat(more), it.q + n, Math.min(3, pool.length)),
        e: it.e.replace('{n}', OEN[n]), w: it.f === 'an' ? (n === 1 ? 'After an, céad becomes chéad: an ' : v ? 'An puts t- on the vowel of an ordinal: an ' : 'An ordinal (not the plain number ' + CARD[n] + ') after an, unchanged: an ') + a + '.' : (GA.isEclipsed(arF) ? 'Ar an puts urú on the ordinal, c to gc: ' + b + ', ar an ' : 'After ar an ' + (v ? 'a vowel takes no urú' : /^[dt]/.test(b) ? 'd and t take no urú' : b.charAt(0) + ' shows no urú') + ': ar an ') + a + '.', t: 'data' };
    }
    const M = MON[it.v]; if (!M) return why('month');
    const e = it.e.replace('{m}', M[2]);
    if (it.f === 'de') {                       // "... lá ___ (de + April)" for every month
      const b = M[0], d = GA.isVowel(b.charAt(0)) ? "d'" + b : /^f/i.test(b) ? "d'" + GA.lenite(b) : 'de ' + GA.lenite(b);
      const pool = GA.isVowel(b.charAt(0)) ? ['de ' + b, 'de h' + b, 'le h' + b] : /^f/i.test(b) ? ['de ' + b, "d'" + b, 'le ' + b] : ['de ' + b, 'do ' + GA.lenite(b), 'le ' + b];
      return { q: it.q.replace('___', '___ (de + ' + b + ')'), a: d, o: four(d, pool, it.q + it.v), e, w: /^d'/.test(d) ? "De becomes d' before a vowel or fh: " + d + '.' : 'De (of) puts séimhiú on the month' + (GA.lenite(b) === b ? ' (' + none(b, 'len') + ')' : '') + ': ' + d + '.', t: 'data' };
    }
    if (it.f === 'mi') {
      const a = M[1], b = M[0], core = a.replace(/^(an|na) /, '');
      const pool = [b, 'na ' + core.replace(/^(.)h/, '$1'), 'an ' + core, core, GA.lenite(b)].filter(z => z !== a);
      // other spellings people write: accepted when typed, never a wrong option
      const also = { 3: ['Mhárta', 'Márta'], 4: ['an Aibreáin'], 5: ['Bealtaine'], 6: ['Mheithimh', 'Meithimh'], 9: ['an Mheán Fómhair', 'Meán Fómhair'], 10: ['an Dheireadh Fómhair', 'Deireadh Fómhair'] }[it.v] || [];
      const x = also, bad = [a].concat(also);
      const o = four(a, pool.filter(z => bad.indexOf(z) === -1).concat([MON[it.v % 12 + 1][1], MON[(it.v + 4) % 12 + 1][1]]), it.q + it.v, 2);
      return { q: it.q.replace('___', '___ (' + M[2] + ')'), a, x, o, e, w: 'The month after mí (the month of) is genitive' + (/^na /.test(a) ? ', feminine with na' : /^an /.test(a) ? ', masculine with an' : '') + (/^(Mheán|Dheireadh)/.test(a) ? ', with séimhiú after mí' : '') + ': mí ' + a + '.', t: 'data' };
    }
    return why('f ' + it.f);
  }

  /* ---- how long: numbers with units of time ---- */
  const UN = { bliain: ['bhliain', 'bliana', 'mbliana', 'bliain', 'year'], seachtain: ['sheachtain', 'seachtaine', 'seachtaine', 'seachtain', 'week'],
    uair: ['uair', 'huaire', 'n-uaire', 'uair', 'hour'], 'lá': ['lá', 'lá', 'lá', 'lá', 'day'], 'mí': ['mhí', 'mhí', 'mí', 'mí', 'month'], 'oíche': ['oíche', 'oíche', 'n-oíche', 'oíche', 'night'] };
  const TENS = { 20: ['fiche', 'twenty'], 30: ['tríocha', 'thirty'], 40: ['daichead', 'forty'], 50: ['caoga', 'fifty'] };
  const PERS = [null, 'duine', 'beirt', 'triúr', 'ceathrar', 'cúigear', 'seisear', 'seachtar', 'ochtar', 'naonúr', 'deichniúr'];
  function fad(it, why) {
    const u = UN[it.u], n = it.n;
    if (!u) return why('unit');
    const num = TENS[n] ? TENS[n][0] : CARD[n];
    if (!num || n < 2) return why('number');
    const clock = it.u === 'uair' && / an chloig/.test(it.q);    // sixty minutes: the plain form (Caighdeán 10.11.2), trí uair an chloig, ocht n-uair an chloig
    const noun = clock ? (n > 6 && n <= 10 ? 'n-uair' : 'uair') : n === 2 ? u[0] : n <= 6 ? u[1] : n <= 10 ? u[2] : u[3];
    const a = num + ' ' + noun;
    // never the plain regular pattern (trí bhliain, trí sheachtain, trí uair) as a wrong option: people write it
    const shapes = it.u === 'bliain' ? (n === 2 ? ['bliain', 'bhliana', 'bliana'] : n <= 10 ? ['bliain', 'bliana', 'bhliana', 'mbliana'] : ['bliana', 'mbliana', 'bhliana'])
      : it.u === 'seachtain' ? (n === 2 ? ['seachtain', 'seachtaine', 'tseachtain'] : ['tseachtain'])
      : clock ? ['n-uair', 'n-uaire', 't-uair', 'uaire'].filter(z => n <= 6 || n > 10 || z !== 'n-uaire').concat(n > 6 ? ['uair', 'huaire'] : [])
      : it.u === 'uair' ? (n === 2 || n > 10 ? ['huaire', 'n-uaire', 'uaire'] : ['huaire', 'n-uaire', 'uaire', 't-uaire'])
      : it.u === 'mí' ? [n <= 6 ? 'mí' : 'mhí'] : it.u === 'oíche' ? ['oíche', 'n-oíche', 'hoíche', 't-oíche'] : [];
    let pool = shapes.map(s => num + ' ' + s);
    if (n <= 10) { if (uniq(pool.filter(z => z !== a)).length < 3) pool.push(HR[n] + ' ' + noun, PERS[n] + ' ' + noun, ORD[n] + ' ' + noun); }
    const o2 = four(a, pool, it.q + n, 1);
    if (o2.length < 4) return why('options');
    const en = (TENS[n] ? TENS[n][1] : EN[n]);
    const rule = n > 10 ? capE(num) + ' leaves the noun singular and unchanged: ' + a + '.'
      : clock ? 'An hour by the clock (uair an chloig) is counted like any noun: ' + a + ' an chloig' + (n > 6 ? ', with urú.' : '.')
      : n === 2 ? 'Dhá puts séimhiú on the noun' + (none(it.u, 'len') ? ' (' + none(it.u, 'len') + ')' : '') + ', which stays singular: ' + a + '.'
      : /^(bliain|seachtain|uair)$/.test(it.u) ? capE(it.u) + ' has its own form after 3 to 10, ' + ({ bliain: 'bliana', seachtain: 'seachtaine', uair: 'uaire' })[it.u] + (n > 6 ? ', with urú' + (it.u === 'seachtain' ? ' (s shows none)' : '') : it.u === 'uair' ? ', with h' : ', no séimhiú') + ': ' + a + '.'
      : 'A plain number before the noun (' + num + ', not ' + HR[n] + '), with ' + (n <= 6 ? 'séimhiú' + (none(it.u, 'len') ? ' (' + none(it.u, 'len') + ')' : '') : 'urú' + (none(it.u, 'urú') ? ' (' + none(it.u, 'urú') + ')' : '')) + ': ' + a + '.';
    return { q: it.q.replace('___', '___ (' + n + ', ' + it.u + ')'), a, x: clock && n > 2 && n <= 10 ? [num + (n > 6 ? ' n-uaire' : ' huaire')] : [], o: o2, e: it.e.replace('{n}', en), w: rule, t: 'fad' };
  }

  const M = { qw, cen, cbri, clog, la, data, fad };
  function expand(it) {
    const key = it.t === 'clog' ? 'at' : it.t === 'la' ? 'd' : it.t === 'data' ? 'v' : it.t === 'fad' ? 'n' : null;
    if (!key || !Array.isArray(it[key])) return [it];
    return it[key].map(v => Object.assign({}, it, { [key]: v }));
  }
  function make(it, why) {
    if (!M[it.t]) return why('topic ' + it.t);
    const r = M[it.t](it, why);
    if (!r) return null;
    const n = D.words(r.q.replace(/\([^)]*\)/g, '')).length;
    if (n > 12) return why('q is ' + n + ' words');
    if (uniq(r.o).length !== r.o.length) return why('options repeat');
    if (r.x) { r.x = uniq(r.x).filter(z => r.o.indexOf(z) === -1); if (!r.x.length) r.x = undefined; }
    return Object.assign({ k: 'ceist', b: it.b }, r);
  }
  return { expand, make, DAYS, MON };
};
