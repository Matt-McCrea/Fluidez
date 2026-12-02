'use strict';
/* Other ways of saying a phrase that follow a rule, France French (tools/fr/build-phrases.js):
 * spoken negation without ne; est-ce que and inversion for yes or no questions; où se trouve; tu and vous where the English
 * does not name one; je with a feminine adjective; Je voudrais X / X, s'il vous plaît; tu peux / tu pourrais; t'as, t'es; numbers in digits.
 * alts(phrase) -> [strings]. Each rule makes forms that a French speaker in France says; nothing regional. */
const path = require('path'), V = require(path.join(__dirname, '../../francais/data/verbs.js')), W = require(path.join(__dirname, '../../francais/data/words.js'));
const F = {}; V.forEach(v => ['pres', 'imper'].forEach(t => Object.entries((v.f || {})[t] || {}).forEach(([p, w]) => { (F[w] = F[w] || []).push({ v, t, p }); })));
const A = {}; W.forEach(w => { if (w.pos === 'adj' && w.fem && w.fem !== w.fr) { A[w.fr] = w.fem; A[w.fem] = w.fr; } });
const G = {}; W.forEach(w => { if (w.pos === 'n' && w.g) G[w.fr] = w.g; });
V.forEach(v => { const pp = (v.f || {}).pp; if (pp && /[éiu]$/.test(pp) && !A[pp]) { A[pp] = pp + 'e'; A[pp + 'e'] = pp; } });
const VOW = /^[aeiouyéèêàâîôûœh]/i, up = s => s.charAt(0).toUpperCase() + s.slice(1), low = s => /^(Je|Tu|Il|Elle|On|Nous|Vous|Ils|Elles|Ça|Ce|C'|Le|La|Les|L'|Un|Une|Mon|Ma|Ton|Ta|Votre|Cette|Ce|Quelqu'un|Il)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
function form(w, t, p) { const r = (F[w.toLowerCase()] || []).filter(x => x.t === t); if (!r.length) return null; const v = r[0].v; if (r.some(x => x.v !== v)) return null; const o = (v.f[t] || {})[p]; return o || null; }
const TUV = { vous: 'tu' }, NUM = { deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, quinze: 15, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100 };
function tuToVous(s) {
  let ok = true, m; const q = /\?\s*$/.test(s); if (/^(Ne |N')|nombreux/.test(s) || /(?<!\p{L})toi qui(?!\p{L})/u.test(s)) return null;   /* toi qui as: the verb would stay with tu */
  const s1 = s;
  s = s.replace(/^(\p{Lu}\p{Ll}+)-tu(?!\p{L})/u, (a, v) => { const r = (F[v.toLowerCase()] || []).find(x => x.t === 'pres' && x.p === 'tu'); if (!r) { ok = false; return a; } return up(r.v.f.pres.vous) + '-vous'; });
  s = s.replace(/s'il te plaît/g, "s'il vous plaît");
  /* imperative first: Assieds-toi, Dis bonjour, Prends soin de toi */
  if (!q && (m = /^(\p{Lu}?\p{Ll}+)(-toi|-moi|-le|-la)?(?=[\s!.,])/u.exec(s)) && (F[m[1].toLowerCase()] || []).some(x => x.t === 'imper' && x.p === 'tu') && !/^(Tu|Toi)$/.test(m[1])) {
    const r = form(m[1], 'imper', 'tu') === m[1].toLowerCase() ? (F[m[1].toLowerCase()].find(x => x.t === 'imper' && x.p === 'tu').v.f.imper || {}).vous : null; if (!r) return null;
    s = up(r) + (m[2] === '-toi' ? '-vous' : m[2] || '') + s.slice(m[0].length);
  } else if (/-toi(?!\p{L})/u.test(s)) return null;
  /* a command whose vous form is not known stays as it is: never Allume ..., s'il vous plaît */
  else if (!q && (m = /^(\p{Lu}\p{Ll}+)(?=[\s!.,])/u.exec(s1)) && (F[m[1].toLowerCase()] || /s'il te plaît/.test(s1)) && !/^(Tu|Toi|Ton|Ta|Tes|Je|Il|Elle|On|Nous|Ils|Elles|Ce|Ça|Le|La|Les|Un|Une|Mon|Ma|Mes|Oui|Non|Merci|Pardon|Bonjour|Salut|Encore|Juste|Pas)$/.test(m[1])) return null;
  s = s.replace(/(^|[\s'’])(Tu|tu)\s((?:ne |n'|me |m'|te |t'|le |la |les |l'|en |y |lui )*)(\p{L}+)/gu, (all, b, tu, cl, vb) => { const f = form(vb, 'pres', 'tu') === vb.toLowerCase() ? (F[vb.toLowerCase()].find(x => x.t === 'pres' && x.p === 'tu').v.f.pres || {}).vous : null; if (!f) { ok = false; return all; } return b + (tu === 'Tu' ? 'Vous' : 'vous') + ' ' + cl.replace(/\bte /g, 'vous ').replace(/\bt'/g, 'vous ') + f; });
  s = s.replace(/(?<![\p{L}'])(t'|te )(?=\p{L})/gu, 'vous ').replace(/(?<!\p{L})toi(?!\p{L})/gu, 'vous').replace(/(?<!\p{L})(ton|ta)(?!\p{L})/gu, 'votre').replace(/(?<!\p{L})tes(?!\p{L})/gu, 'vos');
  if (/(?<!\p{L})T'/u.test(s)) return null;
  if (/(^|[^\p{L}])(tu|te|toi|ton|ta|tes)(?!\p{L})/iu.test(s) || /-toi(?!\p{L})/u.test(s)) return null;
  return ok ? s : null;
}
function vousToTu(s) {
  let ok = true, m; const q = /\?\s*$/.test(s); if (/^(Ne |N')|nombreux|rendez-vous|madame|monsieur/i.test(s) || /vous (êtes|étiez|serez) \p{L}+s(?!\p{L})/u.test(s)) return null;   /* vous êtes ouverts is more than one */
  s = s.replace(/^(\p{Lu}\p{Ll}+)-vous(?!\p{L})/u, (a, v) => { if (!q) return a; const r = (F[v.toLowerCase()] || []).find(x => x.t === 'pres' && x.p === 'vous'); if (!r) { ok = false; return a; } return up(r.v.f.pres.tu) + '-tu'; });
  if (/(?<!\p{L})(votre|vos)(?!\p{L})/u.test(s)) return null;
  s = s.replace(/s'il vous plaît/g, "s'il te plaît");
  if (!q && (m = /^(\p{Lu}\p{Ll}+ez)(-vous|-moi|-le|-la)?(?=[\s!.,])/u.exec(s))) {
    const r = (F[m[1].toLowerCase()] || []).find(x => x.t === 'imper' && x.p === 'vous'); if (!r || !(r.v.f.imper || {}).tu) return null;
    s = up(r.v.f.imper.tu) + (m[2] === '-vous' ? '-toi' : m[2] || '') + s.slice(m[0].length);
  }
  s = s.replace(/(^|[\s'’])(Vous|vous)\s((?:ne |n'|me |m'|vous |le |la |les |l'|en |y |lui )*)(\p{L}+)/gu, (all, b, vo, cl, vb) => { const r = (F[vb.toLowerCase()] || []).find(x => x.t === 'pres' && x.p === 'vous'); if (!r) { ok = false; return all; } const f = r.v.f.pres.tu; return b + (vo === 'Vous' ? 'Tu' : 'tu') + ' ' + cl.replace(/\bvous (?=[aeiouyéèêh])/g, "t'").replace(/\bvous /g, 'te ') + f; });
  s = s.replace(/\b(je|il|on|nous) vous (?=[aeiouyéèêh])/g, "$1 t'").replace(/\b(je|il|on|nous) vous /g, '$1 te ');
  s = s.replace(/(\p{L})-tu\b/gu, '$1-tu');
  if (/(^|[^\p{L}])vous(?!\p{L})/iu.test(s)) return null;
  /* a second command left in the vous form: never Attends, laissez-moi */
  if (/(?<!\p{L})\p{L}+ez(?=-|[\s,.!?])/u.test(s) && (s.match(/(?<!\p{L})\p{L}+ez(?=-|[\s,.!?])/gu) || []).some(w => (F[w.toLowerCase()] || []).length)) return null;
  return ok ? s.replace(/\bte (?=[aeiouyéèêh])/g, "t'") : null;
}
function alts(p) {
  const s0 = p.fr, out = new Set(), add = x => { if (x && x !== s0) out.add(x.replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1')); };
  const reg = /\((polite|informal|formal)/.test(p.en);
  const list = [s0].concat(p.alt || []);
  list.forEach(s => {
    /* spoken negation: Je sais pas, C'est pas grave */
    if (/\b(ne |n')/.test(s) && /\b(pas|plus|jamais|rien|personne)\b/.test(s) && !/plus de/.test(s)) add(s.replace(/^Ne /, '').replace(/^N'/, '').replace(/\bJe n'/, "J'").replace(/\bje n'/, "j'").replace(/\b([Cc]e) n'/, "$1'").replace(/\b([Cc])e'/, "$1'").replace(/\b(ne |n')/, '').replace(/^\p{Ll}/u, c => c.toUpperCase()));
    /* t'as, t'es */
    if (/^Tu (as|es) /.test(s) && !reg) add(s.replace(/^Tu /, "T'"));
    /* tu peux / tu pourrais */
    if (/\b(Tu peux|Vous pouvez)\b/.test(s)) add(s.replace('Tu peux', 'Tu pourrais').replace('Vous pouvez', 'Vous pourriez'));
    if (/^Pouvez-vous /.test(s)) add(s.replace('Pouvez-vous', 'Pourriez-vous'));
  });
  /* yes or no questions: est-ce que, inversion */
  list.concat([...out]).forEach(s => {
    if (!/\?\s*$/.test(s) || /(?<!\p{L})(où|quoi|comment|combien|quand|quel|quelle|quels|quelles|qui|pourquoi)(?!\p{L})/iu.test(s) || /^(Est-ce|Qu|Que|Quel|Quelle|Qui|Où|Quand|Comment|Combien|Pourquoi|À|D'où|Avec|Pour|De|Sur|Par|Et|Ça va|Ça roule|Pardon|Allô)/.test(s) || /^\p{L}+-(tu|vous|il|elle|on)\b/u.test(s)) return;
    if (/^C'est-/.test(s) || /, et (toi|vous)/.test(s) || !s.split(/[\s']+/).some(w => F[w.toLowerCase()])) return;
    /* only a line with its subject and verb before any comma, that is itself the question: not Les toilettes, s'il vous plaît ?, not Vous êtes ? */
    if (!s.split(',')[0].split(/[\s']+/).some(w => F[w.toLowerCase()]) || /^(Vous|Tu) (êtes|es) ?\?$/.test(s)) return;
    if (!/^(Tu|Vous|Il|Elle|On|Ça|C'est|Je|Nous|Ils|Le|La|Les|Ce|Cette|Mon|Ma|Ton|Ta|Votre|Quelqu'un)\b/.test(s)) return;
    const body = low(s); add('Est-ce ' + (VOW.test(body) ? "qu'" : 'que ') + body);
    const m = /^(Tu|Vous) (\p{L}+)( .*)?\?$/u.exec(s); if (m && (F[m[2]] || []).some(x => x.t === 'pres' && x.p === m[1].toLowerCase())) add(up(m[2]) + (/[ea]$/.test(m[2]) && 0 ? '-t' : '') + '-' + m[1].toLowerCase() + (m[3] || ' ').replace(/\s+$/, '') + ' ?');
    if (/^Je peux /.test(s)) { add(s.replace(/^Je peux /, 'Puis-je ')); if (!/(?<!\p{L})(mon|ma|mes|me|moi)(?!\p{L})|(?<!\p{L})m'/u.test(s)) add(s.replace(/^Je peux /, 'On peut ')); }
    if (/^Il y a /.test(s)) add(s.replace(/^Il y a /, 'Y a-t-il '));
    if (/^C'est /.test(s) && s.split(' ').length > 2 && 0) add(s.replace(/^C'est /, 'Est-ce ').replace(/ \?$/, ' ?'));
  });
  /* où se trouve */
  let m = /^Où (est|sont) (.+?) \?$/.exec(s0);
  if (m) { add('Où se ' + (m[1] === 'est' ? 'trouve ' : 'trouvent ') + m[2] + ' ?'); add(up(m[2]) + ', c\'est où ?'); add('C\'est où, ' + m[2] + ' ?'); add(up(m[2]) + (m[1] === 'est' ? ' est' : ' sont') + ' où ?'); }
  /* tu and vous, where the English names neither */
  /* to a waiter, a clerk, madame or monsieur: vous only */
  const served = /(la carte|l'addition|un aller|un billet|aller-retour|madame|monsieur)/i.test(s0);
  if (!reg) list.concat([...out]).forEach(s => { if (p.th === 'magasin' && /, s'il vous plaît\.$/.test(s) && !/(?<!\p{L})vous (?!plaît)/u.test(s) || served && /vous/.test(s)) return; if (/(^|[\s'’-])(tu|te|t'|toi|ton|ta|tes)(?=[\s\p{P}]|$)/iu.test(s) || /^\p{Lu}\p{Ll}+-toi/u.test(s)) add(tuToVous(s)); else if (/(^|[\s'’-])vous\b/i.test(s) || /^\p{Lu}\p{Ll}+ez\b/u.test(s)) add(vousToTu(s)); });
  /* je with a feminine or masculine adjective */
  list.forEach(s => { const q = /^((?:Excusez-moi, |Pardon, |Oui, |Non, )?Je (?:ne )?(?:suis|me sens|me suis) (?:pas |très |si |tellement |assez |un peu |vraiment |trop )*)(\p{L}+)(.*)$/u.exec(s); if (q && A[q[2]] && !/^ (le|la|les|un|une|l')\b/.test(q[3])) add(q[1] + A[q[2]] + q[3]); if (/^Désolé(?!\p{L})/u.test(s)) add(s.replace(/^Désolé/, 'Désolée')); if (/^Tu es (sûr|prêt|content|fatigué)(?!\p{L})/u.test(s)) add(s.replace(/^Tu es (\p{L}+)/u, (a, w) => 'Tu es ' + (A[w] || w))); });
  /* ordering in a shop */
  if (/^(Je voudrais) (.+), s'il vous plaît\.$/.test(s0)) { const x = s0.replace(/^Je voudrais (.+), s'il vous plaît\.$/, '$1'); add(up(x) + ", s'il vous plaît."); add('Je prends ' + x + ", s'il vous plaît."); add('Je vais prendre ' + x + ", s'il vous plaît."); add("J'aimerais " + x + ", s'il vous plaît."); }
  if (/^(Un|Une|Deux|Trois|Quatre) .+, s'il vous plaît\.$/.test(s0) && /magasin/.test(p.th)) { const x = low(s0.replace(/, s'il vous plaît\.$/, '')).replace(/^(Un|Une|Deux|Trois|Quatre)/, w => w.toLowerCase()); add('Je voudrais ' + x + ", s'il vous plaît."); add('Je prends ' + x + ", s'il vous plaît."); add("J'aimerais " + x + ", s'il vous plaît."); }
  /* numbers in digits */
  [s0].forEach(s => { if (/\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent) (ans|heures|minutes|euros|jours|mois|degrés|fois|enfants)\b/.test(s)) add(s.replace(/\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent) (ans|heures|minutes|euros|jours|mois|degrés|fois|enfants)\b/g, (a, n, u) => NUM[n] + ' ' + u)); });
  return [...out].filter(x => x !== s0 && !bad(x));
}
/* forms the rules once made and must never make again (panel r4): est-ce que before a bare noun, vous with a tu verb, on with me, être with nothing after */
const BAD = [/^Est-ce qu(?:e |')(?:les|le|la|l'|votre|vos|ton|ta|tes|mon|ma|mes) [^?]*, s'il (?:vous|te) plaît \?$/u, /(?<!\p{L})vous qui (?:as|es|vas|fais|veux|peux|l'as)(?!\p{L})/u,
  /^On peut (?:me |m')/u, /^Est-ce que (?:tu es|vous êtes) \?$/u, /^(?:Es-tu|Êtes-vous) \?$/u, /^(?:Tu es|Es-tu|Est-ce que tu es) \p{L}+s \?$/u, /^Rends-(?:toi|tu)/u];
function bad(x) { return BAD.some(r => r.test(x)) || /, s'il vous plaît/.test(x) && /^(?:Allume|Éteins|Baisse|Monte|Ferme|Ouvre|Donne|Passe|Dis|Fais|Viens|Attends)(?!\p{L})/u.test(x); }
module.exports = { alts, bad };
