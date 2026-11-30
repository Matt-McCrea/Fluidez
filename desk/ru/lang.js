/* DESK Russian adapter */
Desk.lang = Desk.lite({ code: 'ru', latin: true, name: 'Russian', bcp: 'ru-RU', app: 'russkiy', appName: 'Svobodno', glob: 'RU', text: window.RU, data: ['verbs.js', 'words.js', 'nouns.js'], arrayForms: true,
  accents: 'йцукенгшщзхъфывапролджэячсмитьбюё'.split(''), nearNote: 'Right, but look at the spelling',
  bare: function (s) { return String(s).normalize('NFC').replace(/\u0301/g, '').toLowerCase().replace(/ё/g, 'е'); },
  path: function (p, e) {
    if (p[0] === 'sg' || p[0] === 'pl') return ['nominative', 'genitive', 'dative', 'accusative', 'instrumental', 'prepositional'][p[1]] + (p[0] === 'pl' ? ' plural' : '');
    var P = ['я', 'ты', 'он, она', 'мы', 'вы', 'они'], t = { pres: e.verb && e.verb.asp === 'p' ? 'future' : 'present', past: 'past', imp: 'command', fut: 'future' }[p[0]] || ''; return t + (typeof p[1] === 'number' ? ', ' + P[p[1]] : '');
  },
  info: function (h) { var e = h.e, n = e.noun, v = e.verb; if (n) return { m: 'masculine', f: 'feminine', n: 'neuter' }[n.g] || 'noun'; if (v) return (v.asp === 'i' ? 'imperfective' : v.asp === 'p' ? 'perfective' : 'both aspects') + (v.pair ? ', pair ' + v.pair : ''); return ''; },
  table: function (e) {
    if (e.noun) return { head: ['', 'one', 'many'], rows: ['nom', 'gen', 'dat', 'acc', 'ins', 'prep'].map(function (c, i) { return [c, (e.noun.sg || [])[i] || '', (e.noun.pl || [])[i] || '']; }) };
    var v = e.verb, f = v && (v.pres || v.fut); if (!Array.isArray(f)) return null; return { head: [v.asp === 'p' ? 'Future' : 'Present', ''], rows: ['я', 'ты', 'он, она', 'мы', 'вы', 'они'].map(function (p, i) { return [p, f[i] || '']; }).concat(v.past ? [['past', [v.past.m, v.past.f, v.past.pl].join(', ')]] : []) };
  },
  extra: function (idx, add) { var N = window.RU_NOUNS || {}, en = {}; idx.list.forEach(function (e) { if (e.word) en[String(e.x).replace(/\u0301/g, '')] = e; }); Object.keys(N).forEach(function (k) { var e = en[k]; if (!e) return; e.noun = N[k]; ['sg', 'pl'].forEach(function (n) { (N[k][n] || []).forEach(function (f, i) { if (f) add(f, { e: e, path: [n, i] }); }); }); }); } });
