/* Spanish look-up: the cards for one Spanish word, whatever form it is in. No prefix matching: a word is found
 * exactly, as a form of its verb, as a plural or feminine, or with its pronouns taken off.
 * Data: VERBS, VOCAB, WORD_RANK, DICT_EXTRA (already loaded) and desk/es/data/lookup.js (ES_LOOKUP), built by
 * tools/desk/build-lookup.js from tools/desk/src/es/lookup.json, the course's own glosses and the people list.
 * ESLookup.cards(token) -> [{x, en, info, verb?, tense?}]   ESLookup.phrase(words) -> the verb in he dicho, estoy comiendo, voy a ir, se lo he dado */
(function () {
  'use strict';
  var E = window.ENGINE, built = null;
  var PERS = { 'yo': 'I', 'tú': 'you (tú)', 'él/ella': 'he, she, you (usted)', nosotros: 'we', vosotros: 'you all (vosotros)', ellos: 'they, you all (ustedes)', usted: 'you (usted)', ustedes: 'you all (ustedes)' };
  var P6 = ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos'], P5 = ['tú', 'usted', 'nosotros', 'vosotros', 'ustedes'];
  var TN = { presente: 'present', preterito: 'past (preterite)', imperfecto: 'past, ongoing (imperfect)', futuro: 'future', condicional: 'conditional', presubj: 'present subjunctive', impsubj: 'past subjunctive', imperativo: 'command', gerundio: 'the "-ing" form', participio: 'the past participle' };
  var PERSON = /(dor|tor|sor|ero|ente|ante|efe|ario|ado|ino|ico|ecto|acho|ano|eno|ogo|igo|uelo|ijo|iño|ermano|rimo|ieto|ío|ivo|és|ol|án|ón)$/;
  var TENSES = ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'presubj', 'impsubj', 'imperativo'];
  function deacc(s) { return String(s).normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC'); }
  function bare(x) { return String(x).toLowerCase().replace(/^(el\/la|los\/las|el|la|los|las|un|una|unos|unas) /, '').replace(/[¿?¡!.…]/g, '').trim(); }
  function gender(x) { return /^(el\/la|los\/las) /.test(x) ? 'noun, masculine or feminine' : /^(el|un) /.test(x) ? 'masculine noun' : /^(la|una) /.test(x) ? 'feminine noun' : /^los /.test(x) ? 'masculine plural noun' : /^las /.test(x) ? 'feminine plural noun' : ''; }
  function own(o) { return Object.assign(Object.create(null), o || {}); }
  function build() {
    if (built) return built;
    var L = window.ES_LOOKUP || {}, b = { lex: Object.create(null), plain: Object.create(null), form: Object.create(null), verb: Object.create(null), rank: Object.create(null), hand: own(L.words), names: own(L.names), first: own(L.first) };
    var skip = own(); (L.drop || []).forEach(function (k) { skip[k] = 1; });
    var adj = own(); (window.VOCAB_ADJECTIVES || []).forEach(function (x) { adj[String(x).toLowerCase()] = 1; });
    var wr = window.WORD_RANK || {};
    (wr.verbs || []).forEach(function (v, i) { if (!(v.es in b.rank)) b.rank[v.es] = i; });
    function lex(x, en, info, r) {
      var isAdj = adj[String(x).toLowerCase()], k = bare(x); if (!k || !en || skip[x + '=' + en] || skip[x]) return;
      var e = { x: isAdj ? k : x, en: en, info: info != null ? info : isAdj ? 'adjective' : gender(x), r: r };
      var a = b.lex[k] = b.lex[k] || [];
      for (var i = 0; i < a.length; i++) { var same = a[i]; if (bare(same.x) === k && (gender(same.x) === gender(e.x) || !gender(same.x) || !gender(e.x)) && near(same.en, e.en)) { if (!gender(same.x) && gender(e.x) && !isAdj) { same.x = e.x; same.info = same.info || e.info; } return; } }
      a.push(e); var d = deacc(k); (b.plain[d] = b.plain[d] || []).push(k);
    }
    (L.add || []).forEach(function (w) { lex(w[0], w[1], w[2] || null, 0); });
    (wr.words || []).forEach(function (w) { if (w.es && w.en) lex(w.es, w.en, null, w.r || 9999); });
    (window.VOCAB || []).forEach(function (w) { if (w && w.es && w.en && bare(w.es).indexOf(' ') < 0) String(w.es).split(' / ').forEach(function (x) { lex(x, String(w.en).replace(/^the /, ''), null, 9000); }); });
    (window.DICT_EXTRA || []).forEach(function (w) { if (bare(w.x).indexOf(' ') < 0 && !/r(se)?$/.test(w.x)) lex(w.x, w.en, w.note || null, 9500); });
    (L.gloss || []).forEach(function (w) { lex(w[0], w[1], w[2] || null, 9800); });
    function form(f, inf, t, p) { if (!f || /[ ]/.test(f)) return; var a = b.form[f] = b.form[f] || []; if (!a.some(function (h) { return h.inf === inf && h.t === t && h.p === p; })) a.push({ inf: inf, t: t, p: p }); }
    var all = (window.VERBS || []).concat((L.verbs || []));
    all.forEach(function (v) {
      var base = v.inf.replace(/se$/, ''); b.verb[v.inf] = v; if (!(v.inf in b.rank)) b.rank[v.inf] = 5000;
      if (base !== v.inf && E.verbByInf(base)) return;   /* the plain verb carries the forms */
      function cj(t) { try { return E.conjugate(v, t) || []; } catch (e) { return []; } }
      TENSES.forEach(function (t) {
        var a = cj(t), P = t === 'imperativo' ? P5 : P6;
        a.forEach(function (f, i) { if (!f) return; f = String(f).replace(/^(me|te|se|nos|os) /, ''); form(f, v.inf, t, P[i]); if (t === 'impsubj') { var m = /^(.*)r(a|as|a|amos|ais|an)$/.exec(f); if (m) form(m[1] + 's' + m[2].replace('a', 'e').replace('ais', 'eis'), v.inf, t, P[i]); } });
      });
      form(base, v.inf, 'infinitivo', '');
      if (base !== v.inf) form(v.inf, v.inf, 'infinitivo', '');
      var vb = base === v.inf ? v : { inf: base, type: v.type, ger: v.ger, part: v.part, forms: v.forms, stem: v.stem, like: v.like };
      var g, pp; try { g = E.gerund(vb); } catch (e) { g = ''; } try { pp = E.participle(vb); } catch (e) { pp = ''; }
      form(String(g || '').replace(/se$/, ''), v.inf, 'gerundio', ''); form(pp, v.inf, 'participio', '');
      if (pp && /o$/.test(pp)) { var s = pp.slice(0, -1); form(s + 'a', v.inf, 'participio', 'f'); form(s + 'os', v.inf, 'participio', 'pl'); form(s + 'as', v.inf, 'participio', 'f pl'); }
    });
    form('hay', 'haber', 'presente', 'él/ella');
    return (built = b);
  }
  function near(a, b) { function h(s) { return String(s).toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,\/]/).map(function (t) { return t.trim().replace(/^(to|the|a|an) /, ''); }).filter(Boolean); } var x = h(a), y = h(b); return x.some(function (t) { return y.indexOf(t) >= 0; }); }

  /* ---- readings of a verb form ---- */
  function say(hits, f, cl) {
    var h = hits[0]; if (h.t === 'infinitivo') return '';
    var one = h.t === 'participio' || h.t === 'gerundio' ? TN[h.t] + (h.t === 'participio' && h.p ? ', ' + { f: 'feminine', pl: 'plural', 'f pl': 'feminine plural' }[h.p] : '') : TN[h.t] + ', ' + (PERS[h.p] || h.p);
    var rest = hits.slice(1).filter(function (x) { return x.t !== 'infinitivo'; }).map(function (x) { return (x.t === h.t ? '' : TN[x.t] + ', ') + (PERS[x.p] || x.p); });
    return '"' + f + '" is ' + one + (rest.length && h.t !== 'participio' ? ' (also ' + rest.slice(0, 2).join('; ') + ')' : '');
  }
  function verbCards(w, fixed) {
    var b = build(), by = own(), order = [];
    (b.form[w] || []).forEach(function (h) { if (!by[h.inf]) { by[h.inf] = []; order.push(h.inf); } by[h.inf].push(h); });
    order.sort(function (x, y) { return (b.rank[x] == null ? 5000 : b.rank[x]) - (b.rank[y] == null ? 5000 : b.rank[y]); });
    return order.map(function (inf) { var v = b.verb[inf], hs = by[inf]; return { x: inf, en: v.en, info: hs[0].t === 'infinitivo' ? (/se$/.test(inf) ? 'reflexive verb' : 'verb') : say(hs, fixed || w), verb: inf, tense: hs[0].t }; });
  }
  var CL = /(?:(me|te|se|nos|os)(lo|la|los|las|le|les|me|te|nos)?|(lo|la|los|las|le|les))$/;
  /* dámelo = da + me + lo, viéndolo, decírselo, vámonos, sentémonos */
  function cliticCards(w) {
    var b = build(), best = null;
    [2, 1].forEach(function (n) {
      if (best) return; var re = n === 2 ? /^(.+?)(me|te|se|nos|os)(lo|la|los|las|le|les|me|te|nos)$/ : /^(.+?)(me|te|se|nos|os|lo|la|los|las|le|les)$/, m = re.exec(w); if (!m) return;
      var host = m[1], cl = m.slice(2).filter(Boolean), tries = [host, deacc(host), accentLast(host)];
      if (/mo$/.test(host) && cl[0] === 'nos') tries.push(deacc(host) + 's', host + 's');
      if (cl[0] === 'os' && /[aeiáéí]$/.test(host)) tries.push(deacc(host) + 'd');
      tries = tries.filter(function (x, i) { return x && tries.indexOf(x) === i; });
      for (var i = 0; i < tries.length && !best; i++) {
        var fs = (b.form[tries[i]] || []).filter(function (h) { return h.t === 'infinitivo' || h.t === 'gerundio' || h.t === 'imperativo' || (h.t === 'presubj' && /^(usted|ustedes|nosotros)$/.test(h.p)); });
        if (!fs.length) continue;
        var cs = verbCards(tries[i]).filter(function (c) { return fs.some(function (h) { return h.inf === c.verb; }); });
        if (cs.length) best = cs.map(function (c) { var h = fs.filter(function (x) { return x.inf === c.verb; })[0], rx = cl.length === 1 && /^(me|te|se|nos)$/.test(cl[0]) && b.verb[c.verb + 'se'] && (h.t === 'infinitivo' || h.t === 'gerundio' || (cl[0] === 'te' && h.p === 'tú') || (cl[0] === 'se' && /^ustedes?$/.test(h.p)) || (cl[0] === 'nos' && h.p === 'nosotros')); return { x: rx ? c.verb + 'se' : c.x, en: rx ? b.verb[c.verb + 'se'].en : c.en, verb: rx ? c.verb + 'se' : c.verb, tense: c.tense === 'infinitivo' ? 'presente' : c.tense, info: '"' + w + '" is ' + tries[i] + ' + ' + cl.join(' + ') + (h.t === 'infinitivo' ? '' : h.t === 'gerundio' ? ' (the "-ing" form)' : ' (command, ' + (PERS[h.p] || h.p) + ')') }; });
      }
    });
    return best || [];
  }
  function accentLast(h) { h = deacc(h); return h; }

  /* ---- plurals, feminines and other endings ---- */
  function bases(w) {
    var out = [], d, how = '';
    function add(x, note) { if (x && x !== w && x.replace('~', '').length > 2) out.push([x, note]); }
    if (/ces$/.test(w)) add(w.slice(0, -3) + 'z', 'plural');
    if (/es$/.test(w)) { add(w.slice(0, -2), 'plural'); add('~' + w.slice(0, -2), 'plural'); }
    if (/s$/.test(w)) add(w.slice(0, -1), 'plural');
    if (/as$/.test(w)) add(w.slice(0, -2) + 'os', 'feminine');
    function fem(x, note) { if (!/a$/.test(x)) return; var s = x.slice(0, -1); add(s + 'o', note); if (/[aeiou]t$/.test(s) || /[lnrt]$/.test(s)) add(s + 'e', note); if (/[rnslz]$/.test(s)) { add(s, note); add('~' + s, note); } }
    fem(w, 'feminine'); if (/as$/.test(w)) fem(w.slice(0, -1), 'feminine plural');
    if (/ísim[oa]s?$/.test(w)) { d = w.replace(/ísim[oa]s?$/, ''); how = 'very: the -ísimo ending'; add(d + 'o', how); add(d, how); add(d + 'e', how); add('~' + d, how); add(d.replace(/qu$/, 'c') + 'o', how); add(d.replace(/gu$/, 'g') + 'o', how); }
    if (/mente$/.test(w)) { d = w.slice(0, -5); how = '-mente makes it "-ly"'; add(d.replace(/a$/, 'o'), how); add(d, how); }
    if (/(c?it)[oa]s?$/.test(w)) { how = 'a small or fond form, with -ito'; d = w.replace(/it[oa]s?$/, ''); [d, d.replace(/qu$/, 'c'), d.replace(/gu$/, 'g'), d.replace(/c$/, 'z'), d.replace(/ec$/, ''), d.replace(/c$/, ''), d.replace(/uel$/, 'ol')].forEach(function (s) { (/as?$/.test(w) ? ['a', 'e', '', 'o', 'as'] : ['o', 'e', '', 'a', 'os']).forEach(function (v) { add(s + v, how); }); add('~' + s, how); }); }
    return out;
  }
  function lexCards(w, note) {
    var b = build(); return (b.lex[w] || []).slice().sort(function (p, q) { return p.r - q.r; }).map(function (e) { return { x: e.x, en: e.en, info: [note, e.info].filter(Boolean).join('; ') }; });
  }
  function lexFor(k) { var b = build(), h = (b.hand[k] || []).filter(function (c) { return typeof c !== 'string' && bare(c[0]) === k; }); return h.length ? h.map(function (c) { return { x: c[0], en: c[1], info: gender(c[0]) }; }) : lexCards(k); }
  function baseCards(w, loose) {
    var b = build(), out = [], done = own();
    bases(w).some(function (p) {
      var keys = p[0][0] === '~' ? (b.plain[deacc(p[0].slice(1))] || []) : [p[0]];
      keys.forEach(function (k) { if (done[k]) return; done[k] = 1; lexFor(k).forEach(function (c) { if (/^feminine/.test(p[1]) && (/^(la|una) /.test(c.x) || (!loose && /^(el|un) /.test(c.x) && !PERSON.test(bare(c.x))))) return; if (/adverb/.test(c.info) && /^(plural|feminine)/.test(p[1])) return; c.info = ['"' + w + '": ' + p[1], c.info].filter(Boolean).join('; '); c.base = 1; out.push(c); }); });
      return out.length > 0;
    });
    return out;
  }
  function uniq(list) { var seen = own(); return list.filter(function (c) { var k = c.x + '|' + String(c.en).slice(0, 14); if (seen[k]) return false; seen[k] = 1; return true; }); }

  function cards(tok) {
    var raw = String(tok || '').replace(/[^\p{L}\p{M}]/gu, ''), w = raw.toLowerCase(), b = build(), out = []; if (!w) return [];
    var name = b.names[w], cap = raw !== w;
    if (b.hand[w]) b.hand[w].forEach(function (c) {
      if (typeof c !== 'string') { out.push({ x: c[0], en: c[1], info: c[2] || gender(c[0]) }); return; }
      var m = /^verb:(.+)$/.exec(c); if (m) out = out.concat(verbCards(w).filter(function (v) { return v.verb === m[1]; })); else if (c === 'verb') out = out.concat(verbCards(w)); else out = out.concat(lexCards(c));
    });
    else {
      var lx = lexCards(w), vb = verbCards(w), f = b.first[w];
      if (vb.length && lx.length) lx = lx.filter(function (c) { return !vb.some(function (v) { return v.x === c.x; }); });
      var inf = vb.filter(function (c) { return c.tense === 'infinitivo'; }), rest = vb.filter(function (c) { return inf.indexOf(c) < 0; });
      var bs = lx.length ? [] : baseCards(w), tu = /s$/.test(w) && rest.length && (b.form[w] || []).every(function (h) { return h.p === 'tú'; }), part = rest.length && rest.every(function (c) { return c.tense === 'participio'; });
      out = f === 'verb' ? inf.concat(rest, lx, bs) : f === 'word' || part || tu ? inf.concat(lx, bs, rest) : inf.concat(lx, rest, bs);
      if (f && f !== 'verb' && f !== 'word') out.sort(function (p, q) { return (bare(q.x) === f || q.x === f) - (bare(p.x) === f || p.x === f); });
      if (!out.length) out = cliticCards(w);
      if (!out.length) out = baseCards(w, true);
    }
    if (name && out.some(function (c) { return c.info === 'name'; })) { if (cap) out.sort(function (p, q) { return (q.info === 'name') - (p.info === 'name'); }); }
    else if (name) { var nc = { x: name[0], en: name[1], info: 'name' }; out = cap || !out.length || name[2] ? [nc].concat(out) : out.concat([nc]); }
    out = uniq(out);
    /* typed without its accent: the accented word, only when nothing is spelled this way */
    if (!out.length) { var alt = Object.keys(b.form).filter(function (k) { return k.length === w.length && deacc(k) === deacc(w); }).concat(b.plain[deacc(w)] || []); alt.filter(function (k, i) { return k !== w && alt.indexOf(k) === i; }).slice(0, 3).forEach(function (k) { out = out.concat(lexCards(k), verbCards(k)); }); out = uniq(out); }
    return out.slice(0, 5);
  }

  /* ---- more than one word: he dicho, hubieran dicho, estoy comiendo, voy a ir, se lo he dado, no me gusta ---- */
  var PERF = { presente: 'present perfect', imperfecto: 'past perfect', preterito: 'past anterior', futuro: 'future perfect', condicional: 'conditional perfect', presubj: 'present perfect subjunctive', impsubj: 'past perfect subjunctive', infinitivo: 'perfect infinitive', gerundio: 'perfect "-ing" form' };
  var SUBJ = /^(yo|tu|tú|el|él|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes|no|nunca|ya|que|si|todavia|todavía|siempre|tambien|también)$/, CLIT = /^(me|te|se|lo|la|los|las|le|les|nos|os)$/;
  var pf = null;
  function forms(w) {
    var b = build(); if (b.form[w]) return b.form[w];
    if (!pf) { pf = Object.create(null); Object.keys(b.form).forEach(function (k) { var d = deacc(k); if (d !== k) (pf[d] = pf[d] || []).push(k); }); }
    var out = []; (pf[deacc(w)] || []).forEach(function (k) { out = out.concat(b.form[k]); }); return out.length ? out : b.form[deacc(w)] || [];
  }
  function tail(words, ok) {   /* the last word as a verb form of the kinds in ok, with any pronouns taken off */
    var w = words[words.length - 1], hs = forms(w).filter(function (h) { return ok[h.t]; }); if (hs.length) return uniqInf(hs);
    return cliticCards(w).map(function (c) { return { inf: c.verb, t: c.tense }; });
  }
  function uniqInf(hs) { var b = build(), seen = own(); return hs.filter(function (h) { if (seen[h.inf]) return false; seen[h.inf] = 1; return true; }).sort(function (x, y) { return (b.rank[x.inf] == null ? 5000 : b.rank[x.inf]) - (b.rank[y.inf] == null ? 5000 : b.rank[y.inf]); }); }
  function phrase(q) {
    var b = build(), all = String(q || '').toLowerCase().replace(/[^\p{L}\p{M} ]/gu, ' ').trim().split(/\s+/), w = all.slice(), cl = []; if (!w[0]) return [];
    if (w.length === 1) return verbOnly(w[0], q);
    while (w.length > 1 && (SUBJ.test(w[0]) || CLIT.test(w[0]))) { if (CLIT.test(w[0])) cl.push(w[0]); w.shift(); }
    function out(list, info, aux) { return list.map(function (h) { var inf = h.inf, rx = b.verb[inf + 'se'] && refl(aux || h), c = { x: rx ? inf + 'se' : inf, verb: rx ? inf + 'se' : inf, en: b.verb[rx ? inf + 'se' : inf].en, info: '"' + q.trim() + '" is ' + info, form: q.trim(), tense: aux && aux.t }; return c; }).filter(function (c, i, a) { return a.every(function (x, j) { return j >= i || x.verb !== c.verb; }); }); }
    /* se lava, me levanto, se me cayó: the pronoun goes with the person, or se comes before another person's pronoun */
    function refl(h) { var ok = { me: /yo/, te: /tú/, se: /él|ello|uste/, nos: /nosotros/, os: /vosotros/ }; return !!cl.length && h && h.p != null && ok[cl[0]] && ok[cl[0]].test(h.p) && (cl.length === 1 || (cl[0] === 'se' && /^(me|te|le|nos|les|os)$/.test(cl[1]))); }
    if (w.length === 1) { var one = verbOnly(w[0], q), hx = forms(w[0]); return one.map(function (c) { c.form = q.trim(); var h = hx.filter(function (x) { return x.inf === c.verb; }); if (b.verb[c.verb + 'se'] && h.some(refl)) { c.verb += 'se'; c.x = c.verb; c.en = b.verb[c.verb].en; } return c; }); }
    var h0 = forms(w[0]).filter(function (h) { return h.t !== 'participio'; }), has = function (inf) { return h0.filter(function (h) { return h.inf === inf; })[0]; }, last = w[w.length - 1], per = function (h) { return h.p ? ', ' + (PERS[h.p] || h.p) : ''; }, r, a;
    if ((a = has('haber'))) {
      if (w.length >= 3 && w[1] === 'estado' && (r = tail(w, { gerundio: 1 })).length) return out(r, (PERF[a.t] || a.t) + ' with estar and the "-ing" form' + per(a), a);
      if (w[1] === 'que' && (r = tail(w, { infinitivo: 1 })).length) return out(r, 'the plain form after hay que (you have to)');
      if (w[1] === 'de' && (r = tail(w, { infinitivo: 1 })).length) return out(r, 'the plain form after haber de');
      if ((r = tail(w, { participio: 1 })).length && w.length <= 3) return out(r, (PERF[a.t] || a.t) + per(a), a);
    }
    var g = has('estar') || has('seguir') || has('ir') || has('andar') || has('llevar') || has('venir') || has('quedar') || has('continuar');
    if (g && w.length === 2 && (r = tail(w, { gerundio: 1 }).filter(function (h) { return h.t === 'gerundio'; })).length) return out(r, g.inf + ' (' + (TN[g.t] || g.t) + per(g) + ') with the "-ing" form');
    if ((a = has('ir')) && w[1] === 'a' && w.length === 3 && (r = tail(w, { infinitivo: 1 })).length) return out(r, 'ir a (' + (TN[a.t] || a.t) + per(a) + ') with the plain form, going to do');
    if (has('ser') && w.length === 2 && (r = tail(w, { participio: 1 })).length && forms(last).some(function (h) { return h.t === 'participio'; })) return out(r, 'the passive, with ser' + per(has('ser')));
    if (h0.length && (r = forms(last).filter(function (h) { return h.t === 'infinitivo'; })).length === 0) r = cliticCards(last).filter(function (c) { return /^"[^"]*" is \S+r \+/.test(c.info); }).map(function (c) { return { inf: c.verb, t: 'infinitivo' }; });
    if (h0.length && r && r.length && (w.length === 2 || (w.length === 3 && /^(a|de|que|en|por|con)$/.test(w[1])))) return out(uniqInf(r), 'the plain form after ' + uniqInf(h0)[0].inf + (w.length === 3 ? ' ' + w[1] : ''));
    if (w.length > 1) { var inf = b.verb[w.join(' ')]; if (inf) return out([{ inf: inf.inf }], 'a verb'); }
    return [];
  }
  function verbOnly(w, q) { var v = verbCards(w); if (!v.length) v = cliticCards(w); if (!v.length) { var hs = forms(w); v = uniqInf(hs).map(function (h) { return { x: h.inf, en: build().verb[h.inf].en, verb: h.inf, tense: h.t, info: '' }; }); } return v.map(function (c) { c.form = w; return c; }); }

  window.ESLookup = { phrase: phrase, cards: cards, build: build, verbCards: verbCards, cliticCards: cliticCards, deacc: deacc, bare: bare };
})();
