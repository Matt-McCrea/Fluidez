/* First open only: what was studied in the classic app counts here too. Reads fluidez.progress and fluidez.journal, writes desk.es.* and never touches the old keys. */
(function () {
  'use strict';
  var D = window.Desk; if (D.get('migrated', false)) return;
  var old = null, journal = [];
  try { old = JSON.parse(localStorage.getItem('fluidez.progress')); journal = JSON.parse(localStorage.getItem('fluidez.journal')) || []; } catch (e) {}
  D.set('migrated', true);
  if (!old || typeof old !== 'object') return;
  var where = {}, A = window.DESK_ALIASES || {}, last = null;
  D.course().chapters.forEach(function (c) { (c.lessons || []).forEach(function (l, i) { where[l.id] = { c: c, i: i }; }); });
  D.update('prog', { done: {} }, function (p) {
    p.done = p.done || {};
    Object.keys(old.studied || {}).forEach(function (id) {
      var a = A[id], lid = where[id] ? id : a ? a.split('/').slice(1).join('/') : null, w = lid && where[lid]; if (!w) return;
      var k = w.c.id + '/lesson/' + lid; if (!p.done[k]) p.done[k] = Date.now();
      var rank = D.course().chapters.indexOf(w.c) * 100 + w.i; if (!w.c.optional && (!last || rank > last.rank)) last = { rank: rank, c: w.c, i: w.i, id: lid };
    });
    if (last && !p.lastLesson) p.lastLesson = { ch: last.c.id, lesson: last.id, band: last.c.band, n: last.c.n, i: last.i + 1, ts: Date.now() };
  });
  try { var b = localStorage.getItem('fluidez.profile'); if (/^[ABC][12]$/.test(b || '')) D.update('set', {}, function (s) { if (!s.startBand) s.startBand = b; }); } catch (e) {}
  if (Array.isArray(journal) && journal.length) D.update('writing', [], function (w) {
    journal.forEach(function (j, i) { if (!j || !j.text) return; var ts = Date.parse(j.date) || Date.now() - i; var id = 'journal/' + ts + '-' + i; if (!w.some(function (x) { return x.id === id; })) w.push({ id: id, ch: null, title: j.prompt || 'Journal', versions: [{ ts: ts, text: j.text }], again: null, done: true }); });
  });
})();
