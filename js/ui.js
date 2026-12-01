/* ============================================================================
 * UI — tiny shared helpers used across the session stages.
 * ========================================================================== */
window.UI = (function () {
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  // An accent bar that inserts into the currently-relevant input/textarea.
  // `getInput` returns the element to insert into (so it can follow focus).
  var ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'];
  function accentBar(getInput) {
    var bar = el('div', 'accent-bar');
    ACCENTS.forEach(function (ch) {
      var b = el('button', 'accent-btn', ch); b.type = 'button';
      function put() {
        var inp = getInput(); if (!inp) return;
        var s = inp.selectionStart, en = inp.selectionEnd;
        inp.value = inp.value.slice(0, s) + ch + inp.value.slice(en);
        inp.selectionStart = inp.selectionEnd = s + 1;
        inp.focus();
        inp.dispatchEvent(new Event('input'));
      }
      b.addEventListener('mousedown', function (e) { e.preventDefault(); put(); });      // keeps the focus in the field
      b.addEventListener('click', function (e) { if (e.detail === 0) put(); });          // a keyboard, a switch, a voice
      bar.appendChild(b);
    });
    return bar;
  }

  // A primary "continue" button.
  function nextBtn(label, onClick) {
    var b = el('button', 'primary-btn', label || 'Continuar →');
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  // Deterministic RNG: same seed string -> same sequence every call. Used so a
  // lesson's content is reproducible the FIRST time it's seen (reload mid-lesson
  // and get the same passage/items), while repeats of an already-studied lesson
  // fall back to plain Math.random for variety. (mulberry32, seeded by FNV-1a.)
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function seededRandom(seedStr) {
    var s = hashSeed(String(seedStr));
    return function () {
      s |= 0; s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rng) {
    rng = rng || Math.random;
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sample(arr, n, rng) { return shuffle(arr, rng).slice(0, n); }
  function pick(arr, rng) { rng = rng || Math.random; return arr.length ? arr[Math.floor(rng() * arr.length)] : null; }

  /* Screen headings and section labels in English until B1.
   * Profile owns the rule (Profile.term); this is the call site every view
   * uses, and it degrades to the Spanish if Profile has not loaded yet. */
  function t(es, en) {
    return (window.Profile && window.Profile.term) ? window.Profile.term(es, en) : es;
  }

  /* A choice whose right answer is "no word here" is stored as a bare dash.
   * Shown raw it reads as a broken button, so every place that DISPLAYS an
   * option runs it through optLabel; comparisons keep using the raw value. */
  var NOTHING = /^[\u2014\u2013-]$/;
  function isNothing(s) { return NOTHING.test(String(s == null ? '' : s).trim()); }
  function optLabel(s) { return isNothing(s) ? t('(nada)', '(nothing)') : s; }
  function nothingNote() { return t('aquí no va nada', 'nothing goes here'); }

  return { el: el, clear: clear, accentBar: accentBar, nextBtn: nextBtn, t: t,
    isNothing: isNothing, optLabel: optLabel, 
    get NOTHING_NOTE() { return nothingNote(); },
    seededRandom: seededRandom, shuffle: shuffle, sample: sample, pick: pick };
})();
