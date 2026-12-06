/* LOOK: the pictures of a desk, chosen by page. A desk gives only data and its own CSS: desk/<lang>/look.js calls Desk.look.set({...}).
   A desk with no look.js is untouched. This file picks the piece for the page being shown, sets data-part, data-unit, data-n (the unit's number) and data-piece on
   body for the CSS, and puts the captioned piece and the bands where the layout allows (look.css). Pieces are decorative, never read.
   set({
     pieces: { id: { title, caption, place, svg, native?, nlang? } }  native: the title in the language taught, set in a span (lang nlang, or cfg.nlang)  svg is a whole <svg viewBox> string, or a path to an svg file ('look/elk.svg', fetched on demand and kept in memory); the token @@ in its ids is made unique per use
     units:   { chapterId: pieceId }   stories: { itemId: pieceId }   texts: { itemId or library chapterId: pieceId }
     parts:   { home, lessons, grammar, verbs, reading, practice, mywork, settings: pieceId }   (home is the fallback of every other page)
     bands:   { top, foot, rail, head: html string or function(pieceId) }  top under the header, foot along the bottom of the page, rail down the rail,
              head at the top of the pages in headOn (data-part names)
     slots:   { home: 1, plate: 1 }  home: the plate in Home's right column; plate: on every other page (side, or corner on stories and texts)
     also:    function(parts, pieceId, part) -> [pieceId...]   optional, more plates on Home after the main one (placed by the desk's CSS; class look-also)
     mapfor:  function(piece) -> html   optional, drawn under each caption (a small map); a piece may also have cls, a class for its plate
     choose:  function(parts, pieceId, part) -> pieceId   optional, lets a desk pick by more than the page (a verb, a kind of practice)
     bands may be functions(pieceId, part, parts): a band is drawn again when the page it is for changes
     defs:    svg defs (patterns) a band or frame refers to       frame: function(svgString, piece) -> html, the frame round a piece (and what hangs from it)
     a band with an element of class look-bandcap (a caption) is read by screen readers, only its drawings are hidden
     bands.face: appended inside Home's greeting slab (.face), for a desk that shapes it
   }) */
