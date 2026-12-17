/* ============================================================================
 * UI: tiny shared helpers (from Fluidez js/ui.js), with the Greek pieces
 * Áptaista needs: .el nodes, Greek inside English text, the speaker button. English UI, so no UI.t.
 * ========================================================================== */
window.UI = (function () {
  var HOLD_MS = 350;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  // Deterministic RNG (mulberry32, FNV-1a seed).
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
  function shuffle(a, rng) { return window.ELCore.shuffle(a, rng); }
  function sample(arr, n, rng) { return shuffle(arr, rng).slice(0, n); }
  function pick(arr, rng) { rng = rng || Math.random; return arr.length ? arr[Math.floor(rng() * arr.length)] : null; }

  /* ---- Greek nodes ----------------------------------------------------------- */
  // A Greek node: its own language and the .el style.
  function gr(text, cls) {
    var n = document.createElement('span');
    n.className = 'el' + (cls ? ' ' + cls : '');
    n.setAttribute('lang', 'el');
    n.textContent = text;
    return n;
  }

  /* Greek shown at a level. Greek writes its tonos, so EL.fade changes nothing and the text
   * is drawn as stored; the hold logic is kept for the code shared with Svobodno. */
  function grText(text, level, help, cls) {
    var full = String(text == null ? '' : text);
    var shown = (!level || level === 'full') ? full : window.EL.fade(full, level);
    var n = gr(shown, cls);
    if (shown === full) return n;
    n.classList.add('faded');
    var timer = null, heldAt = 0;
    function down() {
      clearTimeout(timer);
      timer = setTimeout(function () { n.textContent = full; n.classList.add('held'); heldAt = Date.now(); }, HOLD_MS);
    }
    function up() {
      clearTimeout(timer);
      if (n.classList.contains('held')) {
        setTimeout(function () { n.textContent = shown; n.classList.remove('held'); }, 60);
      }
    }
    n.addEventListener('pointerdown', down);
    n.addEventListener('pointerup', up);
    n.addEventListener('pointercancel', up);
    n.addEventListener('pointerleave', up);
    n.addEventListener('click', function (e) {
      if (heldAt && Date.now() - heldAt < 700) { heldAt = 0; if (e.stopPropagation) e.stopPropagation(); if (e.preventDefault) e.preventDefault(); }
    });
    n.addEventListener('contextmenu', function (e) { if (e.preventDefault) e.preventDefault(); });
    return n;
  }

  var GRK = '[\\u0370-\\u03FF\\u1F00-\\u1FFF\\u0301\\u0308]';
  var EL_RUN = new RegExp('(' + GRK + '+(?:[ \\u00a0]+' + GRK + '+)*)');
  function hasGreek(s) { return new RegExp(GRK).test(String(s || '')); }
  /* Greek inside English text: every run of Greek letters gets its own .el node. */
  function mixed(parent, text) {
    String(text == null ? '' : text).split(EL_RUN).forEach(function (part) {
      if (!part) return;
      if (hasGreek(part)) parent.appendChild(gr(part));
      else parent.appendChild(document.createTextNode(part));
    });
    return parent;
  }
  /* Card text: *word* marks Greek inside English; the rest is run through mixed(). */
  function rich(parent, text) {
    String(text == null ? '' : text).split(/(\*[^*]+\*|_[^_\s]+_)/).forEach(function (part) {
      if (!part) return;
      if (/^_[^_\s]+_$/.test(part)) { parent.appendChild(gr(part.slice(1, -1), 'ital')); return; }      // _ς_: in italics
      if (/^\*[^*]+\*$/.test(part)) {
        var inner = part.slice(1, -1);
        if (hasGreek(inner)) parent.appendChild(gr(inner));
        else { var i = document.createElement('i'); i.textContent = inner; parent.appendChild(i); }
      } else mixed(parent, part);
    });
    return parent;
  }

  // The small grey transliteration line
  function tr(text, cls) {
    var n = document.createElement('span');
    n.className = 'tr' + (cls ? ' ' + cls : '');
    n.textContent = text;
    return n;
  }

  /* The speaker button: plays the clip for text in a variety. Null when there is
   * no clip, so a missing clip never leaves a dead button. */
  function speaker(text, variety, cls) {
    var EL = window.EL;
    if (!EL || !EL.has || !EL.has(text, variety)) return null;
    var b = document.createElement('button');
    b.className = 'spk' + (cls ? ' ' + cls : '');
    b.type = 'button';
    b.appendChild(window.Round ? window.Round.icon() : document.createTextNode('🔊'));
    b.setAttribute('aria-label', 'Hear it');
    b.addEventListener('click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      EL.play(text, variety);
    });
    return b;
  }

  return { el: el, clear: clear, seededRandom: seededRandom, shuffle: shuffle, sample: sample, pick: pick,
    gr: gr, grText: grText, mixed: mixed, rich: rich, hasGreek: hasGreek, tr: tr, speaker: speaker, HOLD_MS: HOLD_MS };
})();
