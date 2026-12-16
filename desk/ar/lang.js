/* DESK Arabic adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, P = [['ana', 'I'], ['nahnu', 'we'], ['anta', 'you (man)'], ['anti', 'you (woman)'], ['antum', 'you all (men)'], ['antunna', 'you all (women)'], ['antuma', 'you two'], ['huwa', 'he'], ['hiya', 'she'], ['hum', 'they (men)'], ['hunna', 'they (women)'], ['huma', 'they two (men)'], ['humaf', 'they two (women)']];
    function rows(t) { var o = f[t]; return o ? P.filter(function (p) { return o[p[0]]; }).map(function (p) { return [p[1], o[p[0]]]; }) : []; }
    return [{ id: 'madi', name: 'Past', te: 'الماضي', rows: rows('madi') }, { id: 'mudari', name: 'Present', te: 'المضارع', rows: rows('mudari') },
      { id: 'amr', name: 'Command', te: 'الأمر', rows: rows('amr') }, { id: 'mansub', name: 'After أَن and لَن (subjunctive)', te: 'المنصوب', rows: rows('mansub') }, { id: 'majzum', name: 'After لَم (jussive)', te: 'المجزوم', rows: rows('majzum') },
      { id: 'madi_m', name: 'Past, passive', te: 'الماضي المجهول', rows: rows('madi_m') }, { id: 'mudari_m', name: 'Present, passive', te: 'المضارع المجهول', rows: rows('mudari_m') },
      { id: 'part', name: 'Participles and verbal noun', te: 'المشتقات', rows: [['participle (active)', v.ap], ['participle (passive)', v.pp], ['verbal noun', v.ms]].filter(function (r) { return r[1]; }) },
      { id: 'nonfinite', name: 'Root', te: 'الجذر', ro: true, rows: [['root', v.root ? v.root.split('').join(' ') : '']].filter(function (r) { return r[1]; }) }];
  } },
  /* the participles and the verbal noun are looked up too: كَاتِب finds كَتَبَ */
  extra: function (idx, add) { idx.list.forEach(function (e) { var v = e.verb; if (v) ['ap', 'pp', 'ms'].forEach(function (k) { if (v[k]) add(v[k], { e: e, path: [k] }); }); }); },
  code: 'ar', latin: true, audioFile: 'audio.js', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-ar/', audioSuffix: '|msa', name: 'Arabic', bcp: 'ar', dir: 'rtl', app: 'arabiya', appName: 'Ṭalāqa', glob: 'AR', text: window.AR,
  accents: 'ء آ أ إ ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه ة و ؤ ي ئ ى ؟ ،'.split(' '), nearNote: 'Right, but look at the spelling',
  bare: function (s) { return window.AR.loose ? window.AR.loose(s) : window.AR.strip(s); },
  prefixes: function (k) { var out = []; [/^(?:و|ف)/, /^(?:ال)/, /^(?:وال|فال|بال|كال)/, /^(?:لل)/, /^(?:ب|ل|ك)/].forEach(function (r) { if (r.test(k) && k.replace(r, '').length > 1) out.push(k.replace(r, '')); }); [/(?:ي|ك|ه|ها|نا|كم|هم)$/].forEach(function (r) { if (r.test(k) && k.replace(r, '').length > 1) { out.push(k.replace(r, '')); out.push(k.replace(r, '') + 'ة'); if (/تي$|تك$|ته$|تها$|تنا$/.test(k)) out.push(k.replace(/ت(?:ي|ك|ه|ها|نا)$/, 'ة')); } }); return out; },
  path: function (p) { var t = { madi: 'past', mudari: 'present', mansub: 'after أن, لن, كي', majzum: 'after لم', amr: 'command', madi_m: 'past passive', mudari_m: 'present passive', ap: 'active participle', pp: 'passive participle', ms: 'verbal noun' }[p[0]] || '', per = { ana: 'I', anta: 'you (man)', anti: 'you (woman)', huwa: 'he', hiya: 'she', nahnu: 'we', antum: 'you all', hum: 'they' }[p[1]] || ''; return t + (per ? ', ' + per : ''); },
  info: function (h) { var w = h.e.word, v = h.e.verb; return w ? [w.root ? 'root ' + w.root.split('').join(' ') : '', w.pl ? 'plural ' + w.pl : ''].filter(Boolean).join(', ') : v ? 'verb, form ' + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][v.form] : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && typeof v.f[p[0]] === 'object' ? p[0] : 'mudari', f = v.f[t]; if (!f) return null; return { head: [{ madi: 'Past', mudari: 'Present', madi_m: 'Past, passive', mudari_m: 'Present, passive', amr: 'Command', mansub: 'After أَن and لَن', majzum: 'After لَم' }[t] || t, ''], rows: [['ana', 'I'], ['anta', 'you (man)'], ['anti', 'you (woman)'], ['huwa', 'he'], ['hiya', 'she'], ['nahnu', 'we'], ['antum', 'you all'], ['hum', 'they']].filter(function (x) { return f[x[0]]; }).map(function (x) { return [x[1], f[x[0]]]; }) }; } });
/* ---- Latin letters. The sounds typed plainly are right: no macrons, dots, ʿ or ʾ, with or without the last vowels of words
 * (khalf al-bayt, khalfa l-bayt), al- before a sun letter, ou oo o for u, ai ei for ay. The full spelling is then shown. ---- */
