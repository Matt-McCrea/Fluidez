/* Review copy of the desk: a highlighter on top of the app. See docs/desktop/REVIEW.md.
   Nothing here edits the app: marks are painted with the CSS Custom Highlight API, all of this tool's own nodes live in #rv. */
(function () {
  'use strict';
  if (window.__rv) return; window.__rv = 1;

  var TYPES = [
    { id: 'voice', label: 'Sounds wrong', key: 1, hint: 'The content is right, the way it is said is not.' },
    { id: 'cut', label: 'Needn’t be said', key: 2, hint: 'Take it out.' },
    { id: 'place', label: 'Wrong here', key: 3, hint: 'Does not fit this page: wrong moment or order, or it says what you cannot see or what you can already see.' },
    { id: 'unclear', label: 'Confusing', key: 4, hint: 'I did not follow it.' },
    { id: 'wrong', label: 'Mistake', key: 5, hint: 'Wrong fact, unnatural Spanish, bad translation or wrong answer.' },
    { id: 'missing', label: 'Needs more', key: 6, hint: 'Something should be here and is not.' },
    { id: 'good', label: 'Good', key: 7, hint: 'Keep it like this and do more of it.' }
  ];
  var WHY = {
    voice: ['Stiff', 'Too chirpy', 'Lecturing', 'Wordy', 'Vague', 'Repeats itself', 'Says “you” wrongly', 'Sounds like AI'],
    cut: ['Obvious', 'Already said', 'Filler', 'Not my problem yet'],
    place: ['Not visible here', 'I can already see it', 'Too early', 'Too late', 'Belongs elsewhere']
  };
  var BETTER = { voice: 1, unclear: 1, wrong: 1 };
  var LEAF = 'h1,h2,h3,h4,h5,h6,p,li,.note,.bubble,.model,.intro,.q,.fb,td,th,.reading,button,dt,dd,figcaption,.opt';
  var HANDLE_SEL = 'h1,h2,h3,h4,p,li,ul,ol,.note,table,.conv,.bubble,.q,.model,.intro,.reading,.fb,button,[role=tab]';
  var MARK_FIELDS = 'id type why note better made edited deleted how route pageTitle unit unitTitle part itemId itemTitle level region kind heading quote raw start before after block prevBlock nextBlock extent path tabOpen answersShown vw'.split(' ');

  var m = /\/desk\/([a-z]{2})\//.exec(location.pathname);
  var LANG = m ? m[1] : 'es';
  var LSKEY = 'review.' + LANG;
  var DOCS = document;

  /* ---------- small helpers ---------- */
  function h(tag, cls, text) { var n = DOCS.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; }
  function $(s, r) { return (r || DOCS).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || DOCS).querySelectorAll(s)); }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function now() { return Date.now(); }
  function typeOf(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return TYPES[0]; }
  function isField(n) { return !!(n && n.nodeType === 1 && (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName) || n.isContentEditable)); }
  function swatch(t) { return h('span', 'rv-sw rv-t-' + t); }
  function route() { return location.hash || '#/'; }
  function D() { return window.Desk || null; }
  function uid() { return 'm' + now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- state, disk and the local copy ---------- */
  function blank() { return { lang: LANG, rev: 0, saved: 0, finished: 0, general: '', gstamp: 0, build: '', marks: [], pages: {} }; }
  var S = blank(), serverRev = 0, dirty = false, status = 'loading', pushing = false, again = false, saveT = 0, retryT = 0, loaded = false;
  function ser(o) { return JSON.stringify(o, function (k, v) { return k.charAt(0) === '_' ? undefined : v; }); }
  function storeLocal() { try { localStorage.setItem(LSKEY, ser({ S: S, serverRev: serverRev, dirty: dirty })); } catch (e) { /* the disk copy still works */ } }
  function readLocal() { try { var v = JSON.parse(localStorage.getItem(LSKEY) || 'null'); return v && v.S && Array.isArray(v.S.marks) ? v : null; } catch (e) { return null; } }
  /* a new round of reading starts on a clean sheet: whatever this browser still holds from an older round is dropped */
  function newRound(srv) { if ((srv.round || 1) <= (S.round || 1)) return false; S = JSON.parse(JSON.stringify(srv)); S.lang = LANG; S.pages = S.pages || {}; S.marks = S.marks || []; S.general = S.general || ''; dirty = false; closeAll(); return true; }
  function closeAll() { try { closePal(); } catch (e) { /* nothing open */ } }
  function mergeInto(a, b) {
    if (a === S && newRound(b)) return;
    var byId = {}, i;
    a.marks.forEach(function (x) { byId[x.id] = x; });
    (b.marks || []).forEach(function (x) {
      var y = byId[x.id];
      if (!y) { a.marks.push(x); byId[x.id] = x; }
      else if ((x.edited || 0) > (y.edited || 0)) { i = a.marks.indexOf(y); a.marks[i] = x; byId[x.id] = x; }
    });
    var bp = b.pages || {};
    Object.keys(bp).forEach(function (r) {
      var p = a.pages[r], q = bp[r]; if (!p) { a.pages[r] = q; return; }
      ['opened', 'secs', 'blocks', 'seen', 'words', 'last'].forEach(function (k) { p[k] = Math.max(p[k] || 0, q[k] || 0); }); p.title = p.title || q.title;
    });
    if ((b.gstamp || 0) > (a.gstamp || 0)) { a.general = b.general || ''; a.finished = b.finished || 0; a.gstamp = b.gstamp; }
    a.saved = Math.max(a.saved || 0, b.saved || 0); a.build = a.build || b.build || '';
  }
  function setStatus(s) { status = s; paintStatus(); }
  function touch() { S.saved = now(); dirty = true; storeLocal(); setStatus('saving'); schedule(); }
  function schedule(delay) { clearTimeout(saveT); saveT = setTimeout(push, delay == null ? 400 : delay); }
  function push() {
    if (!loaded) { schedule(300); return; }
    if (pushing) { again = true; return; }
    pushing = true; again = false; clearTimeout(retryT);
    var stamp = S.saved, body = JSON.parse(ser(S)); body.rev = serverRev + 1; body.lang = LANG; body.round = S.round || 1;
    fetch('/__review/' + LANG, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      if (r.status === 200) { serverRev = body.rev; S.rev = serverRev; if (S.saved === stamp) dirty = false; storeLocal(); setStatus(dirty || again ? 'saving' : 'saved'); if (dirty && !again) again = true; return; }
      if (r.status === 409) { return r.json().then(function (srv) { mergeInto(S, srv); serverRev = srv.rev || 0; S.rev = serverRev; S.saved = now(); dirty = true; storeLocal(); again = true; refreshAll(); }); }
      throw new Error('status ' + r.status);
    }).catch(function () {
      setStatus('offline'); clearTimeout(retryT); retryT = setTimeout(function () { schedule(0); }, 4000);
    }).then(function () { pushing = false; if (again && status !== 'offline') schedule(0); });
  }
  function paintStatus() {
    if (!ui.status) return;
    var s = status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving' : status === 'loading' ? 'Loading' : 'Not saved: is the review window still running?';
    ui.status.textContent = s; ui.status.className = 'rv-status' + (status === 'offline' ? ' rv-bad' : ''); ui.status.setAttribute('role', 'status'); if (ui.bar) sizeBar();
  }
  function load() {
    var local = readLocal(); if (local) { S = local.S; serverRev = local.serverRev || 0; dirty = !!local.dirty; }
    S.lang = LANG; if (!S.pages) S.pages = {}; if (!S.marks) S.marks = [];
    fetch('/__review/' + LANG).then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); }).then(function (srv) {
      var ids = {}; (srv.marks || []).forEach(function (x) { ids[x.id] = x.edited || 0; });
      var ahead = S.marks.some(function (x) { return !(x.id in ids) || (x.edited || 0) > ids[x.id]; });
      var fresh = (srv.round || 1) > (S.round || 1); mergeInto(S, srv); if (fresh) ahead = false; serverRev = srv.rev || 0; S.rev = serverRev; loaded = true;
      if (ahead || dirty) { dirty = true; storeLocal(); setStatus('saving'); schedule(0); } else { storeLocal(); setStatus('saved'); }
      refreshAll();
    }).catch(function () { loaded = true; setStatus('offline'); retryT = setTimeout(load2, 4000); refreshAll(); });
  }
  function load2() {
    fetch('/__review/' + LANG).then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); }).then(function (srv) {
      mergeInto(S, srv); serverRev = srv.rev || 0; S.rev = serverRev; dirty = true; storeLocal(); setStatus('saving'); schedule(0); refreshAll();
    }).catch(function () { retryT = setTimeout(load2, 4000); });
  }
  function live() { return S.marks.filter(function (x) { return !x.deleted; }); }
  function byId(id) { for (var i = 0; i < S.marks.length; i++) if (S.marks[i].id === id) return S.marks[i]; return null; }

  /* ---------- text map: the concatenated text of a region, with the nodes behind it ---------- */
  function regionOfNode(n) {
    var el = n && (n.nodeType === 1 ? n : n.parentElement); if (!el || !el.closest) return null;
    if (el.closest('#rv')) return null;
    if (el.closest('#page')) return 'page'; if (el.closest('#rail')) return 'rail'; if (el.closest('#dock')) return 'dock'; if (el.closest('#app')) return 'other';
    return null;
  }
  function rootOf(region) { return region === 'page' ? $('#page') : region === 'rail' ? $('#rail') : region === 'dock' ? $('#dock') : $('#app'); }
  function textMap(region) {
    var root = rootOf(region), items = [], text = '', pos = 0; if (!root) return { text: '', items: items };
    var w = DOCS.createTreeWalker(root, 5, { acceptNode: function (n) {
      if (n.nodeType === 1) { var t = n.tagName; if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA' || t === 'NOSCRIPT') return 2; if (region === 'other' && (n.id === 'page' || n.id === 'rail' || n.id === 'dock')) return 2; return 3; }
      return 1;
    } });
    var n; while ((n = w.nextNode())) { var d = n.data; if (!d) continue; items.push({ n: n, s: pos, e: pos + d.length }); text += d; pos += d.length; }
    return { text: text, items: items };
  }
  function posOf(map, node, off) {
    var i;
    if (node.nodeType === 3) { for (i = 0; i < map.items.length; i++) if (map.items[i].n === node) return map.items[i].s + off; return null; }
    var r = DOCS.createRange(); r.setStart(node, off); r.collapse(true);
    for (i = 0; i < map.items.length; i++) { if (r.comparePoint(map.items[i].n, 0) >= 0) return map.items[i].s; }
    return map.text.length;
  }
  function rangeFor(map, s, e) {
    var a = null, b = null, i, it;
    for (i = 0; i < map.items.length; i++) { it = map.items[i]; if (!a && it.e > s) a = { n: it.n, o: s - it.s }; if (it.s < e && it.e >= e) { b = { n: it.n, o: e - it.s }; break; } }
    if (!a || !b) return null;
    var r = DOCS.createRange(); try { r.setStart(a.n, a.o); r.setEnd(b.n, b.o); } catch (x) { return null; }
    return r;
  }
  function commonSuffix(a, b) { var n = 0; while (n < a.length && n < b.length && a.charAt(a.length - 1 - n) === b.charAt(b.length - 1 - n)) n++; return n; }
  function commonPrefix(a, b) { var n = 0; while (n < a.length && n < b.length && a.charAt(n) === b.charAt(n)) n++; return n; }
  function locate(mk, map) {
    var raw = mk.raw; if (!raw) return -1;
    var text = map.text, i = -1, best = -1, bs = -1;
    while ((i = text.indexOf(raw, i + 1)) >= 0) {
      var sc = commonSuffix(text.slice(Math.max(0, i - 60), i), mk.before || '') + commonPrefix(text.slice(i + raw.length, i + raw.length + 60), mk.after || '');
      if (sc > bs || (sc === bs && Math.abs(i - (mk.start || 0)) < Math.abs(best - (mk.start || 0)))) { bs = sc; best = i; }
    }
    return best;
  }

  /* ---------- describing a place in the app ---------- */
  function leafOf(node) { var el = node && (node.nodeType === 1 ? node : node.parentElement); return el ? (el.closest(LEAF) || el) : null; }
  function leaves(region) { var root = rootOf(region); return $$(LEAF, root).filter(function (n) { return !n.querySelector(LEAF) && !n.closest('#rv') && norm(n.textContent); }); }
  function kindOf(el, region) {
    var root = rootOf(region);
    for (var n = el; n && n !== root && n.nodeType === 1; n = n.parentElement) {
      var t = n.tagName, c = n.classList;
      if (c.contains('w')) return 'word';
      if (n.getAttribute('role') === 'tab') return 'tab';
      if (t === 'BUTTON' || c.contains('btn') || c.contains('opt')) return 'button';
      if (c.contains('fb')) return 'fb'; if (c.contains('why')) return 'why'; if (c.contains('intro')) return 'intro'; if (c.contains('note')) return 'note';
      if (t === 'TH') return 'th'; if (t === 'TD') return 'td'; if (t === 'TABLE') return 'table';
      if (c.contains('conv') || c.contains('bubble')) return 'conv';
      if (t === 'LI' && n.closest('.exs')) return 'ex';
      if (c.contains('q') || (t === 'LI' && n.closest('.set'))) return 'q';
      if (t === 'LI') return 'li';
      if (/^H[1-6]$/.test(t)) return 'h';
      if (c.contains('ltitle') || c.contains('chtitle') || c.contains('ctitle') || c.contains('brand') || c.contains('kicker')) return 'title';
      if (t === 'P') return 'p';
      if (c.contains('tx')) return 'text';
    }
    return 'other';
  }
  function cssPath(el, region) {
    var root = rootOf(region), parts = [], n = el;
    while (n && n.nodeType === 1 && n !== root && parts.length < 5) {
      var s = n.tagName.toLowerCase(); if (n.id) s += '#' + n.id; else if (n.classList.length) s += '.' + n.classList[0];
      var sibs = n.parentElement ? [].filter.call(n.parentElement.children, function (x) { return x.tagName === n.tagName; }) : [];
      if (sibs.length > 1) s += ':nth-of-type(' + (sibs.indexOf(n) + 1) + ')';
      parts.unshift(s); n = n.parentElement;
    }
    return (region === 'page' ? '#page' : region === 'rail' ? '#rail' : region === 'dock' ? '#dock' : '#app') + (parts.length ? ' > ' + parts.join(' > ') : '');
  }
  function headingAbove(node, region) {
    if (region !== 'page') return '';
    var hs = $$('h1,h2,h3,h4', rootOf('page')), best = '';
    hs.forEach(function (x) { if (x === node || x.contains(node) || (x.compareDocumentPosition(node) & 4)) best = norm(x.textContent); });
    return best;
  }
  function routeInfo() {
    var d = D(), parts = (route().replace(/^#\/?/, '')).split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var out = { unit: '', unitTitle: '', part: parts[0] || 'home', itemId: '', itemTitle: '', level: '' };
    var C = window.DESK_COURSE || { chapters: [] };
    if (parts[0] === 'ch' && parts[1]) {
      var ch = null; C.chapters.forEach(function (c) { if (c.id === parts[1]) ch = c; });
      out.unit = parts[1]; out.part = parts[2] || 'unit';
      if (ch) {
        out.unitTitle = ch.title; out.level = ch.band;
        var st = (ch.steps || []).filter(function (s) { return s[0] === parts[2] && (!parts[3] || s[1] === parts[3]); })[0];
        if (st) { out.itemId = st[1]; out.itemTitle = st[2]; } else if (parts[3]) out.itemId = parts[3];
      }
    } else if (parts[0] === 'grammar' && parts[1]) {
      out.itemId = parts[1];
      ((window.DESK_GRAMMAR || { groups: [] }).groups || []).forEach(function (g) { g.pages.forEach(function (p) { if (p.id === parts[1]) { out.itemTitle = p.title; out.level = p.level || ''; } }); });
    }
    if (!out.itemTitle) { var t = $('#page h1'); out.itemTitle = t ? norm(t.textContent) : ''; }
    return out;
  }
  function splitSentences(t) { return t.split(/(?<=[.!?…؟])\s+/); }
  function extentOf(raw, how, blockText, multi) {
    if (how === 'page') return 'page';
    if (how === 'block' || how === 'element') return multi ? 'blocks' : 'block';
    if (how === 'section') return 'blocks';
    if (multi) return 'blocks';
    var n = norm(raw), bt = norm(blockText);
    if (bt && n.length >= bt.length * 0.95) return 'block';
    if (!/\s/.test(n)) return 'word';
    var strip = function (s) { return norm(s).replace(/[.!?…؟"”»)]+$/, ''); };
    if (splitSentences(bt).some(function (s) { return strip(s) === strip(n); })) return 'sentence';
    if (/[.!?…؟]["”»)]*\s+\S/.test(n)) return 'sentences';
    return 'phrase';
  }
  function cap(s, n) { s = norm(s); return s.length > n ? s.slice(0, n) : s; }

  /* a target: { how: text|block|section|element|page, range, el, rect } -> a stored mark */
  function build(type, t) {
    var mk = { id: uid(), type: type, why: [], note: '', better: '', made: now(), edited: now(), how: t.how };
    var ri = routeInfo(), pg = $('#page h1');
    mk.route = route(); mk.pageTitle = pg ? norm(pg.textContent) : DOCS.title;
    mk.unit = ri.unit; mk.unitTitle = ri.unitTitle; mk.part = ri.part; mk.itemId = ri.itemId; mk.itemTitle = ri.itemTitle; mk.level = ri.level;
    mk.vw = window.innerWidth; mk.answersShown = !!showOn; mk.tabOpen = '';
    if (t.how === 'page') {
      mk.region = 'page'; mk.kind = 'other'; mk.heading = mk.pageTitle; mk.quote = mk.pageTitle; mk.raw = ''; mk.start = 0; mk.before = ''; mk.after = ''; mk.block = ''; mk.prevBlock = ''; mk.nextBlock = ''; mk.extent = 'page'; mk.path = '#page';
      return mk;
    }
    var r = t.range, region = regionOfNode(t.el || r.commonAncestorContainer); if (!region) return null;
    var map = textMap(region), s = posOf(map, r.startContainer, r.startOffset), e = posOf(map, r.endContainer, r.endOffset);
    if (s == null || e == null) return null;
    if (e < s) { var x = s; s = e; e = x; }
    while (s < e && /\s/.test(map.text.charAt(s))) s++; while (e > s && /\s/.test(map.text.charAt(e - 1))) e--;
    if (e - s > 8000) e = s + 8000;
    var raw = map.text.slice(s, e), startNode = t.how === 'text' ? r.startContainer : (t.el || r.startContainer), endNode = t.how === 'text' ? r.endContainer : startNode;
    var elForKind = t.how === 'text' ? (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement) : (t.el || r.commonAncestorContainer);
    var lf = leaves(region), first, last;
    if (t.how === 'text') { first = leafOf(startNode); last = leafOf(endNode); }
    else { var inside = lf.filter(function (l) { return t.el.contains(l); }); first = inside[0] || leafOf(t.el); last = inside[inside.length - 1] || first; }
    var blockEl = t.how === 'text' ? first : (t.how === 'section' ? (t.el || first) : (t.el || first));
    var fi = -1, li = -1, q;
    for (q = 0; q < lf.length; q++) { var l1 = lf[q]; if (l1 === first || (first && first.contains(l1)) || (first && !l1.contains(first) && (first.compareDocumentPosition(l1) & 4))) { fi = q; break; } }
    for (q = lf.length - 1; q >= 0; q--) { var l2 = lf[q]; if (l2 === last || (last && last.contains(l2)) || (last && !l2.contains(last) && (last.compareDocumentPosition(l2) & 2))) { li = q; break; } }
    var multi = first !== last;
    mk.region = region; mk.raw = raw; mk.start = s; mk.before = map.text.slice(Math.max(0, s - 60), s); mk.after = map.text.slice(e, e + 60);
    mk.quote = raw ? cap(raw, 4000) : cap((t.el && (t.el.getAttribute('aria-label') || t.el.title || t.el.placeholder || t.el.value)) || (t.el ? t.el.tagName.toLowerCase() : ''), 200);
    var bt = t.how === 'section' ? norm(t.el.textContent) : norm((blockEl && blockEl.textContent) || '');
    mk.block = cap(bt, 3000);
    mk.prevBlock = fi > 0 ? cap(lf[fi - 1].textContent, 300) : ''; mk.nextBlock = li >= 0 && li < lf.length - 1 ? cap(lf[li + 1].textContent, 300) : '';
    mk.kind = t.how === 'section' ? 'h' : kindOf(elForKind, region);
    mk.heading = headingAbove(t.how === 'section' ? t.el : startNode, region);
    mk.extent = extentOf(raw, t.how, bt, multi);
    mk.path = cssPath(t.how === 'text' ? (first || elForKind) : (t.el || first), region);
    var tp = (t.how === 'text' ? startNode : t.el); tp = tp && (tp.nodeType === 1 ? tp : tp.parentElement);
    var panel = tp && tp.closest ? tp.closest('.tabpanel') : null;
    if (panel) { var lab = panel.getAttribute('aria-labelledby') && DOCS.getElementById(panel.getAttribute('aria-labelledby')); mk.tabOpen = lab ? norm(lab.textContent) : 'tab'; }
    return mk;
  }

  /* ---------- drawing ---------- */
  var HAS_HL = !!(window.CSS && CSS.highlights && window.Highlight), focusId = null, outlined = [];
  function visible(r) { return r.getClientRects().length > 0; }
  function reanchor() {
    var cur = route(), maps = {}, byType = {}, fallback = [];
    S.marks.forEach(function (mk) {
      mk._r = null; mk._st = 'missing'; if (mk.deleted) return;
      if (mk.how === 'page') { mk._st = mk.route === cur ? 'page' : 'elsewhere'; return; }
      if (mk.region === 'page' && mk.route !== cur) { mk._st = 'elsewhere'; return; }
      var rg = mk.region || 'page', map = maps[rg] || (maps[rg] = textMap(rg)), r = null, el = null;
      if (mk.raw) { var p = locate(mk, map); if (p >= 0) r = rangeFor(map, p, p + mk.raw.length); }
      else if (mk.path) { try { el = $(mk.path); } catch (e) { el = null; } if (el && !el.closest('#rv')) { r = DOCS.createRange(); r.selectNodeContents(el); } }
      if (!r) return;
      mk._r = r; mk._el = el; mk._st = (el ? el.getClientRects().length > 0 : visible(r)) ? 'shown' : 'hidden';
      (byType[mk.type] = byType[mk.type] || []).push(r);
      if (!HAS_HL) { var b = leafOf(r.startContainer); if (b) fallback.push([b, mk.type]); }
    });
    if (HAS_HL) {
      TYPES.forEach(function (t) { var rs = byType[t.id]; if (rs && rs.length) { var hl = new Highlight(); rs.forEach(function (x) { hl.add(x); }); CSS.highlights.set('rv-' + t.id, hl); } else CSS.highlights.delete('rv-' + t.id); });
      var f = focusId && byId(focusId); if (f && f._r) { var fh = new Highlight(); fh.add(f._r); fh.priority = 10; CSS.highlights.set('rv-focus', fh); } else CSS.highlights.delete('rv-focus');
    } else {
      outlined.forEach(function (o) { o[0].className = o[0].className.replace(/\s*rv-o-\w+/g, ''); }); outlined = fallback;
      fallback.forEach(function (o) { o[0].className += ' rv-o-' + o[1]; });
    }
    paintBar(); refreshPanel();
  }
  var reT = 0;
  function reSoon(ms) { clearTimeout(reT); reT = setTimeout(pass, ms == null ? 120 : ms); }
  function pass() { if (showOn) openPanels(); reanchor(); measureBlocks(); }
  function refreshAll() { reanchor(); }

  /* ---------- the bar ---------- */
  var ui = {}, penType = null, showOn = false, panelOpen = false, ptab = 'page', pending = null, palMode = '', editingId = null, lastMade = null;
  function paintBar() {
    if (!ui.bar) return;
    var counts = {}; live().forEach(function (x) { counts[x.type] = (counts[x.type] || 0) + 1; });
    TYPES.forEach(function (t) { var b = ui.ty[t.id]; b.querySelector('.rv-n').textContent = counts[t.id] || ''; b.setAttribute('aria-pressed', penType === t.id ? 'true' : 'false'); });
    ui.marks.textContent = 'Marks (' + live().length + ')'; ui.marks.setAttribute('aria-pressed', panelOpen ? 'true' : 'false');
    ui.show.setAttribute('aria-pressed', showOn ? 'true' : 'false'); ui.show.textContent = showOn ? 'Answers shown here' : 'Show answers here';
    ui.bar.classList.toggle('rv-penning', !!penType); DOCS.body.classList.toggle('rv-penning', !!penType);
    ui.pen.textContent = penType ? 'Pen: ' + typeOf(penType).label + '. Select text to mark it. Esc puts it down.' : '';
    ui.tabbtn.textContent = 'Review (' + live().length + ')'; sizeBar();
  }
  function buildBar() {
    var root = ui.root;
    var bar = h('div', 'rv-bar'); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Review marks');
    var types = h('div', 'rv-types'); ui.ty = {};
    TYPES.forEach(function (t) {
      var b = h('button', 'rv-ty'); b.appendChild(h('kbd', 'rv-t-' + t.id, String(t.key))); b.appendChild(h('span', 'rv-l', t.label)); b.appendChild(h('span', 'rv-n', ''));
      b.title = t.hint + ' Key ' + t.key + '. Click to hold this pen, then every selection is marked at once.'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { var st = selTarget(); if (st) { pending = st; choose(t.id); } else setPen(penType === t.id ? null : t.id); });
      ui.ty[t.id] = b; types.appendChild(b);
    });
    bar.appendChild(types);
    ui.pen = h('span', 'rv-pen'); bar.appendChild(ui.pen);
    bar.appendChild(h('span', 'rv-sp'));
    var pgb = h('button', 'rv-b', 'This page'); pgb.title = 'Mark the page as a whole'; pgb.addEventListener('click', function () { var r = pgb.getBoundingClientRect(); closePal(); if (penType) { pending = { how: 'page' }; choose(penType); return; } showPalette({ how: 'page', rect: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, up: true }); });
    ui.page = pgb; bar.appendChild(pgb);
    ui.show = h('button', 'rv-b', 'Show answers here'); ui.show.title = 'Open what a reader sees only after answering, for review'; ui.show.addEventListener('click', toggleAnswers); bar.appendChild(ui.show);
    ui.marks = h('button', 'rv-b', 'Marks (0)'); ui.marks.addEventListener('click', function () { panelOpen ? closePanel() : openPanel(ptab === 'page' ? 'page' : ptab); }); bar.appendChild(ui.marks);
    ui.status = h('span', 'rv-status'); bar.appendChild(ui.status);
    var f = h('button', 'rv-fold', '▾'); f.title = 'Fold this bar away'; f.setAttribute('aria-label', 'Fold the review bar'); f.addEventListener('click', function () { fold(true); }); bar.appendChild(f);
    root.appendChild(bar); ui.bar = bar;
    ui.tabbtn = h('button', 'rv-tabbtn', 'Review'); ui.tabbtn.hidden = true; ui.tabbtn.addEventListener('click', function () { fold(false); }); root.appendChild(ui.tabbtn);
  }
  function fold(on) {
    ui.bar.hidden = on; ui.tabbtn.hidden = !on; try { localStorage.setItem('review.fold', on ? '1' : ''); } catch (e) { /* optional */ }
    sizeBar(); if (on) closePanel();
  }
  function sizeBar() { var hh = ui.bar.hidden ? 0 : ui.bar.offsetHeight; DOCS.documentElement.style.setProperty('--rv-bar-h', hh + 'px'); }
  function setPen(t) { penType = t; if (t) { closePal(); } paintBar(); }
  function toast(msg) {
    if (!ui.toast) { ui.toast = h('div', 'rv-toast'); ui.toast.setAttribute('role', 'status'); ui.root.appendChild(ui.toast); }
    ui.toast.textContent = msg; ui.toast.hidden = false; clearTimeout(ui.toastT); ui.toastT = setTimeout(function () { ui.toast.hidden = true; }, 2200);
  }
  /* the letters bar of the desk can sit where this bar is: slide this one down while they overlap */
  function dodge() {
    if (!ui.bar || ui.bar.hidden) return;
    var ab = $('.accentbar.on'); if (!ab) { ui.bar.classList.remove('rv-away'); return; }
    ui.bar.classList.remove('rv-away'); var a = ab.getBoundingClientRect(), b = ui.bar.getBoundingClientRect();
    if (a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) ui.bar.classList.add('rv-away');
  }

  /* ---------- palette and editor ---------- */
  function place(el, rect, opts) {
    opts = opts || {}; el.hidden = false; el.style.left = '0px'; el.style.top = '0px';
    var w = el.offsetWidth, hh = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight - (parseInt(getComputedStyle(DOCS.documentElement).getPropertyValue('--rv-bar-h'), 10) || 0) - 6;
    var left, top;
    if (opts.side) { left = rect.right + 8; top = rect.top - 2; if (left + w > vw - 8) left = Math.max(8, rect.left - w - 8); }
    else {
      left = rect.left; var below = rect.bottom + 8, above = rect.top - hh - 8;
      top = opts.up ? (above >= 4 ? above : below) : (below + hh <= vh ? below : (above >= 4 ? above : Math.max(4, vh - hh)));
    }
    el.style.left = Math.max(8, Math.min(left, vw - w - 8)) + 'px'; el.style.top = Math.max(4, Math.min(top, vh - hh)) + 'px';
  }
  function closePal() { if (ui.pal) ui.pal.hidden = true; pending = null; palMode = ''; editingId = null; focusId = null; if (HAS_HL) CSS.highlights.delete('rv-focus'); }
  function showPalette(t) {
    pending = t; editingId = null; palMode = 'palette'; var pal = clear(ui.pal);
    pal.appendChild(h('h4', null, t.how === 'page' ? 'Mark this whole page as' : t.how === 'section' ? 'Mark this whole section as' : t.how === 'text' ? 'Mark the selected text as' : 'Mark this as'));
    var g = h('div', 'rv-grid'); pal.appendChild(g);
    TYPES.forEach(function (ty) {
      var b = h('button', 'rv-ty'); b.appendChild(h('kbd', 'rv-t-' + ty.id, String(ty.key))); b.appendChild(h('span', 'rv-l', ty.label)); b.title = ty.hint;
      b.addEventListener('click', function () { choose(ty.id); }); g.appendChild(b);
    });
    place(pal, t.rect, { side: t.side, up: t.up });
  }
  function choose(type) {
    var t = pending; if (!t) return;
    var mk = build(type, t); if (!mk) { toast('That could not be marked.'); closePal(); return; }
    S.marks.push(mk); lastMade = mk.id; var rect = t.rect, side = t.side, up = t.up;
    try { var sel = getSelection(); if (sel) sel.removeAllRanges(); } catch (e) { /* none */ }
    touch(); reanchor();
    if (penType) { closePal(); toast('Marked: ' + typeOf(type).label); return; }
    openEditor(mk, rect, { side: side, up: up });
  }
  function openEditor(mk, rect, opts) {
    pending = null; editingId = mk.id; palMode = 'editor'; focusId = mk.id; reanchor();
    var pal = clear(ui.pal), ty = typeOf(mk.type);
    var row = h('div', 'rv-sw-row'); TYPES.forEach(function (t) { var b = h('button'); b.appendChild(swatch(t.id)); b.title = t.label + ' (key ' + t.key + ')'; b.setAttribute('aria-label', t.label); b.setAttribute('aria-pressed', t.id === mk.type ? 'true' : 'false'); b.addEventListener('click', function () { setType(mk, t.id); }); row.appendChild(b); });
    pal.appendChild(row);
    var cur = h('div', 'rv-cur'); cur.appendChild(swatch(mk.type)); cur.appendChild(h('span', null, ty.label)); pal.appendChild(cur);
    pal.appendChild(h('div', 'rv-hint', ty.hint));
    if (mk.quote && mk.how !== 'page') pal.appendChild(h('div', 'rv-quote', cap(mk.quote, 140) + (mk.quote.length > 140 ? '…' : '')));
    if (WHY[mk.type]) {
      var chips = h('div', 'rv-chips'); WHY[mk.type].forEach(function (w) {
        var c = h('button', 'rv-chip', w); c.setAttribute('aria-pressed', mk.why.indexOf(w) >= 0 ? 'true' : 'false');
        c.addEventListener('click', function () { var i = mk.why.indexOf(w); if (i >= 0) mk.why.splice(i, 1); else mk.why.push(w); c.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true'); changed(mk); }); chips.appendChild(c);
      }); pal.appendChild(chips);
    }
    var nl = h('label', null, 'Note (optional)'), nt = h('textarea'); nt.rows = 2; nt.value = mk.note || ''; nt.addEventListener('input', function () { mk.note = nt.value; changed(mk); }); nl.appendChild(nt); pal.appendChild(nl);
    if (BETTER[mk.type]) { var bl = h('label', null, 'How I would say it (optional)'), bt = h('textarea'); bt.rows = 2; bt.value = mk.better || ''; bt.addEventListener('input', function () { mk.better = bt.value; changed(mk); }); bl.appendChild(bt); pal.appendChild(bl); }
    var act = h('div', 'rv-actions'); var del = h('button', 'rv-b rv-ghost', 'Delete'); del.addEventListener('click', function () { removeMark(mk); }); act.appendChild(del); act.appendChild(h('span', 'rv-sp')); act.lastChild.style.flex = '1';
    var done = h('button', 'rv-b rv-primary', 'Done'); done.addEventListener('click', closePal); act.appendChild(done); pal.appendChild(act);
    ui.lastPlace = { rect: rect || (ui.lastPlace && ui.lastPlace.rect) || { left: 80, right: 80, top: 80, bottom: 90 }, opts: opts || {} };
    place(pal, ui.lastPlace.rect, ui.lastPlace.opts);
  }
  function changed(mk) { mk.edited = now(); touch(); refreshPanel(); }
  function setType(mk, type) {
    if (mk.type === type) return; mk.type = type; mk.why = mk.why.filter(function (w) { return (WHY[type] || []).indexOf(w) >= 0; }); mk.edited = now(); touch(); reanchor();
    openEditor(mk, ui.lastPlace && ui.lastPlace.rect, ui.lastPlace && ui.lastPlace.opts);
  }
  function removeMark(mk) { mk.deleted = now(); mk.edited = now(); if (lastMade === mk.id) lastMade = null; closePal(); touch(); reanchor(); }
  function undo() {
    var mk = lastMade && byId(lastMade); if (!mk || mk.deleted) return false;
    removeMark(mk); toast('Undone'); return true;
  }

  /* ---------- selection ---------- */
  var mouseDown = false, selT = 0;
  function selTarget() {
    var s = getSelection(); if (!s || !s.rangeCount || s.isCollapsed) return null;
    if (isField(DOCS.activeElement) && !(DOCS.activeElement === DOCS.body)) return null;
    var r = s.getRangeAt(0), a = regionOfNode(r.startContainer), b = regionOfNode(r.endContainer);
    if (!a || a !== b || !String(s).trim()) return null;
    var rs = r.getClientRects(), last = rs.length ? rs[rs.length - 1] : r.getBoundingClientRect();
    return { how: 'text', range: r.cloneRange(), rect: { left: last.left, right: last.right, top: last.top, bottom: last.bottom } };
  }
  function sameRange(a, b) { try { return a.compareBoundaryPoints(0, b) === 0 && a.compareBoundaryPoints(2, b) === 0; } catch (e) { return false; } }
  function onSel() {
    if (mouseDown) return;
    var t = selTarget();
    if (penType) { if (t) { pending = t; choose(penType); } return; }
    if (t) { if (pending && pending.range && sameRange(pending.range, t.range) && !ui.pal.hidden) return; if (now() - (ui.handleAt || 0) < 600) return; showPalette(t); }
    else if (pending && pending.how === 'text' && palMode === 'palette') closePal();
  }

  /* ---------- block handle, option click ---------- */
  function blockUnder(t) {
    if (!t || !t.closest) return null; if (t.closest('#rv') || t.closest('.accentbar')) return null;
    if (t.closest('.say') && t.closest('.say').parentElement) t = t.closest('.say').parentElement;
    var region = regionOfNode(t); if (region !== 'page' && region !== 'dock') return null;
    var b = t.closest(HANDLE_SEL); if (!b || !rootOf(region).contains(b)) return null;
    if (!norm(b.textContent) && !b.getAttribute('aria-label')) return null;
    return b;
  }
  var handleFor = null, hideT = 0, moveRaf = 0, lastMove = null;
  function showHandle(b) {
    var r = b.getBoundingClientRect(), root = rootOf(regionOfNode(b)).getBoundingClientRect(), hd = ui.handle;
    var left = Math.max(root.left + 2, r.left - 26), top = Math.max(r.top, 4); if (r.bottom - top < 24) top = Math.max(4, r.bottom - 24);
    var vh = window.innerHeight - (parseInt(getComputedStyle(DOCS.documentElement).getPropertyValue('--rv-bar-h'), 10) || 0);
    if (top > vh - 26 || r.bottom < 0) { hd.hidden = true; return; }
    hd.hidden = false; hd.style.left = left + 'px'; hd.style.top = top + 'px'; handleFor = b;
    var heading = /^H[1-4]$/.test(b.tagName); hd.title = heading ? 'Mark this whole section' : 'Mark this block'; hd.setAttribute('aria-label', hd.title);
  }
  function onMove(e) {
    lastMove = e.target; if (moveRaf) return;
    moveRaf = requestAnimationFrame(function () {
      moveRaf = 0; var t = lastMove; if (!t || !ui.handle) return;
      if (t.closest && t.closest('.rv-handle')) { clearTimeout(hideT); return; }
      var b = blockUnder(t); clearTimeout(hideT);
      if (b) { if (b !== handleFor || ui.handle.hidden) showHandle(b); }
      else hideT = setTimeout(function () { ui.handle.hidden = true; handleFor = null; }, 350);
    });
  }
  function sectionRange(hd) {
    var region = regionOfNode(hd), root = rootOf(region), lvl = +hd.tagName.charAt(1), all = $$('h1,h2,h3,h4', root), i = all.indexOf(hd), nx = null, j;
    for (j = i + 1; j < all.length; j++) if (+all[j].tagName.charAt(1) <= lvl) { nx = all[j]; break; }
    var r = DOCS.createRange(); r.setStartBefore(hd); if (nx) r.setEndBefore(nx); else r.setEnd(root, root.childNodes.length); return r;
  }
  function targetForBlock(b, rect) {
    var heading = /^H[1-4]$/.test(b.tagName), r;
    if (heading) r = sectionRange(b); else { r = DOCS.createRange(); r.selectNodeContents(b); }
    return { how: heading ? 'section' : 'block', range: r, el: b, rect: rect, side: true };
  }
  function elementFor(t) { return t.closest('button,a,[role=tab],label,input,select,textarea,li,p,td,th,h1,h2,h3,h4,.note,.chcard,.opt,.bubble,.fb') || t; }
  function altEvent(e) {
    if (!e.altKey || (e.target.closest && e.target.closest('#rv'))) return false;
    var region = regionOfNode(e.target); if (!region) return false; return true;
  }
  function onAltClick(e) {
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var el = elementFor(e.target), r = DOCS.createRange(); r.selectNodeContents(el);
    var rect = { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY + 6 };
    var t = { how: 'element', range: r, el: el, rect: rect }; closePal();
    if (penType) { pending = t; choose(penType); } else showPalette(t);
  }
  function markAt(x, y) {
    var best = null;
    live().forEach(function (mk) {
      if (!mk._r || mk._st !== 'shown') return;
      var rs = mk._r.getClientRects();
      for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1) { if (!best || (mk.raw || '').length < (best.raw || '').length) best = mk; break; } }
    });
    return best;
  }
  function onClick(e) {
    if (e.altKey) return;
    var t = e.target; if (!t || !t.closest || t.closest('#rv') || t.closest('a,button,input,textarea,select,[role=tab],label,.say')) return;
    var s = getSelection(); if (s && !s.isCollapsed && String(s).trim()) return;
    var mk = markAt(e.clientX, e.clientY); if (mk) { closePal(); openEditor(mk, { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY + 6 }, {}); }
  }

  /* ---------- show answers, tab panels ---------- */
  var opened = [];
  function openPanels() { $$('#page .tabpanel').forEach(function (p) { if (p.hidden) { p.hidden = false; opened.push(p); } }); }
  function undoPanels() { opened.forEach(function (p) { if (p.isConnected) { var wrap = p.closest('.tabset'), on = wrap && wrap.querySelector('[role=tab][aria-selected=true]'); if (!on || on.getAttribute('aria-controls') !== p.id) p.hidden = true; } }); opened = []; }
  function runSets() {
    $$('#page .set').forEach(function (set) {
      $$('button', set).forEach(function (b) { if (/^Check/.test(norm(b.textContent)) && !b.disabled && !b.hidden) b.click(); });
      $$('button', set).forEach(function (b) { if (/^Show answers/.test(norm(b.textContent)) && !b.disabled && !b.hidden) b.click(); });
    });
  }
  function toggleAnswers() {
    if (showOn) { showOn = false; undoPanels(); toast('Back to how it was.'); }
    else { showOn = true; openPanels(); runSets(); toast('Answers and all tabs are open on this page.'); }
    paintBar(); reSoon(60);
  }

  /* ---------- reading measure ---------- */
  var curPage = null, seenEls = new WeakSet(), seenCount = 0, lastInput = now(), io = null, ioT = new WeakMap(), pagesDirty = false;
  function enterPage() {
    var r = route(); showOn = false; undoPanels(); seenEls = new WeakSet(); seenCount = 0;
    curPage = S.pages[r] || (S.pages[r] = { title: '', opened: 0, secs: 0, blocks: 0, seen: 0, words: 0, last: 0 });
    curPage.opened++; curPage.last = now(); pagesDirty = true; paintBar();
  }
  function measureBlocks() {
    if (!curPage) return; var pg = $('#page'); if (!pg) return;
    var h1 = $('h1', pg); if (h1) curPage.title = norm(h1.textContent) || curPage.title;
    var lf = leaves('page'); curPage.blocks = Math.max(curPage.blocks || 0, lf.length);
    var wc = norm(pg.textContent).split(' ').filter(Boolean).length; if (wc > (curPage.words || 0)) { curPage.words = wc; pagesDirty = true; }
    if ('IntersectionObserver' in window) {
      if (!io) io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var el = en.target;
          if (en.isIntersecting) { if (!seenEls.has(el) && !ioT.has(el)) ioT.set(el, setTimeout(function () { ioT.delete(el); if (!seenEls.has(el)) { seenEls.add(el); seenCount++; if (curPage && seenCount > curPage.seen) { curPage.seen = seenCount; pagesDirty = true; } } }, 2000)); }
          else if (ioT.has(el)) { clearTimeout(ioT.get(el)); ioT.delete(el); }
        });
      }, { threshold: 0.5 });
      io.disconnect(); lf.forEach(function (el) { io.observe(el); });
    }
  }
  function tick() {
    if (!curPage || DOCS.visibilityState !== 'visible' || now() - lastInput > 60000) return;
    curPage.secs++; curPage.last = now(); pagesDirty = true;
  }
  function flushPages() { if (pagesDirty && loaded) { pagesDirty = false; touch(); } }
  function readState(r) { var p = S.pages[r]; return p && (p.secs >= 15 || p.seen >= 3) ? 'read' : p && p.opened ? 'opened' : 'not yet'; }

  /* ---------- panel ---------- */
  var PTABS = [['page', 'This page'], ['all', 'All marks'], ['read', 'Where to read'], ['done', 'I’m finished']], fType = '', fText = '';
  function buildPanel() {
    var p = h('aside', 'rv-panel'); p.hidden = true; p.setAttribute('aria-label', 'Review panel'); ui.panel = p;
    var tabs = h('div', 'rv-ptabs'); tabs.setAttribute('role', 'tablist'); ui.ptabs = {};
    PTABS.forEach(function (t) { var b = h('button', null, t[1]); b.setAttribute('role', 'tab'); b.addEventListener('click', function () { openPanel(t[0]); }); ui.ptabs[t[0]] = b; tabs.appendChild(b); });
    var x = h('button', 'rv-x', '×'); x.setAttribute('aria-label', 'Close the panel'); x.addEventListener('click', closePanel); tabs.appendChild(x);
    p.appendChild(tabs); ui.pbody = h('div', 'rv-pbody'); p.appendChild(ui.pbody); ui.root.appendChild(p);
  }
  function openPanel(tab) { ptab = tab || ptab; panelOpen = true; ui.panel.hidden = false; DOCS.body.classList.add('rv-open'); renderPanel(); paintBar(); if (ptab === 'read') loadGrammar(); }
  function closePanel() { panelOpen = false; ui.panel.hidden = true; DOCS.body.classList.remove('rv-open'); paintBar(); }
  var rpT = 0;
  function refreshPanel() { if (!panelOpen) return; if (ptab === 'all' && DOCS.activeElement && ui.pbody.contains(DOCS.activeElement) && DOCS.activeElement.tagName === 'INPUT') return; cancelAnimationFrame(rpT); rpT = requestAnimationFrame(renderPanel); }
  function renderPanel() {
    if (!panelOpen) return;
    PTABS.forEach(function (t) { ui.ptabs[t[0]].setAttribute('aria-selected', t[0] === ptab ? 'true' : 'false'); });
    var scroll = ui.pbody.scrollTop, b = clear(ui.pbody);
    if (ptab === 'page') renderPage(b); else if (ptab === 'all') renderAll(b); else if (ptab === 'read') renderRead(b); else renderDone(b);
    ui.pbody.scrollTop = scroll;
  }
  function markItem(mk, showPage) {
    var it = h('button', 'rv-item'); var top = h('span', 'rv-top'); top.appendChild(swatch(mk.type)); top.appendChild(h('b', null, typeOf(mk.type).label)); top.appendChild(h('span', null, mk.how === 'page' ? 'whole page' : mk.kind));
    if (mk.why && mk.why.length) top.appendChild(h('span', null, mk.why.join(', ')));
    if (mk.region === 'page' && mk.route === route() && mk._st && mk._st !== 'shown' && mk._st !== 'page') top.appendChild(h('span', 'rv-miss', 'not showing at the moment'));
    it.appendChild(top);
    it.appendChild(h('span', 'rv-q', mk.how === 'page' ? 'The whole page: ' + (mk.pageTitle || mk.route) : cap(mk.quote || '', 220)));
    if (mk.note) it.appendChild(h('span', 'rv-nt', mk.note)); if (mk.better) it.appendChild(h('span', 'rv-nt', 'Better: ' + mk.better));
    it.addEventListener('click', function () { gotoMark(mk); }); return it;
  }
  function renderPage(b) {
    var pg = $('#page h1'), p = S.pages[route()];
    b.appendChild(h('h3', null, pg ? norm(pg.textContent) : 'This page'));
    if (p) b.appendChild(h('p', 'rv-muted rv-small', 'Opened ' + p.opened + (p.opened === 1 ? ' time' : ' times') + '. Read for ' + p.secs + ' seconds. Text blocks seen: ' + Math.min(p.seen, p.blocks) + ' of ' + p.blocks + '.'));
    var list = live().filter(function (x) { return (x.region === 'page' ? x.route === route() : x._r); });
    if (!list.length) b.appendChild(h('p', 'rv-muted', 'No marks on this page yet. Text you read and did not mark counts as fine.'));
    list.forEach(function (x) { b.appendChild(markItem(x)); });
    howTo(b);
  }
  function howTo(b) {
    b.appendChild(h('h3', null, 'How to mark'));
    var ul = h('ul', 'rv-small rv-muted'); ul.style.paddingLeft = '1.1em';
    ['Select text, then pick a type or press its number.', 'Point at a paragraph or heading and use the small marker at its left edge.', 'Hold Option and click anything, such as a button or a menu link.', 'The notes are optional. Where you can, write how you would say it: that helps most.'].forEach(function (s) { ul.appendChild(h('li', null, s)); }); b.appendChild(ul);
  }
  function renderAll(b) {
    var f = h('div', 'rv-filter'); var all = h('button', null, 'All'); all.setAttribute('aria-pressed', fType ? 'false' : 'true'); all.addEventListener('click', function () { fType = ''; renderPanel(); }); f.appendChild(all);
    TYPES.forEach(function (t) { var x = h('button'); x.appendChild(swatch(t.id)); x.appendChild(document.createTextNode(t.label)); x.setAttribute('aria-pressed', fType === t.id ? 'true' : 'false'); x.addEventListener('click', function () { fType = fType === t.id ? '' : t.id; renderPanel(); }); f.appendChild(x); });
    b.appendChild(f);
    var q = h('input'); q.type = 'search'; q.placeholder = 'Search marks'; q.value = fText; q.setAttribute('aria-label', 'Search marks'); b.appendChild(q);
    var box = h('div'); b.appendChild(box);
    function list() {
      clear(box); var groups = {}, order = [];
      live().filter(function (x) { return (!fType || x.type === fType) && (!fText || (x.quote + ' ' + x.note + ' ' + x.better + ' ' + x.pageTitle + ' ' + (x.why || []).join(' ')).toLowerCase().indexOf(fText.toLowerCase()) >= 0); }).sort(function (a, c) { return a.made - c.made; }).forEach(function (x) {
        var k = x.route; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(x);
      });
      if (!order.length) box.appendChild(h('p', 'rv-muted', 'No marks match.'));
      order.forEach(function (k) { var g = h('div', 'rv-group'); g.appendChild(h('span', null, groups[k][0].pageTitle || k)); g.appendChild(h('span', null, String(groups[k].length))); box.appendChild(g); groups[k].forEach(function (x) { box.appendChild(markItem(x, true)); }); });
    }
    q.addEventListener('input', function () { fText = q.value; list(); }); list();
  }
  function gotoMark(mk) {
    var rectC = function () { return { left: window.innerWidth / 2 - 100, right: window.innerWidth / 2 + 100, top: window.innerHeight / 3, bottom: window.innerHeight / 3 + 6 }; };
    function focus() {
      if (mk.how === 'page') { closePal(); openEditor(mk, rectC(), {}); return; }
      if (!mk._r || mk._st === 'missing') { toast('That is not showing at the moment. Open the tab or answer the exercise.'); return; }
      var rc = mk._r.getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.scrollY + rc.top - 140));
      closePal(); setTimeout(function () { var r2 = mk._r.getBoundingClientRect(); openEditor(mk, { left: r2.left, right: r2.right, top: r2.top, bottom: r2.bottom }, {}); }, 60);
    }
    if (mk.route !== route() && mk.region === 'page') {
      location.hash = mk.route; var tries = 0;
      (function wait() { tries++; if ((mk._r && mk._st === 'shown') || mk.how === 'page' || tries > 30) { setTimeout(focus, 80); return; } setTimeout(wait, 150); })();
    } else focus();
  }
  /* where to read */
  var grammarTried = false;
  function loadGrammar() {
    if (window.DESK_GRAMMAR || grammarTried || !D() || !D().script) return; grammarTried = true;
    var v = (window.DESK_COURSE && DESK_COURSE.v) ? '?v=' + DESK_COURSE.v : '';
    D().script('data/grammar.js' + v).then(function () { if (panelOpen && ptab === 'read') renderPanel(); }, function () { });
  }
  function sample() {
    var C = window.DESK_COURSE || { chapters: [] }, out = [], units = C.chapters.filter(function (c) { return !c.library; }), core = units.filter(function (c) { return !c.optional; });
    function add(group, hash, label, extra) { out.push({ group: group, hash: hash, label: label, lvl: extra || '' }); }
    add('The start', '#/', 'Home'); add('The start', '#/lessons', 'Lessons');
    if (core.length && core[0].lessons[0]) add('The start', '#/ch/' + core[0].id + '/lesson/' + encodeURIComponent(core[0].lessons[0].id), 'The first lesson: ' + core[0].lessons[0].title, core[0].band);
    if (core.length) { var u = core[Math.floor(core.length * 0.3)]; add('The start', '#/ch/' + u.id, 'A unit page: ' + u.title, u.band); }
    ['A1', 'A2', 'B1', 'B2', 'C1'].forEach(function (b) {
      var ls = []; core.filter(function (c) { return c.band === b; }).forEach(function (c) { (c.lessons || []).forEach(function (l) { ls.push({ c: c, l: l }); }); });
      if (!ls.length) return;
      var pre = function (x) { var m2 = /^([a-z]+)-/.exec(x.l.id); return m2 ? m2[1] : 'plain'; };
      var i1 = Math.floor(ls.length / 3), i2 = Math.floor(ls.length * 2 / 3), k;
      for (k = 0; k < ls.length; k++) { var cand = (i2 + k) % ls.length; if (cand !== i1 && pre(ls[cand]) !== pre(ls[i1])) { i2 = cand; break; } }
      if (i2 === i1) i2 = Math.min(ls.length - 1, i1 + 1);
      [i1, i2].forEach(function (i) { if (ls[i] && (i === i1 || i2 !== i1)) add(b + ' lessons', '#/ch/' + ls[i].c.id + '/lesson/' + encodeURIComponent(ls[i].l.id), ls[i].l.title, b); });
    });
    var kinds = [['story', 'Story'], ['texts', 'Reading text'], ['listen', 'Listening'], ['translate', 'Translation'], ['write', 'Writing'], ['scene', 'Conversation'], ['test', 'Unit test']];
    kinds.forEach(function (kd) {
      var from = Math.floor(core.length * 0.4), idx = [];
      for (var i = 0; i < core.length; i++) idx.push((from + i) % core.length);
      for (var j = 0; j < idx.length; j++) { var c = core[idx[j]], st = (c.steps || []).filter(function (s) { return s[0] === kd[0]; })[0]; if (st) { add('One of each kind', '#/ch/' + c.id + '/' + kd[0] + '/' + encodeURIComponent(st[1]), kd[1] + ': ' + (st[2] || st[1]), c.band); break; } }
    });
    var G = (window.DESK_GRAMMAR || { groups: [] }).groups || [];
    if (G.length) { for (var gi = 0; gi < 6; gi++) { var g = G[Math.floor(gi * G.length / 6)], pg = g.pages[Math.floor(g.pages.length / 2)]; if (pg) add('Grammar pages', '#/grammar/' + pg.id, pg.title + ' (' + g.title + ')', pg.level || ''); } }
    add('The rest', '#/mywork', 'My work'); add('The rest', '#/settings', 'Settings');
    return out;
  }
  function renderRead(b) {
    howTo(b); b.appendChild(h('h3', null, 'Where to read'));
    b.appendChild(h('p', null, 'You don’t need to read everything. These pages cover every kind of writing in the app. Read anywhere else you like.'));
    b.appendChild(h('p', 'rv-muted', 'Text you read and did not mark counts as fine.'));
    if (!window.DESK_GRAMMAR) { b.appendChild(h('p', 'rv-muted rv-small', 'Grammar pages are still loading.')); loadGrammar(); }
    var last = '', counts = {}; live().forEach(function (x) { counts[x.route] = (counts[x.route] || 0) + 1; });
    sample().forEach(function (e) {
      if (e.group !== last) { b.appendChild(h('h3', null, e.group)); last = e.group; }
      var r = h('button', 'rv-read'); if (e.lvl) r.appendChild(h('span', 'rv-lvl', e.lvl)); r.appendChild(h('b', null, e.label));
      var st = readState(e.hash), n = counts[e.hash] || 0;
      r.appendChild(h('span', 'rv-st' + (st === 'read' ? ' rv-yes' : ''), (st === 'read' ? 'read' : st === 'opened' ? 'opened' : 'not yet') + (n ? ', ' + n + (n === 1 ? ' mark' : ' marks') : '')));
      r.addEventListener('click', function () { location.hash = e.hash; }); b.appendChild(r);
    });
  }
  function renderDone(b) {
    var counts = {}; live().forEach(function (x) { counts[x.type] = (counts[x.type] || 0) + 1; });
    var readN = Object.keys(S.pages).filter(function (r) { return readState(r) === 'read'; }).length;
    b.appendChild(h('h3', null, 'So far'));
    var tt = h('div', 'rv-totals'); TYPES.forEach(function (t) { var l = h('span'); l.appendChild(swatch(t.id)); l.appendChild(document.createTextNode(t.label)); tt.appendChild(l); tt.appendChild(h('span', null, String(counts[t.id] || 0))); }); b.appendChild(tt);
    b.appendChild(h('p', null, live().length + (live().length === 1 ? ' mark' : ' marks') + ' on ' + Object.keys(S.pages).length + (Object.keys(S.pages).length === 1 ? ' page' : ' pages') + ' opened. ' + readN + (readN === 1 ? ' page' : ' pages') + ' read for a while.'));
    var gl = h('label'); gl.appendChild(h('b', null, 'Anything in general?')); var ta = h('textarea'); ta.rows = 6; ta.value = S.general || ''; ta.placeholder = 'Anything that did not fit on a page'; ta.style.marginTop = '4px';
    ta.addEventListener('input', function () { S.general = ta.value; S.gstamp = now(); touch(); }); gl.appendChild(ta); b.appendChild(gl);
    if (S.finished) {
      b.appendChild(h('div', 'rv-done', 'Saved. Tell Claude you’re done.'));
      var re = h('button', 'rv-b', 'Reopen'); re.addEventListener('click', function () { S.finished = 0; S.gstamp = now(); touch(); renderPanel(); }); b.appendChild(re);
    } else {
      var fin = h('button', 'rv-b rv-primary', 'I’m finished'); fin.addEventListener('click', function () { S.finished = now(); S.gstamp = now(); touch(); renderPanel(); }); b.appendChild(fin);
    }
    var dl = h('button', 'rv-b', 'Download a copy'); dl.style.marginLeft = '8px'; dl.addEventListener('click', download); b.appendChild(dl);
  }
  function download() {
    var blob = new Blob([ser(S)], { type: 'application/json' }), a = h('a'), d = new Date();
    a.href = URL.createObjectURL(blob); a.download = 'review-' + LANG + '-' + d.toISOString().slice(0, 10) + '.json'; ui.root.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- wiring ---------- */
  function wire() {
    var root = ui.root;
    root.addEventListener('mousedown', function (e) { if (!isField(e.target)) e.preventDefault(); });
    DOCS.addEventListener('mousedown', function (e) {
      if (e.altKey && altEvent(e)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); return; }
      mouseDown = true;
      if (!e.target.closest || !e.target.closest('#rv')) { if (palMode) closePal(); }
    }, true);
    ['mouseup', 'pointerdown', 'pointerup', 'auxclick', 'dblclick'].forEach(function (n) {
      DOCS.addEventListener(n, function (e) { if (e.altKey && altEvent(e)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } }, true);
    });
    DOCS.addEventListener('mouseup', function () { mouseDown = false; setTimeout(onSel, 0); lastInput = now(); }, true);
    window.addEventListener('click', function (e) { if (e.altKey && altEvent(e)) onAltClick(e); }, true);
    DOCS.addEventListener('click', onClick);
    DOCS.addEventListener('selectionchange', function () { clearTimeout(selT); selT = setTimeout(onSel, 200); });
    DOCS.addEventListener('mousemove', function (e) { lastInput = now(); onMove(e); }, { passive: true });
    ['keydown', 'wheel', 'scroll', 'touchstart'].forEach(function (n) { window.addEventListener(n, function () { lastInput = now(); }, { passive: true, capture: true }); });
    DOCS.addEventListener('keydown', function (e) {
      var inField = isField(e.target);
      if (e.key === 'Escape') { if (!ui.pal.hidden) { closePal(); } else if (penType) setPen(null); else if (panelOpen) closePanel(); return; }
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z' && !inField) { if (undo()) e.preventDefault(); return; }
      if (inField || e.metaKey || e.ctrlKey || e.altKey || !/^[1-7]$/.test(e.key)) return;
      var type = TYPES[+e.key - 1].id, st = selTarget();
      if (st) { e.preventDefault(); pending = st; choose(type); return; }
      if (pending && pending.how !== 'text' && !ui.pal.hidden) { e.preventDefault(); choose(type); return; }
      var em = editingId && byId(editingId); if (em && !ui.pal.hidden) { e.preventDefault(); setType(em, type); }
    }, true);
    window.addEventListener('hashchange', function () { closePal(); ui.handle.hidden = true; handleFor = null; enterPage(); reSoon(150); reSoon(600); });
    window.addEventListener('resize', function () { sizeBar(); reSoon(100); });
    window.addEventListener('scroll', function () { ui.handle.hidden = true; handleFor = null; if (!ui.pal.hidden && palMode === 'palette') { /* the palette stays where it was */ } }, true);
    window.addEventListener('beforeunload', function () { if (pagesDirty) { pagesDirty = false; S.saved = now(); } storeLocal(); });
    DOCS.addEventListener('focusin', dodge); setInterval(dodge, 400);
    setInterval(tick, 1000); setInterval(flushPages, 10000);
    var app = $('#app'); if (app && window.MutationObserver) new MutationObserver(function () { reSoon(120); }).observe(app, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
    ui.handle.addEventListener('click', function (e) {
      e.preventDefault(); var b = handleFor; if (!b) return; var r = ui.handle.getBoundingClientRect(); closePal(); ui.handleAt = now();
      var t = targetForBlock(b, { left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      if (penType) { pending = t; choose(penType); return; }
      try { var sel = getSelection(); sel.removeAllRanges(); sel.addRange(t.range); } catch (x) { /* palette still works */ }
      showPalette(t);
    });
  }
  function mount() {
    var root = h('div'); root.id = 'rv'; DOCS.body.appendChild(root); ui.root = root;
    buildBar(); buildPanel();
    ui.pal = h('div', 'rv-pal'); ui.pal.hidden = true; ui.pal.setAttribute('role', 'dialog'); root.appendChild(ui.pal);
    ui.handle = h('button', 'rv-handle'); ui.handle.hidden = true;
    ui.handle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 12.5l1-3.2 6.4-6.4 2.2 2.2-6.4 6.4zM10.4 2.9l1.3-1.3a1 1 0 0 1 1.4 0l.8.8a1 1 0 0 1 0 1.4l-1.3 1.3z" fill="currentColor"/><path d="M2 14.5h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
    root.appendChild(ui.handle);
    var folded = false; try { folded = !!localStorage.getItem('review.fold'); } catch (e) { /* none */ }
    paintBar(); paintStatus(); wire(); fold(folded); sizeBar();
  }
  function start() {
    var d = D(), pg = $('#page');
    if (!d || !pg || !d.lang) { setTimeout(start, 80); return; }
    DOCS.documentElement.setAttribute('data-review', LANG);
    mount(); S.build = (window.DESK_COURSE && DESK_COURSE.v) || S.build || '';
    enterPage(); load(); reSoon(150); reSoon(700);
    try { if (!localStorage.getItem('review.hello')) { localStorage.setItem('review.hello', '1'); openPanel('read'); } } catch (e) { /* no welcome */ }
    window.__review = { state: function () { return S; }, route: route, reanchor: reanchor };
  }
  if (DOCS.readyState === 'loading') DOCS.addEventListener('DOMContentLoaded', start); else start();
})();
