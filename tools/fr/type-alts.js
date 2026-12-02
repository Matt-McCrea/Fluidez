'use strict';
// node tools/fr/type-alts.js fr|nl : more right answers for the typed items of the desk (sets "Say it in ...", tests, translations):
// the rules of tools/<lang>/phrase-rules.js (tu and vous only where the English does not say who), a few words that mean the same
// (clé and clef, vélo and bicyclette; heel and erg, raam and venster ...), and set phrases (Je m'appelle X, Moi c'est X; Ik heet X, Mijn naam is X).
// Every new answer must pass the writing check of the desk (desk/<lang>/lang.js), or it is left out. Writes tools/desk/src/<lang>/chNN.json.
const fs = require('fs'), path = require('path'), vm = require('vm'), lang = process.argv[2], R = path.resolve(__dirname, '../..') + '/';
const RULES = require(R + 'tools/' + lang + '/phrase-rules.js'), X = require(R + { fr: 'francais', nl: 'nederlands' }[lang] + '/js/' + lang + '-text.js');
const SYN = { fr: [[/\bclé\b/g, 'clef'], [/\bclés\b/g, 'clefs'], [/\bà vélo\b/g, 'à bicyclette'], [/\bprofesseur\b/g, 'enseignant'], [/\bprofesseure\b/g, 'enseignante'], [/\bun peu anglais\b/g, "un peu d'anglais"], [/\bun peu français\b/g, "un peu de français"], [/^Je viens d'arriver/, "Je viens juste d'arriver"], [/\bmais\b/g, null]],
  nl: [[/\bheel (?=\p{L}+[ .,!?])/gu, 'erg '], [/\berg (?=\p{L}+[ .,!?])/gu, 'heel '], [/\bkat\b/g, 'poes'], [/\braam\b/g, 'venster'], [/\bramen\b/g, 'vensters'], [/\bdicht(?=[.!?])/g, 'gesloten'], [/^De la\b/, 'De lade'], [/\bde la\b/g, 'de lade'], [/^Goedemorgen\b/, 'Goeiemorgen'], [/^Goedemorgen\b/, 'Goede morgen'], [/^((?:Ik|Hij|Zij|Ze|Mijn \p{L}+) (?:ben|is) (?!al )\p{L}+ jaar)\.$/u, '$1 oud.']] };
function fixed(x) { const out = [], q = []; let m;
  if (lang === 'fr') { if ((m = /^Je m'appelle (\p{Lu}\p{L}+)\.$/u.exec(x))) out.push('Moi, c\'est ' + m[1] + '.', 'Mon nom est ' + m[1] + '.', 'Je suis ' + m[1] + '.');
    if ((m = /^Je suis de (\p{Lu}.*)\.$/u.exec(x))) out.push('Je viens de ' + m[1] + '.');
    if (x === 'Pardon !') out.push('Désolé !', 'Désolée !', 'Excusez-moi !', 'Excuse-moi !'); }
  else { if ((m = /^Ik heet (\p{Lu}\p{L}+)\.$/u.exec(x))) out.push('Mijn naam is ' + m[1] + '.', 'Ik ben ' + m[1] + '.');
    if ((m = /^Er (zijn|is|staan|staat|liggen|ligt) (.+) in de (\p{L}+)\.$/u.exec(x))) out.push('In de ' + m[3] + ' ' + m[1] + ' er ' + m[2] + '.', 'In de ' + m[3] + ' ' + m[1] + ' ' + m[2] + '.'); }
  return out; }
/* the desk's writing check, as the page runs it */
const ctx = {}; ctx.window = ctx; vm.createContext(ctx); const run = f => vm.runInContext(fs.readFileSync(R + f, 'utf8'), ctx);
ctx.Desk = { script: f => { run(f.replace('../../', '')); return Promise.resolve(); } };
run({ fr: 'francais', nl: 'nederlands' }[lang] + '/js/' + lang + '-text.js'); run('desk/core/lite.js'); run('desk/' + lang + '/lang.js');
ctx.Desk.lang.ready().then(() => {
  const proof = t => ctx.Desk.lang.proof(t) || []; let n = 0, dropped = 0;
  fs.readdirSync(R + 'tools/desk/src/' + lang).filter(f => /^ch\d+\.json$/.test(f)).forEach(f => {
    const file = R + 'tools/desk/src/' + lang + '/' + f, d = JSON.parse(fs.readFileSync(file, 'utf8'));
    const doItem = it => { if (typeof it.x !== 'string' || typeof it.en !== 'string' || /___|\(or |\.\.\./.test(it.x) || /^(Make it|Put it|Change|Answer|Write)/i.test(it.en)) return;
      const have = [it.x].concat(it.alts || []), seen = new Set(have.map(X.fold)), add = [];
      const reg = /\((polite|informal|formal|to |a woman|a man|plural|you all|vous|tu)/i.test(it.en) || /\(/.test(it.en);
      const base = { [lang]: it.x, en: reg ? it.en + ' (polite)' : it.en, alt: it.alts || [], th: '' };
      let cand = RULES.alts(base).concat(fixed(it.x));
      have.forEach(h => SYN[lang].forEach(([re, to]) => { if (to && re.test(h)) { re.lastIndex = 0; cand.push(h.replace(re, to)); } re.lastIndex = 0; }));
      const formal = lang === 'fr' ? /(?<!\p{L})(vous|votre|vos|monsieur|madame)(?!\p{L})|«/iu.test(it.x) : /(?<!\p{L})(u|uw|mevrouw|meneer)(?!\p{L})/iu.test(it.x), TUW = lang === 'fr' ? /(?<![\p{L}'])(tu|te|t'|toi|ton|ta|tes)(?!\p{L})|-toi|s'il te plaît/iu : /(?<!\p{L})(je|jij|jou|jouw|alsjeblieft)(?!\p{L})/iu;
      cand = cand.filter(c => !(formal && TUW.test(c) && !TUW.test(it.x)) && !(/ I /.test(' ' + it.en + ' ') && /^On peut /.test(c)) && !(lang === 'nl' && /^\p{L}+ je(?!\p{L})[^?]*[.!]$/u.test(c)) && !(/\((a woman|a man|woman speaking|man speaking)/.test(it.en) && c.replace(/e(?=[ .,!?s])/g, '') === it.x.replace(/e(?=[ .,!?s])/g, '')));
      cand.forEach(c => { const k = X.fold(c); if (seen.has(k)) return; seen.add(k); if (proof(c).length) { dropped++; return; } add.push(c); });
      if (add.length) { it.alts = (it.alts || []).concat(add); n += add.length; } };
    (function w(o, kind) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(z => w(z, kind)); if (o.items && o.kind) kind = o.kind;
      if (kind === 'type' && o.x && o.en && !o.chips) doItem(o);
      if (o.kind === 'type' && o.x && o.en && !o.chips && !o.items) doItem(o);
      Object.keys(o).forEach(k => { if (k === 'translate' || k === 'back') (o[k] || []).forEach(t => (t.lines || t.sents || []).forEach(l => { if (l.x && l.en) doItem(l); })); else w(o[k], kind); }); })(d, '');
    fs.writeFileSync(file, JSON.stringify(d, null, 1) + '\n'); });
  console.log(lang + ': ' + n + ' answers added, ' + dropped + ' left out by the writing check');
});