(function () {
  var AR = window.AR, SCRIPT = /[ؠ-يٱ]/, ONE = { 'ʿ': "", 'ʾ': "", 'ḥ': 'h', 'ṣ': 's', 'ḍ': '(?:d|dh)', 'ṭ': 't', 'ẓ': '(?:z|dh|d)', 'j': '(?:j|g|dj)', 'q': 'q', 'y': '(?:y|i)', 'w': '(?:w|u|ou)' };
  var VOW = { a: '[ae]', i: '[ie]', u: '(?:ou|oo|u|o)', 'ā': '(?:aa|a|e)', 'ī': '(?:ii|iyy|iy|ee|i|e|y)', 'ū': '(?:uu|ou|oo|u|o)', 'ē': '(?:ee|ei|ai|e|i|ay)', 'ō': '(?:oo|ou|o|u|aw)', e: '[eia]', o: '(?:o|u|ou)' };
  var DI = { kh: '(?:kh|5|x)', gh: 'gh', sh: '(?:sh|ch)', th: 'th', dh: '(?:dh|th)' }, KEEP = /^(anta|anti|huwa|hiya)$/;
  var NAMES = { 'birīṭāniyā': 'britain|britania|britanya', 'līdz': 'leeds', 'lundun': 'london', 'lundunu': 'london', 'lunduna': 'london' };
  function latinOnly(s) { return /[a-z]/i.test(String(s).normalize('NFD')) && !SCRIPT.test(s); }
  /* what was typed, only its letters: 3 and 2 are the catches, 7 and 5 the h and the kh of text messages */
  function typed(s) { return digits(String(s)).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, ''); }
  /* 9 and 6 are the ṣ and the ṭ, 2 and 3 the catches */
  function digits(s) { return s.replace(/7/g, 'h').replace(/5/g, 'kh').replace(/9/g, 's').replace(/6/g, 't').replace(/[23'’‘`´]/g, ''); }
  function low(s) { return String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}ʿʾ \-]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  /* one word of the full spelling as a pattern. o: {last: the last short vowel may go, hard: exact doubling} */
  function body(s) {
    var out = '', i = 0, c, d;
    while (i < s.length) {
      c = s[i]; d = s.slice(i, i + 2);
      if (/^(ay|aw)$/.test(d) && !/[aiuāīū]/.test(s[i + 2] || '')) { if (s[i + 2] === d[1]) { out += (d === 'ay' ? '(?:ayy|aiy|ay|ai|ei)' : '(?:aww|aw|au)'); i += 3; } else { out += d === 'ay' ? '(?:ay|ai|ei|ey|e)' : '(?:aw|au|ow|ou|o)'; i += 2; } continue; }
      if (/^iyy/.test(s.slice(i))) { out += '(?:iyy|iy|i|ey)'; i += 3; continue; }
      if (d === 'iy') { out += '(?:iy|ey|i|y)'; i += 2; continue; }
      if (d === 'uw') { out += '(?:uw|ow|ouw|u|o|w)'; i += 2; continue; }
      if (DI[d]) { if (s.slice(i + 2, i + 4) === d) { out += '(?:' + d + '|' + d[0] + d + ')?' + DI[d]; i += 4; } else { out += DI[d]; i += 2; } continue; }
      if (s.slice(i, i + 5) === 'jumuʿ') { out += '(?:j|g|dj)' + VOW.u + 'm' + VOW.u + '?'; i += 4; continue; }            // al-jumʿa is said too
      if (c === 'a' && s[i + 1] === 'ʾ') { out += '(?:aa?|e)'; i++; continue; }            // raʾs, also typed raas
      if (VOW[c]) { out += VOW[c]; i++; continue; }
      if (c === 'ʿ' || c === 'ʾ') { i++; if (s[i] === c) i++; continue; }
      if (/[\p{L}]/u.test(c)) { var r = ONE[c] != null ? ONE[c] : c; if (s[i + 1] === c) { out += r + r + '?'; i += 2; } else { out += r; i++; } continue; }
      i++;
    }
    return out;
  }
  /* how the Arabic word ends tells what may be left out: fem -a(tun) keeps its a, -un and -in and a short vowel may go, -an may be -a.
   * -at is the feminine before the word that owns it (sayyarat ahmad); at the end of the line it is the plural. own: no article, no word after */
  function ending(t, E, last, own) {
    if (KEEP.test(t) || t.replace(/[^\p{L}]/gu, '').length <= 2) return body(t);
    if (NAMES[t]) return '(?:' + body(t) + '|' + NAMES[t] + ')';
    var k = E[t] || E[plainT(t)] || '', m;
    if (k === 'fem') { m = /^(.*?a)(t[aiu]n?)?$/.exec(t); if (m) return body(m[1].slice(0, -1)) + '[ae](?:h' + (!last || own && m[2] && m[2].length === 2 ? '|t' : '') + (m[2] ? '|' + body(m[2]) : '') + ')?'; }
    if (k === 'un' && (m = /^(.{2,})[ui]n$/.exec(t))) return body(m[1]) + '(?:' + body(t.slice(-2)) + ')?';
    if (k === 'an' && (m = /^(.{2,})an$/.exec(t))) return body(m[1]) + '(?:[ae]n|aa?)';
    if (/[aiu]$/.test(t) && !/(?:ay|aw)$/.test(t)) return body(t.slice(0, -1)) + '(?:' + VOW[t.slice(-1)] + (/a$/.test(t) && !k ? 'h?' : '') + ')?';
    return body(t);
  }
  function word(tok, E, last) {
    var seg = tok.split('-'), out = '', i, s, n, end = seg[seg.length - 1];
    for (i = 0; i < seg.length - 1; i++) {
      s = seg[i]; n = seg[i + 1] || ''; var c = s.replace(/^[ai]/, '');
      if (c === 'l' || s === 'al' || s === 'il') out += '(?:[aeiu]?l)';
      else if (c && n.indexOf(c) === 0 && /^(?:sh|th|dh|[tdrzsṣḍṭẓnl])$/.test(c)) out += '(?:[aeiu]?(?:' + body(c) + '|l)' + (c === 'l' ? '' : '|[aeiu](?=' + body(c) + '))') + (c === 'l' ? ')' : '');
      else out += body(s);
    }
    /* a joining alif may be typed where it is not said: ma ismuka, thumma intaqala, ana alladhi */
    if (E['|' + end]) out += '[iueo]?'; else if (/^ll/.test(end)) out += '[ae]?';
    return out + ending(end, E, last, seg.length < 2 || !/^[aeiu]?(?:l|sh|th|dh|[tdrzsṣḍṭẓn])$/.test(seg[seg.length - 2]));
  }
  /* the spellings of an Arabic line: said with its stops, and word by word in full */
  function ends(x, E) {
    x.split(/[\s\/]+/).forEach(function (w) {
      w = w.replace(/[^ؠ-ٱ]/g, ''); if (!w) return; var full = low(AR.translit(w)), pause = low(AR.sentence(w)), k = /ة[ً-ْ]*$/.test(w) ? 'fem' : /[ٌٍ]ّ?$/.test(w) ? 'un' : /ًّ?[اى]?$/.test(w) ? 'an' : 'v';
      /* by the full spelling and by the plain one, so that a plain Latin answer key (jamila) keeps what its word may lose */
      [full, pause].forEach(function (f) { f = f.split(' ').pop().split('-').pop(); [f, plainT(f)].forEach(function (z) { if (k === 'fem' || !E[z]) E[z] = k; }); });
      var j = w.replace(/^[وف]َ/, '').replace(/^[بلك][َِ]/, ''); if (/^[اٱ](?!ل)/.test(j)) [AR.translit(j), AR.sentence(j)].forEach(function (f) { f = low(f); if (/^[aiu][^aiuāīū]/.test(f)) { E['|' + f.slice(1)] = 1; E[f.slice(1)] = E[f.slice(1)] || k; } });
    });
  }
  function forms(it) {
    var E = {}, out = [], A = [it.x].concat(it.alts || []).filter(Boolean);
    A.forEach(function (x) { if (SCRIPT.test(x)) ends(String(x), E); });
    [].concat(it.tr || []).forEach(function (t) { out.push({ s: t, x: it.x }); });
    A.forEach(function (x) {
      if (!SCRIPT.test(x)) { out.push({ s: x, x: it.x }); return; }
      if (!AR.hasMarks(x)) return; var flat = String(x).replace(/[.,;:!?()،؛؟…]/g, ' ').trim();
      out.push({ s: AR.sentence(x), x: x }); out.push({ s: AR.sentence(flat + ' يَا').replace(/ yā$/, ''), x: x }); out.push({ s: AR.sentence(flat), x: x });
    });
    out.forEach(function (f) { f.E = E; f.t = low(f.s).split(' ').filter(Boolean); f.re = f.t.map(function (t, i) { return word(t, E, i === f.t.length - 1); }); });
    return out.filter(function (f) { return f.t.length; });
  }
  var RX = Object.create(null);
  function rx(p) { return RX[p] || (RX[p] = new RegExp('^(?:' + p + ')$')); }
  function pre(p) { p = '>' + p; return RX[p] || (RX[p] = new RegExp('^(?:' + p.slice(1) + ')')); }
  function bones(w) { return typed(w).replace(/kh/g, 'K').replace(/gh/g, 'G').replace(/sh/g, 'S').replace(/th/g, 'T').replace(/dh/g, 'D').replace(/(?:ou|oo|ai|ei|ee|[aeiouy])+/g, '').replace(/(.)\1+/g, '$1').replace(/^l(?=.{2})/, ''); }
  function near(a, b) { if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 2; var i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ? 1 : 2; }
  function plainT(s) { return low(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʿʾ]/g, ''); }
  /* what is different, said of what was typed */
  function why(given, F, it) {
    var g = low(digits(String(given))).split(' ').filter(Boolean), J = typed(given), best = null, raw = String(given).trim().split(/\s+/).map(function (w) { return w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); }).filter(Boolean);
    F.forEach(function (f) {
      var k, m = null; for (k = f.re.length; k > 0; k--) { m = pre(f.re.slice(0, k).join('')).exec(J); if (m) { var at = m[0].length, n = 0, w = 0; while (w < g.length && n + typed(g[w]).length <= at) { n += typed(g[w]).length; w++; } if (n === at || w >= g.length) break; m = null; } }
      if (!k) w = 0; var hit = f.re.filter(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); }).length;
      if (!best || k > best.k || k === best.k && hit > best.hit) best = { f: f, k: k, w: w || 0, hit: hit };
    });
    if (!best) return '';
    var f = best.f, uw = g[best.w], mt = f.t[best.k], Q = function (i) { return raw.length === g.length ? raw[i] : g[i]; }, ord = 'Look at “' + Q(best.w) + '”: ';
    if (uw == null) return best.k ? 'Something is missing after “' + Q(g.length - 1) + '”.' : 'Something is missing at the start.';
    if (mt == null) return ord.slice(0, -1) + ' it is not needed.';
    if (f.t.length > 1 && f.re.every(function (r) { return g.some(function (x) { return rx(r).test(typed(x)); }); }) && g.length === f.t.length) return 'The words are right, but not in this order.';
    var ut = typed(uw), mp = plainT(mt).replace(/[^a-z]/g, ''), art = /^(?:[ai]?l|[ai]?(sh|th|dh|[tdrzsṣḍṭẓn])(?=-\1))-/, mb = mt.replace(art, ''), E = f.E || {};
    if (mb !== mt && rx(word(mb, E)).test(ut)) return 'The same word, with al- before it.';
    if (mb === mt && /^(?:al|el|il)/.test(ut) && rx(word(mt, E)).test(ut.slice(2)) || mb === mt && /^(?:al|el)$/.test(uw) && g[best.w + 1] && rx(word(mt, E)).test(typed(g[best.w + 1]))) return alNote(f.t[best.k - 1], f.t[best.k + 1], mp, it, 'l', /(?:un|in|an)$/.test(mt) || E[mt] === 'un' || E[mt] === 'an');
    if (/^an[td]?[ai]$|^[ae]nt$|^ent[aei]$|^inti$/.test(ut) && /^ant[ai]$/.test(mt)) return 'anta is to a man, anti is to a woman.';
    if (/^(?:huwa|hiya)$/.test(mt) && /^h[uoie]+[wy]?a?$/.test(ut)) return 'huwa is he, hiya is she.';
    if (/^hadh(?:a|ihi)$/.test(mp) && /^h[aei]*(?:dh|th|d|z)[aei]*(?:h[aei]*)?$/.test(ut)) return 'hādhā is this for a man or a masculine word, hādhihi for a woman or a feminine word.';
    if (/^laysat?$/.test(mp) && /^l[aei]+[iy]?s[aei]*t?$/.test(ut)) return 'laysa is for he or a masculine word, laysat for she or a feminine word.';
    if (/k[ai]$/.test(mp) && /k[aie]$/.test(ut) && mp.slice(-1) !== ut.slice(-1) && bones(ut) === bones(mp) && you(mp, it)) return ord + '-ka is to a man, -ki is to a woman.';
    if (/^h[aio]d/.test(ut) && /^hadh/.test(mp) && !/dh|th/.test(ut)) return ord + 'the sound is dh, as the th in this.';
    if (g.length < f.t.length) { var j; for (j = best.k + 1; j < f.t.length; j++) if (rx(f.re[j]).test(ut)) return best.k ? 'Something is missing after “' + Q(best.w - 1) + '”.' : 'Something is missing at the start.'; }
    var pg = /^[tyn]?/.exec(ut)[0], pm = /^[tyn]?/.exec(mp)[0], rg = ut.slice(pg.length), rm = mp.slice(pm.length);
    var same = g.length === f.t.length;
    if (same && pg !== pm && /^[aiu]/.test(rg) && /^[aiu]/.test(rm) && bones(rg).length > 1 && bones(rg) === bones(rm)) return ord + WHO;
    var fg = ut.replace(/(?:un|in|an|u|i)$/, ''), fm = same && !/an$/.test(mp) ? mp.replace(/(?:un|in|u|i)$/, '') : '';
    if (/k[ai]$/.test(ut) && /k[ai]$/.test(mp) && ut.slice(-1) !== mp.slice(-1) && bones(ut) === bones(mp) && it && it.whole) return ord + '-ka is to a man, -ki is to a woman.';
    if (fg.length > 3 && fm.length > 3 && !/k[ai]$/.test(ut + ' ' + mp) && !/k[ai] /.test(ut + ' ') && (fg === fm + 'a' || fg === fm + 'ah' || fg === fm + 'at')) return ord + 'the ending -a (ة) is for a woman or a feminine word. This one is masculine.';
    if (fg.length > 3 && fm.length > 3 && !/k[ai]$/.test(mp) && /a[ht]?$/.test(fm) && fg === fm.replace(/a[ht]?$/, '')) return ord + 'this one is feminine: it ends in -a (ة).';
    var a = bones(ut), b = bones(mb);
    if (a && a === b) return (g.length > 1 ? ord + 'the' : 'The') + ' letters are right. Check the vowels and the end.';
    if (a && near(a, b) < 2 && Math.max(a.length, b.length) > 2) return (g.length > 1 ? ord + 'check' : 'Check') + ' the spelling.';
    var com = kinds(uw).filter(function (k) { return kinds(mt).indexOf(k) >= 0; });
    if (com.length === 1) return (g.length < 2 ? 'Check' : ord + 'check') + AIM[com[0]] + '.';
    return g.length < 2 ? 'Another word is wanted.' : 'The model has another word where you wrote “' + Q(best.w) + '”.';
  }
  var WHO = 'the start of the verb says who does it: أَ (a-) is I, تَ (ta-) you or she, يَ (ya-) he, نَ (na-) we.';
  /* -ka and -ki are you only on a word that takes an ending, in a line about you: not hunāka, dhālika */
  var NOTYOU = /^(?:hunaka|hunalika|dhalika|tilka|ulaika|kadhalika|mubaraka|taraka)$/;
  function you(w, it) { return !NOTYOU.test(plainT(w).replace(/[^a-z]/g, '')) && (!it || !it.en || /\byou(?:r|rs|rself)?\b/i.test(it.en)); }
  /* al- where the word has none: after hādhā (this is a), on a word with an ending, on the first noun of a pair */
  function alNote(prev, next, mp, it, how, indef) {
    var A = how === 'l' ? 'al-' : 'الْ (al-)', P = function (w) { return plainT(w || '').replace(/[^a-z]/g, ''); };
    if (it && /\b(?:my|your|his|her|our|their)\b/i.test(it.en || '') && /(?:i|ka|ki|k|hu|ha|na|kum|hum)$/.test(mp)) return 'No ' + A + ' on a word with an ending (-ī, -ka, -nā): the ending already says whose it is.';
    if (next && !indef && !kinds(next).length || next && /^(?:[ai]?l|[ai]?(sh|th|dh|[tdrzsṣḍṭẓn])(?=-\1))-/.test(next)) return A + ' goes only on the last noun of the pair, never on the first.';
    if (prev && /^(?:hadha|hadhihi|dhalika|tilka)$/.test(P(prev))) return 'No ' + A + ' here. hādhā with ' + A + ' after it is “this …”; without it, “this is a …”.';
    return 'This word has no ' + A + ' here.';
  }
  /* ---- small words by kind: a hint names the kind where two differ ---- */
  var SMALL = {
    'a pronoun': 'أَنَا أَنْتَ أَنْتِ هُوَ هِيَ نَحْنُ أَنْتُمْ هُمْ',
    'a preposition': 'فِي مِنْ مِنَ إِلَى عَلَى مَعَ عَنْ عِنْدَ بَيْنَ أَمَامَ خَلْفَ تَحْتَ فَوْقَ بِجَانِبِ',
    'a question word': 'هَلْ مَاذَا أَيْنَ مَتَى كَيْفَ كَمْ لِمَاذَا',
    'this or that': 'هٰذَا هٰذِهِ ذٰلِكَ تِلْكَ هٰؤُلَاءِ', 'a negative': 'لَيْسَ لَيْسَتْ لَمْ لَنْ'
  }, AIM = { 'a pronoun': ' the pronoun', 'a preposition': ' the preposition', 'a question word': ' the question word', 'this or that': ' this or that', 'a negative': ' the word for not' }, KIND = null;
  function kinds(w) {
    if (!KIND) { KIND = { s: Object.create(null), l: [] }; Object.keys(SMALL).forEach(function (k) { SMALL[k].split(' ').forEach(function (x) { var b = AR.loose(x); (KIND.s[b] = KIND.s[b] || []).push(k); forms({ x: x }).forEach(function (f) { if (f.re.length === 1) KIND.l.push({ k: k, re: f.re[0] }); }); }); }); }
    if (SCRIPT.test(w)) return KIND.s[AR.loose(w)] || [];
    var t = typed(w), out = []; if (!t) return out;
    if (/[āīūḥṣḍṭẓʿʾ]/.test(w)) { var b = AR.loose(w); if (KIND.s[b]) return KIND.s[b]; }
    KIND.l.forEach(function (s) { if (out.indexOf(s.k) < 0 && rx(s.re).test(t)) out.push(s.k); }); return out;
  }
  function note(given, f, it) {
    var show = f.s.replace(/[.!]+$/, ''), J = low(given), sun = /(?:^| )[ai]?(sh|th|dh|[tdrzsṣḍṭẓn])-(?=\1)/.exec(f.s.toLowerCase());
    var m = f.t.filter(function (t) { return /k[ai]$/.test(t) && you(t, it) && typed(given).indexOf(plainT(t).replace(/[^a-z]/g, '')) < 0; })[0];
    var out = SCRIPT.test(f.x) ? 'Right. In Arabic letters: ' + String(f.x).replace(/[.!]+$/, '') + ' (' + show + ').' : 'Right. The full spelling: ' + show + '.';
    if (sun && /(?:^|[ -])[ae]l[- ]?(?:sh|th|dh|[tdrzsn])/.test(J)) out += ' The l of al- is said as the sun letter.';
    else if (m) out += ' The end shows who it is, -ka to a man and -ki to a woman.';
    return out;
  }
  /* ok: {ok, f}. it.tr (or a Latin model) says that Latin counts; a reply of a conversation has neither and always takes it */
  function allowed(it) { return !!(it.tr || !('tr' in it) || (it.alts || []).concat(it.x || []).some(function (a) { return a && latinOnly(a); })); }
  function match(given, it) { var J = typed(given), hit = null; forms(it).some(function (f) { if (J && rx(f.re.join('')).test(J)) { hit = f; return true; } return false; }); return hit; }
  function best(given, acc) {
    var out = null, hs = -1; (acc || []).forEach(function (x) { if (latinOnly(x)) return; if (out && out.m) return; if (match(given, { x: x })) { out = { x: x, m: 1 }; return; }
      var g = String(given).split(/\s+/).map(typed), F = forms({ x: x })[0]; if (!F) return; var h = F.re.filter(function (r) { return g.some(function (w) { return rx(r).test(w); }); }).length * 2 - F.re.length * 0.5; if (h > hs || !out) { hs = h; out = { x: x }; } });
    return out && out.x;
  }
  /* ---- the mistakes a lesson warns of ("lā hunā is wrong, say laysa hunā"): typed in either script, they get the lesson's own line ---- */
  function plainH(h) { return String(h).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function bareTok(w) { return String(w).replace(/[^ؠ-ٰٱ]/g, ''); }
  function specs(x) {
    if (SCRIPT.test(x)) return String(x).split(/[\s\/]+/).map(bareTok).filter(Boolean).map(function (w) { var F = forms({ x: w }); return { w: w, k: AR.loose(w), re: F.length ? '(?:' + F.map(function (f) { return f.re.join(''); }).join('|') + ')' : '(?!)' }; });
    return low(x).split(' ').filter(Boolean).map(function (w) { return { k: null, t: typed(w), re: word(w, {}, true) }; });
  }
  function watchLines(c) {
    var out = [], U = unitWords(c);
    (c.lessons || []).forEach(function (L) { (function walk(bs) { (bs || []).forEach(function (b) {
      if (b.tabs) b.tabs.forEach(function (t) { walk(t.blocks); });
      (b.items || []).concat(b.html || []).forEach(function (h) { if (typeof h === 'string') String(h).split(/<br\s*\/?>/i).forEach(function (seg) {
        var at = seg.search(/\b(?:is|are) wrong\b/); if (at < 0) return;
        var pre = seg.slice(0, at), cut = Math.max(pre.lastIndexOf(': '), pre.lastIndexOf('. ')), from = cut < 0 ? 0 : cut + 2, bad = [], good = [], bx = [], gx = [], m, re = /<([ib])>([\s\S]*?)<\/\1>/g;
        while ((m = re.exec(pre.slice(from)))) if (SCRIPT.test(m[2]) || /[āīūḥṣḍṭẓʿʾ-]/.test(m[2])) { bad.push(specs(m[2])); bx.push(plainH(m[2])); }
        var rest = seg.slice(at).split(/(?<=[.!?])\s+/), say = [], k;
        for (k = 0; k < rest.length; k++) { say.push(rest[k]); if (/<b>/.test(rest[k])) break; }
        say = say.join(' '); re = /<b>([\s\S]*?)<\/b>/g; while ((m = re.exec(say))) if (SCRIPT.test(m[1])) { good.push(specs(m[1])); gx.push(plainH(m[1])); }
        bad.forEach(function (B) { B.forEach(function (z) { var o = z.k && U[z.k]; if (o && Object.keys(o).some(function (w) { return w !== z.w; })) z.amb = 1; }); });
        if (bad.length) out.push({ bad: bad, good: good, bx: bx, gx: gx, say: plainH(seg.slice(from, at) + say) });
      }); });
    }); })(L.blocks); });
    return out;
  }
  var WOF = typeof WeakMap === 'function' ? new WeakMap() : null;
  function watches() { var c = Desk.currentChapter && Desk.currentChapter(); if (!c) return []; var w = WOF && WOF.get(c); if (!w) { w = watchLines(c); if (WOF) WOF.set(c, w); } return w; }
  function gtoks(s) { return SCRIPT.test(s) ? String(s).split(/[\s.,;:!?،؛؟«»"()…]+/).map(bareTok).filter(Boolean) : low(digits(String(s))).split(' ').filter(Boolean); }
  function has(t, s) { return SCRIPT.test(t) ? !!s.k && AR.loose(t) === s.k && (!s.amb || AR.hasMarks(t) && t.replace(/[^ؠ-ٰٱ]/g, '') === s.w) : rx(s.re).test(typed(t)); }
  /* the marked words of a unit by their bare letters: a mistake that is a right word without its marks */
  function unitWords(c) {
    var m = Object.create(null);
    (function walk(o) { if (!o) return; if (typeof o === 'string') { if (SCRIPT.test(o) && o.length < 600) String(o).replace(/<[^>]+>/g, ' ').split(/[\s.,;:!?،؛؟«»"()…\/]+/).forEach(function (w) { w = bareTok(w); if (w && AR.hasMarks(w)) (m[AR.loose(w)] = m[AR.loose(w)] || {})[w] = 1; }); return; } if (typeof o === 'object') Object.keys(o).forEach(function (k) { walk(o[k]); }); })(c.lessons && c.lessons.map(function (L) { return L.sets; }).concat(c.story || [], c.texts || [], c.dictation || [], c.translate || []));
    return m;
  }
  function like(t, s) { return has(t, s) || !SCRIPT.test(t) && !s.k && s.t.length > 3 && typed(t).slice(0, 3) === s.t.slice(0, 3) || SCRIPT.test(t) && !!s.k && s.k.length >= 3 && AR.loose(t).slice(0, 3) === s.k.slice(0, 3); }
  /* the words of a mistake one after the other in one clause of the text */
  function seq(text, B) { return String(text).split(/[.,;:!?،؛؟«»"()…]+/).some(function (c) { var g = gtoks(c), i; for (i = 0; i + B.length <= g.length; i++) if (B.every(function (s, j) { return has(g[i + j], s); })) return true; return false; }); }
  function watch(given, it) {
    var g = gtoks(given), W = watches(); if (!g.length || !W.length) return '';
    /* a reply of a conversation says more than the line: only the mistake itself, word for word, and not where a model has it */
    if (it.whole) { var hw = '', model = [it.x].concat(it.alts || []).filter(Boolean); W.forEach(function (w) { w.bad.forEach(function (B) { if (!hw && B.length > 1 && seq(given, B) && !model.some(function (x) { return seq(x, B); })) hw = w.say; }); }); return hw; }
    var ms = []; [it.x].concat(it.alts || []).filter(function (x) { return x && SCRIPT.test(x); }).forEach(function (x) { ms = ms.concat(specs(x)); });
    forms(it).forEach(function (f) { f.re.forEach(function (r) { ms.push({ k: null, re: r }); }); });
    var U = g.filter(function (t) { return !ms.some(function (s) { return has(t, s); }); }), hit = '', top = 0;
    function inModel(s) { return ms.some(function (m) { return s.k ? m.k === s.k : rx(m.re).test(s.t); }); }
    /* the line whose mistake is most fully in the answer */
    W.forEach(function (w) { w.bad.forEach(function (B) {
      var sc = B.filter(function (s) { return g.some(function (t) { return has(t, s); }); }).length / B.length; if (sc <= top) return;
      var gk = {}, gs = []; w.good.forEach(function (G) { G.forEach(function (s) { gk[s.k] = 1; gs.push(s); }); });
      function inGood(s) { return s.k ? !!gk[s.k] : gs.some(function (z) { return rx(z.re).test(s.t); }); }
      var D = B.filter(function (s) { return !inGood(s); }), O = B.filter(inGood);
      if (D.some(inModel)) return;
      if (!D.length) { var i, ok = false; for (i = 0; i + B.length <= g.length && !ok; i++) ok = B.every(function (s, j) { return has(g[i + j], s); }); if (ok) { hit = w.say; top = sc; } return; }
      if (!D.every(function (s) { return g.some(function (t) { return has(t, s); }); }) || !D.some(function (s) { return U.some(function (t) { return has(t, s); }); })) return;
      if (O.filter(function (s) { return g.some(function (t) { return like(t, s); }); }).length * 2 < O.length) return;
      hit = w.say; top = sc;
    }); });
    return hit;
  }
  /* ---- Arabic letters: الْ where the word has none, hādhā for hādhihi, laysa for laysat ---- */
  function scriptNote(given, it) {
    var g = gtoks(given), M = null, hs = -1;
    [it.x].concat(it.alts || []).filter(function (x) { return x && SCRIPT.test(x); }).forEach(function (x) { var t = String(x).split(/[\s.,;:!?،؛؟«»"()…]+/).map(bareTok).filter(Boolean), h = t.filter(function (w) { return g.some(function (z) { return AR.loose(z) === AR.loose(w); }); }).length; if (h > hs) { hs = h; M = t; } });
    if (!M || !g.length) return '';
    var m = M.map(function (w) { return AR.loose(w); }), lat = function (w) { return w ? low(AR.translit(w)) : ''; }, i, j, a;
    for (i = 0; i < g.length; i++) {
      a = AR.loose(g[i]); if (m.indexOf(a) >= 0) continue;
      if (/^ال/.test(a) && (j = m.indexOf(a.slice(2))) >= 0) return alNote(lat(M[j - 1]), lat(M[j + 1]), plainT(lat(M[j])).replace(/[^a-z]/g, ''), it, 's', /[ًٌٍ]ّ?[اى]?$/.test(M[j]));
      if ((j = m.indexOf('ال' + a)) >= 0) return 'Look at “' + g[i] + '”: the same word, with الْ (al-) before it.';
      if (g.length === M.length && /^[اأتين]/.test(a) && a.length > 3 && (j = m.map(function (w) { return w.slice(1); }).indexOf(a.slice(1))) >= 0 && /^[اأتين]/.test(m[j]) && m[j][0] !== a[0] && !(/^[اأ]/.test(a) && /^[اأ]/.test(m[j]))) return 'Look at “' + g[i] + '”: ' + WHO;
      if (/^(?:هذا|هذه)$/.test(a) && g[i + 1] && !/^(?:يا|هنا|هناك|في|من)$/.test(AR.loose(g[i + 1])) && m.indexOf(AR.loose(g[i + 1])) >= 0 && m.some(function (w) { return /^(?:هذا|هذه)$/.test(w); })) return 'hādhā (هٰذَا) is this for a man or a masculine word, hādhihi (هٰذِهِ) for a woman or a feminine word.';
      if (/^(?:ليس|ليست)$/.test(a) && m.some(function (w) { return /^(?:ليس|ليست)$/.test(w); })) return 'laysa (لَيْسَ) is for he or a masculine word, laysat (لَيْسَتْ) for she or a feminine word.';
    }
    return '';
  }
  Desk.lang.latin = { only: latinOnly, match: match, forms: forms, why: why, typed: typed, best: best, watch: watch, watchLines: watchLines };

  Desk.lang.grade = (function (grade) { return function (given, it) {
    if (!latinOnly(given)) return grade(given, it);
    if (!allowed(it)) return { ok: false, near: false, note: 'Type it in Arabic letters. The letters are under the box.' };
    var g = grade(given, it), f = match(given, it); if (f && g.ok && low(given) === low(f.s)) return { ok: true, near: false, note: '' };
    if (f) return { ok: true, near: true, note: note(given, f, it) };
    if (g.ok) return g;
    return { ok: false, near: false, note: why(given, forms(it), it) };
  }; })(Desk.lang.grade);
  /* مِنْ فَضْلِكِ to a man: the letters are the model's, the vowel written on -k says the other person */
  function kaki(given, it) {
    var g = String(given).split(/[\s.,;:!?،؛؟«»"()…]+/).filter(Boolean), hit = '', fine = false;
    [it.x].concat(it.alts || []).filter(function (x) { return x && SCRIPT.test(x); }).forEach(function (x) {
      var t = String(x).split(/[\s.,;:!?،؛؟«»"()…]+/).filter(Boolean), off = ''; if (t.length !== g.length || !t.every(function (w, i) { return AR.loose(w) === AR.loose(g[i]); })) return;
      t.forEach(function (w, i) { var a = /ك([َِ])ْ?$/.exec(g[i]), b = /ك([َِ])ْ?$/.exec(w); if (a && b && a[1] !== b[1] && !off) off = 'Look at “' + g[i] + '”: -ka (كَ) is to a man, -ki (كِ) is to a woman.'; });
      if (off) hit = hit || off; else fine = true;
    });
    return fine ? '' : hit;
  }
  /* a reply that is, word for word, a mistake the unit warns of gets its line, even where the loose match would take it: in Arabic letters
   * with the very marks of the mistake (بُعْتُ for بِعْتُ), in Latin letters as the mistake reads (kanu l-atfalu for kāna l-aṭfālu).
   * Not where the line's right form reads the same (lam yaqul), nor where a model has it */
  function mtoks(s) { return String(s).normalize('NFC').split(/[\s.,;:!?،؛؟«»"()…\/]+/).map(function (w) { return w.replace(/[^ؠ-ٰٱ]/g, '').replace(/[ـْ]/g, ''); }).filter(Boolean); }
  function ltoks(s) { return low(digits(String(s))).split(' ').map(typed).filter(Boolean); }
  function within(g, b) { var i; for (i = 0; i + b.length <= g.length; i++) if (b.every(function (t, j) { return g[i + j] === t; })) return true; return false; }
  function exact(given, it) {
    var W = watches(), lat = latinOnly(given); if (!W.length || !lat && !(SCRIPT.test(given) && AR.hasMarks(given))) return '';
    var g = lat ? ltoks(given) : mtoks(given), hit = ''; if (!g.length) return '';
    function ways(x) { return !SCRIPT.test(x) ? (lat ? [ltoks(x)] : []) : lat ? [ltoks(AR.sentence(x)), ltoks(AR.translit(x))] : AR.hasMarks(x) ? [mtoks(x)] : []; }
    var mk = [].concat.apply([], [it.x].concat(it.alts || []).filter(Boolean).map(ways)).concat(lat ? [].concat(it.tr || []).map(ltoks) : []);
    W.forEach(function (w) { if (hit) return; var gk = [].concat.apply([], w.gx.map(ways));
      w.bx.forEach(function (b) { ways(b).forEach(function (t) { if (hit || !t.length || gk.some(function (k) { return within(k, t); }) || !within(g, t) || mk.some(function (m) { return within(m, t); })) return; hit = w.say; }); });
    });
    return hit;
  }
  Desk.lang.grade = (function (grade) { return function (given, it) {
    var r = grade(given, it);
    if (r.ok && SCRIPT.test(given) && AR.hasMarks(given)) { var kk = kaki(given, it); if (kk) return { ok: false, near: false, note: kk }; }
    if (!/Arabic letters\./.test(r.note || '')) { var ex = exact(given, it); if (ex) return { ok: false, near: false, note: ex }; }
    if (r.ok || /Arabic letters\./.test(r.note || '')) return r;
    var w = watch(given, it); if (w) return { ok: false, near: false, note: w };
    if (SCRIPT.test(given) && !r.note) { var s = scriptNote(given, it); if (s) return { ok: false, near: false, note: s }; }
    return r;
  }; })(Desk.lang.grade);
  Desk.lang.smallKinds = function (w) { return SCRIPT.test(w) ? kinds(w) : []; }; Desk.lang.smallKind = function (w) { return Desk.lang.smallKinds(w)[0] || ''; };
  /* a conversation where you are a woman (panel r4): the models say anā with a word in ة (anā jadīda, anā muhandisa). The same word without ة,
     in either script, is a man's: refused, with the line of lesson 1.2. Desk/core/pages.js accepted() asks before anything else. */
  Desk.lang.selfCheck = function (given, acc) {
    var fem = [], masc = {};
    (acc || []).forEach(function (x) {
      if (!SCRIPT.test(x)) return; var w = String(x).split(/[\s.,;:!?،؛؟«»"()…]+/).filter(Boolean), ok = [];
      w.forEach(function (t, i) {
        var lo = AR.loose(t).replace(/^و(?=ا)/, ''); if (!/ة[ً-ْ]*$/.test(t)) { if (lo.length > 2) masc[lo] = 1; ok[i] = false; return; }
        ok[i] = i > 0 && (/^و?انا$/.test(AR.loose(w[i - 1])) || ok[i - 1]);
        if (ok[i]) fem.push(t.replace(/[^ؠ-ٰٱ]/g, ''));
      });
    });
    if (!fem.length) return '';
    var lat = latinOnly(given), gs = String(given).split(/[\s.,;:!?،؛؟«»"()…]+/).filter(Boolean), hit = null;
    fem.forEach(function (f) {
      if (hit) return; var m = f.replace(/ة[ً-ْ]*$/, '').replace(/[ً-ْ]+$/, ''), ml = AR.loose(m); if (masc[ml]) return;   /* the models have the man's word too */
      var full = low(AR.sentence(m)), re = rx(word(full, {}, true));
      if (gs.some(function (g) { return lat ? re.test(typed(g)) && !/(?:a|ah|at|e|eh)$/.test(typed(g)) : AR.loose(g).replace(/^[وف]/, '') === ml; })) hit = { m: m, f: f, ml: full, fl: low(AR.sentence(f)) };
    });
    if (!hit) return '';
    return 'You are a woman here, so ' + (lat ? hit.ml : hit.m + ' (' + hit.ml + ')') + ' is wrong. Words for people and adjectives add ة, said -a, for a woman: ' + (lat ? hit.fl : hit.f + ' (' + hit.fl + ')') + '.';
  };

  /* the sound of a line: from the data of the course (sound.js looks there first), the dialect lines by hand, the rest from its marks */
  Desk.lang.sound = function (x) {
    x = String(x).replace(/_{2,}/g, ' ').trim(); var S = window.AR_DESK_SOUNDS || {}, n = AR.normalize(x); if (S[n]) return S[n];
    if (/ـ/.test(x)) return '';
    var ws = n.split(' '); if (ws.some(function (w) { return SCRIPT.test(w) && w.length > 2 && !AR.hasMarks(w); })) return '';
    return AR.sentence(x);
  };
  Desk.lang.letters = /^a1-0[123]-3$/;
  Desk.lang.keySounds = { 'ء': 'ʾ', 'آ': 'ʾā', 'أ': 'ʾa', 'إ': 'ʾi', 'ا': 'ā', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': '-a', 'و': 'w ū', 'ؤ': 'ʾ', 'ي': 'y ī', 'ئ': 'ʾ', 'ى': '-ā' };
  Desk.lang.typeNote = 'Type Arabic letters or the Latin spelling. Lines, dots and the last vowels are never needed.';
  Desk.lang.typeNoteScript = 'Type in Arabic letters. Vowel marks are never needed.';

  /* the writing lists and the replies of a conversation: a word they ask for may stand in plain Latin */
  /* say: one of these phrases stands in it, in either script, with or without wa, fa, bi, li, al before it (li with al is lil-: للمبلغ has المبلغ*), a number with bi or li before it too; a word in ة with * takes its ت before an ending (رحلة* takes رحلتك). none: no phrase does (tools/lang-scenes) */
  var PART = "(?:w[aie]?|fa?)?(?:bi?|li?|ka|sa)?(?:[aeiu]?(?:l|sh|th|dh|[tdrzsn]))?";
  /* a number may be typed in either digits (٠٧٩ or 079); % is في المئة */
  function dg(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }); }
  function says(any, text) {
    var at = dg(AR.loose(String(text).replace(/[%٪]/g, ' المئة '))).replace(/[^ؠ-ٱa-z0-9 ]/gi, ' ').split(/\s+/).filter(Boolean), lt = low(String(text).replace(/[3'’‘`´]/g, '').replace(/7/g, 'h').replace(/5/g, 'kh')).split(' ').filter(Boolean).map(typed);
    return any.some(function (x) {
      if (x === '؟') return /[?؟]/.test(text);
      var a = dg(AR.loose(x)).split(/\s+/).filter(Boolean), short = a[0].replace('*', '').length < 3, i, n, fem = AR.strip(x).split(/\s+/).filter(Boolean).map(function (w) { return /ة\*$/.test(w); });
      function one(w, b, k) { var st = /\*$/.test(b); b = b.replace('*', ''); var m = k ? [w] : /^\d+$/.test(b) ? [w, w.replace(/^[وف]?[بلك]?/, '')] : short ? [w, w.replace(/^[وف]/, '')] : [w, w.replace(/^[وف]/, ''), w.replace(/^[وف]?[بلكس]/, ''), w.replace(/^[وف]?[بك]?ال/, ''), w.replace(/^[وف]?لل/, ''), w.replace(/^[وف]?لل/, 'ال')]; return m.some(function (v) { return v === b || st && (v.indexOf(b) === 0 || fem[k] && v.length > b.length && v.indexOf(b.slice(0, -1) + 'ت') === 0); }); }
      for (i = 0; i + a.length <= at.length; i++) if (a.every(function (b, k) { return one(at[i + k], b, k); })) return true;
      if (!lt.length) return false;
      return forms({ x: x.replace(/\*/g, '') }).some(function (f) {
        var p = f.re.map(function (r, k) { return (k ? '' : short ? '(?:w[aie]?|fa?)?' : PART) + r + (/\*$/.test(x.split(/\s+/)[k] || '') ? '[a-z]*' : k === f.re.length - 1 && f.t[k].length > 3 && !/[āīūēō]$/.test(f.t[k]) ? '(?:[ae]?t?[aiu]n?)?' : ''); }).join('');
        for (i = 0; i < lt.length; i++) for (n = 1; n <= f.t.length + 1 && i + n <= lt.length; n++) if (rx(p).test(lt.slice(i, i + n).join(''))) return true;
        return false;
      });
    });
  }
  if (Desk.check) Desk.check = (function (check) { return function (c, text) {
    if (c.type === 'say') return { pass: says(c.any, text), detail: '' }; if (c.type === 'none') return { pass: !says(c.any, text), detail: '' };
    var r = check(c, text); if (r.pass || !/[a-z]/i.test(text) || !(c.any || c.all)) return r;
    var ws = low(String(text).replace(/[3'’‘`´]/g, '').replace(/7/g, 'h').replace(/5/g, 'kh')).split(' ').filter(Boolean).map(typed);
    function has(w) { return forms({ x: w }).some(function (f) { var p = f.re.join('') + (f.t.length === 1 && f.t[0].length > 2 ? '(?:[uai]?(?:na|ka|ki|hu|ha|k)|i|ii|y|ya|uh)?' : ''), i, n;   /* one word may carry its ending of my, your, his (baiti, panel r4 m6) */ for (i = 0; i < ws.length; i++) for (n = 1; n <= f.t.length + 1 && i + n <= ws.length; n++) if (rx(p).test(ws.slice(i, i + n).join(''))) return true; return false; }); }
    if (c.type === 'contains' && c.any && c.any.some(has) || c.type === 'containsAll' && c.all && c.all.every(function (w) { return check({ type: 'contains', any: [w] }, text).pass || has(w); })) return { pass: true, detail: '' };
    return r;
  }; })(Desk.check);

  /* a word looked up by its sound: marhaba, shukran */
  Desk.lang.lookup = (function (look) { return function (q, opt) {
    return Promise.resolve(look(q, opt)).then(function (out) {
      if (!latinOnly(q) || String(q).trim().length < 3) return out; out = out || [];
      var S = (window.DESK_SEARCH || {}).words || [], J = typed(q), add = [];
      S.some(function (w) { if (SCRIPT.test(w[0]) && w[0].length < 30 && AR.hasMarks(w[0]) && !out.concat(add).some(function (o) { return o.x === w[0]; }) && w[0].split(/ \/ /).some(function (p) { return match(q, { x: p }); })) add.push({ x: w[0], en: w[1], info: 'From the course' }); return add.length > 3; });
      return add.concat(out);
    });
  }; })(Desk.lang.lookup);
})();
/* Most people type without hamza and with ه for ة: the writing lists, the replies of a scene and the
 * word by word comparison take that too. Only the typed exercises still name the slip.
 * In Latin: no marks over or under letters, o and ou are u, ai is ay. */
Desk.lang.fold = (function (fold) { return function (s) {
  s = fold(s); if (/[ؠ-ي]/.test(s)) return window.AR.loose(s);
  return s.normalize('NFD').replace(/[̀-ͯʿʾ'`]/g, '').replace(/ou|oo|o/g, 'u').replace(/ee/g, 'i').replace(/ai|ei/g, 'ay');
}; })(Desk.lang.fold);
/* a question is one with its mark, or with a question word */
Desk.lang.check = function (c, text) {
  if (c.type !== 'question') return { pass: true, detail: '' };
  var t = ' ' + Desk.lang.fold(text) + ' ';
  return { pass: /[?؟]/.test(text) || / (و?(هل|بكم|كم|اين|متي|كيف|لماذا|ماذا)|hali?|bi-?kami?|kami?|ayna|mat[aā]|kayfa|lim[aā]dh[aā]|m[aā]dh[aā]) /.test(t), detail: '' };
};
/* Vowel marks in what is read, by band (docs/arabic/PLAN.md). The data keeps every mark; the desk strips them at display.
   A2 and below: full. B1: helping (shadda only) except the words of this unit's and the last unit's word lists (chapter keepMarks, matched bare, with the usual
   prefixes and pronoun endings off) and the text's own keep list. B2: bare. Lessons, tables, word lists, dictation, questions and tests are never faded.
   A switch on the page shows every mark, a tap shows one word's. */
Desk.lang.fadeLabel = 'Show vowel marks';
Desk.lang.fade = function (c, it, part) {
  var AR = window.AR; if (!/^(story|texts|hear)$/.test(part) || !c || !AR) return null;
  if (c.band === 'B2' || c.band === 'C1') return function (w) { return AR.fade(w, 'bare'); };
  if (c.band !== 'B1') return null;
  var keep = {}; (c.keepMarks || []).concat(((it && it.keep) || []).map(function (w) { return AR.loose(w); })).forEach(function (k) { keep[k] = 1; });
  function kept(w) {
    var l = AR.loose(w).replace(/^([وف]?)لل/, '$1لال'), P = ['', 'و', 'ف'], Q = ['', 'ب', 'ل', 'ك', 'س'], S = ['', 'ه', 'ها', 'هم', 'هن', 'هما', 'ك', 'كم', 'كن', 'ني', 'نا', 'ي'], i, j, k, d, base, rest;
    for (i = 0; i < P.length; i++) for (j = 0; j < Q.length; j++) for (d = 0; d < 2; d++) {
      if (l.indexOf(P[i] + Q[j] + (d ? 'ال' : '')) !== 0) continue; base = l.slice((P[i] + Q[j] + (d ? 'ال' : '')).length);
      for (k = 0; k < S.length; k++) { if (S[k] && (base.length - S[k].length < 2 || base.slice(-S[k].length) !== S[k])) continue; rest = S[k] ? base.slice(0, -S[k].length) : base; if (rest.length > 1 && (keep[rest] || (S[k] && rest.slice(-1) === 'ت' && keep[rest.slice(0, -1) + 'ه']))) return true; }
    }
    return false;
  }
  return function (w) { return kept(w) ? w : AR.fade(w, 'help'); };
};