(function () {
  var D = window.Desk, L = D.look = { cfg: null }, cur = null, uid = 0, obs = [], tick = 0, defs = null;

  L.set = function (c) { L.cfg = c; document.body.classList.add('looks'); if (c.defs && !defs) { defs = document.createElement('div'); defs.className = 'look-defs'; defs.setAttribute('aria-hidden', 'true'); defs.innerHTML = '<svg width="0" height="0" focusable="false"><defs>' + c.defs + '</defs></svg>'; document.body.appendChild(defs); } };

  /* the piece for the page shown: a story or text its own, a unit's other pages the unit's, Home the unit that is waiting, the parts a fixed one */
  L.pick = function (p, next) {
    var c = L.cfg, a = p[0] || 'home', ch, id, part = a, unit = '', n = '';
    if (a === 'ch') {
      ch = D.courseChapter(p[1]); if (!ch) return null; unit = ch.id; n = ch.library ? '' : ch.n; part = p[2] || 'unit';
      var item = p[3] || (part === 'story' ? ((ch.storyIndex || [])[0] || {}).id : part === 'texts' ? ((ch.textIndex || [])[0] || {}).id : '');
      id = (part === 'story' && (c.stories || {})[item]) || (part === 'texts' && (c.texts || {})[item]) || (ch.library && (c.texts || {})[ch.id]) || (c.units || {})[ch.id];
    } else if (a === 'home') { var nx = next && next.c; id = nx && !nx.library ? (c.units || {})[nx.id] : 0; if (nx) { unit = nx.id; n = nx.library ? '' : nx.n; } id = id || (c.parts || {}).home; }
    else id = (c.parts || {})[a] || (c.parts || {}).home;
    if (c.choose) { try { id = c.choose(p, id, part) || id; } catch (e) { /* keep the table's */ } }
    return c.pieces[id] ? { id: id, part: part, unit: unit, n: n } : null;
  };

  /* a piece's svg may be a path ('look/elk.svg', relative to the desk) instead of a string: fetched when first wanted, kept in memory (the service worker keeps the file) */
  var files = {};
  L.svg = function (path) { if (!files[path]) files[path] = fetch(path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).catch(function (e) { delete files[path]; throw e; }); return files[path]; };
  function html(v, id) { return typeof v === 'function' ? v(id) : v; }
  function plate(id) {
    var c = L.cfg, p = c.pieces[id], svg = /^\s*</.test(p.svg) ? p.svg.replace(/@@/g, 'k' + (++uid) + '_') : '', f = D.el('figure', 'look-plate');
    if (p.cls) f.classList.add(p.cls); f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Picture: ' + p.title);
    var pic = D.el('div', 'look-pic'); pic.setAttribute('aria-hidden', 'true'); f.appendChild(pic);
    var draw = function (t) { pic.innerHTML = c.frame ? c.frame(t.replace(/@@/g, 'k' + (++uid) + '_'), p) : t.replace(/@@/g, 'k' + (++uid) + '_'); pic.classList.remove('look-wait'); };
    if (/^\s*</.test(p.svg)) pic.innerHTML = c.frame ? c.frame(svg, p) : svg;
    else { pic.classList.add('look-wait'); L.svg(p.svg).then(draw, function () { /* no picture: the caption stands alone */ }); }
    var cap = D.el('figcaption'); var tb = D.el('b', null, p.title); if (p.lang) tb.lang = p.lang; if (p.native) { var nv = D.el('span', null, p.native); nv.lang = p.nlang || c.nlang || ''; nv.setAttribute('data-nosnd', '1'); tb.appendChild(document.createTextNode(' ')); tb.appendChild(nv); } cap.appendChild(tb); cap.appendChild(document.createTextNode(' ' + p.caption)); f.appendChild(cap);
    if (c.mapfor) { var mh = ''; try { mh = c.mapfor(p) || ''; } catch (e) { /* no map */ } if (mh) { var mp = D.el('div', 'look-map'); mp.setAttribute('aria-hidden', 'true'); mp.innerHTML = mh; f.appendChild(mp); } }
    return f;
  }
  function band(name, id) {
    var v = (L.cfg.bands || {})[name], h = typeof v === 'function' ? v(id, cur && cur.part, D.parts()) : v; if (!h) return null;
    var b = D.el('div', 'look-band look-' + name); b.setAttribute('aria-hidden', 'true'); b.innerHTML = h; if (b.querySelector('.look-bandcap')) { b.removeAttribute('aria-hidden'); [].forEach.call(b.querySelectorAll('svg'), function (v) { v.setAttribute('aria-hidden', 'true'); }); } b.dataset.k = typeof v === 'function' ? key() : ''; return b;
  }
  function key() { return (cur && cur.part) + '/' + D.parts().join('/'); }
  /* a band made by a function follows the page: drawn again when the page it was made for has changed */
  function stale(host, cls, name) { var o = host.querySelector('.' + cls), v = (L.cfg.bands || {})[name]; if (o && typeof v === 'function' && o.dataset.k !== key()) { o.parentNode.removeChild(o); return true; } return !o; }
  function put(el, parent, before) { if (el.parentNode !== parent) parent.insertBefore(el, before || null); }

  /* called by the router for every page: pick, set the body, drop the old plate */
  L.route = function () {
    var c = L.cfg, b = document.body; if (!c) return;
    var next = null; try { next = (D.parts()[0] || 'home') === 'home' && D.nextStep ? D.nextStep() : null; } catch (e) { /* none */ }
    cur = L.pick(D.parts(), next);
    ['part', 'unit', 'piece', 'n'].forEach(function (k) { if (cur && cur[k]) b.dataset[k === 'piece' ? 'piece' : k] = cur[k]; else delete b.dataset[k]; });
    [].forEach.call(document.querySelectorAll('.look-plate'), function (o) { o.parentNode.removeChild(o); });
    var host = document.getElementById('page'); if (!host || obs.length) { dress(); return; }
    var go = function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; dress(); }); };
    [host, document.getElementById('rail')].forEach(function (n) { if (n && window.MutationObserver) { var m = new MutationObserver(go); m.observe(n, { childList: true, subtree: n === host }); obs.push(m); } });
    dress();
  };

  /* put what is missing where it belongs; changes nothing when all is there, so the observers stay quiet */
  function dress() {
    var c = L.cfg, host = document.getElementById('page'), mid = host && host.parentNode, rail = document.getElementById('rail'), top = D.topNode; if (!c || !host) return;
    var id = cur && cur.id, s = c.slots || {}, b, f = document.querySelector('.look-plate');
    if (top && stale(top, 'look-top', 'top')) { b = band('top', id); if (b) top.appendChild(b); }
    var fc = host.querySelector('.face'); if (fc && stale(fc, 'look-face', 'face')) { b = band('face', id); if (b) fc.appendChild(b); }
    if (rail && stale(rail, 'look-rail', 'rail')) { b = band('rail', id); if (b) rail.appendChild(b); }
    if (mid && stale(mid, 'look-foot', 'foot')) { b = band('foot', id); if (b) mid.appendChild(b); }
    if (!id) return;
    var home = cur.part === 'home' && s.home, grid = host.querySelector('.homegrid');
    if (home || s.plate) {
      f = f || plate(id);
      if (home && grid) { grid.classList.add('looked'); f.classList.add('look-home'); put(f, grid, grid.firstChild);
        var al = []; if (c.also) { try { al = c.also(D.parts(), id, cur.part) || []; } catch (e) { al = []; } }
        al.forEach(function (aid) { if (!c.pieces[aid] || grid.querySelector('.look-also[data-for="' + aid + '"]')) return; var g = plate(aid); g.classList.add('look-home', 'look-also'); g.dataset.for = aid; grid.appendChild(g); }); }
      else if (!home && (cur.part === 'story' || cur.part === 'texts') && host.querySelector('.split > .stick')) { f.classList.remove('look-home'); f.classList.add('look-col'); put(f, host.querySelector('.split > .stick'), null); }
      else { f.classList.remove('look-home', 'look-col'); put(f, mid, host.nextSibling); }
    }
    var hd = (c.headOn || []).indexOf(cur.part) >= 0 && !host.querySelector('.look-head'); if (hd) { b = band('head', id); if (b) { b.classList.add('look-head'); b.dataset.for = id; host.insertBefore(b, host.firstChild); } }
  }
})();
