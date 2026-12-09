/* A note from Matthew for Aine, shown when the Spanish desk opens, until it is closed on that device. */
(function () {
  var KEY = 'desk-es-note-aine';
  try { if (localStorage.getItem(KEY)) return; } catch (e) { /* no storage: show it each time */ }
  function show() {
    if (document.getElementById('note-aine')) return;
    var bg = document.createElement('div'), card = document.createElement('div'), h = document.createElement('p'), p = document.createElement('p'), b = document.createElement('button');
    bg.id = 'note-aine';
    bg.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(42,31,26,.45)';
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'note-aine-h');
    card.style.cssText = 'max-width:420px;width:100%;background:var(--paper,#FFFDF8);color:var(--ink,#2A1F1A);border:2px solid var(--accent,#A8205A);border-radius:16px;padding:28px 28px 22px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.25)';
    h.id = 'note-aine-h'; h.textContent = 'Aine, Matthew loves you so much.';
    h.style.cssText = 'margin:0 0 10px;font:700 1.6rem/1.25 var(--head,Georgia,serif)';
    p.textContent = 'If you see this, text him.';
    p.style.cssText = 'margin:0 0 20px;font-size:1.125rem';
    b.type = 'button'; b.className = 'btn primary'; b.textContent = 'Close';
    function close() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* none */ } bg.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    b.onclick = close; bg.onclick = function (e) { if (e.target === bg) close(); }; document.addEventListener('keydown', esc);
    card.appendChild(h); card.appendChild(p); card.appendChild(b); bg.appendChild(card); document.body.appendChild(bg); b.focus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
