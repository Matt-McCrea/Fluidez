/* DESK LITE: builds a Desk.lang adapter from a practice app's own text rules, verbs and words.
 * Each desk/<lang>/lang.js calls Desk.lite({...}) and sets Desk.lang. */
(function () {
  'use strict';
  var PUNCT = /[.,;:!?¿¡"“”„«»()…؟،؛]/g;
  /* the small words of each language, by kind. 'a verb': to be and to have */
  var SMALL = {
    fr: {
      'a pronoun': 'je tu il elle on nous vous ils elles me te se moi toi lui leur eux y en le la les l',
      'an article': 'le la les l un une des du au aux',
      'a verb': 'suis es est sommes êtes sont étais était étions étiez étaient ai as a avons avez ont avais avait avions aviez avaient',
      'a possessive': 'mon ma mes ton ta tes son sa ses notre nos votre vos leurs',
      'a negative': 'ne pas jamais rien personne', 'this or that': 'ce cet cette ces ça cela', 'a question word': 'que quoi qui où quand comment combien pourquoi quel quelle quels quelles',
      'a preposition': 'à de en dans sur sous chez pour par avec sans vers entre', 'a linking word': 'et ou mais car donc'
    },
    nl: {
      'a pronoun': 'ik jij je hij zij ze wij we jullie u mij me jou hem haar het ons hen hun er',
      'an article': 'de het een', 'a verb': 'ben bent is zijn was waren heb hebt heeft hebben had hadden',
      'a possessive': 'mijn jouw je uw zijn haar ons onze hun jullie', 'a negative': 'niet geen nooit niets niemand', 'this or that': 'dit dat deze die', 'a question word': 'wie wat waar wanneer hoe waarom welke welk',
      'a preposition': 'in op aan bij uit van naar met zonder voor achter onder boven naast tussen tegen te om', 'a linking word': 'en of maar want dus'
    },
    ga: {
      'a pronoun': 'mé tú sé sí muid sinn sibh siad é í iad thú mise tusa seisean sise muidne sibhse siadsan eisean ise iadsan',
      'the article': 'an na', 'a verb': 'tá níl bhfuil nach bíonn bhí raibh beidh bheadh is ní ba',
      'a possessive': 'mo do a ár bhur', 'this or that': 'seo sin siúd', 'a question word': 'cé cad céard cá cathain conas cén',
      'a preposition': 'ag ar as chuig de do faoi i in idir le ó roimh thar trí um go', 'a linking word': 'agus nó ach mar má'
    }
  };
  Desk.lite = function (o) {
    var T = o.text, idx = null, base = o.dataBase || '../../' + o.app + '/data/';
    function bareW(s) { return o.bare ? o.bare(s) : T.bare ? T.bare(s) : T.loose ? T.loose(s) : String(s).toLowerCase(); }
    function fold(s) { s = String(s == null ? '' : s).replace(PUNCT, ' ').replace(/\s+/g, ' ').trim(); return (T.strip ? T.strip(s) : T.fold ? T.fold(s) : s).toLowerCase().replace(/[’‘`´ʼ]/g, "'"); }
    function looseAll(s) { return String(s).split(/\s+/).map(bareW).join(' '); }
    function grade(given, it) {
      var acc = [it.x].concat(it.alts || []).filter(Boolean), r = T.check(given, acc), g = fold(given);
      if (r !== 'good' && r !== 'near' && acc.some(function (a) { return fold(a) === g; })) r = 'good';
      if (r !== 'good' && r !== 'near' && o.code === 'nl') { var gw = weak(given); if (gw !== g && acc.some(function (a) { return weak(a) === gw; }) || acc.some(function (a) { var w = weak(a); return w !== fold(a) && (w === g || w === gw); })) r = 'good'; }
      if (r !== 'good' && o.latin && /[a-z]/i.test(given)) { var lg = latin(given); if (acc.concat(it.tr || []).some(function (a) { return /[a-z]/i.test(a) && latin(a) === lg; })) r = 'good'; }
      if (r === 'good') return { ok: true, near: false, note: '' };
      /* in a sentence too: a for à, ou for où, ferme for fermé is another word */
      if (r === 'near' && o.code === 'fr') { var xw = otherWord(g, acc); if (xw) return { ok: false, near: false, note: 'Look at the accent: \u201C' + xw + '\u201D is another word.' }; }
      if (r === 'near') return { ok: true, near: true, note: (Desk.dot || String)((o.nearNote || 'Right, but look at the accents') + ': ' + String(acc.filter(function (a) { return looseAll(fold(a)) === looseAll(g); })[0] || acc[0])) };
      return { ok: false, near: false, note: '' };
    }
    /* Dutch: zij, jij, wij said without stress, where they are the subject: first in the sentence or after a link word and before a verb, or right after the verb of a question. je before a noun (your) stays as it is. */
    function weak(s) {
      var WK = { zij: 'ze', jij: 'je', wij: 'we' };
      return String(s).split(/(?<=[.?!;:,])\s+/).map(function (sn) {
        var t = fold(sn).split(' '), q = /\?\s*$/.test(sn);
        return t.map(function (w, i) {
          if (!WK[w]) return w; var nx = t[i + 1] || '', pv = t[i - 1] || '', verb = function (z) { return !!z && lex.isVerb(z) || /^(ben|bent|is|zijn|was|waren|heb|hebt|heeft|hebben|had|hadden|ga|gaat|gaan|kom|komt|komen|kan|kunt|kunnen|wil|wilt|willen|moet|moeten|mag|mogen|zal|zult|zullen|woon|woont|wonen|werk|werkt|werken)$/.test(z); };
          if ((i === 0 || /^(en|maar|want|of|dus)$/.test(pv)) && verb(nx)) return WK[w];
          if (/^(dat|omdat|als|terwijl|wanneer|waar|wat|wie|hoe)$/.test(pv) && i > 0 && t.length > i + 1) return WK[w];
          if (i > 0 && i < 3 && verb(pv) && !(nx && entries(nx).some(function (e) { return e.word && /^(n|adj)$/.test(e.word.pos); }))) return WK[w];
          return w;
        }).join(' ');
      }).join(' ');
    }
    function otherWord(g, acc) {
      var a = g.split(/[\s']+/), hit = '';
      var m = acc.map(function (x) { return fold(x).split(/[\s']+/); }).filter(function (b) { return b.length === a.length && b.every(function (w, i) { return bareW(w) === bareW(a[i]); }); });
      if (!m.length || m.some(function (b) { return b.every(function (w, i) { return w === a[i] || T.check(a[i], [w]) !== 'wrong'; }); })) return '';
      m[0].some(function (w, i) { if (w !== a[i] && T.check(a[i], [w]) === 'wrong') { hit = a[i]; return true; } return false; }); return hit;
    }
    /* a learner who does not have the script yet may type the sounds */
    function latin(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim(); }
    function slip(given, acc) { try { var s = T.slip(given, acc); return typeof s === 'string' ? s : s && s.note || ''; } catch (e) { return ''; } }
    function words(text) {
      var out = [], re = o.wordRe || /[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu, m; text = String(text || ''); re.lastIndex = 0;
      while ((m = re.exec(text))) out.push({ w: m[0], start: m.index, end: m.index + m[0].length });
      return out;
    }
    /* ---- look-up over the practice app's verbs and words, loaded when first needed ---- */
    function load() {
      if (load.p) return load.p;
      load.p = Promise.all((o.data || ['verbs.js', 'words.js']).map(function (f) { return Desk.script(base + f); })).then(build).catch(function (e) { load.p = null; throw e; });
      return load.p;
    }
    function build() {
      idx = { form: Object.create(null), list: [] };
      function add(form, ref) { if (!form) return; var k = bareW(fold(form)); (idx.form[k] = idx.form[k] || []).push(ref); }
      (window[(o.dataGlob || o.glob) + '_VERBS'] || []).forEach(function (v) {
        var head = v.v || v.inf, e = { x: head, en: /^to /.test(v.en) ? v.en : 'to ' + v.en, verb: v, r: v.r != null ? v.r : v.rank != null ? v.rank : 9999 }; idx.list.push(e); add(head, { e: e });
        (function walk(node, path) {
          if (!node) return;
          if (typeof node === 'string') { add(node.replace(/\{.*?\}/g, ''), { e: e, path: path }); return; }
          if (Array.isArray(node)) { if (o.arrayForms) { node.forEach(function (n, i) { walk(n, path.concat(i)); }); } else walk(node[0], path); return; }
          Object.keys(node).forEach(function (k) { walk(node[k], path.concat(k)); });
        })(v.f || (o.forms ? o.forms(v) : { pres: v.pres, past: v.past, imp: v.imp, fut: v.fut, ptc: v.ptc, adv: v.adv }), []);   /* o.forms(v): a language whose verb data has other fields (Greek) names what to index */
      });
      (window[(o.dataGlob || o.glob) + '_WORDS'] || []).forEach(function (w) { var x = w[o.code], e = { x: x, en: w.en, word: w, r: w.r || 9999 }; idx.list.push(e); add(x, { e: e }); x.split(' ').length === 2 && add(x.split(' ')[1], { e: e }); ['pl', 'f', 'fem', 'mpl', 'fpl', 'gs', 'dim'].forEach(function (k) { if (typeof w[k] === 'string') add(w[k], { e: e, path: [k] }); }); });
      if (o.extra) o.extra(idx, add);
      return idx;
    }
    function info(h) { return o.info ? o.info(h) : ''; }
    function lookup(q) {
      q = String(q || '').trim(); if (!q) return [];
      var more = Desk.search && Desk.search.load ? Desk.search.load().catch(function () {}) : Promise.resolve();
      return Promise.all([load(), more]).then(function () {
        var out = [], seen = [], texts = Object.create(null), k = bareW(fold(q)), en = q.toLowerCase(), en1 = en.length > 4 ? en.replace(/([^s])s$/, '$1') : en, ks = [k].concat(o.prefixes ? o.prefixes(k) : []);
        function push(e, path) { if (seen.indexOf(e) >= 0 || out.length >= 12) return; seen.push(e); texts[bareW(fold(e.x))] = 1; out.push({ x: Desk.lang && Desk.lang.withArticle ? Desk.lang.withArticle(e.x, e.word) : e.x, en: e.en, info: [info({ e: e, path: path }), path && o.path ? o.path(path, e) : ''].filter(Boolean).join('. '), table: o.table ? o.table(e, path) : null }); }
        function add(g, note) { var t = bareW(fold(head(g.x))); if (texts[t] || out.length >= 12) return; texts[t] = 1; out.push({ x: g.x, en: g.en, info: note }); }
        /* the unit's own words and the glosses of its texts come first, then its phrases with this word in them */
        var C = chapterWords(), exact = C.filter(function (g) { return ks.indexOf(g.k) >= 0; }), inside = C.filter(function (g) { return exact.indexOf(g) < 0 && g.k.split(' ').some(function (w) { return ks.indexOf(w) >= 0 || o.prefixes && o.prefixes(w).indexOf(k) >= 0; }); });
        var cc = Desk.currentChapter && Desk.currentChapter(); exact.slice(0, 3).concat(inside.slice(0, 4)).forEach(function (g) { add(g, cc && cc.library ? 'From this text' : 'From this unit'); });   /* the reading shelf is not a unit */
        (idx.form[k] || []).slice().sort(function (a, b) { return a.e.r - b.e.r; }).forEach(function (h) { push(h.e, h.path); });
        if (o.prefixes && !(idx.form[k] || []).length) ks.slice(1).forEach(function (kk) { (idx.form[kk] || []).forEach(function (h) { push(h.e, h.path); }); });
        var W = courseWords();
        if (k.length > 1) W.filter(function (g) { return ks.indexOf(g.k) >= 0 || k.length > 2 && g.k.split(' ').length < 5 && g.k.split(' ').indexOf(k) >= 0; }).sort(function (a, b) { return a.k.length - b.k.length; }).slice(0, 4).forEach(function (g) { add(g, 'From the course'); });
        function has(t) { t = ' ' + String(t).toLowerCase().replace(/[(),;]/g, ' ') + ' '; return t.indexOf(' ' + en + ' ') >= 0 || t.indexOf(' ' + en1 + ' ') >= 0; }
        idx.list.filter(function (e) { return has(e.en); }).sort(function (a, b) { return a.en.length - b.en.length || a.r - b.r; }).forEach(function (e) { push(e); });
        if (out.length < 6) W.filter(function (g) { return has(g.en); }).sort(function (a, b) { return a.en.length - b.en.length; }).slice(0, 4).forEach(function (g) { add(g, 'From the course'); });
        if (!out.length && k.length > 2) Object.keys(idx.form).filter(function (f) { return f.indexOf(k) === 0; }).slice(0, 8).forEach(function (f) { push(idx.form[f][0].e, idx.form[f][0].path); });
        return out;
      });
    }
    function head(x) { return String(x).replace(/\s*\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(); }
    function keyed(g) { return { x: g.x, en: g.en, k: bareW(fold(head(g.x))) }; }
    /* words the open unit lists or glosses: lesson words first, then the glosses of the text on the page */
    function chapterWords() {
      var c = Desk.currentChapter && Desk.currentChapter(); if (!c) return [];
      if (c._lw) return c._lw;
      var l = []; (c.story || []).concat(c.texts || [], c.hear || []).forEach(function (s) { l = l.concat(s.gloss || []); }); (c.lessons || []).forEach(function (x) { l = l.concat(x.words || []); });
      return (c._lw = l.map(keyed));
    }
    var CW = null;
    function courseWords() { if (CW) return CW; var S = window.DESK_SEARCH; if (!S || !S.words) return []; return (CW = S.words.map(function (w) { return keyed({ x: w[0], en: w[1] }); })); }

    /* ---- verbs: the conjugation tables the Verbs screen shows. o.conj.tenses(verb) -> [{id,name,te,rows:[[person, form]]}] ---- */
    function verbEntries() { return idx ? idx.list.filter(function (e) { return e.verb; }) : []; }
    function clean(f) { return String(f == null ? '' : f).replace(/\{.*?\}/g, '').trim(); }
    var conj = o.conj ? {
      list: function () { var B = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 }, bd = function (e) { return o.bandFirst ? B[e.verb && e.verb.b] || 9 : 0; }; return verbEntries().slice().sort(function (a, b) { return bd(a) - bd(b) || a.r - b.r; }).map(function (e) { return { inf: e.x, en: e.en }; }); },
      find: function (q) {
        q = String(q || '').trim(); if (!q || !idx) return [];
        var out = [], seen = {}, k = bareW(fold(q)), en = q.toLowerCase().replace(/^to /, '');
        function add(e, form) { if (!seen[e.x] && out.length < 30) { seen[e.x] = 1; var r = { inf: e.x, en: e.en }; if (form) r.form = form; out.push(r); } }
        var V = verbEntries();
        V.forEach(function (e) { if (bareW(fold(e.x)) === k) add(e); });
        (idx.form[k] || []).forEach(function (h) { if (h.e.verb) add(h.e, q); });
        V.forEach(function (e) { if (bareW(fold(e.x)).indexOf(k) === 0) add(e); });
        if (/^[a-z ]+$/.test(en)) V.forEach(function (e) { if ((' ' + String(e.en).toLowerCase().replace(/^to /, '').replace(/[(),;\/]/g, ' ') + ' ').indexOf(' ' + en + ' ') >= 0) add(e); });
        return out;
      },
      tables: function (inf) {
        var e = verbEntries().filter(function (x) { return x.x === inf; })[0]; if (!e) return [];
        return (o.conj.tenses(e.verb, e) || []).map(function (t) { return { id: t.id, name: t.name, te: t.te, ro: t.ro, rows: t.rows.map(function (r) { return [r[0], clean(r[1])].concat(r.slice(2)); }).filter(function (r) { return r[1]; }) }; }).filter(function (t) { return t.rows.length; });
      }
    } : null;
    /* closed groups of small words, for hints. A word may stand in two groups (het, zijn, la): then its kind is not named unless the other word has only one of them */
    var KIND = Object.create(null); Object.keys(SMALL[o.code] || {}).forEach(function (k) { SMALL[o.code][k].split(' ').forEach(function (w) { w = fold(w); (KIND[w] = KIND[w] || []).push(k); }); });
    function smallKinds(w) { return KIND[fold(w)] || []; }
    function smallKind(w) { return smallKinds(w)[0] || ''; }
    /* forms that the word lists do not spell out: adjectives with -e and -er (groot, grote, groter), participles with -e, -s, -es (sorti, sorties), plurals in -s and -en */
    function moreForms() {
      if (idx.more) return idx.more; var M = idx.more = Object.create(null); if (o.code !== 'fr' && o.code !== 'nl') return M;
      function add(f, e) { var k = bareW(fold(f)); (M[k] = M[k] || []).push(e); }
      idx.list.forEach(function (e) {
        var x = fold(e.x).replace(/^(le |la |les |l'|un |une |de |het |een )/, ''), w = e.word; if (/ /.test(x)) return;
        if (w && typeof w.ae === 'string') { var ae = fold(w.ae); [ae, ae + 'r', ae + 're', x + 'st', x + 'ste', x + 's'].forEach(function (z) { add(z, e); }); }
        if (w && o.code === 'fr') { [x].concat([w.fem, w.mpl, w.fpl, w.pl].filter(function (z) { return typeof z === 'string' && !/ /.test(z); })).forEach(function (b) { add(b, e); add(b + 's', e); }); if (/^(adj|n)/.test(w.pos || '')) { add(x + 'e', e); add(x + 'es', e); } }
        var v = e.verb, pp = v && (v.f && v.f.pp || v.pp); if (Array.isArray(pp)) pp = pp[0]; if (o.code === 'fr' && typeof pp === 'string') ['e', 's', 'es'].forEach(function (z) { add(pp + z, e); }); if (o.code === 'nl' && typeof pp === 'string') add(pp + 'e', e);
      });
      return M;
    }
    function entries(w) { if (!idx) return []; var k = bareW(fold(w)); return (idx.form[k] || []).map(function (h) { return h.e; }).concat(moreForms()[k] || []); }
    var lex = {
      known: function (w) { return !!idx && (!!smallKind(w) || entries(w).length > 0 || !!o.base && entries(o.base(w)).length > 0 || fold(w).split(/['-]/).every(function (z) { return z.length < 2 || smallKind(z) || entries(z).length > 0; })); },
      isVerb: function (w) { var e = entries(w); return e.some(function (x) { return x.verb; }) && !e.some(function (x) { return x.word && x.word.pos !== 'v'; }); },
      sameLemma: function (a, b) { var x = entries(a), y = entries(b); return x.some(function (e) { return y.indexOf(e) >= 0; }); }
    };
    if (SMALL[o.code]) { lex.smallKind = smallKind; lex.smallKinds = smallKinds; lex.closed = function (w) { return !!smallKind(w); }; }
    /* Irish: fear for féar is another word. The word given, where it is in the word list as it was typed. */
    if (o.code === 'ga') lex.pairWord = function (given, forms) {
      if (!idx) return ''; var ex = idx.exact || (idx.exact = idx.list.reduce(function (m, e) { if (e.word) m[fold(e.x)] = 1; return m; }, Object.create(null))), a = fold(given).split(' '), hit = '';
      forms.some(function (x) { var b = fold(x).split(' '); if (b.length !== a.length || !b.every(function (w, i) { return bareW(w) === bareW(a[i]); })) return false; b.some(function (w, i) { if (w !== a[i] && ex[a[i]]) { hit = a[i]; return true; } return false; }); return true; });
      return hit;
    };
    return Object.assign({ code: o.code, conj: conj, name: o.name, dir: o.dir || 'ltr', bcp: o.bcp, practice: { url: '../../' + o.app + '/', name: o.appName, audio: { js: '../../' + o.app + '/data/' + (o.audioFile || 'word-audio.js'), glob: o.glob + (o.audioFile ? '_AUDIO' : '_WORD_AUDIO'), base: o.phoneAudio || '../../' + o.app + '/', strip: o.phoneAudio ? 'audio/' : '', suffix: o.audioSuffix || '' } }, accents: o.accents || [], fold: fold, grade: grade, words: words, lookup: lookup, ready: load,
      proof: o.proof ? function (t) { return idx ? o.proof(t, idx, { fold: fold, bare: bareW, words: words }) : load().then(function () { return o.proof(t, idx, { fold: fold, bare: bareW, words: words }); }); } : null, proofNote: o.proofNote || '', levels: o.levels || null, base: o.base || null, audioBase: o.audioBase || undefined, sayAs: o.sayAs || null }, lex);   /* audioBase: the clips are served from their own repo (core.js bundle) */
  };
})();
