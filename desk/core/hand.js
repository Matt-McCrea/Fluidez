/* The look-up for a word clicked in a text, for the desks built on lite.js (fr nl ru ar ga). Load after lite.js and before lang.js.
 * A clicked word gets only its own cards: the hand list (data/lookup.js, window.DESK_LOOKUP = {forms, names, add}, built by
 * tools/desk/build-lookup-lite.js from tools/desk/src/<lang>/lookup.txt), the unit's and the course's word, the dictionary form of it,
 * then the same with its ending or changed start taken off. Never words that only begin with the same letters, never English meanings. */
(function () {
  'use strict';
  var D = window.Desk, lite = D.lite;
  /* [ending, what to put in its place, what to say]: tried only when nothing else is found */
  var RULES = {
    fr: [[/s$/, '', 'plural'], [/x$/, '', 'plural'], [/aux$/, 'al', 'plural'], [/e$/, '', 'feminine'], [/es$/, '', 'feminine plural'], [/ère$/, 'er', 'feminine'], [/euse$/, 'eux', 'feminine'], [/euse$/, 'eur', 'feminine'], [/ive$/, 'if', 'feminine'], [/enne$/, 'en', 'feminine'], [/onne$/, 'on', 'feminine'], [/elle$/, 'el', 'feminine'], [/trice$/, 'teur', 'feminine'], [/ement$/, 'e', '-ment makes it "-ly"'], [/ment$/, '', '-ment makes it "-ly"'], [/(e|es|ent|ez|ons|é)$/, 'er', 'a form of the verb']],
    nl: [[/e$/, '', 'with the ending -e'], [/en$/, '', 'plural'], [/s$/, '', 'plural or with -s'], [/([aeou])([bdfgklmnprst])e$/, '$1$1$2', 'with the ending -e'], [/([aeou])([bdfgklmnprst])en$/, '$1$1$2', 'plural'], [/([bdfgklmnprst])\1en?$/, '$1', 'with an ending'], [/ven$/, 'f', 'plural'], [/zen$/, 's', 'plural'], [/([aeou])ven?$/, '$1$1f', 'with an ending'], [/([aeou])zen?$/, '$1$1s', 'with an ending'], [/(tje|je|pje|etje)s?$/, '', 'a small one, with -je'], [/er$/, '', 'more, with -er'], [/st$/, '', 'most, with -st'], [/ste$/, '', 'most, with -st'], [/d$/, 'den', 'a past participle']],
    ru: [[/(ая|ое|ые|ого|ому|ым|ом|ую|ой|ых|ыми)$/, 'ый', 'a form of the adjective'], [/(ая|ое|ие|ого|ому|им|ом|ую|ой|их|ими)$/, 'ий', 'a form of the adjective'], [/(ая|ое|ого|ому|ым|ом|ую|ой|ые|ых|ими?)$/, 'ой', 'a form of the adjective'], [/(яя|ее|ие|его|ему|им|ем|юю|ей|их|ими)$/, 'ий', 'a form of the adjective'], [/о$/, 'ый', 'the adverb'], [/(а|у|ом|е|ы|ов|ам|ами|ах|и)$/, '', 'a form of the noun'], [/(у|ы|е|ой|ам|ами|ах|и)$/, 'а', 'a form of the noun'], [/(ю|и|е|ей|ям|ями|ях)$/, 'я', 'a form of the noun'], [/(я|ю|ем|и|ей|ям|ями|ях)$/, 'ь', 'a form of the noun'], [/(я|ю|ем|и|ей|ям|ями|ях)$/, 'й', 'a form of the noun'], [/(и|ию|ией|ии|ям)$/, 'ия', 'a form of the noun'], [/(а|у|ом|е)$/, 'о', 'a form of the noun'], [/(я|ю|ем|и)$/, 'е', 'a form of the noun'], [/(ка|ку|кой|ке|ки)$/, 'ка', 'a form of the noun'], [/(ла|ло|ли)$/, 'ть', 'past'], [/л$/, 'ть', 'past']],
    ga: [[/a$/, '', 'plural or genitive'], [/e$/, '', 'more, most, or the genitive'], [/i([^aeiouáéíóú]+)e$/, '$1', 'more, most, or the genitive'], [/i([^aeiouáéíóú]+)$/, '$1', 'genitive or plural'], [/aí$/, 'ach', 'more, most, or plural'], [/í$/, 'each', 'more, most, or plural'], [/í$/, 'iúil', 'more or most'], [/úla$/, 'úil', 'more, most, or plural'], [/(anna|acha|eanna|eacha|í|aí|ta|te|tha)$/, '', 'plural'], [/(inn|imid|ann|eann|adh|eadh|aim|im|aíonn|íonn|óidh|eoidh|tar|tear|adh|eadh|íodh|aíodh|faidh|fidh|fear|far|aítear|ítear|faí|fí|óinn|fainn)$/, '', 'a form of the verb'], [/(aíonn|aítear|aíodh|aím|óidh|ófar|ófaí)$/, 'aigh', 'a form of the verb'], [/(íonn|ítear|íodh|ím|eoidh|eofar|eofaí)$/, 'igh', 'a form of the verb']], ar: []
  };
  D.lite = function (o) {
    var idx = null, ex = o.extra, T = o.text, H = window.DESK_LOOKUP || {}, forms = Object.assign(Object.create(null), H.forms), names = Object.assign(Object.create(null), H.names);
    o.extra = function (i, add) {
      idx = i; if (ex) ex(i, add);
      if (o.code === 'ga') i.list.forEach(function (e) { if (e.verb) { if (e.verb.vn) add(e.verb.vn, { e: e, path: ['vn'] }); if (e.verb.va) add(e.verb.va, { e: e, path: ['va'] }); } });
      (H.add || []).forEach(function (w) { var e = { x: w[0], en: w[1], note: w[2] || '', r: 2000 }; i.list.push(e); add(w[0], { e: e }); var s = strip(w[0]); if (s !== w[0]) add(s, { e: e }); });
    };
    var lang = lite(o), all = lang.lookup;
    if (/^(ru|ar|lev)$/.test(o.code)) { var rekey = function (m) { var out = Object.create(null); Object.keys(m).forEach(function (k) { var x = key(k); out[x] = out[x] && Array.isArray(out[x][0]) ? out[x].concat(m[k]) : m[k]; }); return out; }; forms = rekey(forms); names = rekey(names); }
    function bareW(s) { return o.bare ? o.bare(s) : T.bare ? T.bare(s) : T.loose ? T.loose(s) : String(s).toLowerCase(); }
    function key(s) { return bareW(lang.fold(s)); }
    var strict = false;
    var ART = { fr: /^(?:(?:le|la|les|un|une|des|du|de la) |(?:de )?l['’])/i, nl: /^(?:de\/het|het\/de|de|het|een|'t) /i, ga: /^(?:an t-|an |na )/i, ar: /^$/, lev: /^$/, ru: /^$/, el: /^(?:ο|η|το|οι|τα|τον|την|του|της|των) / }[o.code] || /^$/;
    function strip(x) { return String(x).replace(/\s*\([^)]*\)/g, ' ').replace(/[.…?!]+$/, '').replace(/\s+/g, ' ').trim().replace(ART, ''); }
    /* "petit / petite", "un infirmier / une infirmière", "partir : parti / partie": each part is a form of the entry */
    function heads(x) { var h = String(x).replace(/\s*\([^)]*\)/g, ' ').split(/\s*[\/:]\s*/).map(strip).filter(Boolean); return h; }
    /* Arabic: the vowels inside the word count, the article and the case ending do not */
    function core(s) { if ((o.code !== 'ar' && o.code !== 'lev')) return low(s); return low(s).replace(/[\u0652\u0670\u0640]/g, '').replace(/^ال(.)\u0651?/, '$1').replace(/^[أإآٱ]/, function (c) { return c === 'ٱ' ? 'ا' : c; }).replace(/[\u064B-\u0650]+$/, '').replace(/([\u064B-\u0650])(\u0651)/g, '$2$1').replace(/\u0651?[\u064B-\u0650]*$/, '').replace(/[\u064B]ا$/, '').replace(/ا$/, function (c) { return /[\u064B]/.test(s) ? '' : c; }).replace(/[\u064B-\u0650]+$/, ''); }
    function low(s) { return String(s).toLowerCase().normalize('NFC').replace(/’/g, "'"); }
    var CW = null;
    function courseWords() { if (CW) return CW; var S = window.DESK_SEARCH; if (!S || !S.words) return []; return (CW = S.words.map(function (w) { return { x: w[0], en: w[1] }; })); }
    function unitWords() { var c = D.currentChapter && D.currentChapter(); if (!c) return []; if (c._hw) return c._hw; var l = []; (c.lessons || []).forEach(function (x) { l = l.concat(x.words || []); }); (c.story || []).concat(c.texts || [], c.hear || []).forEach(function (s) { l = l.concat(s.gloss || []); }); return (c._hw = l); }
    function formOf(e, path) { if (path && /^v[na]$/.test(path[0])) return e.verb[path[0]]; var n = e.verb ? e.verb.f || { pres: e.verb.pres, past: e.verb.past, imp: e.verb.imp, fut: e.verb.fut } : e.noun || e.word; if (!path) return e.x; for (var i = 0; n && i < path.length; i++) n = n[path[i]]; if (Array.isArray(n)) n = n[0]; return typeof n === 'string' ? n.replace(/\{.*?\}/g, '') : ''; }
    function near(a, b) { function h(s) { return String(s).toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,\/]/).map(function (t) { return t.trim().replace(/^(to|the|a|an) /, ''); }).filter(Boolean); } var x = h(a), y = h(b); return x.some(function (t) { return y.some(function (u) { return u === t || (t.length > 2 && (' ' + u + ' ').indexOf(' ' + t + ' ') >= 0) || (u.length > 2 && (' ' + t + ' ').indexOf(' ' + u + ' ') >= 0); }); }); }
    function dict(w, k, note) {
      var lw = core(w), hs = (idx.form[k] || []).filter(function (h) { return h.e.verb || h.path || key(strip(h.e.x)) === k; }), out = [];
      if (!hs.length) hs = (idx.form[k] || []).slice();
      hs.forEach(function (h) { h.hit = core(formOf(h.e, h.path)) === lw || (!h.path && heads(h.e.x).some(function (x) { return core(x) === lw; })) ? 0 : 1; });
      if (hs.some(function (h) { return !h.hit; }) && /^(fr|ar|ga)$/.test(o.code)) hs = hs.filter(function (h) { return !h.hit; });
      if (strict) hs = hs.filter(function (h) { return !h.hit; });
      hs.sort(function (a, b) { return a.hit - b.hit || a.e.r - b.e.r; });
      hs.forEach(function (h) {
        var e = h.e, same = out.filter(function (c) { return c.e === e || (key(c.x) === key(e.x) && near(c.en, e.en)); })[0];
        if (same) { if (h.path && same.e === e && !h.hit) same.paths.push(h.path); if (e.verb && !same.e.verb) { same.en = e.en; same.e = e; same.table = o.table ? o.table(e, h.path) : null; same.info = said(h, note); } return; }
        out.push({ x: e.x, en: e.en, e: e, hit: h.hit, paths: h.path ? [h.path] : [], info: said(h, note), table: o.table ? o.table(e, h.path) : null });
      });
      /* one form, several persons: present, jij, u, hij */
      out.forEach(function (c) { if (c.paths.length < 2 || !o.path) return; var by = {}, order = []; c.paths.forEach(function (p) { var t = o.path(p, c.e).split(', '), k0 = t.shift(); if (!by[k0]) { by[k0] = []; order.push(k0); } t.forEach(function (x) { if (by[k0].indexOf(x) < 0) by[k0].push(x); }); }); var first = order[0]; c.info = [note, c.e.note || (o.info ? o.info({ e: c.e, path: c.paths[0] }) : ''), order.slice(0, 2).map(function (k0) { return [k0].concat(by[k0].slice(0, 4)).join(', '); }).join('; or ')].filter(Boolean).join('. '); });
      return out;
    }
    var path0 = o.path; if (o.code === 'ga') o.path = function (p, e) { return p[0] === 'vn' ? 'the verbal noun (-ing)' : p[0] === 'va' ? 'the done form (past participle)' : path0 ? path0(p, e) : ''; };
    function said(h, note) { return [note, h.e.note || (o.info ? o.info(h) : ''), h.path && o.path ? o.path(h.path, h.e) : ''].filter(Boolean).join('. '); }
    var PC = typeof Map === 'function' ? new Map() : null;
    function parts(g) { var c = PC && PC.get(g); if (!c) { var hs = heads(g.x); c = [hs.map(core), hs.map(key)]; if (PC) PC.set(g, c); } return c; }
    function listed(list, w, k, info, exact) {
      var lw = core(w), ex = [], lo = [];
      list.forEach(function (g) { var c = parts(g); if (c[0].indexOf(lw) >= 0) ex.push(g); else if (c[1].indexOf(k) >= 0) lo.push(g); });
      ex.sort(function (p, q) { return (low(p.x) === low(w) ? 0 : 1) - (low(q.x) === low(w) ? 0 : 1); });
      return (ex.length ? ex : o.code === 'fr' || exact || strict ? [] : lo).slice(0, 2).map(function (g) { return { x: g.x, en: g.en, info: info, ex: ex.length ? 0 : 1 }; });
    }
    function own(w, note) {
      var k = key(w), d = dict(w, k, note), ex = d.some(function (c) { return !c.hit; }), late = [], u = listed(unitWords(), w, k, '', ex), c = u.length ? [] : listed(courseWords(), w, k, '', ex), out = [];
      u.concat(c).forEach(function (g) {
        if (out.some(function (x) { return x.x === g.x || (key(strip(x.x)) === key(strip(g.x)) && near(x.en, g.en)); })) return;
        g.hit = g.ex;
        var m = d.filter(function (x) { return heads(g.x).some(function (h) { return key(h) === key(strip(x.x)); }) && near(x.en, g.en); })[0];
        if (m) { d.splice(d.indexOf(m), 1); g.info = m.info; g.table = m.table; } else if (note) g.info = note;
        (heads(g.x).length > 2 ? late : out).push(g);
      });
      return out.concat(d, late);
    }
    function dutchNumber(w) {
      var U = { een: 'one', twee: 'two', drie: 'three', vier: 'four', vijf: 'five', zes: 'six', zeven: 'seven', acht: 'eight', negen: 'nine' }, T = { twintig: 'twenty', dertig: 'thirty', veertig: 'forty', vijftig: 'fifty', zestig: 'sixty', zeventig: 'seventy', tachtig: 'eighty', negentig: 'ninety' }, m = /^(een|twee|drie|vier|vijf|zes|zeven|acht|negen)(?:en|ën)(twintig|dertig|veertig|vijftig|zestig|zeventig|tachtig|negentig)$/.exec(w);
      return m ? T[m[2]] + '-' + U[m[1]] : '';
    }
    /* Irish: the word as it stands, then with its changed start put back, then with m', d', b', sean, ró and so on off, then with an ending off; a long mark counts until the last try */
    function irish(w) {
      var c = [w], out = [], done = {}; function put(x) { if (x && x.length > 1 && c.indexOf(x) < 0) c.push(x); }
      function base(x) { var b = o.base ? o.base(x) : x; return Array.isArray(b) ? b[0] : b; }
      put(base(w)); (o.prefixes ? o.prefixes(w) : []).forEach(put); put(w.replace(/^[mdb]'/, '')); put(w.replace(/^[tnh]-?(?=[aeiouáéíóú])/, '')); put(w.replace(/^t(?=s)/, '')); c.slice(1).forEach(function (x) { put(base(x)); });
      var pre = /^(an-|ró|sean|droch|leath|fíor|mór|comh|ath|réamh|neamh)-?/; c.slice().forEach(function (x) { if (pre.test(x)) { put(x.replace(pre, '')); put(base(x.replace(pre, ''))); } });
      function look(x, note) { var f = forms[x], n = names[x]; if (f && x !== w) return f.filter(function (y) { return typeof y !== 'string'; }).map(function (y) { return { x: y[0], en: y[1], info: y[2] || '' }; }); var r = own(x, note); if (!r.length && n) return [{ x: n[0], en: n[1], info: 'name' }]; return r; }
      strict = true;
      c.some(function (x) { out = look(x, ''); return out.length; });
      if (!out.length) RULES.ga.some(function (r) { return c.some(function (x) { if (!r[0].test(x)) return false; var b = x.replace(r[0], r[1]); if (b.length < 2) return false; out = look(b, r[2]); return out.length; }); });
      strict = false;
      if (!out.length) c.some(function (x) { out = own(x); return out.length; });
      return out;
    }
    /* Arabic: and-, the-, in-, to-, will- taken off the front, pronouns, dual, plural and -an off the end; the least taken off first */
    function arabic(w, k) {
      var c = [[k, w]], out = [];
      function each(list, fn) { list.slice().forEach(function (x) { var y = fn(x); if (y && y[0].length > 1 && !c.some(function (z) { return z[0] === y[0]; })) c.push(y); }); }
      function off(re, rv) { return function (x) { return re.test(x[0]) ? [x[0].replace(re, rv || ''), x[1]] : null; }; }
      each(c, off(/^[وف](?=..)/)); each(c, off(/^لل/)); each(c, off(/^[بلك]?ال/)); each(c, off(/^[بلك](?=..)/)); each(c, off(/^س(?=[انيت])/));
      each(c, off(/ا$/)); each(c, off(/ة$/)); each(c, off(/(ي|ك|ه|ها|نا|كم|هم|ني)$/)); each(c, off(/(ي|ك|ه|ها|نا|كم|هم)$/, 'ة')); each(c, off(/ت(ي|ك|ه|ها|نا|كم|هم|ان|ين)$/, 'ة')); each(c, off(/(ان|ين|ون|ات|ت)$/)); each(c, off(/(ان|ين|ات)$/, 'ة')); each(c, off(/ا(ي|ك|ه|ها|نا)$/, 'اء')); each(c, off(/[ئؤ](ي|ك|ه|ها|نا)$/, 'ء'));
      c.slice(1).some(function (x) { if (forms[x[0]]) out = forms[x[0]].filter(function (f) { return typeof f !== 'string'; }).map(function (f) { return { x: f[0], en: f[1], info: f[2] || '' }; }); else if (names[x[0]]) out = [{ x: names[x[0]][0], en: names[x[0]][1], info: 'name' }]; else out = own(x[0]); return out.length; });
      return out;
    }
    function phrases(w, have) {
      var lw = low(w), re = new RegExp('(^|[^\\p{L}\\p{M}])' + lw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{M}])', 'u');
      return unitWords().filter(function (g) { var n = strip(g.x).split(' ').length; return n > 1 && n < (forms[w] || forms[key(w)] ? 4 : 6) && !(forms[w] && /[.?!]$/.test(g.x)) && !/ \/ |:/.test(g.x) && re.test(low(g.x)) && !have.some(function (c) { return c.x === g.x; }); }).slice(0, 2).map(function (g) { return { x: g.x, en: g.en, info: 'From this unit' }; });
    }
    function cards(raw) {
      var w = low(raw).replace(/[^\p{L}\p{M}'\-’ ]/gu, ''), cap = low(raw) !== String(raw).normalize('NFC').replace(/’/g, "'"), bare1 = key(w), out = [], nm = names[w] || names[bare1], f = forms[w] || (o.code === 'ru' || (o.code === 'ar' || o.code === 'lev') ? forms[bare1] : null);
      if (!w) return [];
      if (f && (o.code === 'ar' || o.code === 'lev')) f = f.slice().sort(function (a, b) { function m(c) { return heads(c[0]).some(function (x) { return core(x) === core(w); }) ? 0 : 1; } return m(a) - m(b); });
      if (f) f.forEach(function (c) { if (typeof c === 'string') out = out.concat(c === 'rest' ? own(w) : own(c)); else out.push({ x: c[0], en: c[1], info: c[2] || '' }); });
      else if (o.code === 'ga') out = irish(w, cap);
      else out = own(w);
      if (o.code === 'nl' && !out.length) { var nr = dutchNumber(w); if (nr) out = [{ x: w, en: nr, info: '' }]; }
      if ((o.code === 'ar' || o.code === 'lev') && !f) { if (!out.length || !out.some(function (c) { return c.hit === 0 || c.hit == null; })) { var more = arabic(w, bare1); if (more.length) out = more; } }
      else if (o.code !== 'ga' && !out.length && !f && o.prefixes) o.prefixes(bare1).some(function (p) { out = own(p); return out.length; });
      if (o.code !== 'ga' && !out.length && !f && o.base) { var b = o.base(w); if (b && b !== w) out = own(b); }
      if (!out.length && !f && /-/.test(w)) w.split('-').forEach(function (p) { if (p && p !== 't') out = out.concat((forms[p] ? forms[p].filter(function (c) { return typeof c !== 'string'; }).map(function (c) { return { x: c[0], en: c[1], info: c[2] || '' }; }) : own(p)).slice(0, 1)); });
      if (o.code !== 'ga' && !out.length && !f) (RULES[o.code] || []).some(function (r) { var t = o.code === 'ru' ? bare1 : w; if (!r[0].test(t)) return false; var b = t.replace(r[0], r[1]); if (b.length < 2) return false; out = own(b, r[2]); return out.length; });
      if (nm && !out.some(function (c) { return c.info === 'name'; })) { var nc = { x: nm[0], en: nm[1], info: 'name' }; out = cap || nm[2] || !out.length ? [nc].concat(out) : out.concat([nc]); }
      out = out.map(function (c) { return { x: c.x, en: c.en, info: c.info, table: c.table || null }; }).slice(0, 4);
      return out.concat(phrases(w, out));
    }
    lang.lookup = function (q, opt) {
      q = String(q || '').trim(); var ev = window.event, el = ev && ev.target && ev.target.closest ? ev.target.closest('.w') : null;
      if (el && low(el.textContent.trim()) === low(q)) q = el.textContent.trim();
      var clicked = (opt && opt.word) || !!el, one = q && !/\s/.test(q);
      if (!one || (!clicked && !forms[low(q)] && !names[low(q)])) return all(q);
      var more = D.search && D.search.load ? D.search.load().catch(function () {}) : Promise.resolve();
      return Promise.all([lang.ready(), more]).then(function () {
        var mine = cards(q); if (clicked) return mine;
        return all(q).then(function (r) { return mine.concat((r || []).filter(function (x) { return !mine.some(function (m) { return m.x === x.x; }); })).slice(0, 12); });
      });
    };
    lang.cards = cards;
    return lang;
  };
})();
