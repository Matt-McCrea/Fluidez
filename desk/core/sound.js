/* DESK sound line (Russian, Arabic and Greek): the Latin reading under every line a learner has to read before the letters are known.
 * The reading comes from the data of the unit (tr), then from Desk.lang.sound. It is an attribute drawn by the stylesheet, so no text
 * that is read, copied or compared changes. Setting "Show Latin letters": auto (A1 units 1 to 4), all, off. */
(function () {
  'use strict';
  var D = window.Desk, L = D.lang; if (!L || !L.sound) return;
  var CY = L.code === 'ru' ? 'Ѐ-ӿ' : L.code === 'el' ? 'Ͱ-Ͽἀ-῿' : 'ؠ-ي', SCRIPT = new RegExp('[' + CY + ']'), WORD = new RegExp('[' + CY + '][' + CY + '̀-ًͯ-ٰٕ]+');
  function mode() { return D.get('set', {}).latin || 'auto'; }
  function num(id) { var m = /^a1-(\d+)$/i.exec(id || ''); return m ? +m[1] : 99; }
  function on() {
    var m = mode(), p = D.parts(); if (m === 'off' || /^(practice|level|phone)$/.test(p[0] || '')) return false; if (m === 'all') return true;
    if (p[0] === 'ch') return num(p[1]) <= 4;
    var pl = D.place(); return !pl || num(pl) <= 4;
  }
  /* a language may say by band and by part what shows (L.latinMode(chapter, part, element) -> show, tap or off): then the setting is By level, Everywhere or Never.
     tap: the reading waits under a line until it is tapped or held, and stays until the page is left */
  var SHOWN = Object.create(null); addEventListener('hashchange', function () { SHOWN = Object.create(null); });
  function modeFor(el) {
    if (!L.latinMode) return on() ? 'show' : 'off';
    var m = mode(), p = D.parts(); if (m === 'off' || /^(practice|level|phone)$/.test(p[0] || '')) return 'off'; if (m === 'all') return 'show';
    var c = D.currentChapter && D.currentChapter(), pl = !c && D.place && D.place(); if (!c && pl && D.courseChapter) c = D.courseChapter(pl);
    return c ? L.latinMode(c, p[2] || '', el) : 'off';
  }
  function tapOn(el, t) {
    el.setAttribute('data-snd-tap', t); el.classList.add('sndtap'); if (SHOWN[t]) el.setAttribute('data-snd', t);
    if (el.__snd) return; el.__snd = 1; var timer = 0;
    function flip() { var s = el.getAttribute('data-snd-tap'); if (el.hasAttribute('data-snd')) { delete SHOWN[s]; el.removeAttribute('data-snd'); } else { SHOWN[s] = 1; el.setAttribute('data-snd', s); } }
    el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button,a,input,textarea,select,.w,[data-w]')) return; flip(); });
    el.addEventListener('pointerdown', function () { timer = setTimeout(function () { timer = 0; flip(); }, 550); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(timer); }); });
  }
  function key(x) { return String(x).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ').trim(); }
  function bare(s) { return ' ' + String(s).normalize('NFD').replace(/[̀-ͯʿʾʹ'’]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim() + ' '; }
  /* the readings the open units give themselves */
  var MAP = new WeakMap();
  function mapOf(c) {
    var m = MAP.get(c); if (m) return m; m = Object.create(null); MAP.set(c, m);
    (function walk(o) {
      if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; }
      var x = o.npc && !o.x ? o.npc : o.x, t = Array.isArray(o.tr) ? o.tr[0] : o.tr;
      if (typeof x === 'string' && typeof t === 'string' && SCRIPT.test(x) && !/___/.test(o.q || '')) { var k = key(x); if (!m[k]) m[k] = t; }
      if (Array.isArray(o.options) && Array.isArray(o.optionsTr)) o.options.forEach(function (op, i) { if (typeof op === 'string' && o.optionsTr[i] && SCRIPT.test(op)) { var k3 = key(op); if (!m[k3]) m[k3] = o.optionsTr[i]; } });   /* the readings of the options of a choice (Levantine) */
      Object.keys(o).forEach(function (k2) { if (typeof o[k2] === 'object') walk(o[k2]); });
    })(c); return m;
  }
  function of(x) {
    x = String(x).replace(/\s+/g, ' ').trim(); if (!SCRIPT.test(x)) return '';
    var c = D.currentChapter && D.currentChapter(), k = key(x), t = c && mapOf(c)[k];
    if (t) return t;
    if (/ \/ /.test(x)) { var ps = x.split(/ \/ /).map(of); if (ps.every(Boolean)) return ps.join(' / '); }
    try { t = L.sound(x) || ''; } catch (e) { t = ''; }
    return SCRIPT.test(t) ? '' : t;
  }
  function textOf(el) {
    var out = ''; (function walk(n) {
      [].forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) { out += c.nodeValue; return; } if (c.nodeType !== 1) return;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName)) { out += '___'; return; }
        if (/^(BUTTON|DEL|SVG|svg)$/.test(c.tagName) || c.classList.contains('accentbar') || c.classList.contains('tr') || c.classList.contains('sndt') || c.classList.contains('fb')) return;
        walk(c);
      });
    })(el); return out.replace(/\s+/g, ' ').trim();
  }
  function outer(n) { var o = null; for (; n && n.nodeType === 1; n = n.parentNode) if (n.lang === L.bcp) o = n; return o; }
  var BOX = 'li,tr,td,th,.fb,.bubble,.entry,.talkline,.sent,.note,.model,p,h1,h2,h3,summary,.goodver,.q';
  function boxText(el) { var b = el.parentElement && el.parentElement.closest(BOX); if (b && b.matches('td,th,.q')) b = b.parentElement.closest('tr,li') || b; return b ? bare(spaced(b)) : ' '; }
  function spaced(b) { var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), o = [], n; while ((n = w.nextNode())) o.push(n.nodeValue); return o.join(' '); }
  /* the exercises that ask for the letters themselves: the pages of the letters lessons, and their questions in the test */
  function lettersItem(el) {
    if (!L.letters || el.closest('.fb')) return false; var li = el.closest('.set li,.set .board'); if (!li && !el.closest('.set')) return false;
    var c = D.currentChapter && D.currentChapter(), p = D.parts(); if (!c) return false; if (p[2] === 'lesson') return L.letters.test(p[3] || (c.lessons[0] || {}).id || '');
    if (p[2] !== 'test' || !li) return false; var t = li.textContent;
    return (Array.isArray(c.test) ? c.test : []).some(function (i) { return L.letters.test(i.lesson || '') && i.q && t.indexOf(String(i.q).split('___')[0].trim()) >= 0 && (!i.options || t.indexOf(i.options[0]) >= 0); });
  }
  function group(g, sel) {
    /* options stand or fall together: a reading never gives the answer away */
    var els = [].filter.call(g.querySelectorAll(sel), function (e) { return SCRIPT.test(e.textContent); }), box = bare(spaced(g.closest('li') || g)), off = modeFor(g) !== 'show' || lettersItem(g);
    var s = els.map(function (e) { return of(textOf(e)); }); if (s.some(function (x, i) { return !x || /[a-z]{2}/i.test(els[i].textContent) || box.indexOf(bare(x)) >= 0 && bare(x) !== ' '; })) off = true;
    if (new Set(s).size < s.length) off = true;
    els.forEach(function (e, i) { if (off) e.removeAttribute('data-snd'); else e.setAttribute('data-snd', s[i]); });
  }
  function one(el) {
    if (el.closest('.field,input,textarea,select,.accentbar,#rail,.searchwrap,[data-nosnd]')) return;
    var g = el.closest('.opts'); if (g) { group(g, '.opt [lang="' + L.bcp + '"],.opt[lang="' + L.bcp + '"]'); return; }
    g = el.closest('.board'); if (g) { group(g, '.tx[lang="' + L.bcp + '"]'); return; }
    if (el.closest('.bubble.me') && !el.closest('.goodver')) { if (el.matches('.bubble.me')) [].forEach.call(el.querySelectorAll('.goodver [lang="' + L.bcp + '"]'), put); return; }
    put(el);
  }
  function put(el) {
    el.removeAttribute('data-snd'); el.removeAttribute('data-snd-tap'); el.classList.remove('sndi'); var old = el.nextElementSibling; if (old && old.classList.contains('sndt')) old.remove(); var md = modeFor(el); if (md === 'off' || lettersItem(el)) return;
    var x = textOf(el), blank = /___/.test(x), chip = L.code === 'ru' && el.tagName === 'BUTTON'; if (!(chip ? SCRIPT : WORD).test(x) || /[a-z]{2}/i.test(x) || x.length > 900 || /[\p{L}\p{M}]_{3}|_{3}\p{L}/u.test(x)) return;
    if (!chip && x.split(/\s+/).every(function (w) { return w.replace(/[^\p{L}]/gu, '').length < 2; })) return;
    for (var n = el, k = 0; k < 2 && n; k++, n = n.parentElement) for (var s = n.nextElementSibling, j = 0; s && j < 3; s = s.nextElementSibling, j++) if (s.classList.contains('tr')) return;
    var t = blank ? x.split(/_{2,}/).map(function (p) { return SCRIPT.test(p) ? of(p) : p.trim(); }).join(' ___ ').replace(/\s+/g, ' ').trim() : of(x); if (!t) return;
    var b = bare(t), box = boxText(el); if (b === ' ' || box.indexOf(b) >= 0 || b.length > 4 && new RegExp(b.slice(0, -1) + '(?:[aiu]|[aiu]n|t[aiu]n?) ').test(box) || blank && /[a-zāīū\-] *___|___[ ,-]*[a-z]/i.test((el.closest('li') || el).textContent)) return;
    /* in a line of English (a heading, a small line) the reading follows the word in brackets: in a left to right span of its own after it, so right to left text never takes it in */
    if (el.classList.contains('fx') || el.matches('.small') || el.closest('h1,h2,h3,summary,th,.spk')) { el.classList.add('sndi'); var s = D.el('span', 'sndt', '(' + t + ')'); s.dir = 'ltr'; s.setAttribute('aria-hidden', 'true'); s.dataset.nosnd = '1'; el.insertAdjacentElement('afterend', s); return; }
    if (md === 'tap') tapOn(el, t); else el.setAttribute('data-snd', t);
  }
  function keys(bar) { [].forEach.call(bar.querySelectorAll('.acc'), function (b) { var s = (L.keySounds || {})[b.textContent]; if (s && on()) b.setAttribute('data-snd', s); else b.removeAttribute('data-snd'); }); }
  function scan(root) {
    if (!root || root.nodeType !== 1 || !root.isConnected) return; var kb = root.closest('.accentbar'); if (kb) { keys(kb); return; } var seen = [], up = outer(root);
    if (up && up !== document.documentElement) { one(up); return; }
    [].forEach.call(root.querySelectorAll('[lang="' + L.bcp + '"]'), function (e) { if (outer(e) !== e) return; var g = e.closest('.opts,.board'); if (g) { if (seen.indexOf(g) >= 0) return; seen.push(g); } one(e); });
    [].forEach.call(root.querySelectorAll('.accentbar'), keys);
  }
  function all() { document.documentElement.dataset.latin = mode(); scan(document.body); }
  var css = document.createElement('style');
  css.textContent = '[data-snd]::after{content:attr(data-snd);display:block;direction:ltr;unicode-bidi:isolate;text-align:start;color:var(--muted);font:400 var(--t2)/1.45 var(--body);white-space:normal}.reading[dir=rtl] [data-snd]::after,.reading p [data-snd]::after{text-align:inherit}.accentbar .acc[data-snd]{height:auto!important;padding:3px 6px 2px;line-height:1.15}.accentbar .acc[data-snd]::after{text-align:center;line-height:1.1}.reading .sent>[data-snd]{display:block;margin-bottom:6px}html[data-latin=off] .tr{display:none}';
  document.head.appendChild(css);
  D.sound = { on: on, of: of, scan: all,
    /* the note under a box that takes Latin letters; Arabic from A2 asks for the script (docs/arabic/PLAN.md) */
    get typeNote() { var c = D.currentChapter && D.currentChapter(); if (L.typeNoteFor) return L.typeNoteFor(c && c.band, D.parts()[2]); return c && L.typeNoteScript && c.band && c.band !== 'A1' ? L.typeNoteScript : L.typeNote || ''; },
    settings: function (parent, radios, save) { radios(parent, 'Show Latin letters under the ' + L.name, [['auto', L.latinMode ? 'By level' : 'In A1 units 1 to 4'], ['all', 'Everywhere'], ['off', 'Never']], mode(), function (v) { save('latin', v); all(); }); } };
  if (window.MutationObserver) {
    var todo = [], due = false;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { var e = n.nodeType === 1 ? n : n.nodeType === 3 ? n.parentElement : null; if (e) todo.push(e); }); if (m.target.nodeType === 1 && m.addedNodes.length && outer(m.target)) todo.push(m.target); });
      if (due || !todo.length) return; due = true; Promise.resolve().then(function () { due = false; var l = todo; todo = []; l.forEach(function (n, i) { if (n.isConnected && !l.some(function (z, k) { return k !== i && z !== n && z.contains(n) && z.isConnected || k < i && z === n; })) scan(n); }); });
    }).observe(document.documentElement, { childList: true, subtree: true });
    addEventListener('hashchange', function () { setTimeout(all, 0); });
  }
  document.documentElement.dataset.latin = mode();
})();
