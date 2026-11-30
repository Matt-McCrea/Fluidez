/* ============================================================================
 * VOICE: recorded clips for the words and phrases of Juegos, Líofa, Vlot and
 * Couramment (made by tools/build-word-audio.py; nothing is synthesised here).
 *
 *   Voice.init({ map, global, base, ns, kinds })
 *     map     URL of the app's data/word-audio.js; loaded lazily, a moment after
 *             start, not before the board is up. (An object also works.)
 *     global  the window name that file sets (FR_WORD_AUDIO ...)
 *     base    prefix for the bundle paths in the map, default '' (page relative)
 *     ns      the app's localStorage prefix; the mute setting is <ns>mute
 *     kinds   item kinds the round speaks after an answer (Voice.afterAnswer)
 *   Voice.has(text)        a clip exists (false until the map has loaded)
 *   Voice.say(text)        play it now (a tap on a speaker button); false when none
 *   Voice.auto(text)       play it unless muted: for after an answer is given
 *   Voice.afterAnswer(item) the round's hook: auto(item.answer) for the kinds above
 *   Voice.wants(item)      true for those kinds (the round puts a speaker beside the answer)
 *   Voice.button(text)     a small speaker button, shown once a clip is known
 *   Voice.muted() / Voice.setMuted(b) / Voice.muteControl()
 *   Voice.stop()
 *
 * The clip key is the text as shown without a bracketed note at the end, so
 * "l'homme (m)" finds "l'homme".
 *
 * iPhones, as in the conversation audio: a media element may only start sound
 * inside a tap, but once one has played inside a tap it stays allowed, so one
 * shared element plays a silent sound on the first tap. Media element, not Web
 * Audio (muted by the ring/silent switch). Each clip is a whole mp3 inside a
 * bundle, cut out as a Blob. Bundles are fetched once each (the worker keeps them
 * in their own cache). Sound is never started by anything but a tap or an answer.
 * ========================================================================== */
