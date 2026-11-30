/* DESK French adapter */
Desk.lang = Desk.lite({ code: 'fr', name: 'French', bcp: 'fr-FR', app: 'francais', appName: 'Couramment', glob: 'FR', text: window.FR,
  accents: ['à', 'â', 'ç', 'é', 'è', 'ê', 'ë', 'î', 'ï', 'ô', 'ù', 'û', 'œ', '«', '»'],
  wordRe: /[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu,
  path: function (p) { var t = { pres: 'present', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'subjunctive', imper: 'command', pp: 'past participle' }; return (t[p[0]] || '') + (p[1] ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.g ? (w.g === 'm' ? 'masculine' : w.g === 'f' ? 'feminine' : '') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && typeof v.f[p[0]] === 'object' ? p[0] : 'pres', f = v.f[t]; if (!f) return null; return { head: [{ pres: 'Present', imp: 'Imperfect', fut: 'Future', cond: 'Conditional', subj: 'Subjunctive' }[t] || t, ''], rows: Object.keys(f).map(function (k) { return [k === 'il' ? 'il, elle, on' : k === 'ils' ? 'ils, elles' : k, String(f[k])]; }) }; },
  proof: function (text, idx, h) {
    var out = [], ws = h.words(text), G = {};
    idx.list.forEach(function (e) { if (e.word && e.word.pos === 'n' && e.word.g) { var n = h.fold(e.x).replace(/^(le|la|un|une|l') ?/, ''); G[n] = G[n] && G[n] !== e.word.g ? 'x' : e.word.g; } });
    ws.forEach(function (w, i) {
      var l = w.w.toLowerCase(), nx = ws[i + 1], g = nx && G[nx.w.toLowerCase()];
      if (g === 'f' && /^(le|un|mon|ton|son|ce|du)$/.test(l) && !(/^(mon|ton|son)$/.test(l) && /^[aeiouyéèêàâîôûh]/i.test(nx.w))) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.' });
      if (g === 'm' && /^(la|une|ma|ta|sa|cette)$/.test(l)) out.push({ start: w.start, end: nx.end, msg: 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.' });
      if (nx && /^(le|la|je|de|que|ne|me|te|se)$/.test(l) && /^[aeiouéèêàâîôû]/i.test(nx.w) && !/^(oui|onze|un|onzième)$/i.test(nx.w) && text.slice(w.end, nx.start) === ' ') out.push({ start: w.start, end: nx.end, msg: 'Does ' + w.w + ' keep its vowel before ' + nx.w + '?' });
      if (nx && /^(de|à)$/.test(l) && /^(le|les)$/.test(nx.w.toLowerCase()) && ws[i + 2] && G[ws[i + 2].w.toLowerCase()]) out.push({ start: w.start, end: nx.end, msg: w.w + ' ' + nx.w + ' joins into one word. Look again.' });
      var per = { je: 'je', tu: 'tu', il: 'il', elle: 'il', on: 'il', nous: 'nous', vous: 'vous', ils: 'ils', elles: 'ils' }[l];
      if (per && nx) { var fs = (idx.form[h.bare(nx.w.toLowerCase())] || []).filter(function (r) { return r.path && r.path.length === 2 && String((r.e.verb.f[r.path[0]] || {})[r.path[1]]) === nx.w.toLowerCase(); }); if (fs.length && !fs.some(function (r) { return r.path[1] === per; }) && !(l === 'nous' || l === 'vous' ? true : false)) out.push({ start: w.start, end: nx.end, msg: 'Does ' + nx.w + ' go with ' + w.w + '?' }); }
    });
    return out;
  } });
