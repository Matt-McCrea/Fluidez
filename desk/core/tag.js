/* DESK tag: the language of every piece of text on the page (lang and dir), looking a word up from the keyboard,
 * one quiet status line for screen readers, and where the focus goes when the thing that had it disappears. Load right after core.js. */
(function () {
  'use strict';
  var D = window.Desk;

  /* ---- is this text English or the language of the course? ----
   * Cyrillic and Arabic show it by their letters. Spanish, Irish, French and Dutch are told by English words that the course language does not have,
   * and by which words the unit itself uses in its sentences and which in its English. */
  var EN = {}, AMB = {
    es: 'has he me no ten man come comes formal informal general plural son bus taxi hotel am pm ok', ga: 'an in as is am do i go stop so or on bus son', fr: 'on as me so six question place long met part an double article car son bus ticket table job train chair weekend nice',
    nl: 'of in is was we me had over even stem week man water open want met school let drink den bad bus ticket weekend bed job room train hotel sorry ok'
  }, AMBSET = {};
  ('the an and or but not with without for from of to in into on at by as is are was were be been being am do does did done has have had having will would can could may might must shall should i you he she it we they me him her us them my your its our their this that these those there here who whom whose what which when where why how if then than so because while before after until since about over under between through during against all both each every few more most much many other others some such no nor only own same too very just also now again still even yet one two three four five six seven eight nine ten twenty first second last next true false said say says answer question word words sentence verb verbs noun nouns adjective adverb pronoun article plural singular masculine feminine past present future perfect tense form forms ending endings stem subject object person persons names name thing things place time day week month year people man woman men women child children boy girl friend house home work school book money water food coffee bread morning evening night today tomorrow yesterday always never often sometimes usually new old big small good bad better best worse worst right wrong long short early late high low open closed happy sad tired cold hot warm up down out off away back together alone nothing something someone everyone nobody anybody everything anything goes went gone going go come comes came coming get gets got make makes made take takes took see saw seen know knows knew think thought want wants wanted like likes liked need needs live lives lived speak speaks read reads write writes eat eats drink drinks buy buys sell give gives gave find found keep kept let put tell told ask asks asked call called feel felt leave left meet met pay paid ran sit sat stand stood wait waited watch watched help helped try tried use used turn turned start started stop stopped example examples infinitive conditional subjunctive indicative imperfect preterite participle command gender number preposition polite formal informal stress sound sounds letter letters vowel consonant group rest main clause order double single price age general little lot another cities photo captions profile badges boxes neighbours key shop shops starter hates loves likes wants then please thanks thank yes hello bye sorry okay tonight weekend because street town city car bus train ticket room bed table chair door window kitchen garden dog cat brother sister mother father son daughter wife husband job price cheap expensive nice beautiful ugly hungry thirsty sick busy free tired late soon').split(' ').forEach(function (w) { EN[w] = 1; });
  Object.keys(AMB).forEach(function (l) { AMBSET[l] = {}; AMB[l].split(' ').forEach(function (w) { AMBSET[l][w] = 1; }); });
  var SCRIPT = { ru: '\\u0400-\\u052F', ar: '\\u0620-\\u064A\\u0660-\\u06D3\\u06D5-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFC' };
  SCRIPT.lev = SCRIPT.ar;
  function letters() { return SCRIPT[D.lang && D.lang.code]; }
  function toks(s) { return String(s == null ? '' : s).normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+(?:['\u2019][\p{L}\p{M}]+)*/gu) || []; }
  function isEn(w) { var l = D.lang.code; w = w.replace(/\u2019/g, "'"); return (EN[w] && !(AMBSET[l] && AMBSET[l][w])) || (l !== 'nl' && /[a-z]'s$/.test(w)) || /n't$|'(re|ve|ll|m|d)$/.test(w) && w.length > 3 && l !== 'fr'; }
  var TK = { x: 1, alts: 1, npc: 1, accept: 1, te: 1 }, EK = { en: 1, npcEn: 1, intro: 1, canDo: 1, goal: 1, help: 1, prompt: 1, intent: 1, brief: 1, label: 1, recap: 1 };
  var bagOf = new WeakMap();
  function bag(src) {
    var b = bagOf.get(src); if (b) return b; b = { t: Object.create(null), e: Object.create(null) }; bagOf.set(src, b);
    function add(m, s) { toks(s).forEach(function (w) { m[w] = (m[w] || 0) + 1; }); }
    (function walk(o, k) {   /* the answers to a question on a text may be English: their words count only where they stand in a text */
      if (o == null) return; if (Array.isArray(o)) { o.forEach(function (v) { walk(v, k); }); return; }
      if (typeof o === 'object') { Object.keys(o).forEach(function (q) { if (q === 'accept' && o.q && !o.intent) return; walk(o[q], q); }); return; }
      if (typeof o !== 'string') return;
      if (TK[k]) { if ((k === 'accept' || k === 'alts' || k === 'x') && !letters()) { var ws = toks(o), en = ws.filter(isEn).length; if (en && en * 3 >= ws.length) { add(b.e, o); return; } } add(b.t, o); } else if (EK[k]) add(b.e, o); else if (k === 'html') add(b.e, o.replace(/<(b|i|em|strong)>[\s\S]*?<\/\1>/g, ' '));
    })(src, '');
    return b;
  }
  function sources() { var l = D.loaded ? D.loaded() : [], c = D.currentChapter && D.currentChapter(), out = c ? [c] : l.slice(0, 3); if (window.DESK_GRAMMAR && (D.parts()[0] === 'grammar' || D.parts()[0] === 'practice' || !out.length)) out.push(window.DESK_GRAMMAR); return out.map(bag); }
  /* above nought: the course language. Below: English. */
  function score(text, bs) {
    var v = 0, en = 0, known = 0, ws = toks(text); bs = bs || sources();
    ws.forEach(function (w) {
      var t = 0, e = 0; bs.forEach(function (b) { t += b.t[w] || 0; e += b.e[w] || 0; });
      if (t + e || isEn(w)) known++; if (isEn(w)) { en++; v -= 1; } else if (t + e) v += (t - e) / (t + e); else if (/[^\x00-\x7f]/.test(w.replace(/['\u2019]/g, ''))) v += 0.5;
    });
    return { v: v, en: en, known: known, n: ws.length };
  }
  /* guess(text, sure): 'x' the course language, 'en' English, '' no letters. Without proof it is 'x', or with sure it is 'en'. */
  D.guess = function (text, sure) {
    text = String(text == null ? '' : text); if (!/\p{L}/u.test(text)) return '';
    if (letters()) return new RegExp('[' + letters() + ']').test(text) ? 'x' : 'en';
    var s = score(text); return sure ? (s.v > 0.4 && !s.en ? 'x' : 'en') : s.v <= -0.9 ? 'en' : 'x';
  };
  D.isEn = isEn;
  /* is this word one of the course's own? (the units that are open) */
  D.inCourse = function (w) { try { return (D.loaded ? D.loaded() : []).some(function (c) { var t = bag(c).t; return toks(w).length > 0 && toks(w).every(function (x) { return t[x] > 0; }); }); } catch (e) { return false; } };
  /* options stand or fall together: 'x' only when most of their words are known from the course, so that a spelling of sounds is left alone */
  D.optLang = function (list, bs) { var all = list.join(' '); if (!/\p{L}/u.test(all)) return ''; if (letters()) return D.guess(all); var s = score(all, bs); return s.v > -0.9 && s.known * 2 >= s.n ? 'x' : 'en'; };
  /* a piece of text of the course language, as html or as an attribute pair on a node */
  D.setLang = function (n, text) { if (n && D.guess(text == null ? n.textContent : text) === 'x') { n.lang = D.lang.bcp; n.dir = D.lang.dir; } return n; };
  /* titles of stories and texts are in the course language in some courses, in English in others */
  D.tagTitle = function (n, part, text) {
    text = text == null ? n.textContent : text; if ((part !== 'story' && part !== 'texts') || letters() || !/\p{L}/u.test(text)) return n;
    if (!toks(text).some(isEn) && score(text).v > -0.9) n.lang = D.lang.bcp; return n;
  };

  /* ---- Cyrillic and Arabic inside English: each run in a span of its own ---- */
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, DATALIST: 1, INPUT: 1, TITLE: 1, svg: 1 }, runRe = null;
  function runs() {
    if (runRe || !letters()) return runRe; var L = letters(), M = '\\u0300-\\u036F\\u064B-\\u065F\\u0610-\\u061A\\u06D6-\\u06ED\\u0640';
    runRe = new RegExp('[' + L + '][' + L + M + ']*(?:[ \\u00A0,\\u060C\\u2026.!?\\u061F\\u061B\\u2019\'\\-]+[' + L + '][' + L + M + ']*)*[!?\\u2026\\u061F]*', 'g'); return runRe;
  }
  D.runsOf = function (text) { var re = runs(), out = [], m; if (!re) return out; re.lastIndex = 0; while ((m = re.exec(text))) out.push([m.index, m.index + m[0].length]); return out; };
  function foreign(n) { for (; n && n.nodeType === 1; n = n.parentNode) { if (n.lang) return n.lang === D.lang.bcp; } return false; }
  function tagRuns(root) {
    var re = runs(); if (!re) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n, one = new RegExp('[' + letters() + ']');
    if (root.nodeType === 3) list.push(root); else while ((n = w.nextNode())) if (one.test(n.nodeValue)) list.push(n);
    list.forEach(function (t) {
      var p = t.parentNode; if (!p || !one.test(t.nodeValue)) return; for (var q = p; q && q.nodeType === 1; q = q.parentNode) if (SKIP[q.tagName]) return; if (foreign(p)) return;
      var s = t.nodeValue, rs = /[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF]/.test(s) ? D.runsOf(s) : [[s.length - s.replace(/^\s+/, '').length, s.replace(/\s+$/, '').length]], f = document.createDocumentFragment(), at = 0;
      rs.forEach(function (r) { if (r[0] > at) f.appendChild(document.createTextNode(s.slice(at, r[0]))); var sp = D.el('span', 'tx fx', s.slice(r[0], r[1])); sp.lang = D.lang.bcp; sp.dir = D.lang.dir; f.appendChild(sp); at = r[1]; });
      if (at < s.length) f.appendChild(document.createTextNode(s.slice(at))); p.replaceChild(f, t);
    });
  }
  /* ---- the same for languages written like English: whole elements ---- */
  function each(root, sel, fn) { if (root.matches && root.matches(sel)) fn(root); if (root.querySelectorAll) [].forEach.call(root.querySelectorAll(sel), fn); }
  function plainWords(x) { return toks(x).filter(function (w) { return w.length > 1; }).length > 0; }
  function mark(n) { n.lang = D.lang.bcp; }
  function tagEls(root) {
    var bs = null; function sc(x) { return score(x, bs || (bs = sources())); }
    each(root, '.opts', function (g) {
      var os = [].filter.call(g.querySelectorAll('.opt'), function (o) { return !foreign(o); }); if (!os.length) return;
      if (D.optLang(os.map(function (o) { return o.textContent; }), bs || (bs = sources())) === 'x') os.forEach(mark);
    });
    each(root, '.seg .opt', function (o) { if (!foreign(o)) { var s = sc(o.textContent); if (s.v > 0.4 && !s.en) mark(o); } });
    each(root, '.blocks b,.blocks i,.blocks em,.blocks strong,.model b,.model i,.fb b,.why b,.why i,#dock .rules b,#dock .rules i,.roombody i,.roombody em,.gshortbox b,.gshortbox i', function (n) {
      if (n.querySelector('[lang]') || foreign(n) || !plainWords(n.textContent) || / \+ /.test(n.textContent)) return;
      var s = sc(n.textContent); if (n.closest('.roombody') ? s.v > 0.4 && !s.en : !(s.en && s.v < 0)) mark(n);
    });
    each(root, '.blocks .model', function (n) { if (foreign(n)) return; [].forEach.call(n.childNodes, function (t) { if (t.nodeType === 3 && t.nodeValue.trim()) { var s = sc(t.nodeValue); if (s.v > 0.4) { var sp = D.el('span', null, t.nodeValue); mark(sp); n.replaceChild(sp, t); } } }); });
    each(root, '.blocks td,.blocks th', function (n) { if (foreign(n) || n.querySelector('[lang],b,i') || !plainWords(n.textContent)) return; var s = sc(n.textContent); if (s.v > 0.4 && !s.en) mark(n); });
    /* a rule line is "English: the words. English: the words": each part on its own */
    each(root, '.rules li', function (li) {
      [].slice.call(li.childNodes).forEach(function (t) {
        if (t.nodeType !== 3) return; var f = document.createDocumentFragment(), hit = 0;
        t.nodeValue.split(/([:;.,=/()+]\s*|[?!]\s+|\s+\/\s+)/).forEach(function (seg, k) { var s = k % 2 === 0 && plainWords(seg) ? sc(seg) : null; if (s && s.v > 0.4 && !s.en) { hit++; var sp = D.el('span', null, seg); mark(sp); f.appendChild(sp); } else f.appendChild(document.createTextNode(seg)); });
        if (hit) li.replaceChild(f, t);
      });
    });
  }

  /* ---- words that can be looked up: one Tab stop for each paragraph or list, arrows from word to word, Enter looks it up ---- */
  var GROUP = '.exs,.words2,.conv,table,.set,.glist,.para p,.reading p,.reading,.model,.note,.bubble,p';
  function groupOf(w) { return w.closest(GROUP) || w.parentNode; }
  function setStop(g, w) { [].forEach.call(g.querySelectorAll('.w[tabindex="0"]'), function (z) { if (z !== w && groupOf(z) === g) { z.tabIndex = -1; z.removeAttribute('role'); } }); w.tabIndex = 0; w.setAttribute('role', 'button'); }
  function wordStops(root) {
    var seen = [];
    each(root, '.w', function (w) { var g = groupOf(w); if (seen.indexOf(g) >= 0) return; seen.push(g); var has = [].some.call(g.querySelectorAll('.w[tabindex="0"]'), function (z) { return groupOf(z) === g; }); if (!has) { var f = g.querySelector('.w'); if (f) setStop(g, f); } });
  }
  document.addEventListener('keydown', function (e) {
    var w = e.target; if (!w || !w.classList || !w.classList.contains('w') || e.metaKey || e.ctrlKey || e.altKey) return;
    var g = groupOf(w), all = [].filter.call(g.querySelectorAll('.w'), function (z) { return groupOf(z) === g && z.offsetParent !== null; }), i = all.indexOf(w), rtl = D.lang.dir === 'rtl', k = null;
    if (e.key === 'ArrowRight') k = i + (rtl ? -1 : 1); else if (e.key === 'ArrowLeft') k = i + (rtl ? 1 : -1); else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = all.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); D.dock.show(w.dataset.w || w.textContent, w); return; }
    if (k == null) return; e.preventDefault(); k = Math.max(0, Math.min(all.length - 1, k)); setStop(g, all[k]); all[k].focus();
  }, true);

  /* ---- one quiet line for screen readers ---- */
  var line = null;
  D.announce = function (text) { if (!line) { line = D.el('div', 'sr'); line.setAttribute('role', 'status'); document.body.appendChild(line); } line.textContent = ''; setTimeout(function () { line.textContent = text; }, 60); };

  /* ---- when a key press takes away the thing that had the focus, the focus goes to what is nearest ---- */
  var FOC = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),summary,[tabindex="0"]';
  function vis(n) { return n.isConnected && n.getClientRects().length > 0; }
  document.addEventListener('click', function (e) {
    if (e.detail !== 0) return; var path = (e.composedPath ? e.composedPath() : []).filter(function (n) { return n.nodeType === 1; }), t = path[0] && path[0].closest ? path[0].closest('button,a,summary,[role=button]') : null, at = location.hash; if (!t) return;
    setTimeout(function () {
      var a = document.activeElement; if (a && a !== document.body && a !== t && vis(a)) return; if (vis(t) && !t.disabled) return; if (location.hash !== at) return;
      path.slice(1).some(function (p) {
        if (!vis(p) || p === document.body || p === document.documentElement) return false;
        var l = [].filter.call(p.querySelectorAll(FOC), function (n) { return n !== t && vis(n) && n.tabIndex >= 0 && !n.classList.contains('acc'); }); if (!l.length) return false;
        var next = t.isConnected ? l.filter(function (n) { return t.compareDocumentPosition(n) & 4; })[0] : null; (next || l[0]).focus({ preventScroll: true }); return true;
      });
    }, 0);
  }, true);

  function tag(root) { if (!D.lang || !root || (root.nodeType !== 1 && root.nodeType !== 3)) return; if (letters()) tagRuns(root); else if (root.nodeType === 1) tagEls(root); if (root.nodeType === 1) wordStops(root); }
  D.tag = tag;
  D.tagStart = function () {
    if (!window.MutationObserver) return;
    new MutationObserver(function (ms) {
      var done = []; ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (!n.isConnected || done.some(function (d) { return d.contains(n); })) return; if (!(n.nodeType === 1 && n.classList.contains('fx'))) { done.push(n); tag(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
    tag(document.body);
  };
})();
