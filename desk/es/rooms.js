/* DESK Spanish extra practice: Mix-ups. (The conjugation bench is now the Verbs screen.) */
(function () {
  'use strict';
  var D = window.Desk, R = D.R;
  if (!R) return;
  var KINDS = { synonym: 'Close in meaning', meaning: 'Decided by what you mean', local: 'Decided by the words around it', discourse: 'Decided by the situation' };
  function plain(s) { return String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }

  function mixups(host) {
    return Promise.all([D.script('../../data/contrasts/index.js'), D.script('../../data/contrasts/items.js')]).then(function () {
      var C = (window.CONTRASTS || []).slice(), I = window.CONTRAST_ITEMS || [], by = {};
      I.forEach(function (it) { if (it.d === null || !it.options || it.options.length < 2 || !it.gap) return; (by[it.x] = by[it.x] || []).push(it); });
      C = C.filter(function (c) { return (by[c.id] || []).length; }).sort(function (a, b) { return plain(a.title).toLowerCase() < plain(b.title).toLowerCase() ? -1 : 1; });
      var body = D.el('div'); host.appendChild(body);
      function list() {
        D.clear(body); var q = '';
        var f = D.el('input', 'field'); f.type = 'search'; f.placeholder = 'Filter the mix-ups'; f.setAttribute('aria-label', 'Filter the mix-ups');
        var bar = D.el('div', 'filterbar'); bar.appendChild(f); body.appendChild(bar);
        var out = D.el('div'); body.appendChild(out);
        function draw() {
          D.clear(out); var qs = norm(f.value).split(' ').filter(Boolean), shown = 0;
          Object.keys(KINDS).forEach(function (k) {
            var cs = C.filter(function (c) { var h = ' ' + norm(c.title + ' ' + c.sides.map(function (s) { return s.label; }).join(' ')) + ' '; return (c.decides || 'local') === k && qs.every(function (w) { return h.indexOf(' ' + w) >= 0; }); });
            if (!cs.length) return; shown += cs.length;
            var sec = D.el('section', 'ggroup'); sec.appendChild(D.el('h2', null, KINDS[k])); var ul = D.el('ul', 'glist');
            cs.forEach(function (c) { var li = D.el('li'), b = D.btn(plain(c.title), 'gitem linkbtn', function () { open(c); }); li.appendChild(b); ul.appendChild(li); });
            sec.appendChild(ul); out.appendChild(sec);
          });
          if (!shown) out.appendChild(D.el('p', 'muted', 'No mix-ups match. Try fewer words.'));
        }
        f.addEventListener('input', draw); draw();
      }
      function open(c) {
        var set = [];
        function deal() {
          var seen = {}, pool = R.shuffle((by[c.id] || []).filter(function (it) { if (seen[it.es]) return false; seen[it.es] = 1; return true; }));
          set = pool.slice(0, 10); draw();
        }
        function draw() {
          D.clear(body); var back = D.btn('All mix-ups', 'btn small ghost', list); body.appendChild(back);
          var s = R.section(body, plain(c.title), 'Choose the word that fits the gap. The reason shows after you choose.');
          var sb = D.el('ul', 'small muted'); c.sides.forEach(function (x) { sb.appendChild(D.el('li', null, plain(x.label))); }); s.appendChild(sb);
          set.forEach(function (it) {
            var card = D.el('div', 'sortcard'), q = D.el('p', 'big tx'); q.lang = 'es'; var g = it.gap;
            q.innerHTML = D.esc(it.es.slice(0, g[0])) + '<span class="gapmark">_____</span>' + D.esc(it.es.slice(g[1]));
            card.appendChild(q); card.appendChild(D.el('p', 'tr', it.en));
            var o = D.el('div', 'opts'), fb = D.el('div', 'fb'), done = false;
            it.options.forEach(function (opt, i) {
              var b = D.btn(opt, 'opt'); b.lang = 'es'; b.addEventListener('click', function () {
                if (done) return; done = true; var ok = i === it.answer; b.setAttribute('aria-pressed', 'true');
                if (!ok) { b.classList.add('bad'); var bs = o.querySelectorAll('button'); if (bs[it.answer]) bs[it.answer].classList.add('good'); } else b.classList.add('good');
                var line = it.es.slice(0, g[0]) + it.options[it.answer] + it.es.slice(g[1]);
                fb.className = 'fb ' + (ok ? 'good' : 'bad'); fb.textContent = (ok ? 'Right. ' : 'It is "' + it.options[it.answer] + '": ' + line + (/[.!?…]$/.test(line) ? ' ' : '. ')) + (it.why || '');
                if (!ok && D.error) D.error({ ref: 'practice/mixups/' + c.id, q: it.es.slice(0, g[0]) + '___' + it.es.slice(g[1]), x: it.options[it.answer], given: opt, rule: it.why || '' });
              }); o.appendChild(b);
            });
            card.appendChild(o); card.appendChild(fb); s.appendChild(card);
          });
          body.appendChild(D.btn('New set', 'btn', deal));
        }
        deal();
      }
      list();
    });
  }

  D.rooms = [{ id: 'mixups', title: 'Mix-ups', blurb: 'Pairs Spanish learners confuse, like por and para, or es and está. Choose the word that fits the gap and see why.', kw: ['mix ups', 'confused words', 'por para', 'ser estar', 'mistakes', 'find the mistakes'], render: mixups }];
})();
