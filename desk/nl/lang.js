/* DESK Dutch adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, ott = f.ott || {}, ovt = f.ovt || {}, z = v.aux === 'z', both = v.aux === 'hz', sep = v.sep || '';
    var P = [['ik', 'ik'], ['jij', 'jij'], ['u', 'u'], ['hij / zij / het', 'hij'], ['wij', 'wij'], ['jullie', 'jullie'], ['zij (plural)', 'zij']];
    var AZ = ['ben', 'bent', 'bent', 'is', 'zijn', 'zijn', 'zijn'];
    var A = z ? AZ : ['heb', 'hebt', 'heeft', 'heeft', 'hebben', 'hebben', 'hebben'];
    /* a separable verb splits in a main clause: belt op, belde op; mid is put after the verb part (belt u op) */
    function sp(w, mid) { if (!sep || !w) return mid && w ? w + ' ' + mid : w; if (w.indexOf(sep) === 0 && w.length > sep.length) return w.slice(sep.length) + (mid ? ' ' + mid : '') + ' ' + sep; return mid ? w + ' ' + mid : w; }
    var modal = /^(mogen|kunnen|moeten|willen|zullen)$/.test(v.v || '');
    /* verbs said only of a thing: het and zij, and no command */
    var thing = /^(gebeuren|lukken|schelen|blijken|kosten|duren|klinken|betekenen)$/.test(v.v || ''), noCommand = modal || thing || /^(heten|hoeven|lijken|hebben|weten)$/.test(v.v || '');
    var rf = /^(gedragen|herinneren)$/.test(v.v || ''), RP = { ik: 'me', jij: 'je', u: 'zich', hij: 'zich', wij: 'ons', jullie: 'je', zij: 'zich' };
    /* the second form people also use, printed X (or Y): ik houd (or hou), jij kunt (or kan), u heeft (or hebt) */
    function dropD(w) { return /(houd|rijd|snijd)$/.test(w) ? w.slice(0, -1) : ''; }
    function presTwo(k, w) {
      if (k === 'ik') return dropD(w);
      if (k === 'jij' || k === 'u') { if (/^(kunnen|willen|zullen)$/.test(v.v)) return ott.hij; if (k === 'u' && v.v === 'hebben') return 'hebt'; }
      return '';
    }
    function cell(k, w, w2, tail) { function one(x) { return sp(x, rf ? RP[k] : '') + (tail || ''); } return one(w) + (w2 && w2 !== w ? ' (or ' + one(w2) + ')' : ''); }
    var ROWS = thing ? [['het', 'hij'], ['zij (plural)', 'zij']] : P;
    var imp = f.imp && !noCommand ? [['jij', (function () { var d = dropD(f.imp), m = rf ? 'je' : ''; return sp(f.imp, m) + '!' + (d ? ' (or ' + sp(d, m) + '!)' : ''); })()], ['u', (v.v === 'zijn' ? 'weest u' : sp(ott.u || f.imp, rf ? 'u zich' : 'u')) + '!'], ['let’s (wij)', 'laten we ' + (rf ? 'ons ' : '') + (f.inf || v.v) + '!']].filter(function (r) { return !(r[0] === 'let’s (wij)' && /^(worden|zijn)$/.test(v.v)); }) : [];
    var SG2 = { willen: 'wou', verraden: 'verraadde', jagen: 'jaagde' }, PL2 = { verraden: 'verraadden', jagen: 'jaagden' }, SG = { ik: 1, jij: 1, u: 1, hij: 1 };
    var IX = ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'];
    var vd = f.vd && f.vd !== '-' ? f.vd : '', inf = f.inf || v.v, pr = function (k) { return rf ? RP[k] + ' ' : ''; };
    var ZUL = ['zal', 'zult', 'zult', 'zal', 'zullen', 'zullen', 'zullen'], ZOU = ['zou', 'zou', 'zou', 'zou', 'zouden', 'zouden', 'zouden'];
    var WORD = ['word', 'wordt', 'wordt', 'wordt', 'worden', 'worden', 'worden'], WERD = ['werd', 'werd', 'werd', 'werd', 'werden', 'werden', 'werden'];
    var WAS = ['was', 'was', 'was', 'was', 'waren', 'waren', 'waren'], HAD = ['had', 'had', 'had', 'had', 'hadden', 'hadden', 'hadden'], HAB = z ? 'zijn' : 'hebben';
    /* one row per person; fn(person key, index) gives the form, alt the second spelling printed (or ...) */
    function rowsOf(fn, alt) { return ROWS.map(function (p) { var i = IX.indexOf(p[1]), a = alt ? alt(p[1], i) : ''; return [p[0], fn(p[1], i) + (a ? ' (or ' + a + ')' : '')]; }); }
    var out = [{ id: 'ott', name: 'Present', te: 'onvoltooid tegenwoordige tijd', rows: ROWS.map(function (p) { return [p[0], cell(p[1], ott[p[1]], presTwo(p[1], ott[p[1]]))]; }) },
      { id: 'ovt', name: 'Simple past', te: 'onvoltooid verleden tijd', rows: ovt.sg ? ROWS.map(function (p) { var sg = SG[p[1]]; return [p[0], cell(p[1], sg ? ovt.sg : ovt.pl || ovt.sg, (sg ? SG2 : PL2)[v.v])]; }) : [] },
      { id: 'vtt', name: 'Perfect (did, have done)', te: 'voltooid tegenwoordige tijd', rows: vd ? ROWS.map(function (p) { var i = IX.indexOf(p[1]), also = []; if (p[1] === 'u' && !z) also.push('hebt'); if (both) also.push(AZ[i]); return [p[0], A[i] + ' ' + (rf ? RP[p[1]] + ' ' : '') + f.vd + (also.length ? ' (or ' + also.join(', ') + ')' : '')]; }) : [] },
      { id: 'vvt', name: 'Past perfect (had done)', te: 'voltooid verleden tijd', rows: vd ? rowsOf(function (k, i) { return (z ? WAS : HAD)[i] + ' ' + pr(k) + vd; }, both ? function (k, i) { return WAS[i] + ' ' + pr(k) + vd; } : null) : [] },
      { id: 'toek', name: 'Future (will do)', te: 'onvoltooid toekomende tijd', rows: modal && v.v === 'zullen' ? [] : rowsOf(function (k, i) { return ZUL[i] + ' ' + pr(k) + inf; }, function (k) { return /^(jij|u)$/.test(k) ? 'zal ' + pr(k) + inf : ''; }) },
      { id: 'vtoek', name: 'Future perfect (will have done)', te: 'voltooid toekomende tijd', rows: vd && !modal ? rowsOf(function (k, i) { return ZUL[i] + ' ' + pr(k) + vd + ' ' + HAB; }, function (k, i) { return /^(jij|u)$/.test(k) ? 'zal ' + pr(k) + vd + ' ' + HAB : both ? ZUL[i] + ' ' + pr(k) + vd + ' zijn' : ''; }) : [] },
      { id: 'cond', name: 'Conditional (would do)', te: 'conditionalis', rows: modal && v.v === 'zullen' ? [] : rowsOf(function (k, i) { return ZOU[i] + ' ' + pr(k) + inf; }) },
      { id: 'condp', name: 'Conditional perfect (would have done)', te: 'conditionalis perfectum', rows: vd && !modal ? rowsOf(function (k, i) { return ZOU[i] + ' ' + pr(k) + vd + ' ' + HAB; }, both ? function (k, i) { return ZOU[i] + ' ' + pr(k) + vd + ' zijn'; } : null) : [] }];
    /* the passive, for verbs that take an object: worden makes the action, zijn the state it leaves; the doer follows with door */
    var pas = v.tr && vd && !rf && !modal && !thing && !/^(worden|zijn)$/.test(v.v);
    function pasRows(fn) { return pas ? rowsOf(fn) : []; }
    out = out.concat([
      { id: 'pas', name: 'Passive with worden, present (is done)', te: 'passief, onvoltooid tegenwoordige tijd', rows: pasRows(function (k, i) { return WORD[i] + ' ' + vd; }) },
      { id: 'paso', name: 'Passive with worden, past (was done)', te: 'passief, onvoltooid verleden tijd', rows: pasRows(function (k, i) { return WERD[i] + ' ' + vd; }) },
      { id: 'pasp', name: 'Passive with worden, perfect (has been done)', te: 'passief, voltooid tegenwoordige tijd', rows: pasRows(function (k, i) { return AZ[i] + ' ' + vd; }) },
      { id: 'zpas', name: 'Passive with zijn, present (is done, a state)', te: 'zijn-passief, onvoltooid tegenwoordige tijd', rows: pasRows(function (k, i) { return AZ[i] + ' ' + vd; }) },
      { id: 'zpaso', name: 'Passive with zijn, past (was done, a state)', te: 'zijn-passief, onvoltooid verleden tijd', rows: pasRows(function (k, i) { return WAS[i] + ' ' + vd; }) },
      { id: 'zpasp', name: 'Passive with zijn, perfect (has been done, a state)', te: 'zijn-passief, voltooid tegenwoordige tijd', rows: pasRows(function (k, i) { return AZ[i] + ' ' + vd + ' geweest'; }) }]);
    /* the te-infinitive puts te inside a separable verb: op te bellen; modals take none */
    var teInf = modal ? '' : sep && inf.indexOf(sep) === 0 ? sep + ' te ' + inf.slice(sep.length) : (rf ? 'zich ' : '') + 'te ' + inf;
    var sub = sep && ott.hij && ovt.sg ? [['subordinate clause, present', 'dat hij ' + ott.hij], ['subordinate clause, past', 'dat hij ' + ovt.sg]] : [];
    out.push({ id: 'imp', name: 'Command', te: 'gebiedende wijs', rows: imp });
    out.push({ id: 'nonfinite', name: 'Other forms', te: 'overige vormen', rows: [['infinitive', (rf ? 'zich ' : '') + inf]].concat(teInf ? [['te-infinitive', teInf]] : [], f.vt ? [['present participle', f.vt]] : [], vd ? [['past participle', vd]] : [], sub) });
    return out;
  } }, code: 'nl', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-nl/', name: 'Dutch', bcp: 'nl-NL', app: 'nederlands',
  /* English heads: can, must, may, shall take no to; a reflexive verb says so */
  extra: function (idx) { idx.list.forEach(function (e) { if (!e.verb) return; e.en = e.en.replace(/^to (can|must|may|shall)\b/, '$1'); if (e.x === 'gedragen') e.en = 'to behave (zich gedragen)'; if (e.x === 'herinneren') e.en = 'to remember (zich herinneren), remind'; }); },
  appName: 'Vlot', glob: 'NL', text: window.NL,
  accents: ['é', 'è', 'ë', 'ï', 'ö', 'ü', 'á', 'ó'],
  path: function (p) { return ({ ott: 'present', ovt: 'simple past', vtt: 'perfect', vvt: 'past perfect', toek: 'future', vtoek: 'future perfect', cond: 'conditional', condp: 'conditional perfect', pas: 'passive, present', paso: 'passive, past', pasp: 'passive, perfect', zpas: 'zijn-passive, present', zpaso: 'zijn-passive, past', zpasp: 'zijn-passive, perfect', vd: 'past participle', vt: 'present participle', inf: 'infinitive', imp: 'command' }[p[0]] || '') + (p[1] && p[1] !== 'jinv' ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.pos === 'n' ? [w.art || w.g || '', w.pl ? 'plural ' + w.pl : ''].filter(Boolean).join(', ') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; if (p && p[0] === 'vt') return { head: ['Participles', ''], rows: [['present participle', v.f.vt || ''], ['past participle', v.f.vd || '']] }; if (p && p[0] === 'ovt') return { head: ['Simple past', ''], rows: [['ik, jij, hij', v.f.ovt.sg], ['wij, jullie, zij', v.f.ovt.pl], ['participle', v.f.vd]] }; var f = v.f.ott || {}; return { head: ['Present', ''], rows: ['ik', 'jij', 'u', 'hij', 'wij', 'jullie', 'zij'].map(function (k) { return [k, f[k] || '']; }).concat(v.f.vd ? [['participle', v.f.vd]] : []) }; },
  proofNote: 'de and het, the -e of adjectives, verb endings, word order, the perfect, niet and geen, plurals, and some set phrases',
  proof: function (text, idx, h) {
    var P = idx.pf || (idx.pf = (function () {
      var o = { A: {}, PL: {}, PO: {}, SG: {}, F: {}, VD: {}, INF: {}, SEP: {}, NV: {}, EX: {}, N: {} };
      idx.list.forEach(function (e) { var w = e.word; if (!w) return; var k = e.x.toLowerCase(); k.split(' ').forEach(function (z) { o.EX[z] = 1; }); [w.pl, w.dim, w.ae].forEach(function (z) { if (typeof z === 'string') o.EX[z.toLowerCase()] = 1; });
        if (w.pos !== 'v') o.NV[k] = 1; if (w.ae) o.NV[String(w.ae).toLowerCase()] = 1; if (w.dim) o.NV[String(w.dim).toLowerCase()] = 1;
        if (w.pos === 'n') o.N[k] = 1;
        if (w.pos === 'n' && /^(de|het|dh)$/.test(w.g)) { o.A[k] = o.A[k] && o.A[k] !== w.g ? 'x' : w.g; if (w.pl) { o.PL[w.pl.toLowerCase()] = 1; o.PO[w.pl.toLowerCase()] = k; o.SG[k] = w.pl.toLowerCase(); } } if (w.pos === 'n' && w.dim && /je$/.test(w.dim) && !o.A[w.dim.toLowerCase()]) o.A[w.dim.toLowerCase()] = 'het'; });
      /* words of a first course that the list does not have */
      'bakker slager kapper huisarts lerares docent peer banaan sinaasappel tomaat ui meubelmaker molen pasta jam taart koek woonkamer klok tram brug bioscoop rok sjaal paraplu herfst buurvrouw baas neus spijkerbroek blouse wei'.split(' ').forEach(function (z) { o.EX[z] = o.NV[z] = 1; if (!o.A[z]) o.A[z] = 'de'; }); 'bier sap paard schaap varken balkon schrift plein overhemd'.split(' ').forEach(function (z) { o.EX[z] = o.NV[z] = 1; if (!o.A[z]) o.A[z] = 'het'; });
      /* two genders, two meanings */
      'blik bos bal mens pad hof stof punt portier soort deel pas slot veer as arm patroon jacht engel vorst school idee heden doel maal hert kant spel gevolg raam aas eten verleden'.split(' ').forEach(function (k) { if (/^(blik|bos|bal|mens|pad|hof|stof|punt|portier|soort|pas|veer|as|patroon|jacht|vorst|maal|idee|verleden)$/.test(k)) o.A[k] = 'x'; });
      idx.list.forEach(function (e) { var v = e.verb; if (!v || !v.f) return; var f = v.f, ott = f.ott || {}, ovt = f.ovt || {}; o.INF[f.inf || v.v] = v; o.EX[f.inf || v.v] = 1; if (f.vd && f.vd !== '-') { (o.VD[f.vd] = o.VD[f.vd] || []).push(v); o.EX[f.vd] = 1; }
        function put(w, t, p) { if (!w) return; w = w.toLowerCase(); o.EX[w] = 1; (o.F[w] = o.F[w] || []).push({ v: v.v, t: t, p: p }); if (v.sep && w.indexOf(v.sep) === 0) { o.SEP[w] = v; var s = w.slice(v.sep.length); o.EX[s] = 1; } }
        Object.keys(ott).forEach(function (p) { put(ott[p], 'ott', p); }); ['sg', 'pl'].forEach(function (p) { put(ovt[p], 'ovt', p); }); put(f.imp, 'imp', 'jij'); });
      return o;
    })());
    var T = String(text).replace(/[’ʼ`]/g, "'"), out = [], ws = h.words(T).map(function (w) { w.l = w.w.toLowerCase(); return w; }), A = P.A, PL = P.PL;
    function flag(a, b, msg) { if (out.some(function (o) { return o.start < b && a < o.end; })) return; out.push({ start: a, end: b, msg: msg }); }
    function sp(i) { return !!ws[i + 1] && T.slice(ws[i].end, ws[i + 1].start) === ' '; }
    function first(i) { return i === 0 || /[.!?:;"“„«\n]\s*['"]?$|(^|[.!?]\s*)(ja|nee|oké|goed|hoi|hallo|dag),\s*$/i.test(T.slice(0, ws[i].start)); }
    function clause(i) { return first(i) || /,\s*$/.test(T.slice(0, ws[i].start)); }
    function lw(i, off) { for (var k = 0; k < off; k++) if (!sp(i + k)) return ''; return ws[i + off] ? ws[i + off].l : ''; }
    function cap(w) { return /^\p{Lu}/u.test(w.w); }
    function fin(w) { return P.F[w] || []; }
    function ok(w, ps) { return fin(w).some(function (r) { return r.t === 'ovt' || r.t === 'ott' && ps.indexOf(r.p) >= 0; }); }
    function ott(w) { return fin(w).filter(function (r) { return r.t === 'ott'; }); }
    function onlyVerb(w) { return !P.NV[w] && !A[w] && !PL[w]; }
    function noun(w) { return A[w] || PL[w]; }
    function sent(i) { var b = T.slice(ws[i].start), m = /[.!?:;\n]/.exec(b); return m ? b.slice(0, m.index + 1) : b; }
    var SUBJ = { ik: ['ik'], jij: ['jij'], je: ['jij'], u: ['u', 'jij'], hij: ['hij'], wij: ['wij'], we: ['wij'], jullie: ['jullie'], zij: ['hij', 'zij'], ze: ['hij', 'zij'] };
    var ADJ = /^(groot|klein|oud|nieuw|mooi|lelijk|goed|slecht|lang|kort|leuk|lief|jong|rood|blauw|groen|geel|wit|zwart|bruin|grijs|duur|goedkoop|druk|rustig|ziek|aardig|lekker|vol|schoon|vies|snel|langzaam|hoog|laag|breed|dik|dun|zwaar|makkelijk|moeilijk|belangrijk|gezellig|warm|koud|grappig|interessant|vriendelijk|modern|nieuwste|rijk|arm|sterk|heerlijk|prachtig|donker|spannend)$/;
    var NUM = /^(twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|dertien|veertien|vijftien|zestien|zeventien|achttien|negentien|twintig|dertig|veertig|vijftig|honderd)$/;
    var NUMW = '(?:\\d+|een|twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf|[a-zë]*tien|[a-zë]*tig)';
    var SGU = /^(jaar|uur|euro|keer|kilo|gram|liter|meter|kwartier|man|cent|procent|maal|pond|kilometer|stuk|dollar|ton|graad|paar|gulden|week|mei|maart|april|juni|juli|augustus|januari|februari|half|kant|minuut|voor|over|bij|centimeter|hoog|vrij|best|rond|persoon|voet)$/;
    var MODAL = /^(moet|moeten|kan|kunnen|kunt|kun|wil|willen|wilt|mag|mogen|zal|zullen|zult|ga|gaat|gaan)$/;
    var PRON = /^(ik|jij|je|u|hij|zij|ze|wij|we|jullie|het|er|dat|dit)$/;
    ws.forEach(function (w, i) {
      var l = w.l, nx = ws[i + 1], t1 = sp(i), nl = t1 ? nx.l : '', n2 = lw(i, 2), n3 = lw(i, 3), pl = i && sp(i - 1) ? ws[i - 1].l : '';
      var a = t1 && (nx.w === nl || i === 0) && !PL[nl] && A[nl];
      /* ---- de, het ---- */
      if (a === 'het' && /^(de|deze|die|onze|elke|welke|iedere)$/.test(l) && !(l === 'die' && !first(i) && !/^(in|op|van|met|bij|voor|naar|uit)$/.test(pl))) flag(w.start, nx.end, 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.');
      if (a === 'de' && /^(het|dit|elk|welk|ieder|ons)$/.test(l) && nl !== 'spijt' && !fin(nl).length && !(idx.form[h.bare(nl)] || []).some(function (r) { return r.e.verb; }) && !(l === 'het' && (pl && /^(is|was|vind|vindt|vinden|vond|heb|hebt|heeft|had|wordt|werd|regent|noem|noemt|geef|geeft|zeg|vertel|doe|koop|breng|blijft|en)$/.test(pl) || nl === 'tijd' || nl === 'pijn' && /^(doet|deed|doen)$/.test(pl))) && !(l === 'het' && i && !first(i) && /^(is|was|wordt|werd|blijft|noemt|vindt|noemde)$/.test(pl)) && !(l === 'ons' && !first(i) && !/^(in|is|van|op|met|naar|uit|voor|bij)$/.test(pl)) && !(/^(dit|ieder)$/.test(l) && !first(i) && !/^(in|is|van|op|met|naar|uit|voor|bij|lees|zie|wil|koop|vind)$/.test(pl))) flag(w.start, nx.end, 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.');
      if (a === 'de' && l === 'het' && first(i) && /^(is|was|heeft|staat|kost)$/.test(n2) && P.N[nl] && nl !== 'tijd') flag(w.start, nx.end, 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.');
      if (a === 'de' && l === 'dat' && first(i) && n2 && /^(is|was|heeft|staat|ligt|kost)$/.test(n2) && !fin(nl).length) flag(w.start, nx.end, 'Is ' + nx.w + ' a de word or a het word? Look again at ' + w.w + '.');
      if (PL[nl] && t1 && (l === 'een' && !noun(n2) && !/^(blikken|metalen|gouden|houten)$/.test(nl) || l === 'het' && first(i) && /^(zijn|waren|hebben|staan|liggen|spelen|wonen)$/.test(n2)) && !A[nl] && !fin(nl).length && !P.INF[nl] && nx.w === nl && !/^(beetje|paar)$/.test(nl)) flag(w.start, nx.end, nx.w + ' is more than one. Look again at ' + w.w + '.');
      if (l === 'dat' && !first(i) && a === 'de' && /^(jas|trui|broek|tafel|stoel|fiets|auto|kamer|stad|straat|winkel|film|foto|tas|school|tuin|deur|lamp|kast|jurk|rok|stoel|bus|trein)$/.test(nl)) flag(w.start, nx.end, nx.w + ' is a de word: die.');
      if (first(i) && t1 && nx.w === nl && PL[nl] && !A[nl] && !P.INF[nl] && (l === 'dit' || l === 'dat' && /^[^,.!?]{0,40}[.!?]/.test(T.slice(w.end)) && !/ (is|vind|lijkt) /.test(sent(i)))) flag(w.start, nx.end, nx.w + ' is more than one: ' + (l === 'dit' ? 'deze.' : 'die.'));
      /* ---- the -e of the adjective ---- */
      var hop = /^(heel|erg|zeer|te|echt|hele)$/.test(nl) ? 2 : 1, aj = lw(i, hop), nw = lw(i, hop + 1), an = nw && ws[i + hop + 1].w === nw ? (PL[nw] && !A[nw] ? 'pl' : A[nw]) : '';
      if (aj && an && an !== 'x' && an !== 'dh' && ws[i + hop].w === aj && !(fin(nw).length && !A[nw])) {
        var base = ADJ.test(aj) ? aj : '', infl = !base && Object.keys(FORMS()).indexOf(aj) >= 0 ? FORMS()[aj] : '';
        if (base) {
          if (/^(een|geen)$/.test(l) && (an === 'de' || an === 'pl' && l === 'geen')) flag(ws[i + hop].start, ws[i + hop + 1].end, 'Before ' + nw + ' the adjective takes -e.');
          else if (/^(de|deze|die|mijn|jouw|haar|onze|zijn|hun|uw|jullie)$/.test(l) && (an === 'de' || an === 'pl') && !(/^(die|haar|zijn|jullie)$/.test(l) && !first(i) && !/^(met|van|in|op|naar|voor|is|bij)$/.test(pl))) flag(ws[i + hop].start, ws[i + hop + 1].end, 'Before ' + nw + ' the adjective takes -e.');
          else if (/^(het|dit|dat)$/.test(l) && an === 'het' && !(l === 'dat' && 1) && !(l === 'het' && !first(i) && /^(vind|vindt|is|was|heb|heeft|doe|doet|wordt)$/.test(pl)) && !(l === 'het' && aj === 'warm' && nw === 'water')) flag(ws[i + hop].start, ws[i + hop + 1].end, 'After ' + w.w + ' the adjective takes -e.');
        } else if (infl) {
          if (/^(een|geen)$/.test(l) && an === 'het' && infl !== 'lief' + 'x') flag(ws[i + hop].start, ws[i + hop + 1].end, 'After ' + w.w + ', before a het word: ' + infl + ', without -e.');
          else if (/^(de|deze|onze|elke|welke)$/.test(l) && an === 'het') flag(w.start, ws[i + hop + 1].end, 'Is ' + nw + ' a de word or a het word? Look again at ' + w.w + '.');
          else if (/^(dit|elk|welk)$/.test(l) && an === 'de' && first(i) || l === 'het' && an === 'de' && (first(i) || /^(in|op|met|van|naar|voor|uit|bij)$/.test(pl))) flag(w.start, ws[i + hop + 1].end, 'Is ' + nw + ' a de word or a het word? Look again at ' + w.w + '.');
        }
      }
      if (/^(is|ben|bent|zijn|was|waren)$/.test(l) && i && t1) { var pq = /^(heel|erg|zo|niet|te|ook|zeer|best|nog|en)$/.test(nl) ? 2 : 1, pa = lw(i, pq); if (pa && ws[i + pq].w === pa && FORMS()[pa] && /^\s*([.,!?]|$|en |maar )/.test(T.slice(ws[i + pq].end)) && !/^(de|het|een|die|deze)$/.test(nl) && !/^en (de|het|een) |^ (en|maar) [a-z]+e [a-z]+/.test(T.slice(ws[i + pq].end))) flag(ws[i + pq].start, ws[i + pq].end, 'After ' + w.w + ' the adjective has no -e: ' + FORMS()[pa] + '.'); }
      if (ADJ.test(l) && PL[nl] && !A[nl] && !P.INF[nl] && !fin(nl).length && nx.w === nl && w.w === l && (!pl || /^(veel|twee|drie|vier|vijf|heel|met|van|voor|alle)$/.test(pl)) && !first(i) && /^(veel|twee|drie|vier|vijf|alle)$/.test(pl)) flag(w.start, nx.end, 'Before ' + nl + ' the adjective takes -e.');
      /* ---- the verb after its subject ---- */
      var per = SUBJ[l], fs = per && nl ? ott(nl) : [];
      if (per && first(i) && t1 && fs.length) {
        var kz = /^(kan|wil|zal)$/.test(nl) && /^(u|jij|je)$/.test(l);
        if (!ok(nl, per) && !kz && !(l === 'je' && P.N[nl]) && !(/^(u|jullie|je|zij|ze)$/.test(l) && PL[nl] && nl !== 'woon')) flag(w.start, nx.end, 'Does ' + nx.w + ' go with ' + w.w + '?');
        else if (P.SEP[nl] && onlyVerb(nl) && !P.INF[nl]) flag(w.start, nx.end, 'In a main sentence the first part goes to the end: ' + nl.slice(P.SEP[nl].sep.length) + ' … ' + P.SEP[nl].sep + '.');
        else if (P.SEP[nl] && P.INF[nl] && /^(wij|we|jullie|zij|ze)$/.test(l)) flag(w.start, nx.end, 'In a main sentence the first part goes to the end: ' + nl.slice(P.SEP[nl].sep.length) + ' … ' + P.SEP[nl].sep + '.');
      } else if (per && t1 && fs.length && !first(i) && /^(ik|hij|wij|we)$/.test(l) && (/^(en|maar|want|of)$/.test(pl) || /,\s*$/.test(T.slice(0, w.start))) && !P.INF[nl]) {
        /* Mijn zus en ik: two people, the verb of more than one */
        var s0 = i - 2; while (s0 > 0 && !first(s0)) s0--; var both = pl === 'en' && i >= 2 && i - 1 - s0 <= 3 && !SUBJ[ws[s0].l] && !ws.slice(s0, i - 1).some(function (z) { return fin(z.l).length; });
        if (both ? !ok(nl, ['wij']) : !ok(nl, per)) flag(both ? ws[s0].start : w.start, nx.end, both ? 'Two people: does ' + nx.w + ' go with them?' : 'Does ' + nx.w + ' go with ' + w.w + '?');
      }
      if (per && first(i) && t1 && /^(gebeurd)$/.test(nl) || l === 'het' && first(i) && nl === 'gebeurd') flag(w.start, nx.end, 'The present: gebeurt.');
      if (/^(ik|jij|hij|wij|we|ze|zij|je|u)$/.test(l) && first(i) && nl === 'niet' && fin(n2).length) flag(w.start, ws[i + 2].end, 'The verb comes second, niet after it.');
      if (/^(ik|jij|hij|wij|we)$/.test(l) && first(i) && /^(ook|altijd|soms|vaak|nooit|meestal|graag|liever|nu|morgen|gisteren|vandaag)$/.test(nl) && fin(n2).length && onlyVerb(n2)) flag(w.start, ws[i + 2].end, 'The verb comes second.');
      if (/^(ik|jij|hij|wij|we)$/.test(l) && first(i) && nl === 'naar' && n2) flag(w.start, nx.end, 'The verb comes second.');
      if (per && first(i) && t1 && !P.EX[nl] && !/^(aanvaardt?|aanbidt?)$/.test(nl)) { var pm = /^(op|aan|uit|mee|af|weg|terug|schoon|binnen|thuis|klaar|voor|in)(.{3,})$/.exec(nl); if (pm && (ott(pm[2]).length && onlyVerb(pm[2]) && !/^(voor|in)$/.test(pm[1]) || /^(nodig|nodigt|nodigen|kleedt?|ruimt?|stapt?|belt?)$/.test(pm[2]))) flag(w.start, nx.end, 'In a main sentence the first part goes to the end: ' + pm[2] + ' … ' + pm[1] + '.'); }
      /* woont jij, heb hij, gaat we */
      if (nl && !first(i + 1) && ott(l).length) {
        if (nl === 'jij' && !fin(l).some(function (r) { return r.t !== 'ott' || r.p === 'jinv' || r.p === 'ik'; }) && onlyVerb(l) && !/^(kunt|wilt|zult|bent)$/.test('x') && !/^(dan|als)$/.test(pl)) flag(w.start, nx.end, 'Before jij the verb has no -t.');
        if (nl === 'hij' && !ok(l, ['hij']) && onlyVerb(l) && !(PRON.test(pl))) flag(w.start, nx.end, 'Does ' + w.w + ' go with hij?');
        if (/^(wij|we)$/.test(nl) && !ok(l, ['wij']) && onlyVerb(l) && !PRON.test(pl) && !/^(die|wat|dan)$/.test(pl)) flag(w.start, nx.end, 'Does ' + w.w + ' go with ' + nx.w + '?');
        if (nl === 'ik' && !ok(l, ['ik']) && onlyVerb(l) && !PRON.test(pl)) flag(w.start, nx.end, 'Does ' + w.w + ' go with ik?');
        if (nl === 'je' && /^(woont|komt|werkt|gaat|doet|drinkt|eet|spreekt|leest|koopt|hebt|bent|kijkt)$/.test(l) && (first(i) || /^(waar|wat|wanneer|hoe|waarom|laat)$/.test(pl) && i < 3) && (/^(in|uit|hier|vandaan|morgen|vandaag|een|het|de|graag|thuis|veel|nederlands|koffie|thee|naar|met|tijd|kinderen)$/.test(n2) || /^\s*\?/.test(T.slice(nx.end)) || n2 && n2 === ws[i + 2].l && /^\s*\?/.test(T.slice(ws[i + 2].end)) && !noun(n2)) && !(/^(heeft|is)$/.test(l) && noun(n2)) && l !== 'eet') flag(w.start, nx.end, 'Before je the verb has no -t.');
      }
      /* a noun or a name as the subject */
      if (first(i) && /^(de|het|mijn|jouw|onze|ons|deze|die|dit|zijn|haar|hun|alle|veel)$/.test(l) && noun(nl) && n2 && ott(n2).length && onlyVerb(n2) && !fin(n2).some(function (r) { return r.t === 'ovt'; }) && !(P.VD[n2]) && !(noun(nl) && nl === n2) && !SUBJ[n3] && n3 !== 'er' && n3 !== 'men') {
        var many = PL[nl] && !A[nl], d3 = /^(de|het|een|mijn|jouw|onze|ons|deze|die|zijn|haar)$/.test(n3) || ws[i + 3] && cap(ws[i + 3]);
        if (many && !ok(n2, ['wij']) && !(d3 && 0)) flag(w.start, ws[i + 2].end, 'Does ' + n2 + ' go with ' + w.w + ' ' + nl + '?');
        if (!many && A[nl] && !PL[nl] && !ok(n2, ['hij']) && !d3 && l !== 'alle') flag(w.start, ws[i + 2].end, 'Does ' + n2 + ' go with ' + w.w + ' ' + nl + '?');
      }
      if (first(i) && /^(mevrouw|meneer)$/.test(l) && nx && cap(nx) && n2 && ott(n2).length && onlyVerb(n2) && !ok(n2, ['hij']) && !SUBJ[n3]) flag(w.start, ws[i + 2].end, 'Does ' + n2 + ' go with one person?');
      if (first(i) && cap(w) && !P.EX[l] && !SUBJ[l] && !/^(eén|één|een|men|er|wie|wat|dit|dat)$/.test(l) && !/s$/.test(l) && nl && ott(nl).length && onlyVerb(nl) && !ok(nl, ['hij']) && !SUBJ[n2] && !fin(nl).some(function (r) { return r.t === 'ott' && r.p === 'wij'; }) && i + 2 < ws.length) flag(w.start, nx.end, 'Does ' + nx.w + ' go with ' + w.w + '?');
      if (first(i) && cap(w) && !P.EX[l] && nl === 'en' && ws[i + 2] && (cap(ws[i + 2])) && n3 && ott(n3).length && onlyVerb(n3) && !ok(n3, ['wij'])) flag(w.start, ws[i + 3].end, 'Two people: does ' + n3 + ' go with them?');
      /* ---- verb second ---- */
      if (first(i) && /^(morgen|gisteren|vandaag|dan|daarna|soms|vanavond|vanmorgen|vanmiddag|vanochtend|daarom|meestal|straks|later|overmorgen|misschien|natuurlijk|eerst|nu|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)$/.test(l) && !(l === 'nu' && /,/.test(sent(i))) && /^(ik|jij|hij|wij|we|ze|zij|je|u|jullie|het)$/.test(nl) && fin(n2).length && (onlyVerb(n2) || /^(ben|is|heb|ga|werk|eet)$/.test(n2)) && !(nl === 'je' && P.N[n2]) && !(l === 'dan' && /\bdan (ik|hij)$/.test('')) && !(l === 'later' && 0)) flag(w.start, ws[i + 2].end, 'The verb comes second: ' + w.w + ' ' + n2 + ' ' + nl + '.');
      if (first(i) && /^(morgen|gisteren|vandaag|daarna|soms|vanavond|daarom)$/.test(l) && /^(mijn|de|het|onze|ons|jouw)$/.test(nl) && noun(n2) && !(l === 'vandaag' && n2 === 'dag') && fin(n3).length && onlyVerb(n3)) flag(w.start, ws[i + 3].end, 'The verb comes second.');
      if (first(i) && (/^(elke|iedere|volgende|vorige|deze|dit|elk|vorig|volgend)$/.test(l) && noun(nl) || /^(om)$/.test(l) && (NUM.test(nl) || /^\d/.test(nl)) || /^(op)$/.test(l) && /^(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)$/.test(nl))) { var y = i + 2; if (l === 'om' && ws[y] && ws[y].l === 'uur') y++; if (ws[y] && sp(y - 1) && /^(ik|hij|wij|we|jij)$/.test(ws[y].l) && sp(y) && fin(ws[y + 1].l).length && (onlyVerb(ws[y + 1].l) || /^(werk|eet)$/.test(ws[y + 1].l))) flag(w.start, ws[y + 1].end, 'The verb comes second.'); }
      if (first(i) && /^(in|na|voor)$/.test(l) && /^(het|de|mijn)$/.test(nl) && noun(n2) && /^(ik|hij|wij|we)$/.test(n3) && ws[i + 4] && sp(i + 3) && fin(ws[i + 4].l).length && onlyVerb(ws[i + 4].l) && /^(weekend|ochtend|avond|middag|zomer|winter|lente|herfst|werk|les|school|eten|ontbijt|week)$/.test(n2)) flag(w.start, ws[i + 4].end, 'The verb comes second.');
      if (first(i) && /^(als|omdat|wanneer|toen|terwijl)$/.test(l)) { var m = /^[^,.!?]*,\s+(ik|hij|wij|we|jij|zij|ze)\s+([\p{L}]+)/iu.exec(T.slice(w.start)); if (m && fin(m[2].toLowerCase()).length && onlyVerb(m[2].toLowerCase()) && !/,\s+(ik|hij|wij|we|jij|zij|ze)\s+[\p{L}]+\s+en\s/iu.test(m[0])) flag(w.start + m[0].length - (m[1] + m[2]).length - 1, w.start + m[0].length, 'After this first part the verb comes first: ' + m[2] + ' ' + m[1] + '.'); }
      /* a clause with omdat, als, dat: the verb at the end */
      if (/^(omdat|als|wanneer|terwijl|hoewel|zodat|dat|of)$/.test(l) && !(l === 'of' && !/^(niet|weet|vraag|vraagt|weten|eens)$/.test(pl)) && /^(ik|jij|je|hij|ze|zij|wij|we|het|er|jullie|u)$/.test(nl) && fin(n2).length && n3 && (onlyVerb(n2) || /^(ben|is|heb|werk|eet)$/.test(n2)) && !(nl === 'je' && P.N[n2]) && !(l === 'dat' && (first(i) || /^(is|was)$/.test(pl) || /^(het)$/.test(nl)) )) {
        if (/^(een|geen|de|het|niet|mijn|veel|heel|erg|zo|ziek|moe|thuis|laat|morgen|vandaag|nu|jarig|koud|warm|getrouwd|honger|dorst|tijd|zin|gelijk|hoofdpijn|koorts|vakantie|les)$/.test(n3) && !(/^(te)$/.test(n3) && 0) || ADJ.test(n3) && !/^(goed)$/.test(n3) || /^(in|naar|uit)$/.test(n3) && ws[i + 4] && (cap(ws[i + 4]) || /^(de|het)$/.test(ws[i + 4].l)) && !P.INF[n2]) { if (!(n3 === 'niet' && ws[i + 4] && (fin(ws[i + 4].l).length || P.INF[ws[i + 4].l])) && !(/^(te|thuis)$/.test(n3) && ws[i + 4] && P.INF[ws[i + 4].l])) flag(w.start, ws[i + 3].end, 'After ' + w.w + ' the verb goes to the end.'); }
      }
      /* ---- separable verbs, te ---- */
      if (l === 'te' && nl && P.INF[nl] && P.INF[nl].sep) flag(w.start, nx.end, P.INF[nl].sep + ' te ' + nl.slice(P.INF[nl].sep.length) + ': te stands in the middle.');
      if (l === 'te' && nl && onlyVerb(nl) && !P.INF[nl] && ott(nl).length && !P.VD[nl]) flag(w.start, nx.end, 'After te comes the infinitive.');
      if (MODAL.test(l) && nl === 'te' && n2 && P.INF[n2] && !P.NV[n2] && !/^(staan|zitten|liggen|lopen)$/.test(pl)) flag(w.start, ws[i + 2].end, 'After ' + w.w + ' the infinitive has no te.');
      if (MODAL.test(l) && i && SUBJ[pl] && first(i - 1) && nl && onlyVerb(nl) && !P.INF[nl] && ott(nl).length && !P.VD[nl]) flag(w.start, nx.end, 'After ' + w.w + ' comes the infinitive.');
      if (MODAL.test(l) && (SUBJ[nl]) && n2 && onlyVerb(n2) && !P.INF[n2] && ott(n2).length && !P.VD[n2] && /^\s*[.?!]/.test(T.slice(ws[i + 2].end)) && first(i)) flag(w.start, ws[i + 2].end, 'After ' + w.w + ' comes the infinitive.');
      if (MODAL.test(l) && SUBJ[pl] && first(i - 1) && nl && P.INF[nl] && !P.NV[nl] && n2 && (/^(een|de|het|mijn|geen)$/.test(n2) || noun(n2) && A[n2] && !/^(thuis|morgen|avond|middag|weg|mee|samen)$/.test(n2) && !P.INF[n2] && !fin(n2).length || PL[n2] || /^(Nederlands|Engels|Frans|Duits)$/.test(ws[i + 2].w)) && !/^(zijn|worden|gaan|komen|laten)$/.test(nl)) flag(nx.start, ws[i + 2].end, 'The infinitive goes to the end.');
      /* Ik vind het boek heel interessante: after vinden the adjective at the end has no -e */
      if (/^(vind|vindt|vinden|vond|vonden)$/.test(l) && i && t1) { var vs = sent(i), vw = ws.filter(function (z) { return z.start > w.start && z.end <= w.start + vs.length; }), va = vw[vw.length - 1], vb = vw[vw.length - 2];
        if (va && vb && vw.length >= 3 && FORMS()[va.l] && /^(heel|erg|zo|best|echt|super|wel|niet|ook|nogal)$/.test(vb.l) && /^\s*[.!?]/.test(T.slice(va.end))) flag(va.start, va.end, 'After vinden the adjective has no -e: ' + FORMS()[va.l] + '.'); }
      /* ---- the perfect ---- */
      if (/^(heb|hebt|heeft|hebben|ben|bent|is|zijn)$/.test(l)) {
        var S = sent(i), rest = ws.slice(i + 1, i + 9).filter(function (z) { return z.end <= w.start + S.length; }), k2, hv = /^h/.test(l);
        var en2 = false;   /* after en, a second participle of the same perfect: only its form is looked at (thee gedrinkt) */
        for (k2 = 0; k2 < rest.length; k2++) { var z = rest[k2].l; if (/,/.test(T.slice(w.end, rest[k2].start)) || /^(maar|want|omdat|als|dat|die|of|om)$/.test(z)) break;
          if (z === 'en') { en2 = true; continue; }
          if (z === 'geëten') { flag(rest[k2].start, rest[k2].end, 'Look at the participle: gegeten.'); break; }
          if (!en2 && hv && /^(gegaan|gekomen|geweest|gebleven|geworden|opgestaan|aangekomen|vertrokken|gebeurd|weggegaan|teruggekomen|gestorven|gevallen|binnengekomen)$/.test(z) && !(z === 'geweest' && 0)) { flag(w.start, w.end, z + ' takes zijn in the perfect.'); break; }
          if (!en2 && !hv && /^(gewerkt|gewoond|geslapen|gehad|gekeken|gedronken|gegeten|gepraat|gekookt|gestudeerd|gelezen|gesproken|gespeeld|geluisterd|gekocht|gezien|gedaan|geleerd|gebeld)$/.test(z) && (/^(ik|jij|wij|we|jullie)$/.test(pl) || /^(ik|jij|wij|we|jullie)$/.test(nl)) && !rest.some(function (q) { return /^(worden|door|te)$/.test(q.l); })) { flag(w.start, w.end, z + ' takes hebben in the perfect.'); break; }
          if (!P.EX[z] && P.VD[z + 'n']) { flag(rest[k2].start, rest[k2].end, 'Look at the participle: ' + z + 'n.'); break; }
          if (!P.EX[z] && /^[a-z]+$/.test(z)) { var swap = /d$/.test(z) ? z.slice(0, -1) + 't' : /t$/.test(z) ? z.slice(0, -1) + 'd' : ''; if (P.VD[swap]) { flag(rest[k2].start, rest[k2].end, 'Look at the last letter: ' + swap + '.'); break; }
            var gm = /^ge(.+)$/.exec(z), stem = gm && gm[1], vh = ''; if (stem) { Object.keys(P.VD).some(function (vd) { var v = P.VD[vd][0], f = v.f || {}; if (v.sep) return false; var o1 = (f.ott || {}); if ((/^ge(werk|woon|maak|speel|kook|leer|koop|eet|drink|slaap)$/.test(z) ? [o1.ik] : []).concat([o1.hij, o1.wij, o1.ik + 'd', o1.ik + 't']).indexOf(stem) >= 0 && vd !== z) { vh = vd; return true; } return false; }); if (vh) { flag(rest[k2].start, rest[k2].end, 'Look at the participle: ' + vh + '.'); break; } } }
          if (hv && k2 === 0 && SUBJ[pl] && first(i - 1) && P.VD[z] && !/^(geprobeerd|besloten|gevraagd|beloofd|vergeten|gehoopt|gezegd)$/.test(z) && !P.NV[z] && !P.INF[z] && ws[i + 2] && sp(i + 1) && (/^(een|de|het|mijn|geen)$/.test(n2) || PL[n2] || A[n2] && A[n2] !== 'x' && !fin(n2).length && !/^(thuis|avond|morgen)$/.test(n2))) { flag(nx.start, ws[i + 2].end, 'The participle goes to the end.'); break; }
          if (hv && k2 === 0 && SUBJ[pl] && first(i - 1) && onlyVerb(z) && P.INF[z] && /^\s*[.!?]/.test(T.slice(nx.end))) { flag(w.start, nx.end, 'After ' + w.w + ' comes the past participle.'); break; } }
      }
      /* one vowel letter before -en: gegeten, kopen, jaren */
      if (w.w === l && !P.EX[l]) { var cm = /^(.*[^aeiou])(aa|ee|oo|uu)([bcdfgklmnprstvwz])(en|e)$/.exec(l), cw = cm && cm[1] + cm[2].charAt(0) + cm[3] + cm[4]; if (cw && P.EX[cw]) flag(w.start, w.end, 'Look at the vowel: ' + cw + '.'); }
      /* hij heeft zijn tas vergeet */
      if (/^(heb|hebt|heeft|hebben)$/.test(l) && (SUBJ[pl] && first(i - 1) || SUBJ[nl])) { var mz = /^[^,.!?]*[.!?]/.exec(T.slice(w.end)), lt = mz && ws.filter(function (z) { return z.start >= w.end && z.end <= w.end + mz[0].length; }).pop(); if (lt && lt !== nx && !/ (hoe|hoeveel|wat|wie|waar|waarom|wanneer|op|in|met|van|aan|bij|voor|uit|naar|zonder|tot|om) /.test(' ' + mz[0]) && lt.w === lt.l && onlyVerb(lt.l) && ott(lt.l).length && !P.INF[lt.l] && !P.VD[lt.l] && !/ (te|en|om|dat|of|die|maar|want) /.test(mz[0]) && !fin(lt.l).some(function (r) { return r.t === 'ovt'; })) flag(lt.start, lt.end, 'After ' + w.w + ' comes the past participle.'); }
      /* om brood kopen: no te */
      if (l === 'om' && i && nl && !NUM.test(nl) && !/^(half|kwart|een|die|deze|hoe|wat|de|het|\d+)$/.test(nl)) { var mo = /^([^,.!?]*)[.!?]/.exec(T.slice(w.end)), os = mo && ws.filter(function (z) { return z.start >= w.end && z.end <= w.end + mo[0].length; }), ol = os && os[os.length - 1]; if (ol && os.length > 1 && os.length < 7 && P.INF[ol.l] && !P.NV[ol.l] && !P.VD[ol.l] && !os.some(function (z) { return /^(te|uit|of|en|geld|hulp)$/.test(z.l) || fin(z.l).length && z !== ol && onlyVerb(z.l); }) && !ws.slice(Math.max(0, i - 8), i).some(function (z) { return /^(moet|moeten|kan|kunnen|kunt|wil|willen|wilt|mag|mogen|zal|zullen|laten|blijf|blijven|zou|zouden)$/.test(z.l); })) flag(ol.start, ol.end, 'om takes te before the infinitive: te ' + ol.l + '.'); }
      if (/^(word|wordt|worden)$/.test(l) && SUBJ[pl] && first(i - 1)) { var mw = /^[^,.!?]*[.!?]/.exec(T.slice(w.end)), lw2 = mw && ws.filter(function (z) { return z.start >= w.end && z.end <= w.end + mw[0].length; }).pop(); if (lw2 && P.INF[lw2.l] && !P.VD[lw2.l] && !P.NV[lw2.l] && !/ (te|van|om|door) /.test(mw[0])) flag(w.start, w.end, 'The future: ga or zal.'); }
      if (l === 'omdat' && fin(nl).length && onlyVerb(nl) && !P.INF[nl] && n2 && !P.VD[nl]) flag(w.start, nx.end, 'After omdat the verb goes to the end.');
      if (l === 'een' && /^(ben|bent|is)$/.test(pl) && /^(leraar|lerares|student|studente|docent|bakker|kok|ober|verpleegster|verpleegkundige|advocaat|ingenieur|architect|timmerman|arts|tandarts|huisarts|journalist)$/.test(nl) && /^\s*([.,!?]|$|en |in |bij |op )/.test(T.slice(nx.end)) && !/\?/.test(sent(i))) flag(w.start, nx.end, 'No een before a job.');
      if (l === 'ons' && PL[nl] && !/^(ontbijten|eten|lunchen)$/.test(nl) && t1 && !A[nl] && (first(i) || /^(zijn|is|met|van|in|voor|naar|bij)$/.test(pl)) && !P.INF[nl] && !(pl === 'zijn' && i > 1 && /^(ze|zij|we|wij)$/.test(ws[i - 2].l))) flag(w.start, nx.end, 'Before a plural: onze.');
      if (/'s$/.test(l) && P.SG[l.slice(0, -2)] && P.SG[l.slice(0, -2)] !== l) flag(w.start, w.end, 'Look at this ending: no apostrophe here.');
      if (first(i) && /^(dit|dat)$/.test(l) && /^(is|zijn)$/.test(nl) && /^(mijn|jouw|onze|ons)$/.test(n2) && n3 && /^\s*([.,!?]|$)/.test(T.slice(ws[i + 3].end))) { if (nl === 'zijn' && A[n3] && !PL[n3]) flag(w.start, nx.end, 'One: ' + l + ' is.'); if (nl === 'is' && PL[n3] && !A[n3]) flag(w.start, nx.end, 'More than one: ' + l + ' zijn.'); }
      if (/^(mijne|jouwe|zijne|hare)$/.test(l) && noun(nl)) flag(w.start, nx.end, 'Before a noun: mijn, jouw, zijn, haar.');
      if (/^(ik|jij|hij|zij|u)$/.test(l) && /^(naam|moeder|vader|broer|zus|kamer|auto|vriend|vriendin)$/.test(nl) && first(i)) flag(w.start, nx.end, 'Whose it is: mijn, jouw, zijn, haar, uw.');
      if (first(i) && l === 'ik' && nx && t1 && !P.EX[nl] && nx.w === nl && /([bdfgklmnprst])\1$/.test(nl)) flag(w.start, nx.end, 'One consonant at the end: ' + nl.slice(0, -1) + '.');
      if (first(i) && l === 'ik' && nl === 'ben') { var mb = /^ ben ((?!aan|om|te)[^,.!?])*\s(wonen|werken|studeren|leren|spreken)(?=\s*[.!?])/.exec(T.slice(w.end)); if (mb && !/ (aan|te|om|met|van|en) /.test(mb[0])) flag(w.start, nx.end, 'Dutch has one verb here, without ben.'); }
      /* woonte, werkde */
      if (w.w === l && !P.EX[l] && /^[a-z]+(de|te|den|ten)$/.test(l)) { var alt = l.replace(/(d|t)(en?)$/, function (x, c, e) { return (c === 'd' ? 't' : 'd') + e; }); if (fin(alt).some(function (r) { return r.t === 'ovt'; })) flag(w.start, w.end, 'The past: ' + alt + '.'); }
      /* ---- niet, geen ---- */
      if (l === 'niet' && nl === 'een' && n2 && (noun(n2) || ADJ.test(n2)) && !/\bmaar\b/.test(sent(i)) && pl !== 'nog' && pl !== 'ook' && !/\?/.test(sent(i)) && !/^(keer|beetje|van)$/.test(n2)) flag(w.start, nx.end, 'niet een is geen.');
      if (l === 'niet' && /^(heb|hebt|heeft|hebben|wil|drink|drinkt|eet|koop|koopt|lees)$/.test(i > 0 && sp(i - 1) ? pl : '') && noun(nl) && nx.w === nl && !/^(thuis|veel|tijdens|mee|weg|eten|morgen|avond|buiten|hier|daar|fout|goed|nodig|kwijt|gelijk|vaak|alles)$/.test(nl) && !P.INF[nl] && !P.VD[nl] && !fin(nl).length && !/^(op|in|aan)$/.test(nl) && /^\s*([.,!?]|en |of |maar |$)/.test(T.slice(nx.end))) flag(w.start, nx.end, 'Before a noun without an article: geen.');
      if (l === 'niet' && /^(spreek|spreekt|spreken|praat)$/.test(pl) && /^(nederlands|engels|frans|duits|spaans|iers)$/.test(nl) && /^\s*[.!?]/.test(T.slice(nx.end))) flag(w.start, nx.end, 'Before a noun without an article: geen.');
      if (l === 'geen' && /^(een|de|het|mijn)$/.test(nl)) flag(w.start, nx.end, 'geen stands without ' + nx.w + '.');
      if (l === 'geen' && (ADJ.test(nl) && !P.N[nl] || /^(moe|klaar|thuis|getrouwd|ziek|blij|boos|bang)$/.test(nl)) && /^(ben|bent|is|zijn|was|waren)$/.test(pl) && /^\s*([.,!?]|$)/.test(T.slice(nx.end))) flag(w.start, nx.end, 'Before an adjective: niet.');
      if (l === 'geen' && /^(werk|woon|kom|ga|weet|kan|wil)$/.test(pl) && i > 1 && ws[i - 2].l === 'ik' && /^\s*[.!?]/.test(T.slice(w.end))) flag(w.start, w.end, 'Without a noun: niet.');
      /* ---- number ---- */
      if (NUM.test(l) && nl && P.SG[nl] && P.SG[nl] !== nl && !PL[nl] && !SGU.test(nl) && nx.w === nl && !(fin(nl).length && (SUBJ[n2] || !n2)) && !ADJ.test(nl) && !/^(half|kwart|over|voor|om|op)$/.test(pl) && !(i && /\d$|[.:]$/.test(T.slice(0, w.start).trim()))) flag(w.start, nx.end, 'More than one: ' + P.SG[nl] + '.');
      if (/^(veel|weinig|alle|beide|sommige)$/.test(l) && nl && /^(vriend|boek|kind|huis|stad|fiets|stoel|tafel|mens|auto|winkel|zus|broer|vrouw|appel|foto|straat|collega|kamer|dag|les|woord|vraag)$/.test(nl)) flag(w.start, nx.end, 'More than one: ' + P.SG[nl] + '.');
      if (w.w === l && /^(kinders|kinds|mans|boeks|huises|huizes|stads|fietss|vrouws|stoels|straats|honds|maands|weeks|jaars|broods|treins|krants|vriends|deurs|boots|schoens|voets|woords|dings|mens|bergs|staden|stadden|kinden|huisen|glassen|daggen|autoen|tafelen|kameren|meisjen|meisjens|briefen|jaaren|straaten|booms|appelen|dingens)$/.test(l) && l !== 'mens' && (P.SG[l.replace(/(s|es|en|den)$/, '')] || 1) && !/['-]$/.test(T.slice(0, w.start))) flag(w.start, w.end, 'Look at the plural of this word.');
      if (w.w === l && /^(auto|foto|oma|opa|baby|taxi|menu|radio|video|piano|kilo|pizza|agenda|paraplu|collega|euro)s$/.test(l)) flag(w.start, w.end, 'Look at the plural: ' + l.slice(0, -1) + "'s.");
      /* ---- relative die, dat ---- */
      if (l === 'die' && pl && A[pl] === 'het' && !PL[pl] && i > 1 && sp(i - 2) && /^(het|een|dit|dat|mijn|ons|geen)$/.test(ws[i - 2].l) && nl && !noun(nl) && !/^(meisje)$/.test('x') && !ADJ.test(nl) && !/e$/.test(nl.replace(/^(ze|je|we|hele)$/, 'x')) && nl !== 'de') flag(ws[i - 1].start, w.end, 'A het word takes dat.');
      /* two commas, questions */
      if (first(i) && /^(waar|wat|wanneer|waarom)$/.test(l) && /^(je|jij|u|hij|ze|we|wij)$/.test(nl) && fin(n2).length && (onlyVerb(n2)) && /^[^.!]*\?/.test(T.slice(w.start)) && !(nl === 'je' && P.N[n2]) && !/,/.test(sent(i))) flag(w.start, ws[i + 2].end, 'In a question the verb comes before ' + nx.w + '.');
      if (first(i) && l === 'hoe' && /^(oud|laat|lang|duur|ver)$/.test(nl) && /^(je|jij|u|hij|ze|het)$/.test(n2) && fin(n3).length && /^[^.!,]*\?/.test(T.slice(w.start)) && !(n2 === 'je' && P.N[n3])) flag(w.start, ws[i + 3].end, 'In a question the verb comes before ' + n2 + '.');
      if (first(i) && /^(doe|doet|doen)$/.test(l) && SUBJ[nl] && n2 && P.INF[n2] && !P.NV[n2]) flag(w.start, ws[i + 2].end, 'Dutch asks without doen: the verb first.');
      if (first(i) && l === 'hun' && /^(hebben|zijn|gaan|komen|wonen|willen|kunnen|moeten|doen|werken|spelen)$/.test(nl) && !(/^(eten|leven)$/.test(nl))) flag(w.start, nx.end, 'As the subject: zij or ze.');
      if (/^(met|van|aan|bij|naar|tegen|zonder|over)$/.test(l) && /^(ik|hij|wij|we|jij)$/.test(nl) && !fin(n2).length) flag(w.start, nx.end, 'After ' + w.w + ': mij, jou, hem, ons.');
      if (first(i) && l === 'jou' && noun(nl) || /^(is|zijn)$/.test(l) && nl === 'jou' && noun(n2) && first(i)) flag(w.start, ws[i + 1].end, 'Whose it is: jouw.');
      if (/^(is|zijn|met|in|van|naar|op)$/.test(l) && nl === 'u' && noun(n2) && !fin(n2).length && A[n2] && !ADJ.test(n2) && !/^(thuis|klaar|zeker|alles|de|het|een)$/.test(n2) && (l !== 'zijn' || 1) && !/^(is|zijn)$/.test(first(i) ? 'x' : /^(wat|waar|wie|hoe|dit|dat)$/.test(pl) ? 'x' : l) && !(/^(met|in|van|naar|op)$/.test(l) && ws[i + 3] && P.INF[ws[i + 3].l])) flag(w.start, ws[i + 2].end, 'Whose it is: uw.');
      if (l === 'me' && /^(moeder|vader|zus|broer|vriend|vriendin|ouders|naam|fiets)$/.test(nl)) flag(w.start, nx.end, 'In writing: mijn.');
      if (first(i) && /^(deze|die)$/.test(l) && /^(is|zijn)$/.test(nl) && /^(mijn|jouw|onze|ons)$/.test(n2) && /^(zus|zussen|broer|broers|moeder|vader|ouders|vriend|vriendin|man|vrouw|kinderen|kind|familie|oma|opa)$/.test(n3)) flag(w.start, nx.end, 'Pointing something out: dit or dat.');
      if (first(i) && l === 'wat' && /^(kleur|dag|taal|maat|stad|bus|trein|boek|film|straat)$/.test(nl)) flag(w.start, nx.end, 'Asking which one: welke, or welk for a het word.');
      if (/^(is|staat|ligt)$/.test(l) && (pl === 'er' || nl === 'er')) { var r0 = nl === 'er' ? 2 : 1, q1 = lw(i, r0), q2 = lw(i, r0 + 1); if ((NUM.test(q1) || q1 === 'veel') && PL[q2] && !A[q2] && !SGU.test(q2)) flag(w.start, ws[i + r0 + 1].end, 'More than one: the verb is plural too.'); }
    });
    function FORMS() { if (P.AE) return P.AE; P.AE = {}; 'groot:grote klein:kleine oud:oude nieuw:nieuwe mooi:mooie lelijk:lelijke goed:goede slecht:slechte lang:lange kort:korte leuk:leuke lief:lieve jong:jonge rood:rode blauw:blauwe groen:groene geel:gele wit:witte zwart:zwarte bruin:bruine grijs:grijze duur:dure goedkoop:goedkope druk:drukke rustig:rustige ziek:zieke aardig:aardige lekker:lekkere vol:volle schoon:schone vies:vieze snel:snelle hoog:hoge laag:lage breed:brede dik:dikke dun:dunne zwaar:zware makkelijk:makkelijke moeilijk:moeilijke belangrijk:belangrijke gezellig:gezellige warm:warme koud:koude grappig:grappige interessant:interessante vriendelijk:vriendelijke modern:moderne rijk:rijke sterk:sterke heerlijk:heerlijke prachtig:prachtige donker:donkere'.split(' ').forEach(function (z) { var p = z.split(':'); P.AE[p[1]] = p[0]; }); return P.AE; }
    function ahead(p) { for (var k = p.indexOf('(?='); k >= 0; k = p.indexOf('(?=', k + 1)) { var d = 0, q = k; for (; q < p.length; q++) { if (p[q] === '(') d++; else if (p[q] === ')' && !--d) break; } if (q === p.length - 1) return true; } return /[ ]$/.test(p); }
    /* ---- set phrases ---- */
    var L = '\\p{L}\\p{M}', B = '(?<![' + L + "'-])", E = '(?![' + L + '])', DAY = '(?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)', MON = '(?:januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)';
    [['de (?:oudst|grootst|kleinst|mooist|leukst|jongst|duurst|langst|snelst|lekkerst)(?=\\s*[.,!?])', 'After de: -e.'], ['(?:ben|bent|is|zijn) (?:' + NUMW + ') jaren', 'Age: … jaar.'], ['(?:ik heb|hij heeft|zij heeft|ze heeft) (?:' + NUMW + ') jaar(?: oud)?(?=\\s*[.,!?])', 'Age takes zijn: ik ben … jaar.'], ['(?:ben|bent|is) (?:honger|dorst|haast|gelijk|slaap)', 'Dutch says hebben here.'], ['ik ben (?:koud|warm)', 'For how you feel: ik heb het koud, warm.'],
      ["kost(?:en)? " + NUMW + " euro's", 'A sum of money: … euro.'], ['het kosten (?:' + NUMW + '|\\d)', 'One thing costs: het kost.'], ['(?:ga|gaat|gaan|ging|gingen) na (?:huis|bed|buiten|binnen)', 'To a place: naar.'], ['bij (?:bus|trein|fiets|auto|boot|tram|vliegtuig)', 'met de …'], ['met (?:trein|bus|fiets|tram|metro|boot)(?=\\s*(?:[.,!?]|naar|en|of|of|op|terug|gegaan|$))', 'met de …'], ['in ' + DAY, 'Days take op.'], ['op ' + MON, 'Months take in.'], ['op de (?:ochtend|middag|avond)', "In the morning: 's ochtends."],
      ['wacht(?:en|te|t)? voor (?:de |het )?(?:bus|trein|tram|mij|jou|hem|haar|vrienden)', 'wachten op.'], ['luister(?:t|en|de)? (?:de |het )?(?:muziek|radio)', 'luisteren naar.'], ['(?:hou|houd|houdt) (?:kaas|koffie|thee|muziek|katten|honden|vis|vlees|chocola|chocolade|jou|voetbal|brood|bier|wijn|lezen|koken|zwemmen)', 'houden van.'], ['vind(?:t|en)? (?:leuk|mooi|lekker|goed) (?:de|het|een|mijn|deze|dit)', 'The adjective goes to the end.'], ['voel (?:niet|ziek|moe|goed|beter)', 'The verb is zich voelen: ik voel me.'],
      ['(?<=[a-zé,] )(?<!Goede )(?:Maandag|Dinsdag|Woensdag|Donderdag|Vrijdag|Zaterdag|Zondag|Januari|Februari|April|Juni|Juli|Augustus|September|Oktober|November|December)', 'Days and months take a small letter.'], ['(?:nederlandse?|engelse?|duitse?|spaanse?|ierse?|italiaanse?|franse|nederlander|engelsman|belgische?|amerikaanse?)', 'Languages and countries take a capital letter.'],
      ['(?:groter|kleiner|ouder|jonger|beter|langer|korter|mooier|duurder|leuker|sneller|lekkerder|goedkoper|warmer|kouder|hoger|meer) als (?:ik|jij|hij|zij|(?:mijn|de|het|een|jouw) [' + L + ']+)(?=[.,!?])', 'After a comparison: dan.'], ['(?:zo|even|net zo) (?:groot|klein|oud|jong|lang|goed|duur|mooi|leuk|snel) dan', 'After zo … : als.'], ['meer (?:groot|klein|mooi|oud|leuk|duur|snel|lang|jong|goedkoop|warm|koud|goed|lekker|rustig) dan', 'The comparison takes -er.'], ['goeder', 'beter.'], ['veeler', 'meer.'], ['(?:een )?(?:wat|veel) kind', 'More than one: kinderen.'],
      ['ik like', ''], ['in (?:twee|drie|vier|vijf|zes|zeven|acht|negen|tien|elf|twaalf) uur(?= (?:kom|ga|eet|werk|begin))', 'At a time: om … uur.'], ['(?:ga|gaat|gaan) (?:naar )?thuis', 'To home: naar huis.'], ['(?:ben|is|zijn|bent) (?:naar )?huis', ''], ['(?:ik|hij|zij|ze|wij|we) (?:ben|is|zijn|blijf|blijft) huis', 'At home: thuis.'], ['kom van (?:Ierland|Engeland|Nederland|Schotland|Duitsland|Frankrijk|Spanje|Italië|Amerika|België|Dublin|Cork|Londen)', 'Where you are from: uit.'], ['komt van (?:Ierland|Engeland|Nederland|Schotland|Duitsland|Frankrijk|Spanje|Italië|Amerika|België|Dublin|Cork|Londen)', 'Where you are from: uit.'],
      ['om (?:te )?' + '(?:koop|eet|drink|zie|leer|werk)(?=\\s*[.,!?])', 'After te comes the infinitive.'], ['(?:een )?beetje van (?:melk|suiker|water|brood|kaas)', 'een beetje, without van.'], ['(?:een )?(?:kopje|glas|fles|stuk|stukje|kilo|pak) van (?:koffie|thee|water|melk|wijn|bier|taart|appels|kaas|brood)', 'Without van: een kopje koffie.'], ['de hele dagen', ''], ['(?:mijn|jouw) (?:de|het|een)', 'One of the two, not both.'], ['ik (?:heet|heten) naam', ''], ['mijn naam heet', 'mijn naam is, or ik heet.']
    ].forEach(function (r) { if (!r[1]) return; var cs = /\(\?:Maandag|\(\?:nederlandse|Ierland/.test(r[0]), re = new RegExp(B + r[0] + (ahead(r[0]) ? '' : E), 'gu' + (cs ? '' : 'i')), m; while ((m = re.exec(T))) flag(m.index, m.index + m[0].length, r[1]); });
    return out.sort(function (a, b) { return a.start - b.start; });
  } });
/* Checks of a conversation turn (desk/core/core.js asks for the types it does not know): a question, with its mark or a question word first;
 * proof: no mistake the writing check knows. The label then says which one. */
Desk.lang.check = function (c, text) {
  if (c.type === 'question') return { pass: /\?/.test(text) || /^[^\p{L}]*(hoe|wat|waar|wie|wanneer|waarom|welke?|is|zijn|heeft|heb|hebt|kunt|kun|kan|mag|wilt|wil|staat|weet|komt|kom|gaat|ga|zullen)(?![\p{L}])/iu.test(text), detail: '' };
  if (c.type === 'proof') { var r = Desk.lang.proof ? Desk.lang.proof(String(text)) : [], f = r && r.length ? r[0] : null; c.label = f ? '\u201C' + String(text).slice(f.start, f.end) + '\u201D: ' + f.msg.replace(/[.]$/, '') : 'the right forms'; return { pass: !f, detail: '' }; }
  return { pass: true, detail: '' };
};
/* A verb table prints X (or Y), allé(e), allé(e)(s). A learner types one of them, so each one is right. */
(function (L) {
  function forms(x) {
    x = String(x || ''); if (!/\((or |e\)|s\)|es\))/.test(x)) return [x];
    var m = /^(.*?) \(or (.*)\)([!?.]?)$/.exec(x), base = m ? m[1] + m[3] : x, list = [base], out = [];
    if (m) m[2].split(/, /).forEach(function (y) { list.push((/ /.test(y) || !/ /.test(base) ? y : y + base.slice(base.indexOf(' '))) + (/[!?.]$/.test(y) || / /.test(base) && !/ /.test(y) ? '' : m[3])); });
    list.forEach(function (w) { var ws = [w]; for (;;) { var k = /\((e|s|es)\)/.exec(ws[0]); if (!k) break; ws = ws.map(function (z) { return z.replace(k[0], k[1]); }).concat(ws.map(function (z) { return z.replace(k[0], ''); })); } out = out.concat(ws.filter(function (z) { return !/ss$/.test(z); })); });
    return out;
  }
  var g0 = L.grade; L.verbForms = forms;
  if (g0) L.grade = function (given, it) { var fs = forms(it.x); return fs.length < 2 ? g0(given, it) : g0(given, Object.assign({}, it, { x: it.x, alts: fs.concat(it.alts || []) })); };
})(Desk.lang);
/* ze and zij, je and jij, we and wij as the subject are the same answer (panel r4): Ze heet Willemien for Zij heet Willemien, Hoe heet jij? for Hoe heet je? */
(function (L) {
  /* the letter names of lesson 2.1, in Dutch spelling or as the table writes their sound: a name spelt with them is its letters (desk/core/pages.js).
     ee is the Dutch e; ij and Griekse ij are the y of a name like Doyle */
  L.letterNames = { a: 'A', aa: 'A', ah: 'A', bee: 'B', be: 'B', bay: 'B', cee: 'C', ce: 'C', say: 'C', dee: 'D', de: 'D', day: 'D', e: 'E', ee: 'E', ay: 'E', ef: 'F', eff: 'F', gee: 'G', ge: 'G', khay: 'G',
    ha: 'H', hah: 'H', i: 'I', ie: 'I', jee: 'J', je: 'J', yay: 'J', ka: 'K', kah: 'K', el: 'L', em: 'M', en: 'N', o: 'O', oo: 'O', oh: 'O', pee: 'P', pe: 'P', pay: 'P', kuu: 'Q', ku: 'Q',
    er: 'R', err: 'R', es: 'S', ess: 'S', tee: 'T', te: 'T', tay: 'T', u: 'U', uu: 'U', vee: 'V', ve: 'V', vay: 'V', wee: 'W', we: 'W', way: 'W', iks: 'X', ij: 'Y', ypsilon: 'Y', ipsilon: 'Y',
    'griekse ij': 'Y', 'griekse y': 'Y', zet: 'Z', zed: 'Z' };
  var g0 = L.grade, W = { zij: 'ze', jij: 'je', wij: 'we' };
  function weak(s) { var t = L.fold(String(s || '')).split(' '); return t.map(function (w, i) { return (i === 0 || i === t.length - 1) && W[w] ? W[w] : w; }).join(' '); }   /* first or last: never jij boek */
  if (g0) L.grade = function (given, it) { var r = g0(given, it); if (r.ok) return r; var g = weak(given); return [it.x].concat(it.alts || []).some(function (a) { return a && weak(a) === g; }) ? { ok: true, near: false, note: '' } : r; };
})(Desk.lang);
/* de and het are graded lightly (docs/dutch/PLAN.md): an answer of three or more words whose only fault is de for het or het for de, with what follows from it
   (die for dat, deze for dit, the adjective's -e), counts as right and says which article it is. Shorter answers, which are the ones that teach de and het, stay strict. */
(function (L) {
  var g0 = L.grade, SWAP = { de: 'het', het: 'de', die: 'dat', dat: 'die', deze: 'dit', dit: 'deze' };
  function words(s) { return L.fold(String(s || '')).split(' ').filter(Boolean); }
  function note(given, it) {
    var g = words(given); if (g.length < 3) return '';
    var acc = [it.x].concat(it.alts || []).filter(Boolean), i, a, k, d, art, shown;
    for (i = 0; i < acc.length; i++) {
      a = words(acc[i]); if (a.length !== g.length) continue;
      d = []; for (k = 0; k < a.length; k++) if (a[k] !== g[k]) d.push(k);
      if (!d.length || d.length > 3) continue;
      art = -1;
      if (!d.every(function (j) {
        if ((a[j] === 'de' && g[j] === 'het') || (a[j] === 'het' && g[j] === 'de')) { if (art < 0) art = j; return true; }
        if (SWAP[a[j]] === g[j] && /^(die|dat|deze|dit)$/.test(a[j])) return true;
        return j > 0 && d.indexOf(j - 1) >= 0 && (a[j] + 'e' === g[j] || g[j] + 'e' === a[j]) && a[j].length > 2;
      }) || art < 0) continue;
      shown = a.slice(art, art + 2); if ((d.indexOf(art + 1) >= 0 || /..e$/.test(a[art + 1] || '')) && a[art + 2] && !/^(is|zijn|was|waren|heeft|hebben|staat|ligt|en|maar|of)$/.test(a[art + 2])) shown.push(a[art + 2]);
      return 'Right, but: ' + shown.join(' ') + '.';
    }
    return '';
  }
  L.articleNote = note;
  if (g0) L.grade = function (given, it) { var r = g0(given, it); if (r.ok) return r; var n = note(given, it); return n ? { ok: true, near: true, note: n } : r; };
})(Desk.lang);
