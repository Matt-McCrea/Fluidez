/* DESK course page, chapter page, settings. Contract: docs/desktop/SPEC.md */
(function () {
  'use strict';
  var D = window.Desk;
  var READ = { n: '1.16rem', l: '1.4rem', x: '1.7rem' };

  function applyLook() {
    var s = D.get('set', {});
    document.documentElement.dataset.theme = s.theme || 'light';
    document.documentElement.style.setProperty('--readsize', READ[s.read] || READ.n);
  }
  var start0 = D.start;
  D.start = function () { applyLook(); return start0.apply(D, arguments); };

  function chapters() { return (D.course().chapters || []).filter(function (c) { return !c.library; }); }
  function bandsOf() { var out = [], seen = {}; chapters().forEach(function (c) { if (!seen[c.band]) { seen[c.band] = 1; out.push(c.band); } }); return out; }
  function sum(st) { var d = 0, t = 0; Object.keys(st).forEach(function (k) { d += st[k].done; t += st[k].total; }); return { d: d, t: t }; }
  function bar(d, t) {
    var b = D.el('div', 'bar'), i = D.el('i'); i.style.width = (t ? Math.round(100 * d / t) : 0) + '%'; b.appendChild(i);
    b.setAttribute('role', 'progressbar'); b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', String(t)); b.setAttribute('aria-valuenow', String(d)); b.setAttribute('aria-label', d + ' of ' + t + ' done');
    return b;
  }
  function partName(p) { var r = D.PARTS.filter(function (x) { return x[0] === p; })[0]; return r ? r[1] : p; }

  /* the first thing not yet done, from the chosen starting band on */
  function nextUndone() {
    var start = D.get('set', {}).startBand, seen = !start, i, j, c, st, k;
    var list = chapters();
    for (i = 0; i < list.length; i++) {
      c = list[i]; if (c.optional) continue; if (!seen) { if (c.band === start) seen = true; else continue; }
      for (j = 0; j < c.lessons.length; j++) if (!D.isDone(c.id, 'lesson', c.lessons[j].id)) return { hash: '#/ch/' + c.id + '/lesson/' + encodeURIComponent(c.lessons[j].id), c: c, label: c.lessons[j].title };
      st = D.partStatus(c.id);
      for (k in st) if (st[k].total > st[k].done) return { hash: '#/ch/' + c.id, c: c, label: 'The rest of the chapter' };
    }
    return null;
  }
  function lastPlace() {
    var h = D.get('prog', {}).last, m = h && /^#\/ch\/([^\/]+)(?:\/([^\/]+))?/.exec(h), c = m && D.courseChapter(decodeURIComponent(m[1]));
    return c ? { hash: h, c: c, label: m[2] ? partName(m[2]) : 'The chapter page' } : null;
  }
  function chTag(c) { return c.band + ' · ' + c.n; }

  D.screen('home', function (host) {
    var C = D.course(), list = chapters();
    host.appendChild(D.el('h1', null, C.name || D.lang.name));
    var last = lastPlace(), nxt = nextUndone(), anyDone = Object.keys(D.get('prog', {}).done || {}).length > 0;
    var card = D.el('div', 'continue'), left = D.el('div'), go = null;
    if (last) {
      left.appendChild(D.el('div', 'tag', 'Where you were')); left.appendChild(D.el('b', null, chTag(last.c) + ' ' + last.c.title)); left.appendChild(D.el('div', 'muted', last.label));
      go = D.el('a', 'btn primary', 'Continue'); go.href = last.hash;
    } else if (nxt) {
      left.appendChild(D.el('div', 'tag', anyDone ? 'Next up' : 'Start here')); left.appendChild(D.el('b', null, chTag(nxt.c) + ' ' + nxt.c.title)); left.appendChild(D.el('div', 'muted', nxt.label));
      go = D.el('a', 'btn primary', anyDone ? 'Continue' : 'Begin'); go.href = nxt.hash;
    } else left.appendChild(D.el('b', null, 'You have been through all of it. Pick any chapter below to go back.'));
    card.appendChild(left); if (go) card.appendChild(go);
    if (last && nxt && nxt.hash !== last.hash) { var more = D.el('p', 'small muted', 'Next lesson not yet read: '); var a = D.el('a', null, chTag(nxt.c) + ' ' + nxt.label); a.href = nxt.hash; more.appendChild(a); left.appendChild(more); }
    host.appendChild(card);

    /* honest progress, counted from what is recorded */
    var done = D.get('prog', {}).done || {}, nl = 0, nt = 0, tl = 0;
    Object.keys(done).forEach(function (k) { var p = k.split('/')[1]; if (p === 'lesson') nl++; else if (p === 'texts' || p === 'story') nt++; });
    list.forEach(function (c) { tl += c.lessons.length; });
    var nw = D.get('writing', []).filter(function (w) { return w.versions && w.versions.length; }).length;
    var line = D.el('p', 'muted small', nl + ' of ' + tl + ' lessons read · ' + nt + ' texts read · ' + nw + ' pieces written');
    host.appendChild(line);

    /* what comes back by itself: rewrites and there and back */
    var due = [], now = D.now();
    D.get('writing', []).forEach(function (w) { if (w.again && w.again <= now && !w.done && w.ch) due.push({ t: 'Rewrite: ' + (w.title || (w.task && w.task.title) || 'a piece of yours'), h: '#/ch/' + w.ch + '/write/' + encodeURIComponent(w.item || (w.id || '').split('/')[1] || '') }); });
    D.get('back', []).forEach(function (b) { if (!b.done && b.due && b.due <= now && b.ch) due.push({ t: 'Back into ' + D.lang.name + ': ' + (b.title || 'a text you translated'), h: '#/ch/' + b.ch + '/translate/' + encodeURIComponent(b.item || String(b.id).split('/').pop()) }); });
    if (due.length) { var dbox = D.el('div', 'note'); dbox.appendChild(D.el('b', null, 'Ready to come back to')); var dul = D.el('ul'); due.slice(0, 6).forEach(function (x) { var li = D.el('li'), a = D.el('a', null, x.t); a.href = x.h; li.appendChild(a); dul.appendChild(li); }); dbox.appendChild(dul); host.appendChild(dbox); }

    bandsOf().forEach(function (b) {
      var sec = D.el('section', 'band'), cs = list.filter(function (c) { return c.band === b; });
      sec.setAttribute('aria-label', 'Band ' + b); sec.appendChild(D.el('h2', null, b));
      var grid = D.el('div', 'chgrid'), deep = cs.filter(function (c) { return c.optional; }), dg = D.el('div', 'chgrid');
      cs.forEach(function (c) {
        var s = sum(D.partStatus(c.id)), a = D.el('a', 'chcard'); a.href = '#/ch/' + c.id;
        a.appendChild(D.el('span', 'tag', chTag(c))); a.appendChild(D.el('b', null, c.title)); if (c.goal) a.appendChild(D.el('span', 'muted small', c.goal));
        a.appendChild(bar(s.d, s.t)); (c.optional ? dg : grid).appendChild(a);
      });
      sec.appendChild(grid);
      if (deep.length) { var det = D.el('details', 'deeper'), sm = D.el('summary', null, 'Going deeper in ' + b + ': ' + deep.length + (deep.length === 1 ? ' optional chapter' : ' optional chapters')); det.appendChild(sm); det.appendChild(dg); sec.appendChild(det); } host.appendChild(sec);
    });
    if (!list.length) host.appendChild(D.el('p', 'muted', 'This course has no chapters yet.'));
  });

  D.screen('chapter', function (host, args) {
    var c = args.ch, cc = D.courseChapter(c.id), pr = D.lang.practice;
    host.appendChild(D.el('div', 'tag', chTag(c))); host.appendChild(D.el('h1', null, c.title));
    if (c.goal) host.appendChild(D.el('p', 'lead', c.goal));
    if ((c.canDo || []).length) {
      host.appendChild(D.el('h2', null, 'You will be able to'));
      var ul = D.el('ul'); c.canDo.forEach(function (t) { ul.appendChild(D.el('li', null, t)); }); host.appendChild(ul);
    }
    host.appendChild(D.el('h2', null, 'In this chapter'));
    D.PARTS.forEach(function (pt) {
      var its = D.items(c, pt[0]); if (!its.length) return;
      var row = D.el('div', 'partrow'), u = D.el('ul'); row.appendChild(D.el('h2', null, pt[1]));
      its.forEach(function (it) {
        var li = D.el('li', D.isDone(c.id, pt[0], it.id) ? 'done' : ''), a = D.el('a', null, (it.title || it.id) + (it.back ? ' (there and back)' : ''));
        a.href = '#/ch/' + c.id + '/' + pt[0] + '/' + encodeURIComponent(it.id);
        if (li.className === 'done') a.setAttribute('aria-label', (it.title || it.id) + ', done');
        li.appendChild(a); u.appendChild(li);
      });
      row.appendChild(u); host.appendChild(row);
    });

    /* the phone code for the last lesson finished */
    var ll = D.get('prog', {}).lastLesson;
    if (ll && pr) {
      var lc = D.courseChapter(ll.ch), lt = lc && lc.lessons[ll.i - 1], code = ll.band + ' ' + ll.n + '.' + ll.i;
      var box = D.el('div', 'note'); box.setAttribute('aria-label', 'Practise on your phone');
      box.appendChild(D.el('b', null, 'Practise this on your phone'));
      box.appendChild(D.el('p', null, 'Type this in ' + pr.name + ' to practise this lesson on your phone' + (lt ? ' (' + lt.title + ')' : '') + ':'));
      box.appendChild(D.el('div', 'code', code));
      var a2 = D.el('a', null, 'Open ' + pr.name); a2.href = pr.url; box.appendChild(a2);
      host.appendChild(box);
    }

    /* mark lessons known */
    var pending = (cc ? cc.lessons : c.lessons).filter(function (l) { return !D.isDone(c.id, 'lesson', l.id); });
    var know = D.el('div'); know.style.marginTop = '26px'; host.appendChild(know);
    function ask() {
      D.clear(know);
      if (!pending.length) { know.appendChild(D.el('p', 'muted small', 'All the lessons in this chapter are marked done.')); return; }
      var b = D.btn('I already know this chapter', 'btn', function () {
        D.clear(know);
        var p = D.el('p', null, 'Mark the ' + pending.length + ' lesson' + (pending.length > 1 ? 's' : '') + ' in this chapter as done? Reading, writing and the test stay as they are.');
        var r = D.el('div', 'row'); r.setAttribute('role', 'group');
        var yes = D.btn('Yes, mark them done', 'btn primary', function () { pending.forEach(function (l) { D.done(c.id, 'lesson', l.id); }); D.toast('Lessons marked done.'); D.reroute(); });
        r.appendChild(yes); r.appendChild(D.btn('Cancel', 'btn ghost', ask)); know.appendChild(p); know.appendChild(r); yes.focus();
      });
      know.appendChild(b);
    }
    ask();
  });

  /* ---- backup: export and merge-import ---- */
  function prefix() { return 'desk.' + D.lang.code + '.'; }
  function exportAll() {
    var data = {}, p = prefix(), i, k, raw;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k.indexOf(p) === 0) { raw = localStorage.getItem(k); try { data[k.slice(p.length)] = JSON.parse(raw); } catch (e) { /* skip unreadable */ } } }
    return { format: 'desk-backup', v: 1, lang: D.lang.code, ts: D.now(), data: data };
  }
  var SHAPE = { prog: 'o', ans: 'o', set: 'o', notes: 'a', words: 'a', errs: 'a', writing: 'a', back: 'a' };
  function validate(obj) {
    if (!obj || typeof obj !== 'object' || obj.format !== 'desk-backup') return 'This is not a Desk backup file.';
    if (obj.lang !== D.lang.code) return 'This backup is for another language (' + obj.lang + '), not ' + D.lang.code + '.';
    if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) return 'The backup has no data in it.';
    var bad = null;
    Object.keys(obj.data).forEach(function (k) {
      var v = obj.data[k], t = SHAPE[k];
      if (t === 'a' && !Array.isArray(v)) bad = bad || 'The part called "' + k + '" is damaged.';
      if (t === 'o' && (!v || typeof v !== 'object' || Array.isArray(v))) bad = bad || 'The part called "' + k + '" is damaged.';
    });
    return bad;
  }
  function entryKey(k, e) { if (e && e.id != null) return 'i' + e.id; if (k === 'words' && e) return 'w' + e.x; return 't' + (e && e.ts) + '|' + (e && (e.ref || e.x) || ''); }
  function mergeKey(k, cur, inc) {
    if (cur == null) return inc;
    if (k === 'prog') {
      var out = {}, dn = {}, a = cur.done || {}, b = inc.done || {};
      Object.keys(a).concat(Object.keys(b)).forEach(function (key) { var x = a[key], y = b[key]; dn[key] = x && y ? Math.min(x, y) : (x || y); });
      var la = cur.lastLesson, lb = inc.lastLesson;
      out.done = dn; out.last = cur.last || inc.last;
      if (la || lb) out.lastLesson = la && lb ? ((lb.ts || 0) > (la.ts || 0) ? lb : la) : (la || lb);
      Object.keys(inc).concat(Object.keys(cur)).forEach(function (key) { if (!(key in out)) out[key] = key in cur ? cur[key] : inc[key]; });
      return out;
    }
    if (k === 'ans') { var o2 = {}; Object.keys(inc).forEach(function (key) { o2[key] = inc[key]; }); Object.keys(cur).forEach(function (key) { o2[key] = cur[key]; }); return o2; }
    if (Array.isArray(cur) && Array.isArray(inc)) {
      var seen = {}, res = [], byId = {};
      cur.forEach(function (e) { seen[entryKey(k, e)] = 1; res.push(e); byId[entryKey(k, e)] = e; });
      inc.forEach(function (e) {
        var kk = entryKey(k, e);
        if (!seen[kk]) { seen[kk] = 1; res.push(e); byId[kk] = e; }
        else if (k === 'writing' && e.versions && byId[kk].versions) {
          var have = {}; byId[kk].versions.forEach(function (v) { have[v.ts] = 1; });
          e.versions.forEach(function (v) { if (!have[v.ts]) byId[kk].versions.push(v); });
          byId[kk].versions.sort(function (x, y) { return x.ts - y.ts; }); byId[kk].done = byId[kk].done || e.done;
        }
      });
      if (k === 'errs' || k === 'notes' || k === 'words') res.sort(function (x, y) { return (y.ts || 0) - (x.ts || 0); });
      return k === 'errs' ? res.slice(0, 400) : res;
    }
    if (inc && typeof inc === 'object' && !Array.isArray(inc) && cur && typeof cur === 'object') { var o3 = {}; Object.keys(inc).forEach(function (key) { o3[key] = inc[key]; }); Object.keys(cur).forEach(function (key) { o3[key] = cur[key]; }); return o3; }
    return cur;
  }
  function mergeInto(obj) { Object.keys(obj.data).forEach(function (k) { D.set(k, mergeKey(k, D.get(k, null), obj.data[k])); }); applyLook(); D.renderRail(); }
  D.backup = { exportAll: exportAll, validate: validate, merge: mergeKey, mergeInto: mergeInto };

  function download(obj, name) {
    var blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }), a = D.el('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  D.screen('settings', function (host) {
    var s = D.get('set', {}), n = 0;
    function save(k, v) { D.update('set', {}, function (o) { o[k] = v; }); applyLook(); }
    function group(title, hint) { var g = D.el('section'); g.appendChild(D.el('h2', null, title)); if (hint) g.appendChild(D.el('p', 'muted', hint)); host.appendChild(g); return g; }
    function radios(parent, name, opts, cur, fn) {
      var f = D.el('fieldset'); f.style.border = '0'; f.style.padding = '0'; var lg = D.el('legend', 'small muted', name); lg.className = 'small muted'; f.appendChild(lg);
      var row = D.el('div', 'row');
      opts.forEach(function (o) {
        var id = 'st' + (++n), l = D.el('label', 'btn'), r = D.el('input'); r.type = 'radio'; r.name = name.replace(/\W/g, ''); r.value = o[0]; r.id = id; r.checked = cur === o[0];
        r.addEventListener('change', function () { if (r.checked) fn(o[0]); }); l.appendChild(r); l.appendChild(document.createTextNode(' ' + o[1])); row.appendChild(l);
      });
      f.appendChild(row); parent.appendChild(f);
    }
    host.appendChild(D.el('h1', null, 'Settings'));

    var look = group('Look');
    radios(look, 'Theme', [['light', 'Light'], ['dark', 'Dark']], s.theme || 'light', function (v) { save('theme', v); });
    radios(look, 'Reading size', [['n', 'Normal'], ['l', 'Large'], ['x', 'Larger']], s.read || 'n', function (v) { save('read', v); });

    var bands = bandsOf(), st = group('Where you start', 'Continue on the course page begins in this band when nothing is done yet.');
    if (bands.length) {
      var sel = D.el('select', 'field'), lab = D.el('label', 'small muted', 'Starting band'); sel.id = 'startband'; lab.htmlFor = 'startband'; sel.style.maxWidth = '240px';
      [''].concat(bands).forEach(function (b) { var o = D.el('option', null, b || 'The first band'); o.value = b; if ((s.startBand || '') === b) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { save('startBand', sel.value); }); st.appendChild(lab); st.appendChild(D.el('br')); st.appendChild(sel);
    }

    var bk = group('Back up and restore', 'Your work lives in this browser. Save a file now and then. Restoring adds to what is here and never overwrites it.');
    var row = D.el('div', 'row'); bk.appendChild(row);
    row.appendChild(D.btn('Save a backup file', 'btn primary', function () { download(exportAll(), 'desk-' + D.lang.code + '-' + new Date().toISOString().slice(0, 10) + '.json'); }));
    var fl = D.el('input'); fl.type = 'file'; fl.accept = 'application/json,.json'; fl.id = 'importfile'; fl.setAttribute('aria-label', 'Choose a backup file to restore');
    row.appendChild(fl);
    var msg = D.el('div', 'small'); msg.setAttribute('aria-live', 'polite'); bk.appendChild(msg);
    fl.addEventListener('change', function () {
      D.clear(msg); var f = fl.files && fl.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var obj; try { obj = JSON.parse(rd.result); } catch (e) { msg.appendChild(D.el('div', 'flag', 'That file could not be read as a backup.')); return; }
        var bad = validate(obj); if (bad) { msg.appendChild(D.el('div', 'flag', bad)); return; }
        var keys = Object.keys(obj.data);
        msg.appendChild(D.el('p', null, 'This backup holds ' + keys.length + ' kinds of saved work' + (obj.ts ? ', saved ' + new Date(obj.ts).toLocaleDateString() : '') + '. It will be added to what is here.'));
        msg.appendChild(D.btn('Add it to this browser', 'btn primary', function () { mergeInto(obj); D.toast('Backup added.'); D.reroute(); }));
      };
      rd.onerror = function () { msg.appendChild(D.el('div', 'flag', 'That file could not be read.')); };
      rd.readAsText(f);
    });

    var er = group('Start again', 'This deletes every lesson tick, answer, note, saved word and piece of writing for ' + D.lang.name + ' in this browser. Save a backup first.');
    var ci = D.input({ label: 'Type ERASE to confirm' }); ci.lang = 'en'; ci.dir = 'ltr'; ci.placeholder = 'Type ERASE'; ci.style.maxWidth = '200px';
    var eb = D.btn('Erase everything', 'btn', function () {
      var p = prefix(), kill = [], i; for (i = 0; i < localStorage.length; i++) if (localStorage.key(i).indexOf(p) === 0) kill.push(localStorage.key(i));
      kill.forEach(function (k) { localStorage.removeItem(k); }); applyLook(); D.renderRail(); D.toast('Everything for ' + D.lang.name + ' is erased.'); D.go('#/');
    });
    eb.disabled = true; ci.addEventListener('input', function () { eb.disabled = ci.value.trim() !== 'ERASE'; });
    var r2 = D.el('div', 'row'); r2.appendChild(ci); r2.appendChild(eb); er.appendChild(r2);
  });
})();
