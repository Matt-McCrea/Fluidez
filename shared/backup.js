/* ============================================================================
 * BACKUP: export and import everything a practice app keeps on this phone.
 *
 *   Backup.open(host, { ns, name, lang, top, onBack })
 *
 * ns is the app's localStorage prefix ('fluidez.', 'couramment.', 'liofa.',
 * 'talaqa.', 'svobodno.', 'vlot.', 'aptaista.'). Every key that starts with it is written
 * to one JSON file; importing a file MERGES it into what is already here and
 * never overwrites, so a backup can be loaded on a second phone or on top of a
 * newer one without losing either.
 *
 * Merge rules
 *   <ns>srs     per card, the later review wins (record.last, then reps); a
 *               learnt flag is kept when it is newer than the winner's last
 *               review (a wrong answer after it clears the flag, so the
 *               winner stands).
 *   arrays      union, local order first.
 *   objects     shallow union; where both have a key, arrays are unioned,
 *               plain objects are shallow-unioned, scalars keep the local value.
 *   scalars     the local value is kept.
 *
 * Plain browser JS, no dependencies. The sheet styles itself from the apps'
 * shared CSS variables (--bg --panel --border --text --accent) and uses logical
 * properties, so it follows right-to-left text.
 * ========================================================================== */
window.Backup = (function () {
  var VERSION = 1, MAX_BYTES = 8 * 1024 * 1024, ARRAY_CAP = 5000;

  var STR = {
    en: {
      title: 'Backup', lead: 'Keep your progress safe, or move it to another phone. Importing adds to what is here and never overwrites it.',
      export: 'Save a backup file', exported: 'Backup saved: ', exportNone: 'Nothing to back up yet.',
      savedTo: '. It is in your Downloads folder (on an iPhone: the Files app, then Downloads).', sharedTo: '. It went where you chose to send it.',
      import: 'Load a backup file', importing: 'Reading the file...', bad: 'That file is not a backup from this app.',
      done: 'Merged ', keys: ' items. Reload to see them.', reload: 'Reload the app', back: 'Back',
      too: 'That file is too large.', empty: 'The file has nothing in it for this app.', share: 'Backup of '
    },
    es: {
      title: 'Copia de seguridad', lead: 'Guarda tu progreso o pásalo a otro teléfono. Al cargar una copia se suma a lo que hay y nunca se borra nada.',
      export: 'Guardar un archivo de copia', exported: 'Copia guardada: ', exportNone: 'Todavía no hay nada que guardar.',
      savedTo: '. Está en tu carpeta de Descargas (en un iPhone: la app Archivos, luego Descargas).', sharedTo: '. Se guardó donde elegiste enviarla.',
      import: 'Cargar un archivo de copia', importing: 'Leyendo el archivo...', bad: 'Ese archivo no es una copia de esta app: ',
      done: 'Se unieron ', keys: ' elementos. Recarga para verlos.', reload: 'Recargar la app', back: 'Volver',
      too: 'El archivo es demasiado grande.', empty: 'El archivo no tiene nada para esta app.', share: 'Copia de '
    }
  };

  /* ---- storage helpers ---------------------------------------------------- */
  function ownKeys(ns) {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(ns) === 0) out.push(k);
      }
    } catch (e) { /* storage blocked */ }
    return out.sort();
  }
  function parse(raw) { try { return JSON.parse(raw); } catch (e) { return undefined; } }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  /* ---- export ------------------------------------------------------------- */
  function snapshot(ns, name) {
    var data = {};
    ownKeys(ns).forEach(function (k) { var v = localStorage.getItem(k); if (v != null) data[k] = v; });
    return { backup: VERSION, app: name || ns, ns: ns, at: new Date().toISOString(), data: data };
  }

  /* ---- merge -------------------------------------------------------------- */
  function dayOf(r) {
    if (!r || typeof r !== 'object') return -1;
    if (typeof r.last === 'number') return r.last;
    var fs = r.fs && r.fs.last_review;
    if (typeof fs === 'number') return Math.floor(fs / 864e5);
    if (typeof fs === 'string') { var t = Date.parse(fs); if (t === t) return Math.floor(t / 864e5); }
    return -1;
  }
  function mergeCard(a, b) {          // a local, b incoming; both records
    var da = dayOf(a), db = dayOf(b), win, lose;
    if (db > da || (db === da && (b.reps || 0) > (a.reps || 0))) { win = b; lose = a; } else { win = a; lose = b; }
    if (lose.learnt && !win.learnt && (lose.learntAt == null ? -1 : lose.learntAt) >= dayOf(win)) {
      var o = {}, k;
      for (k in win) o[k] = win[k];
      o.learnt = true; o.learntAt = lose.learntAt;
      if (lose.due != null) o.due = lose.due;
      if (lose.box != null) o.box = Math.max(o.box || 0, lose.box);
      o.leech = false;
      return o;
    }
    return win;
  }
  function mergeSrs(local, inc) {
    var out = {}, id;
    for (id in local) out[id] = local[id];
    for (id in inc) {
      if (!Object.prototype.hasOwnProperty.call(out, id)) out[id] = inc[id];
      else if (isObj(out[id]) && isObj(inc[id]) && id !== '__meta') out[id] = mergeCard(out[id], inc[id]);
      else if (isObj(out[id]) && isObj(inc[id])) out[id] = shallow(out[id], inc[id]);
    }
    return out;
  }
  function union(a, b) {
    var seen = {}, out = [];
    a.concat(b).forEach(function (v) {
      var key = typeof v === 'object' ? JSON.stringify(v) : typeof v + ':' + v;
      if (!seen[key]) { seen[key] = 1; out.push(v); }
    });
    if (out.length > ARRAY_CAP) out = out.slice(out.length - ARRAY_CAP);
    return out;
  }
  function shallow(a, b) {            // local wins on a conflict, except that arrays and objects combine
    var out = {}, k;
    for (k in b) out[k] = b[k];
    for (k in a) {
      if (Array.isArray(a[k]) && Array.isArray(b[k])) out[k] = union(a[k], b[k]);
      else if (isObj(a[k]) && isObj(b[k])) { var o = {}, j; for (j in b[k]) o[j] = b[k][j]; for (j in a[k]) o[j] = a[k][j]; out[k] = o; }
      else out[k] = a[k];
    }
    return out;
  }
  /* mergeValue(key, localRaw, incomingRaw, ns) -> the raw string to store */
  function mergeValue(key, ns, localRaw, incRaw) {
    if (localRaw == null) return incRaw;
    var a = parse(localRaw), b = parse(incRaw);
    if (a === undefined || b === undefined) return localRaw;               // not JSON: keep what is here
    if (key === ns + 'srs' && isObj(a) && isObj(b)) return JSON.stringify(mergeSrs(a, b));
    if (Array.isArray(a) && Array.isArray(b)) return JSON.stringify(union(a, b));
    if (isObj(a) && isObj(b)) return JSON.stringify(shallow(a, b));
    return localRaw;
  }

  /* validate(text, ns) -> { ok, error, data } */
  function validate(text, ns) {
    if (typeof text !== 'string' || text.length > MAX_BYTES) return { ok: false, error: 'size' };
    var j = parse(text);
    if (!isObj(j) || j.backup !== VERSION || !isObj(j.data)) return { ok: false, error: 'format' };
    if (j.ns !== ns) return { ok: false, error: 'ns:' + String(j.ns) };
    var data = {}, n = 0;
    Object.keys(j.data).forEach(function (k) {
      if (k.indexOf(ns) !== 0 || typeof j.data[k] !== 'string') return;
      data[k] = j.data[k]; n++;
    });
    return n ? { ok: true, data: data, count: n } : { ok: false, error: 'empty' };
  }
  function apply(data, ns) {
    var n = 0;
    Object.keys(data).forEach(function (k) {
      var merged = mergeValue(k, ns, localStorage.getItem(k), data[k]);
      try { localStorage.setItem(k, merged); n++; } catch (e) { /* full: skip this key */ }
    });
    return n;
  }

  /* ---- the sheet ---------------------------------------------------------- */
  var STYLE_ID = 'bk-style';
  function ensureStyle() {
    if (typeof document === 'undefined' || !document.head || document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent =
      '.bk-sheet{max-width:34rem;margin-inline:auto;padding-inline:16px;padding-block-end:32px}' +
      '.bk-lead{color:var(--muted,inherit);line-height:1.45;margin-block:12px}' +
      '.bk-btn{display:block;inline-size:100%;box-sizing:border-box;margin-block:10px;padding:14px 16px;font:inherit;font-weight:600;' +
      'text-align:center;color:var(--text,#222);background:var(--panel,#fff);border:2px solid var(--border,#ccc);border-radius:12px;cursor:pointer}' +
      '.bk-btn:hover{border-color:var(--accent,#27a)}.bk-btn.bk-go{border-color:var(--accent,#27a)}' +
      '.bk-msg{min-block-size:1.4em;margin-block:12px;padding:10px 12px;border-radius:10px;background:var(--panel,#fff);' +
      'border:1px solid var(--border,#ccc);color:var(--text,#222);text-align:start;line-height:1.4}' +
      '.bk-msg[hidden]{display:none}' +
      '.bk-link{display:block;margin:14px auto 0;padding:8px 14px;font:inherit;font-size:.85rem;color:var(--muted,inherit);' +
      'background:none;border:none;text-decoration:underline;cursor:pointer}' +
      '.bk-file{display:none}';
    document.head.appendChild(s);
  }
  ensureStyle();

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function download(name, text) {
    try {
      var blob = new Blob([text], { type: 'application/json' });
      var file = (typeof File === 'function') ? new File([blob], name, { type: 'application/json' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        return navigator.share({ files: [file], title: name }).then(function () { return 'shared'; }, function (e) {
          if (e && e.name === 'AbortError') return false;
          return plainDownload(blob, name);
        });
      }
      return Promise.resolve(plainDownload(blob, name));
    } catch (e) { return Promise.resolve(false); }
  }
  function plainDownload(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
    return 'file';
  }

  function open(host, opts) {
    opts = opts || {};
    var ns = opts.ns, T = STR[opts.lang === 'es' ? 'es' : 'en'];
    ensureStyle();
    while (host.firstChild) host.removeChild(host.firstChild);
    var wrap = el('div', 'arc-stats bk-sheet');
    if (typeof opts.top === 'function') { var t = opts.top(T.title); if (t) wrap.appendChild(t); }
    else {
      wrap.appendChild(el('h2', null, T.title));
    }
    wrap.appendChild(el('p', 'arc-sub bk-lead', T.lead));
    var msg = el('div', 'bk-msg'); msg.hidden = true; msg.setAttribute('role', 'status');
    function say(text) { msg.textContent = text; msg.hidden = !text; }

    var ex = el('button', 'bk-btn arc-wtbtn', T.export); ex.type = 'button';
    ex.addEventListener('click', function () {
      var snap = snapshot(ns, opts.name);
      if (!Object.keys(snap.data).length) { say(T.exportNone); return; }
      var stamp = new Date().toISOString().slice(0, 10);
      // the accents come off, the letters stay (Áptaista gives aptaista, Ṭalāqa talaqa)
      var base = String(opts.name || ns); if (base.normalize) base = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var fname = base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-backup-' + stamp + '.json';
      download(fname, JSON.stringify(snap)).then(function (done) { if (done !== false) say(T.exported + fname + (done === 'shared' ? T.sharedTo : done === 'file' ? T.savedTo : '')); });
    });
    wrap.appendChild(ex);

    var input = el('input', 'bk-file'); input.type = 'file'; input.accept = '.json,application/json';
    var im = el('button', 'bk-btn arc-wtbtn', T.import); im.type = 'button';
    im.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (f.size > MAX_BYTES) { say(T.too); return; }
      say(T.importing);
      var rd = new FileReader();
      rd.onload = function () {
        var v = validate(String(rd.result || ''), ns);
        if (!v.ok) { say(v.error === 'empty' ? T.empty : v.error === 'size' ? T.too : T.bad); return; }
        var n = apply(v.data, ns);
        say(T.done + n + T.keys);
        var rl = el('button', 'bk-btn bk-go arc-wtbtn', T.reload); rl.type = 'button';
        rl.addEventListener('click', function () { location.reload(); });
        wrap.appendChild(rl);
      };
      rd.onerror = function () { say(T.bad); };
      rd.readAsText(f);
      input.value = '';
    });
    wrap.appendChild(im); wrap.appendChild(input); wrap.appendChild(msg);
    if (typeof opts.top !== 'function' && typeof opts.onBack === 'function') {
      var bk = el('button', 'bk-btn', T.back); bk.type = 'button';
      bk.addEventListener('click', opts.onBack);
      wrap.appendChild(bk);
    }
    host.appendChild(wrap);
    return wrap;
  }

  return {
    open: open, snapshot: snapshot, validate: validate, apply: apply,
    mergeValue: mergeValue, mergeSrs: mergeSrs, ownKeys: ownKeys, VERSION: VERSION
  };
})();
