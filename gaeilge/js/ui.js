/* ============================================================================
 * UI: tiny shared helpers (from Fluidez js/ui.js, Irish keys on the fada bar).
 * ========================================================================== */
window.UI = (function () {
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  // The fada keys and the n-/t- hyphen, one tap each, inserted where the caret is.
  var ACCENTS = ['á', 'é', 'í', 'ó', 'ú', '-'];
  function accentBar(getInput) {
    var bar = el('div', 'accent-bar');
    ACCENTS.forEach(function (ch) {
      var b = el('button', 'accent-btn', ch); b.type = 'button';
      b.setAttribute('aria-label', ch === '-' ? 'hyphen' : ch);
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
  function shuffle(a, rng) { return window.GACore.shuffle(a, rng); }
  function sample(arr, n, rng) { return shuffle(arr, rng).slice(0, n); }
  function pick(arr, rng) { rng = rng || Math.random; return arr.length ? arr[Math.floor(rng() * arr.length)] : null; }

  /* The app speaks English at every level; the Irish goes beside a title with bi(). */
  function t(ga, en) {
    return (window.Profile && window.Profile.term) ? window.Profile.term(ga, en) : en;
  }

  /* A title with its Irish beside it: English first, then the Irish, small. */
  function bi(node, en, ga) {
    var a = document.createElement('span'); a.className = 'bi-en'; a.textContent = en; node.appendChild(a);
    if (ga && ga !== en) { var b = document.createElement('span'); b.className = 'bi-ga'; b.lang = 'ga'; b.textContent = ga; node.appendChild(b); }
    return node;
  }
  /* A gap prompt in two parts: the sentence, and the cue that stands in brackets after the gap. The cue always
   * goes on its own line under the sentence, wherever the gap is. "saor" in a cue is the autonomous verb. */
  function cueOf(q) {
    var m = /(___+|＿＿＿)\s*\(([^()]*)\)/.exec(q);
    if (!m) return { q: q, cue: '' };
    return { q: q.slice(0, m.index) + m[1] + q.slice(m.index + m[0].length), cue: m[2].replace(/, saor(?=,|$)/, ', autonomous (no one named)') };
  }

  /* The same prompt on the check and the placement test. */
  function promptNode(q, cls) {
    var c = cueOf(q), p = document.createElement('div');
    p.className = 'g-prompt ' + (cls || '');
    var t = document.createElement('span'); t.textContent = c.q.replace(/___+/g, '＿＿＿'); p.appendChild(t);
    if (c.cue) { var n = document.createElement('span'); n.className = 'g-prompt-note g-cue'; n.textContent = c.cue; p.appendChild(n); }
    if (c.q.length > 60) p.className += ' long';
    return p;
  }

  return { bi: bi, cueOf: cueOf, promptNode: promptNode, el: el, clear: clear, accentBar: accentBar, t: t,
    seededRandom: seededRandom, shuffle: shuffle, sample: sample, pick: pick };
})();