window.Voice = (function () {
  var CFG = { map: null, global: null, base: '', ns: '', kinds: [] };
  var MAP = null, loading = false, waiting = [], buttons = [];
  var el = null, unlocked = false, bundles = {}, token = 0, lastUrl = null, silentUrl = null;

  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

  function norm(text) { return String(text == null ? '' : text).replace(/\s*\([^)]*\)\s*$/, '').trim(); }
  function ref(text) {
    var r = MAP && MAP[norm(text)];
    if (!r) return null;
    var h = r.indexOf('#'), parts = r.slice(h + 1).split(',');
    return { url: CFG.base + r.slice(0, h), off: +parts[0], len: +parts[1] };
  }
  function has(text) { return !!ref(text); }

  /* ---- the map, loaded lazily --------------------------------------------------- */
  function ready(map) {
    MAP = map || {};
    var w = waiting; waiting = [];
    w.forEach(function (fn) { try { fn(); } catch (e) {} });
    refreshButtons();
  }
  function load() {
    if (MAP || loading) return;
    if (CFG.map && typeof CFG.map === 'object') { ready(CFG.map); return; }
    if (!CFG.map || typeof document === 'undefined') return;
    loading = true;
    var s = document.createElement('script');
    s.src = CFG.map;
    s.onload = function () { loading = false; ready(CFG.global && window[CFG.global]); };
    s.onerror = function () { loading = false; };
    (document.head || document.documentElement).appendChild(s);
  }
  function init(cfg) {
    for (var k in cfg) CFG[k] = cfg[k];
    injectStyle();
    /* a moment after the board is up, never in its way */
    var go = function () { setTimeout(load, 1200); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }

  /* ---- playback ----------------------------------------------------------------- */
  function media() {
    if (!el && typeof Audio !== 'undefined') {
      try { el = new Audio(); el.preload = 'auto'; if (el.setAttribute) el.setAttribute('playsinline', ''); } catch (e) { el = null; }
    }
    return el;
  }
  function unlock() {
    if (unlocked) return;
    var a = media();
    if (!a) return;
    try {
      a.src = silentWav();
      var p = a.play();
      if (p && p.then) p.then(function () { unlocked = true; }, function () {});
      else unlocked = true;
    } catch (e) {}
  }
  ['touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, true); });

  function bundle(url) {
    if (!bundles[url]) {
      bundles[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('audio ' + r.status);
        return r.arrayBuffer();
      });
      bundles[url].catch(function () { delete bundles[url]; });
    }
    return bundles[url];
  }
  function say(text) {
    var r = ref(text), a = media();
    if (!r || !a) return false;
    var mine = ++token;
    try { if (window.ConvoAudio && window.ConvoAudio.stop) window.ConvoAudio.stop(); } catch (e) {}
    try { a.pause(); a.onended = null; } catch (e) {}
    bundle(r.url).then(function (buf) {
      if (mine !== token) return;                       // a newer clip was asked for
      var url = URL.createObjectURL(new Blob([buf.slice(r.off, r.off + r.len)], { type: 'audio/mpeg' }));
      if (lastUrl) { try { URL.revokeObjectURL(lastUrl); } catch (e) {} }
      lastUrl = url;
      a.src = url;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    }).catch(function () {});
    return true;
  }
  function stop() { token++; var a = media(); if (a) { try { a.pause(); a.onended = null; } catch (e) {} } }

  /* ---- mute: on by default (sound plays), remembered per app --------------------- */
  function muted() { try { return localStorage.getItem(CFG.ns + 'mute') === '1'; } catch (e) { return false; } }
  function setMuted(b) {
    try { localStorage.setItem(CFG.ns + 'mute', b ? '1' : '0'); } catch (e) {}
    if (b) stop();
    refreshControls();
  }
  /* After an answer only: the answer is already given, so the clip gives nothing away. */
  function auto(text) { return muted() ? false : say(text); }
  function wants(item) { return !!(item && item.answer && CFG.kinds.indexOf(item.kind) !== -1); }
  function afterAnswer(item) { return wants(item) ? auto(item.answer) : false; }

  /* ---- buttons ------------------------------------------------------------------ */
  var SPEAKER = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">' +
    '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>' +
    '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function button(text, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'voice-btn';
    b.setAttribute('aria-label', label || 'Listen');
    b.title = label || 'Listen';
    b.innerHTML = SPEAKER;
    b.hidden = !has(text);
    b.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); say(text); });
    // a speaker beside a tap-to-answer option or a row must not answer it
    ['mousedown', 'touchstart', 'pointerdown'].forEach(function (t) { b.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    if (!MAP) { buttons.push({ b: b, text: text }); load(); }
    return b;
  }
  function refreshButtons() {
    buttons.forEach(function (x) { x.b.hidden = !has(x.text); });
    buttons = [];
  }

  var controls = [];
  function muteControl() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'voice-mute';
    b.addEventListener('click', function () { setMuted(!muted()); });
    controls = controls.filter(function (x) { return x.isConnected !== false; });   // the board redraws
    controls.push(b);
    paint(b);
    return b;
  }
  function paint(b) {
    var off = muted();
    b.textContent = off ? 'Voice: off' : 'Voice: on';
    b.setAttribute('aria-pressed', off ? 'true' : 'false');
  }
  function refreshControls() {
    controls = controls.filter(function (b) { return b.isConnected !== false; });
    controls.forEach(paint);
  }

  function injectStyle() {
    if (!document.getElementById || document.getElementById('voice-style')) return;
    var s = document.createElement('style');
    s.id = 'voice-style';
    s.textContent =
      '.voice-btn{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;' +
      'inline-size:30px;block-size:30px;margin-inline-start:8px;padding:0;border:1px solid var(--border,#8884);' +
      'border-radius:50%;background:var(--panel,transparent);color:var(--accent,currentColor);cursor:pointer;flex:none}' +
      '.voice-btn[hidden]{display:none}.voice-btn:active{transform:scale(.92)}' +
      '.voice-mute{font:inherit;font-size:.9em;padding:6px 10px;border:1px solid var(--border,#8884);border-radius:8px;' +
      'background:var(--panel,transparent);color:var(--text,inherit);cursor:pointer}';
    (document.head || document.documentElement).appendChild(s);
  }

  /* Run fn once the map is loaded (now when it is). */
  function whenReady(fn) { if (MAP) fn(); else { waiting.push(fn); load(); } }

  return { init: init, has: has, say: say, auto: auto, afterAnswer: afterAnswer, wants: wants, stop: stop,
           button: button, muted: muted, setMuted: setMuted, muteControl: muteControl,
           whenReady: whenReady, load: load };

  /* A short silent WAV (8 kHz, 8-bit, 0.1 s), built once. */
  function silentWav() {
    if (silentUrl) return silentUrl;
    var n = 800, b = new Uint8Array(44 + n), i;
    function s(o, t) { for (i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); }
    function u32(o, v) { b[o] = v & 255; b[o + 1] = (v >> 8) & 255; b[o + 2] = (v >> 16) & 255; b[o + 3] = (v >> 24) & 255; }
    function u16(o, v) { b[o] = v & 255; b[o + 1] = (v >> 8) & 255; }
    s(0, 'RIFF'); u32(4, 36 + n); s(8, 'WAVE'); s(12, 'fmt '); u32(16, 16); u16(20, 1); u16(22, 1);
    u32(24, 8000); u32(28, 8000); u16(32, 1); u16(34, 8); s(36, 'data'); u32(40, n);
    for (i = 44; i < b.length; i++) b[i] = 128;
    try { silentUrl = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); } catch (e) { silentUrl = ''; }
    return silentUrl;
  }
})();
