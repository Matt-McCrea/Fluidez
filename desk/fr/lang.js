/* DESK French adapter */
Desk.lang = Desk.lite({ conj: { tenses: function (v) {
    var f = v.f || {}, P = [['je', 'je'], ['tu', 'tu'], ['il / elle / on', 'il'], ['nous', 'nous'], ['vous', 'vous'], ['ils / elles', 'ils']];
    if (v.def) P = [['il', 'il']]; /* falloir, pleuvoir: only il exists */
    var rf = !!v.pron, RP = { je: 'me', tu: 'te', il: 'se', nous: 'nous', vous: 'vous', ils: 'se' };
    var VW = /^[aeiouyéèêâîôûœh]/i;
    /* reflexive pronoun before the verb, elided before a vowel (m’habille); je becomes j’ before a vowel (j’ai, j’irai) */
    function refl(k, w) { if (!rf) return w; var r = RP[k]; return (r === 'nous' || r === 'vous') ? r + ' ' + w : (VW.test(w) ? r.charAt(0) + '’' + w : r + ' ' + w); }
    function lab(label, w) { return /(^|que )je$/.test(label) && VW.test(w) ? label.replace(/je$/, 'j’') : label; }
    /* the second spelling or form people also use: paie and paye, m’assieds and m’assois. In print: X (or Y) */
    function two(w) {
      if (/ayer$/.test(v.v)) { var st = v.v.slice(0, -4); return w.indexOf(st + 'aie') === 0 && w.indexOf(st + 'ay') !== 0 ? st + 'ay' + w.slice(st.length + 2) : ''; }
      if (/asseoir$/.test(v.v)) return w.replace(/^assieds?$/, function (x) { return x === 'assied' ? 'assoit' : 'assois'; }).replace(/^assiér/, 'assoir').replace(/^assey(?=e(s|nt)?$)/, 'assoi').replace(/^assey/, 'assoy');
      return '';
    }
    function or(w, fn) { var y = two(w); return fn(w) + (y && y !== w ? ' (or ' + fn(y) + ')' : ''); }
    var PRE = { je: 'que je', tu: 'que tu', il: 'qu’il / elle / on', nous: 'que nous', vous: 'que vous', ils: 'qu’ils / elles' };
    function rows(t, pre) { var o = f[t]; return o ? P.filter(function (p) { return o[p[1]]; }).map(function (p) { var w = or(String(o[p[1]]), function (x) { return refl(p[1], x); }), l = pre ? (v.def ? 'qu’il' : PRE[p[1]]) : p[0]; return [lab(l, w), w]; }) : []; }
    /* the perfect: with être the participle agrees, (e) and (s) show the endings it can take; se rappeler has its object after it, so no agreement */
    var K = ['je', 'tu', 'il', 'nous', 'vous', 'ils'], AV = ['ai', 'as', 'a', 'avons', 'avez', 'ont'], ET = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'];
    var be = v.aux === 'e' || v.aux === 'ae' || rf, agr = be && v.v !== 'se rappeler', endS = /s$/.test(f.pp || '');
    function end(i) { return !agr ? '' : i < 3 ? '(e)' : i === 4 ? '(e)(s)' : endS ? '(es)' : '(e)s'; }
    var pc = f.pp ? P.map(function (p) { var i = K.indexOf(p[1]), w = refl(p[1], (be ? ET : AV)[i]) + ' ' + f.pp + end(i) + (v.aux === 'ae' ? ' (or ' + AV[i] + ' ' + f.pp + ')' : ''); return [lab(p[0], w), w]; }) : [];
    /* the other compound tenses: the auxiliary in the imperfect, future, conditional or subjunctive, then the same participle with the same agreement marks */
    var AUXF = { pqp: [['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'], ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient']], fa: [['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'], ['serai', 'seras', 'sera', 'serons', 'serez', 'seront']],
      cp: [['aurais', 'aurais', 'aurait', 'aurions', 'auriez', 'auraient'], ['serais', 'serais', 'serait', 'serions', 'seriez', 'seraient']], sp: [['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'], ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient']] };
    function comp(id, pre) { var A = AUXF[id]; return f.pp ? P.map(function (p) { var i = K.indexOf(p[1]), w = refl(p[1], A[be ? 1 : 0][i]) + ' ' + f.pp + end(i) + (v.aux === 'ae' ? ' (or ' + A[0][i] + ' ' + f.pp + ')' : ''), l = pre ? (v.def ? 'qu’il' : PRE[p[1]]) : p[0]; return [lab(l, w), w]; }) : []; }
    /* aller or venir de + the infinitive; a pronominal verb keeps its pronoun in front of the infinitive */
    var base = String(f.inf || v.v).replace(/^(se |s['’])/, '');
    function near(aux, link) { return P.map(function (p) { var i = K.indexOf(p[1]), inf = rf ? refl(p[1], base) : base, w = aux[i] + ' ' + (link ? (VW.test(inf) ? 'd’' : 'de ') : '') + inf; return [lab(p[0], w), w]; }); }
    var NEAR = { fp: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], pr: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'] };
    var ppr = v.v === 'falloir' ? '' : f.ppr ? or(f.ppr, function (x) { return refl('il', x); }) : '';
    var imper = f.imper ? [['tu', 'toi'], ['nous', 'nous'], ['vous', 'vous']].filter(function (p) { return f.imper[p[0]]; }).map(function (p) { return [p[0], or(f.imper[p[0]], function (x) { return x + (rf ? '-' + p[1] : ''); })]; }) : [];
    /* gerund and compound forms of the participle: ayant parlé, étant allé(e)(s), s’étant levé(e)(s); avoir parlé, être allé(e)(s) */
    var pe = agr ? '(e)(s)' : '', ger = ppr && v.v !== 'falloir' ? 'en ' + ppr : '', cpt = '', pin = '';
    if (f.pp) {
      cpt = (be ? refl('il', 'étant') + ' ' + f.pp + pe : 'ayant ' + f.pp) + (v.aux === 'ae' ? ' (or ayant ' + f.pp + ')' : '');
      pin = (be ? (rf ? 's’être' : 'être') + ' ' + f.pp + pe : 'avoir ' + f.pp) + (v.aux === 'ae' ? ' (or avoir ' + f.pp + ')' : '');
    }
    var nf = [['infinitive', f.inf || v.v], ['present participle (-ing)', ppr], ['gerund (by doing, while doing)', ger], ['past participle', f.pp], ['compound participle (having done)', cpt], ['past infinitive (to have done)', pin]].filter(function (r) { return r[1]; });
    return [{ id: 'pres', name: 'Present', te: 'présent', rows: rows('pres') }, { id: 'pc', name: 'Perfect (did, have done' + (v.aux === 'ae' ? '; with an object it takes avoir' : '') + ')', te: 'passé composé', rows: pc }, { id: 'imp', name: 'Imperfect', te: 'imparfait', rows: rows('imp') },
      { id: 'pqp', name: 'Pluperfect (had done)', te: 'plus-que-parfait', rows: comp('pqp') }, { id: 'fut', name: 'Future', te: 'futur simple', rows: rows('fut') }, { id: 'fa', name: 'Future perfect (will have done)', te: 'futur antérieur', rows: comp('fa') },
      { id: 'cond', name: 'Conditional', te: 'conditionnel', rows: rows('cond') }, { id: 'cp', name: 'Past conditional (would have done)', te: 'conditionnel passé', rows: comp('cp') },
      { id: 'subj', name: 'Present subjunctive', te: 'subjonctif présent', rows: rows('subj', true) }, { id: 'sp', name: 'Past subjunctive', te: 'subjonctif passé', rows: comp('sp', true) }, { id: 'imper', name: 'Command', te: 'impératif', rows: imper },
      { id: 'fp', name: 'Near future (going to do)', te: 'futur proche', rows: near(NEAR.fp, false) }, { id: 'pr', name: 'Recent past (has just done)', te: 'passé récent', rows: near(NEAR.pr, true) },
      { id: 'ps', name: 'Past historic, for reading only', te: 'passé simple', ro: true, rows: rows('ps') }, { id: 'si', name: 'Imperfect subjunctive, for reading only', te: 'imparfait du subjonctif', ro: true, rows: rows('si', true) },
      { id: 'nonfinite', name: 'Other forms', te: 'formes non personnelles', rows: nf }];
  } }, code: 'fr', audioBase: 'https://matt-mccrea.github.io/fluidez-audio-fr/', name: 'French', bcp: 'fr-FR', app: 'francais', appName: 'Couramment', glob: 'FR', text: window.FR,
  accents: ['à', 'â', 'ç', 'é', 'è', 'ê', 'ë', 'î', 'ï', 'ô', 'ù', 'û', 'œ', '«', '»'],
  wordRe: /[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu,
  /* English heads: can and must take no to */
  extra: function (idx) { idx.list.forEach(function (e) { if (e.verb) e.en = e.en.replace(/^to (can|must|may|shall)\b/, '$1'); }); },
  path: function (p) { var t = { pres: 'present', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'subjunctive', imper: 'command', pp: 'past participle', ps: 'past historic', si: 'imperfect subjunctive' }; return (t[p[0]] || '') + (p[1] ? ', ' + p[1] : ''); },
  info: function (h) { var w = h.e.word; return w && w.g ? (w.g === 'm' ? 'masculine' : w.g === 'f' ? 'feminine' : '') : h.e.verb ? 'verb' : ''; },
  table: function (e, p) { var v = e.verb; if (!v || !v.f) return null; var t = p && v.f[p[0]] && typeof v.f[p[0]] === 'object' ? p[0] : 'pres', f = v.f[t]; if (!f) return null; return { head: [{ pres: 'Present', imp: 'Imperfect', fut: 'Future', cond: 'Conditional', subj: 'Subjunctive', ps: 'Past historic', si: 'Imperfect subjunctive' }[t] || t, ''], rows: Object.keys(f).map(function (k) { return [k === 'il' ? 'il, elle, on' : k === 'ils' ? 'ils, elles' : k, String(f[k])]; }) }; },
  nearNote: 'Right, but look at the accents and hyphens',
  proofNote: 'gender and agreement, elision, du and au, verb endings, the perfect, negatives, accents, and some set phrases',
  proof: function (text, idx, h) {
    /* what the word list knows, worked out once */
    var P = idx.pf || (idx.pf = (function () {
      var o = { G: {}, NP: {}, SG: {}, A: {}, F: {}, NV: {}, EX: {}, BR: {}, PP: {}, INF: {} };
      /* one spelling, two genders and two meanings (le poste, la poste): nothing is said about these */
      var TWO = /^(poste|tour|crème|livre|mode|voile|manche|mémoire|physique|vase|critique|somme|moule|page|poêle|garde|guide|aide|mort|place|politique|radio|rose|merci|cartouche|trompette|enfant|élève|collègue|prof|artiste|touriste|journaliste|dentiste|secrétaire|partenaire|malade|camarade|propriétaire|locataire|gosse|marche|finale|parallèle|chose|office|foudre|œuvre|après-midi|gens|amour|couple|espace|pub|un|une|jeune|adulte|bénévole|professeur|juge|chef|ministre|maire|auteur|docteur|médecin|collaborateur|chèvre|tout|pas|plus|bien|mal)$/;
      var FUN = 'a à ai as au aux avec ça car ce cela ces cet cette chez combien comme comment d dans de des deux donc du elle elles en entre et eux hier ici il ils j je jamais l la là le les leur leurs lui m ma mais me mes mon n ne ni nos notre nous on où ou par pas pendant personne peu plus pour pourquoi puis qu quand que quel quelle quelles quels qui quoi rien s sa sans se ses si son sont sous sur t ta te tes toi ton très trop tu un une vers voici voilà vos votre vous y déjà là-bas après'.split(' ');
      function ex(w) { if (w) { w = w.toLowerCase(); o.EX[w] = 1; var b = h.bare(w); (o.BR[b] = o.BR[b] || {})[w] = 1; } }
      FUN.forEach(ex);
      idx.list.forEach(function (e) {
        var w = e.word; if (!w) return; var x = String(e.x).toLowerCase().replace(/’/g, "'").replace(/^(le |la |un |une |l')/, '');
        String(e.x).toLowerCase().split(/[\s'’]+/).forEach(ex); [w.pl, w.fem, w.mpl, w.fpl].forEach(function (z) { if (typeof z === 'string') z.split(/[\s'’]+/).forEach(ex); });
        if (w.pos !== 'v') o.NV[x] = 1;
        if (w.pos === 'n' && w.g) {
          if (!TWO.test(x)) o.G[x] = o.G[x] && o.G[x] !== w.g ? 'x' : w.g;
          if (w.pl && w.pl !== x) { o.NP[w.pl.toLowerCase()] = TWO.test(x) ? 'x' : w.g; o.SG[x] = w.pl; } else if (!w.pl || w.pl === x) o.SG[x] = '';
        }
        if (w.pos === 'adj' && w.fem) { var mpl = w.mpl || x + 's', fpl = w.fpl || w.fem + 's';
          if (x.length > 1) [[x, 'm', 's'], [w.fem, 'f', 's'], [mpl, 'm', 'p'], [fpl, 'f', 'p']].forEach(function (z) { var k = z[0].toLowerCase(); o.NV[k] = 1; (o.A[k] = o.A[k] || { b: x, f: w.fem, t: {} }).t[z[1] + z[2]] = 1; }); }
      });
      /* words of a first course that the list does not have */
      'bicyclette limonade poire tomate carotte confiture armoire jupe écharpe lettre cousine voisine addition fourchette cuillère'.split(' ').forEach(function (z) { more(z, 'f'); }); 'jambon croissant petit-déjeuner balcon supermarché cahier crayon'.split(' ').forEach(function (z) { more(z, 'm'); });
      function more(z, g) { ex(z); ex(z + 's'); if (!o.G[z]) { o.G[z] = g; o.NV[z] = 1; o.SG[z] = z + 's'; o.NP[z + 's'] = g; } }
      idx.list.forEach(function (e) {
        var v = e.verb; if (!v || !v.f) return; var f = v.f; ex(v.inf || e.x); ex(f.pp); ex(f.ppr); o.INF[String(f.inf || v.v).replace(/^s(e |')/, '')] = 1;
        if (f.pp) { (o.PP[f.pp] = o.PP[f.pp] || []).push({ v: v, e: '' }); ['e', 's', 'es'].forEach(function (z) { if (z === 's' && /s$/.test(f.pp) || /û$/.test(f.pp)) return; ex(f.pp + z); (o.PP[f.pp + z] = o.PP[f.pp + z] || []).push({ v: v, e: z }); }); }
        ['pres', 'imp', 'fut', 'cond', 'subj', 'imper'].forEach(function (t) { var q = f[t]; if (!q) return; Object.keys(q).forEach(function (p) { var w = q[p]; if (!w) return; ex(w); (o.F[w] = o.F[w] || []).push({ v: v.v, t: t, p: p, pp: f.pp }); }); });
      });
      'bel nouvel vieil fol mol'.split(' ').forEach(function (w) { ex(w); o.A[w] = { b: w, f: '', t: { ms: 1 } }; });
      return o;
    })());
    var T = String(text).replace(/[’ʼ`]/g, "'"), out = [], ws = h.words(T).map(function (w) { w.l = w.w.toLowerCase(); return w; }), G = P.G, A = P.A;
    function flag(a, b, msg) { if (out.some(function (o) { return o.start < b && a < o.end; })) return; out.push({ start: a, end: b, msg: msg }); }
    function gap(i) { return ws[i + 1] ? T.slice(ws[i].end, ws[i + 1].start) : null; }
    function near(i) { var g = gap(i); return g === ' ' || g === "'"; }
    function first(i) { return i === 0 || /[.!?:;«"“\n]\s*$|(^|[.!?]\s*)(oui|non|bon|alors|salut|bonjour),\s*$/i.test(T.slice(0, ws[i].start)); }
    function cap(w) { return /^\p{Lu}/u.test(w.w); }
    var HM = /^h(abi|eure|omme|ôte|ôp|isto|iver|erb|ume|uma|uil|ier$|onn|oriz|orlo|oroscope|ésit|uître|élicopt|éritag|émis)/, V0 = /^([aeiouéèêëàâîïôûœ]|y(?=$))/;
    function vowel(w) { w = w.toLowerCase(); return HM.test(w) || V0.test(w) && !/^(oui|onze|onzième|ouistiti|un$|uns|ya|yo|unième|huit)/.test(w); }
    var VL = '\\p{L}\\p{M}', DET = { le: 'm', un: 'm', ce: 'm', du: 'm', au: 'm', cet: 'm', mon: 'm', ton: 'm', son: 'm', la: 'f', une: 'f', ma: 'f', ta: 'f', sa: 'f', cette: 'f' }, PLD = /^(les|des|mes|tes|ses|nos|vos|leurs|ces|aux|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|plusieurs|quelques)$/, NUM = /^(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent)$/;
    var SUBJ = { je: 'je', j: 'je', tu: 'tu', il: 'il', elle: 'il', on: 'il', nous: 'nous', vous: 'vous', ils: 'ils', elles: 'ils' };
    var OBJ = /^(ne|n|me|m|te|t|se|s|le|la|les|l|lui|leur|y|en|nous|vous)$/, SOBJ = /^(je|tu|il|elle|on|nous|vous|ils|elles|ne|n|me|te|m|t|se|qui|y|lui|leur|pour|de|sans|à|a|peux|peut|veux|veut|vais|va|faut|dois|doit|en|voilà|voici)$/;
    function isSubjAt(i) { var l = ws[i].l; if (l !== 'nous' && l !== 'vous' && l !== 'elle' && l !== 'elles') return true; if (first(i)) return true; var p = ws[i - 1].l;
      /* after a time word and a comma: Hier, nous avons */
      if (/^\s*,\s*$/.test(T.slice(ws[i - 1].end, ws[i].start)) && /^(hier|demain|hui|maintenant|ensuite|puis|après|enfin|alors|soir|matin|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|midi)$/.test(p) && (i === 1 || first(i - 1) || /^(ce|le|demain|hier)$/.test(ws[i - 2].l))) return true; if (l === 'elle' || l === 'elles') return !/^(avec|chez|pour|de|d|à|sans|et|ou|par|sur|vers|entre|contre|devant|derrière|après|avant)$/.test(p); return /^(et|mais|quand|si|où|est-ce)$/.test(p) && (p !== 'et' || T.slice(ws[i - 1].end, ws[i].start) === ' '); }
    function fin(w) { return P.F[w] || []; }
    function onlyVerb(w) { return !P.NV[w] && !G[w] && !A[w] && !P.NP[w]; }
    function sent(i) { var a = T.slice(0, ws[i].start), b = T.slice(ws[i].end), s = Math.max(a.lastIndexOf('.'), a.lastIndexOf('!'), a.lastIndexOf('?'), a.lastIndexOf(':'), a.lastIndexOf(';'), a.lastIndexOf('\n')), m = /[.!?:;\n]/.exec(b); return T.slice(s + 1, ws[i].end + (m ? m.index : b.length)); }
    function noun(w) { return G[w] || P.NP[w]; }
    var PRE = /^(petit|grand|bon|beau|bel|vieux|vieil|nouveau|nouvel|jeune|joli|gros|mauvais|premier|dernier|belle|petite|grande|bonne|vieille|nouvelle|jolie|grosse|mauvaise|première|dernière)$/;
    var POST = /^(bleu|bleue|bleus|bleues|rouge|rouges|vert|verte|verts|vertes|noir|noire|noirs|noires|blanc|blanche|blancs|blanches|jaune|jaunes|gris|grise|français|française|anglais|anglaise|italien|italienne|espagnol|espagnole|allemand|allemande|irlandais|irlandaise|américain|américaine|intéressant|intéressante|fatigué|fatiguée|content|contente)$/;
    var NOTADJ = /^(tout|toute|tous|toutes|fort|haut|bas|droit|même|demi|demie|nu|faux|net|court|plein|clair|premier|dernier|prochain|bon|mauvais|seul|seule|seuls|seules|beau|dur|soudain|autre|certain|divers|passé|courant|compris|sauf|cher|quelque|chaque|sûr)$/;
    var JOB = /^(infirmier|infirmière|vendeur|vendeuse|étudiant|étudiante|serveur|serveuse|boulanger|boulangère|horloger|horlogère|acteur|actrice|chanteur|chanteuse|avocat|avocate|cuisinier|cuisinière|assistant|assistante|directeur|directrice|pharmacien|pharmacienne|coiffeur|coiffeuse|employé|employée)$/, JOBF = {}; 'infirmière vendeuse étudiante serveuse boulangère horlogère actrice chanteuse avocate cuisinière assistante directrice pharmacienne coiffeuse employée'.split(' ').forEach(function (z) { JOBF[z] = 1; });
    var NOTP = /^(tout|toute|tous|toutes|fort|haut|bas|droit|même|demi|demie|net|court|plein|clair|soudain|certain|divers|compris|sauf|chaque|quelque)$/;
    ws.forEach(function (w, i) {
      var l = w.l, nx = ws[i + 1], nl = nx && nx.l, pv = ws[i - 1], pl = pv && pv.l, sp = near(i), n2 = ws[i + 2], nn = sp && near(i + 1) && n2 ? n2.l : '';
      var gd = DET[l], touch = sp && gap(i) === ' ';
      /* ---- the article and the noun ---- */
      if (gd && touch) {
        var g = G[nl]; if (/^(le|la)$/.test(l) && pv && near(i - 1) && (SOBJ.test(pl) && fin(nl).length || /^(je|tu|il|elle|on|nous|vous|ils|elles|ne|n|me|te|qui)$/.test(pl))) g = '';
        if (/^(ce)$/.test(l) && fin(nl).length) g = '';
        if (pl && /^(que|n|ne)$/.test(pl) && fin(nl).length) g = '';
        if (/^(le|la)$/.test(l) && pv && near(i - 1) && cap(pv) && !first(i - 1) && fin(nl).length) g = '';
        if (g === 'f' && gd === 'm' && !(/^(mon|ton|son)$/.test(l) && vowel(nl)) && !(cap(nx) && !cap(w))) flag(w.start, nx.end, l === 'cet' ? 'Before a feminine word: cette.' : l === 'au' ? nx.w + ' is feminine: look again at au.' : 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.');
        if (g === 'm' && gd === 'f' && !(cap(nx) && !cap(w))) flag(w.start, nx.end, 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.');
        if (/^(ma|ta|sa)$/.test(l) && vowel(nl) && (noun(nl) || A[nl])) flag(w.start, nx.end, 'Before a vowel sound: ' + { ma: 'mon', ta: 'ton', sa: 'son' }[l] + '.');
        if (l === 'ce' && vowel(nl) && G[nl] && !fin(nl).length && G[nl] !== 'f') flag(w.start, nx.end, 'Before a vowel sound ce becomes cet.');
        if (l === 'ce' && /^(après-midi|endroit|hôtel|homme|arbre|été|hiver|appartement|ami|exercice|enfant)$/.test(nl)) flag(w.start, nx.end, 'Before a vowel sound ce becomes cet.');
        if (l === 'cet' && !vowel(nl) && (noun(nl) || A[nl] || P.EX[nl])) flag(w.start, nx.end, 'cet stands only before a vowel sound.');
        if (/^(au|du)$/.test(l) && vowel(nl) && G[nl] && !/^(huit|onze)/.test(nl)) flag(w.start, nx.end, 'Before a vowel sound: ' + (l === 'au' ? 'à l’' : 'de l’') + '.');
        if (/^(un|une|le|la|mon|ma|ce|cette|ton|ta|son|sa|au|du)$/.test(l) && P.NP[nl] && !P.SG.hasOwnProperty(nl) && !fin(nl).length && !A[nl] && !/^(un|une)$/.test(l + '')) flag(w.start, nx.end, w.w + ' goes with one thing; ' + nx.w + ' is more than one.');
        else if (/^(un|une)$/.test(l) && P.NP[nl] && !P.SG.hasOwnProperty(nl) && !A[nl] && !fin(nl).length) flag(w.start, nx.end, w.w + ' goes with one thing; ' + nx.w + ' is more than one.');
      }
      if (/^(quel|quelle)$/.test(l) && touch && G[nl] && G[nl] !== 'x' && (G[nl] === 'f') !== (l === 'quelle')) flag(w.start, nx.end, 'Is ' + nx.w + ' masculine or feminine? Look again at ' + w.w + '.');
      /* des, mes, deux + a word without its s */
      if (PLD.test(l) && touch && P.SG[nl] && !P.NP[nl] && !A[nl] && l !== 'les' && l !== 'aux' && !(nn === 'et' && !NUM.test(l)) && !/^(puissance|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|tiers|quart|mille|cent|euro|heure|pour|maman|papa|personne|minuit|midi)$/.test(nl)) flag(w.start, nx.end, 'More than one: ' + P.SG[nl] + '.');
      if (NUM.test(l) && touch && /^(heure|euro|minute|personne|an|mois|jour|semaine)$/.test(nl) && nl !== 'mois') flag(w.start, nx.end, 'More than one: ' + nl + 's.');
      if (/^(les|aux)$/.test(l) && touch && P.SG[nl] && !P.NP[nl] && !A[nl] && !fin(nl).length && !(pv && near(i - 1) && SOBJ.test(pl) && l === 'les') && !/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/.test(nl)) flag(w.start, nx.end, 'More than one: ' + P.SG[nl] + '.');
      /* ---- elision ---- */
      if (touch && /^(le|la|je|de|que|ne|me|te|se|jusque|parce)$/.test(l) && vowel(nx.w) && !(/^(le|la)$/.test(l) && /^(une|un|uns|haut)$/.test(nl)) && !(/^(de|que|le)$/.test(l) && /^(un|onze|oui|huit)$/.test(nl) && l !== 'que') && !(l === 'le' && /^(un)$/.test(nl)) && !(/^(le|la|je|en)$/.test(l) && pv && T.slice(pv.end, w.start) === '-') && !(/^(le|la)$/.test(l) && pv && /-/.test(T.slice(pv.end, w.start))) && !/^.{1,2}$/.test(cap(nx) && nx.w === nx.w.toUpperCase() ? nx.w : 'xxx')) flag(w.start, nx.end, 'Does ' + w.w + ' keep its vowel before ' + nx.w + '?');
      if (touch && l === 'si' && /^ils?$/.test(nl)) flag(w.start, nx.end, 'si and il join: s’' + nl + '.');
      if (/^(l|d|qu)$/.test(l) && near(i) && gap(i) === "'" && /^[bcdfgjklmnpqrstvwxz]/.test(nl) && !(pl && /^aujourd/.test(pl))) flag(w.start, nx.end, 'No apostrophe before ' + nx.w + '.');
      /* ---- à le, de le ---- */
      if (touch && /^(de|à)$/.test(l) && /^(le|les)$/.test(nl) && n2 && gap(i + 1) === ' ' && !P.INF[n2.l] && (noun(n2.l) || A[n2.l] || NUM.test(n2.l))) flag(w.start, nx.end, w.w + ' ' + nx.w + ' joins into one word. Look again.');
      /* ---- the verb after its subject ---- */
      var per = SUBJ[l], j = i + 1; while (per && j < ws.length - 1 && j < i + 4 && OBJ.test(ws[j].l) && !(/^(a|as)$/.test(ws[j].l))) j++;
      var vb = per && ws[j]; if (vb && !/^[ ']$/.test(T.slice(ws[j - 1].end, vb.start))) vb = null;
      if (vb && isSubjAt(i) && !(pv && /-$/.test(T.slice(0, w.start)))) {
        var all = fin(vb.l).filter(function (r) { return r.t !== 'imper'; });
        var qui = pv && /^(qui|et|ou|comme|que)$/.test(pl) && /^(nous|vous)$/.test(l) && pl !== 'et' && pl !== 'que';
        if (all.length && !qui && !all.some(function (r) { return r.p === per; }) && !(l === 'elle' && pl === 'et') && !(/^(il|elle|on)$/.test(l) && pv && /[-]$/.test(T.slice(0, w.start)))) flag(w.start, vb.end, 'Does ' + vb.w + ' go with ' + w.w + (l === 'j' ? 'e' : '') + '?');
        else if (/^(je|tu|ils|j|il|on|nous|vous)$/.test(l) && P.INF[vb.l] && !all.length && !(/^(nous|vous)$/.test(l) && !first(i)) && !/^(nous|vous)$/.test(ws[j - 1].l === l ? '' : 'x')) flag(w.start, vb.end, 'After ' + w.w + ' the verb needs its own ending.');
        if (/^(il|on|tu|elle)$/.test(l) && vb === nx && nl === 'à') flag(w.start, nx.end, 'The verb avoir has no accent here: a, as.');
        /* the perfect */
        var k = j, ax = vb.l; var AVOIR = /^(ai|as|a|avons|avez|ont)$/, ETRE = /^(suis|es|est|sommes|êtes|sont)$/;
        var q = k + 1, adv = /^(pas|déjà|jamais|bien|toujours|encore|beaucoup|rien|aussi|souvent|plus|tous|toutes|vraiment|très|si|trop|assez|tellement|plutôt)$/; while (ws[q] && near(q - 1) && adv.test(ws[q].l)) q++;
        var pw = ws[q] && T.slice(ws[q - 1].end, ws[q].start) === ' ' ? ws[q].l : '', self = ws.slice(i + 1, k).some(function (z) { return /^(me|m|te|t|se|s)$/.test(z.l); }) || /^(nous|vous)$/.test(l) && ws.slice(i + 1, k).some(function (z) { return z.l === l; }), objb = ws.slice(i + 1, k).some(function (z) { return /^(le|la|les|l|me|m|te|t|se|s|en|nous|vous)$/.test(z.l); });
        if (pw && AVOIR.test(ax)) {
          var pp = P.PP[pw], MOVE = /^(aller|venir|arriver|partir|rester|tomber|naître|mourir|devenir|revenir|rentrer|retourner)$/;
          if (pp && /^(allé|venu|arrivé|parti|resté|tombé|né|mort|devenu|revenu)/.test(pw) && pp.some(function (r) { return MOVE.test(r.v.v) && r.v.aux === 'e'; })) flag(vb.start, ws[q].end, 'This verb makes its perfect with être.');
          else if (self && pp && /^(m|t|s)$/.test(ws[k - 1].l) && !(ws[q + 1] && /^(que|qu)$/.test(ws[q + 1].l)) && pp.some(function (r) { return /^(lever|coucher|réveiller|habiller|laver|promener|amuser|reposer|asseoir|appeler|dépêcher)$/.test(String(r.v.v).replace(/^s(e |')/, '')); }) && /^(levé|couché|réveillé|habillé|promené|amusé|reposé|assis|dépêché|lavé)/.test(pw) && (ws[k - 1].l !== 't' && ws[k - 1].l !== 'm' || per === 'tu' && ws[k - 1].l === 't' || per === 'je' && ws[k - 1].l === 'm')) flag(vb.start, ws[q].end, 'With me, te, se the perfect takes être.');
          else if (P.INF[pw] && !P.NV[pw] && pw !== 'avoir') flag(vb.start, ws[q].end, 'After ' + vb.w + ' comes the past participle, not the infinitive.');
          else if (!pp && onlyVerb(pw) && fin(pw).some(function (r) { return r.t === 'pres' && /^(je|il)$/.test(r.p) && /é$/.test(r.pp || ''); }) && pw !== 'être') flag(vb.start, ws[q].end, 'After ' + vb.w + ' comes the past participle: ' + fin(pw)[0].pp + '.');
          else if (pp && !objb && pp.every(function (r) { return r.e; }) && /e?s?$/.test(pw) && !/\b(qu|que|quelle|quelles|quels|combien)\b/i.test(sent(i).slice(0, Math.max(0, w.start))) && !(pv && /^(que|qu|où|dont)$/.test(pl)) && !P.NV[pw] && !P.NP[pw]) flag(vb.start, ws[q].end, 'With avoir and nothing before it, the participle takes no ending.');
        }
        if (pw && ETRE.test(ax) && !self) {
          if (P.INF[pw] && !P.NV[pw] && /(er|ir|re)$/.test(pw)) flag(vb.start, ws[q].end, 'être and an infinitive do not go together. Look at the tense.');
          else if (onlyVerb(pw) && !P.PP[pw] && fin(pw).some(function (r) { return r.t === 'pres' && r.p === per; }) && q === k + 1) flag(vb.start, ws[q].end, 'French has one verb here: ' + pw + ', without être.');
          else if (/^(travaillé|habité|dormi|parlé|joué|voyagé|nagé|dansé|marché|eu|été|cuisiné|mangé|bu|acheté|regardé|écouté|visité)$/.test(pw) && (/^(je|tu|nous|vous)$/.test(l) || /^(travaillé|habité|dormi|parlé|joué|voyagé|nagé|dansé|marché|eu|été|cuisiné)$/.test(pw) || ws[q + 1] && /^(un|une|le|la|les|des|du|mon|ma)$/.test(ws[q + 1].l))) flag(vb.start, ws[q].end, 'This verb makes its perfect with avoir.');
          else {
            var need = { elle: 'fs', ils: 'mp', elles: 'fp', il: 'ms' }[l], ppE = P.PP[pw] && /^(allé|venu|arrivé|parti|resté|tombé|né|mort|devenu|revenu|rentré|sorti|descendu|monté|entré|retourné)e?s?$/.test(pw);
            if (need && ppE) { var end = pw.replace(/^.*?(é|u|i|t)(e?s?)$/, '$2'), nd = { fs: 'e', mp: 's', fp: 'es', ms: '' }[need]; if (end !== nd) flag(w.start, ws[q].end, 'With être the participle agrees with ' + w.w + '.'); }
            else if (need && A[pw] && !A[pw].t[need] && !NOTP.test(pw) && !(ws[q + 1] && near(q) && (/^(marché|heure|heures)$/.test(ws[q + 1].l) || noun(ws[q + 1].l) && need === 'ms'))) flag(w.start, ws[q].end, 'Does ' + pw + ' agree with ' + w.w + '?');
          }
          if (self === false && /^(médecin|professeure?|étudiante?|infirmi(er|ère)|assistante?|serveu(r|se)|vendeu(r|se)|horlog(er|ère)|ingénieure?|avocate?|journaliste|secrétaire|cuisini(er|ère)|boulang(er|ère)|architecte|dentiste|retraitée?|acteur|actrice|chanteu(r|se)|profe?s?)$/.test(ws[q + 1] ? ws[q + 1].l : '') && /^une?$/.test(pw) && /^\s*([.,!?;]|$|et |à |dans |en |chez |ici)/.test(T.slice(ws[q + 1].end))) flag(ws[q].start, ws[q + 1].end, 'No un or une before a job after être.');
        }
        if (ETRE.test(ax) && self && pw && /^(il|elle|ils|elles)$/.test(l) && /^(levé|couché|réveillé|habillé|promené|amusé|reposé|dépêché|retrouvé|rencontré|assis|perdu|inscrit)e?s?$/.test(pw) && !(ws[q + 1] && /^(le|la|les|l|un|une|des|du|mon|son)$/.test(ws[q + 1].l))) { var e7 = /^assis/.test(pw) ? pw.slice(5) : pw.replace(/^.*?(é|u|it)(e?s?)$/, '$2'), n7 = { elle: 'e', ils: /^assis/.test(pw) ? '' : 's', elles: 'es', il: '' }[l]; if (e7 !== n7) flag(w.start, ws[q].end, 'With être the participle agrees with ' + w.w + '.'); }
        if (ETRE.test(ax) && /^(il|elle)$/.test(l) && pw && q === k + 1 && JOB.test(pw)) { var jf = !!JOBF[pw]; if (jf !== (l === 'elle')) flag(w.start, ws[q].end, 'Does ' + pw + ' agree with ' + w.w + '?'); }
        if (ETRE.test(ax) && /^(faim|soif|sommeil|peur|raison|tort|besoin|envie)$/.test(pw)) flag(w.start, ws[q].end, 'French says avoir here: j’ai ' + pw + '.');
        if (ETRE.test(ax) && l === 'je' && /^(froid|chaud)$/.test(pw)) flag(w.start, ws[q].end, 'For how you feel: j’ai ' + pw + '.');
        if (ETRE.test(ax) && !self && /^\s*(\d+|(une?|et|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|quatre-vingts?|cent)(?:[ -](?:et[ -])?(?:une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingts?|dix-[a-z]+))*)\s+ans\b/.test(T.slice(vb.end))) flag(w.start, vb.end, 'Age takes avoir: j’ai … ans.');
        if (/^(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(l) && nl === 'pas' && n2 && near(i + 1) && fin(n2.l).length && onlyVerb(n2.l)) flag(w.start, n2.end, 'ne stands before the verb and pas after it.');
        /* no pas */
        var neg = ws.slice(i + 1, k).filter(function (z) { return /^(ne|n)$/.test(z.l); })[0];
        if (neg && fin(ax).length && !/(^|[^\p{L}])(pas|plus|jamais|rien|personne|que|qu|aucune?|ni|guère|nulle|nullement|point)(?![\p{L}])/iu.test(sent(i)) && !/^(sais|sait|saurait|saurais|cesse|ose|peut|peux|importe)$/.test(ax)) flag(neg.start, vb.end, 'ne needs pas (or plus, jamais, rien) after the verb.');
        if (neg && nx === neg && ws[i + 2] && ws[i + 2].l === 'pas' && ws[i + 3] && fin(ws[i + 3].l).length && !P.INF[ws[i + 3].l]) flag(neg.start, ws[i + 3].end, 'ne stands before the verb and pas after it.');
      }
      /* habites-tu, parle-il */
      var hy = /^([^-]+)-(?:t-)?(tu|il|elle|on|ils|elles|je)$/.exec(l); if (hy && l !== 'est-ce') { var hf = fin(hy[1]).filter(function (r) { return r.t !== 'imper'; }); if (hf.length && !hf.some(function (r) { return r.p === SUBJ[hy[2]]; })) flag(w.start, w.end, 'Does ' + hy[1] + ' go with ' + hy[2] + '?'); if (pl === 'que' && i > 1 && ws[i - 2].l === 'est-ce') flag(ws[i - 2].start, w.end, 'After est-ce que the order stays: ' + hy[2] + ' ' + hy[1] + '.'); }
      if (l === 'est-ce' && touch && /^(tu|il|elle|vous|nous|on|ils|elles|je)$/.test(nl) && (first(i) || /^(où|quand|comment|pourquoi|combien)$/.test(pl))) flag(w.start, nx.end, 'est-ce que, with que.');
      /* a noun as the subject: Les enfants est, Mes parents habite, Ma sœur habitent */
      if (nn && touch && gap(i + 1) === ' ' && (first(i) || /^(et|mais|parce|que|quand|si)$/.test(pl) && pl !== 'et' && pl !== 'que') && fin(nn).length && (onlyVerb(nn) || /^(est|sont|a|ont|va|vont|suis|ai|as|es)$/.test(nn) || ws[i + 3] && gap(i + 2) === ' ' && /^(dans|à|au|aux|avec|en|sur|chez|ensemble|souvent|bien|beaucoup|tous|ici|là)$/.test(ws[i + 3].l)) && noun(nl) && !P.PP[nn]) {   /* Les enfants joue dans: joue is the verb here */
        var ps = fin(nn).filter(function (r) { return r.t !== 'imper'; }).map(function (r) { return r.p; }), many = /^(les|mes|tes|ses|nos|vos|leurs|ces)$/.test(l) && P.NP[nl], one = (gd || /^(notre|votre|leur)$/.test(l)) && G[nl] && l !== 'du' && l !== 'au';
        var after = ws[i + 3] ? ws[i + 3].l : '';
        if (ps.length && many && ps.indexOf('ils') < 0 && !SUBJ[after]) flag(w.start, n2.end, 'Does ' + nn + ' go with ' + w.w + ' ' + nl + '?');
        if (ps.length && one && ps.indexOf('il') < 0 && !SUBJ[after] && !/^(gens|plupart|moitié|reste|majorité)$/.test(nl)) flag(w.start, n2.end, 'Does ' + nn + ' go with ' + w.w + ' ' + nl + '?');
      }
      /* Paul et Marie habite */
      if (first(i) && cap(w) && !P.EX[l] && sp && nl === 'et' && n2 && cap(n2) && ws[i + 3] && near(i + 2) && fin(ws[i + 3].l).length && onlyVerb(ws[i + 3].l) | /^(est|a|va)$/.test(ws[i + 3].l) && ws[i + 3].l !== 'ont') { var pz = fin(ws[i + 3].l).map(function (r) { return r.p; }); if (pz.indexOf('ils') < 0) flag(w.start, ws[i + 3].end, 'Two people: does ' + ws[i + 3].w + ' go with them?'); }
      if (first(i) && cap(w) && !P.EX[l] && sp && gap(i) === ' ' && fin(nl).length && (onlyVerb(nl) || /^(sont|ont|vont|suis|ai)$/.test(nl)) && !P.PP[nl] && !SUBJ[nn] && fin(nl).every(function (r) { return r.p !== 'il' && r.t !== 'imper'; }) && i + 2 < ws.length && !/[-]/.test(w.w)) flag(w.start, nx.end, 'Does ' + nx.w + ' go with ' + w.w + '?');
      /* ---- adjectives ---- */
      if (gd && touch && gap(i + 1) === ' ' && nn && PRE.test(nl) && A[nl] && G[nn] && G[nn] !== 'x' && !(A[nn] && !G[nn])) {
        var gg = G[nn], lv = /^(mon|ton|son)$/.test(l) && vowel(nl); if (gg === 'm' && !A[nl].t.ms || gg === 'f' && !A[nl].t.fs) { if (!(gd !== gg && 0)) flag(w.start, n2.end, 'Is ' + nn + ' masculine or feminine? Look again at ' + nl + '.'); }
        else if (gd !== gg && !lv) flag(w.start, n2.end, 'Is ' + nn + ' masculine or feminine? Look again at ' + w.w + '.');
        if (/^(beau|nouveau|vieux)$/.test(nl) && gg === 'm' && vowel(nn)) flag(nx.start, n2.end, 'Before a vowel sound: ' + { beau: 'bel', nouveau: 'nouvel', vieux: 'vieil' }[nl] + '.');
      }
      if ((gd || PLD.test(l)) && touch && gap(i + 1) === ' ' && nn && POST.test(nl) && (noun(nn)) && !A[nn] && !/^(ciel|pomme|olive|marine|nuit|roi|citron|clair|foncé|vers|est|son|car|pas|plus|bien|sur|dans|pour)$/.test(nn) && !(noun(nl) && fin(nn).length)) flag(nx.start, n2.end, nl + ' comes after the noun.');
      if ((gd || PLD.test(l) || /^(de|d|l|notre|votre|leur|chaque|quelle|quel)$/.test(l)) && sp && nn && gap(i + 1) === ' ' && noun(nl) && noun(nl) !== 'x' && A[nn] && !NOTADJ.test(nn) && !(fin(nn).length && !/^(noir|bleu|rouge)/.test(nn)) && !/^(format|angle|public|clair|foncé|marine)$/.test(ws[i + 3] ? ws[i + 3].l : '') && !(/^(de|d|l)$/.test(l) && !G[nl]) && !(PLD.test(l) && !P.NP[nl])) {
        var plu = !!P.NP[nl] && !(G[nl] && !PLD.test(l)), g3 = plu ? (G[nl] && G[nl] !== P.NP[nl] ? "" : P.NP[nl]) : G[nl], key = g3 + (plu ? 'p' : 's');
        if (g3 && g3 !== 'x' && !(nl === 'air' && /^(l)$/.test(l)) && !(gd && gd !== g3) && !A[nn].t[key] && !(l === 'de' || l === 'd') && !(noun(nn) && /^(jeune|adulte|riche|pauvre|malade|voisin|ami|français|anglais)/.test(nn) === false && 0)) flag(nx.start, n2.end, 'Does ' + nn + ' agree with ' + nl + '?');
      }
      /* La fille est petit */
      if ((gd || /^(les|mes|tes|ses|nos|vos|ces|notre|votre|leurs?)$/.test(l)) && touch && noun(nl) && noun(nl) !== 'x' && nn && /^(est|était|sont|étaient)$/.test(nn) && gap(i + 1) === ' ' && (first(i) || /^(mais|et|que|parce|quand|si|d|car)$/.test(pl) && !/^(et)$/.test(pl) || gd && /^,\s*$/.test(T.slice(pv ? pv.end : 0, w.start)))) {
        var z = i + 3; while (ws[z] && near(z - 1) && (/^(très|trop|plus|assez|si|peu|aussi|toujours|vraiment|bien|souvent|pas|encore)$/.test(ws[z].l) || ws[z] && ws[z].l === 'un' && ws[z + 1] && ws[z + 1].l === 'peu')) z++;
        var aw = ws[z] && T.slice(ws[z - 1].end, ws[z].start) === ' ' ? ws[z].l : '', pl2 = !gd && !/^(notre|votre|leur)$/.test(l), g4 = pl2 ? (G[nl] && P.NP[nl] && G[nl] !== P.NP[nl] ? "" : P.NP[nl] || G[nl]) : G[nl], ky = g4 + (pl2 ? 'p' : 's');
        if (g4 && g4 !== 'x' && aw && A[aw] && ws[z].w === aw && !NOTP.test(aw) && !A[aw].t[ky] && !(ws[z + 1] && /^(marché|de)$/.test(ws[z + 1].l) && /^(bon)$/.test(aw)) && /^(est|était)$/.test(nn) === !pl2) flag(w.start, ws[z].end, 'Does ' + aw + ' agree with ' + nl + '?');
        else if (g4 && g4 !== 'x' && aw && /^(allé|venu|arrivé|parti|resté|tombé|né|mort|rentré|sorti|fermé|ouvert)e?s?$/.test(aw)) { var e9 = aw.replace(/^.*?(é|u|i|t)(e?s?)$/, '$2'); if (e9 !== { ms: '', fs: 'e', mp: 's', fp: 'es' }[ky]) flag(w.start, ws[z].end, 'Does ' + aw + ' agree with ' + nl + '?'); }
      }
      if (/^(la|ma|ta|sa|cette)$/.test(l) && touch && G[nl] === 'f' && first(i) && /^(est|était)$/.test(nn) && ws[i + 3] && near(i + 2) && JOB.test(ws[i + 3].l) && !JOBF[ws[i + 3].l]) flag(nx.start, ws[i + 3].end, 'Does ' + ws[i + 3].l + ' agree with ' + nl + '?');
      if (A[l] && touch && nl === 'et' && nn && A[nn] && !A[l].t.ms && A[l].t.fs && !A[nn].t.fs && A[nn].t.ms && !NOTP.test(nn) && /^(est|très|suis|es)$/.test(pl)) flag(w.start, n2.end, 'Do the two adjectives agree?');
      if (/^(deuxième|second|troisième|quatrième)$/.test(l) && /^(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)$/.test(nl)) flag(w.start, nx.end, 'Dates: le deux, le trois; only the first is le premier.');
      if (l === 'mieux' && /^(le|la|les)$/.test(pl) && touch && noun(nl) && onlyNoun(nl)) flag(w.start, nx.end, 'Before a noun: meilleur.');
      if (/^(travaille|travailles|parle|parles|chante|chantes|joue|joues|danse|cuisine|dort|dors|écrit)$/.test(l) && touch && /^meilleure?s?$/.test(nl)) flag(w.start, nx.end, 'After a verb: mieux.');
      if (l === 'aussi' && /^(a|ai|as|avons|avez|ont)$/.test(pl) && nl === 'de' && nn && P.NP[nn] && !A[nn]) flag(w.start, nx.end, 'Before a noun: autant de.');
      if (l === 'autant' && touch && A[nl] && !noun(nl)) flag(w.start, nx.end, 'Before an adjective: aussi.');
      if (/^.*[ae]-(il|elle|on)$/.test(l) && fin(l.replace(/-(il|elle|on)$/, '')).length) flag(w.start, w.end, 'Between two vowels: -t-.');
      /* ---- a verb after another ---- */
      if (/^(veux|veut|voulons|voulez|veulent|voudrais|voudrait|peux|peut|pouvons|pouvez|peuvent|dois|doit|devons|devez|doivent|vais|vas|va|allons|allez|vont|faut|aime|aimes|adore|déteste|préfère)$/.test(l) && touch) {
        var y = i + 1; if (/^(pas|plus|bien|aussi|beaucoup)$/.test(ws[y].l) && near(y)) y++; while (ws[y] && y < i + 4 && near(y) && /^(me|m|te|t|se|s|y|lui|leur|la|le|les)$/.test(ws[y].l)) y++;
        var vw = ws[y], clit = y > i + 1 && /^(me|m|te|t|se|s|lui|leur)$/.test(ws[y - 1].l); if (vw && T.slice(ws[y - 1].end, vw.start).length === 1 && !P.INF[vw.l] && (onlyVerb(vw.l) && !/^(le|la|les)$/.test(vw.l) || clit && fin(vw.l).length) && (P.PP[vw.l] || fin(vw.l).length) && !/^(vais|allé|est|sont|a|ont|était|étaient|es|suis|ai|as|va)$/.test(vw.l) && !(/^(va|vas|allez|allons|aime|adore|déteste)$/.test(l) && first(i)) && !(/^(vais|vas|va|allons|allez|vont)$/.test(l) && pl && /^(y|en)$/.test(pl))) flag(w.start, vw.end, 'After ' + w.w + ' comes the infinitive.');
        if (/^(de|à|d)$/.test(nl) && n2 && near(i + 1) && P.INF[n2.l] && !P.NV[n2.l] && (nl === 'à' || l !== 'faut')) flag(w.start, n2.end, 'After ' + w.w + ' the infinitive comes straight away, without ' + nx.w + '.');
      }
      if (/^(pour|sans)$/.test(l) && touch && onlyVerb(nl) && !P.INF[nl] && (P.PP[nl] || fin(nl).length) && !fin(nl).some(function (r) { return r.t === 'imper' && 0; })) flag(w.start, nx.end, 'After ' + w.w + ' comes the infinitive.');
      if (/^(envie|besoin)$/.test(l) && touch && P.INF[nl] && !P.NV[nl]) flag(w.start, nx.end, w.w + ' takes de before the infinitive.');
      if (l === 'besoin' && touch && /^(une?|le|la|les|mon|ma|mes)$/.test(nl)) flag(w.start, nx.end, 'besoin takes de.');
      if (/^(apprends|apprend|apprenons|commence|commences|commençons|continue|aide)$/.test(l) && touch && P.INF[nl] && !P.NV[nl]) flag(w.start, nx.end, w.w + ' takes à before the infinitive.');
      if (/^(essaie|essaye|oublie|oublié|décidé|essayé|arrête|arrêté|finis|fini|refuse)$/.test(l) && touch && P.INF[nl] && !P.NV[nl]) flag(w.start, nx.end, w.w + ' takes de before the infinitive.');
      /* ---- quantity, negatives, articles ---- */
      if (/^(beaucoup|trop|assez|combien|peu)$/.test(l) && touch) {
        if (nl === 'des' && !/(^|[^\p{L}])(que|qu)/u.test(T.slice(nx.end).split(/[.!?]/)[0]) && !(l === 'peu')) flag(w.start, nx.end, w.w + ' takes de, or d’.');
        else if (/^(beaucoup|combien)$/.test(l) && nl === 'du') flag(w.start, nx.end, w.w + ' takes de, or d’.');
        else if ((l === 'beaucoup' ? noun(nl) : P.NP[nl]) && onlyNoun(nl) && !/^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|hier|demain|midi|minuit|tard|temps)$/.test(nl) | (nl === 'temps' && l !== 'peu')) flag(w.start, nx.end, w.w + ' takes de, or d’.');
      }
      if (l === 'pas' && touch && /^(une?|des|du|de)$/.test(nl)) {
        var before = ws.slice(Math.max(0, i - 4), i).map(function (x) { return x.l; }), hasN = before.some(function (x) { return /^(ne|n)$/.test(x); }), v1 = pl;
        var art = nl !== 'de' || (n2 && /^(la|l)$/.test(n2.l)), big = /^(ai|as|a|avons|avez|ont|avais|avait|mange|manges|mangeons|bois|boit|veux|veut|achète|voulons|mangé|acheté|bu|prends)$/.test(v1);
        if (hasN && big && art && n2 && !/^(seul|seule|sou|mot|instant|euro|centime|autre|peu|coup|train)$/.test(nn) && !(nl === 'de' && ws[i + 3] && P.INF[ws[i + 3].l])) flag(w.start, nx.end, 'After pas, un, une, du and des become de.');
      }
      if (/^(aime|aimes|aimons|aimez|aiment|adore|adores|déteste|préfère|mange|manges|mangeons|mangez|mangent|bois|boit|buvons|achète|achètes|visite)$/.test(l) && touch && !(gap(i) !== ' ')) {
        if (noun(nl) && onlyNoun(nl) && !P.INF[nl] && !cap(nx) && !/^(rien|tout|bien|mal|mieux|tard|tôt|midi|demain|hier|personne|autant|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ça|maman|papa|beaucoup|combien|monsieur|madame)$/.test(nl) && !/^(de|d)$/.test(nn) && !(noun(pl) && 0)) flag(w.start, nx.end, 'A noun here needs le, la, les, or du, de la, des.');
        if (/^(aime|aimes|aimons|aimez|aiment|adore|déteste)$/.test(l) && (nl === 'du' || nl === 'de' && nn === 'la') && !/^(pas)$/.test(pl)) flag(w.start, nx.end, 'For what you like in general: le, la, les.');
      }
      if (/^(aime|aimes|aimons|aimez|aiment)$/.test(l) && touch && nl === 'pas' && n2 && (n2.l === 'du' || n2.l === 'de' && ws[i + 3] && /^(la|l)$/.test(ws[i + 3].l)) && near(i + 1)) flag(nx.start, n2.end, 'For what you like or do not like in general: le, la, les.');
      if (/^(aime|aimes|aimons|aimez|aiment)$/.test(l) && touch && nl === 'pas' && n2 && gap(i + 1) === ' ' && noun(n2.l) && onlyNoun(n2.l) && !cap(n2)) flag(nx.start, n2.end, 'A noun here needs le, la, les.');
      if (l === 'très' && touch && nl === 'beaucoup') flag(w.start, nx.end, 'beaucoup stands alone, without très.');
      if (l === 'plus' && touch && pl !== 'en' &&  /^bon(ne)?s?$/.test(nl)) flag(w.start, nx.end, 'The comparison of bon is meilleur.');
      if (/^(parle|parles|parlez|chante|chantes|joue|joues|danse|cuisine|travaille|travailles|vas|vais|va|dors|dort)$/.test(l) && touch && nl === 'bon') flag(w.start, nx.end, 'After a verb: bien, not bon.');
      if (l === 'c' && nl === 'est' && nn && n2.w === nn && A[nn] && !A[nn].t.ms && !NOTADJ.test(nn) && /^\s*([.,!?;]|$)/.test(T.slice(n2.end)) && !noun(nn)) flag(w.start, n2.end, 'After c’est the adjective is masculine.');
      if (/^(fait|faisait)$/.test(l) && pl === 'il' && touch && /^(froide|chaude|belle|bonne|mauvaise)$/.test(nl)) flag(w.start, nx.end, 'With il fait the adjective is masculine.');
      /* ---- an accent that is missing, general ---- */
      if (w.w.length > 2 && !(cap(w) && !first(i)) && !P.EX[l] && !/-/.test(l)) { var br = P.BR[h.bare(l)]; if (br) { var c2 = Object.keys(br).filter(function (z) { return z !== l && acc(z) > acc(l) && !/és?$/.test(z) && z.replace(/î/g, 'i').replace(/û/g, 'u') !== l; }); if (c2.length && !(cap(w) && c2[0].slice(1) === l.slice(1)) && !/^(tache|cote|pale|cure|foret|peche|the|jeune|eut|fut|dut|crut)$/.test(l)) flag(w.start, w.end, 'Look at the accents: ' + c2[0] + '.'); } }
    });
    function acc(z) { return (z.normalize('NFD').match(/[\u0300-\u036f]/g) || []).length; }
    function onlyNoun(w) { return !A[w] && !fin(w).length && !P.PP[w] && !P.INF[w]; }
    function ahead(p) { for (var k = p.indexOf('(?='); k >= 0; k = p.indexOf('(?=', k + 1)) { var d = 0, q = k; for (; q < p.length; q++) { if (p[q] === '(') d++; else if (p[q] === ')' && !--d) break; } if (q === p.length - 1) return true; } return /[ ]$/.test(p); }
    /* ---- set phrases ---- */
    var B = '(?<![' + VL + "-])", E = '(?![' + VL + '])';
    var FC = '(?:France|Irlande|Angleterre|Écosse|Espagne|Italie|Allemagne|Belgique|Suisse|Chine|Inde|Grèce|Suède|Pologne|Turquie|Russie|Australie|Autriche|Norvège|Colombie|Argentine|Algérie|Tunisie|Europe|Afrique|Asie|Amérique|Bretagne|Normandie|Provence)', MC = '(?:Canada|Portugal|Japon|Maroc|Mexique|Brésil|Pérou|Chili|Danemark|Sénégal|Luxembourg|Vietnam)', TN = '(?:Paris|Lyon|Besançon|Londres|Dublin|Cork|Leeds|Nantes|Marseille|Lille|Bordeaux|Toulouse|Strasbourg|Genève|Bruxelles|Dole|Berlin|Madrid|Rome|Barcelone|New York|Rennes|Galway|Belfast|Édimbourg|Manchester|Bristol|Birmingham|Liverpool|Glasgow|Cardiff|Oxford|Cambridge|Newcastle|Sheffield|Nottingham|York|Brighton|Limerick|Waterford|Boston|Chicago|Sydney|Toronto|Dijon|Grenoble|Montpellier)', DAY = '(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)', MON = '(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)';
    [['à ' + FC, 'Feminine countries take en.'], ['(?:en|à) ' + MC, 'Masculine countries take au.'], ['(?:au|dans) ' + FC, 'Feminine countries take en.'], ['(?:en|à|au) (?:États-Unis|Pays-Bas)', 'A plural country takes aux.'], ['(?:en|au) ' + TN, 'Towns take à.'],
      ['(?:sur|en) ' + DAY, 'Days stand without a preposition: ' + 'lundi.'], ['(?:dans|sur) ' + MON, 'Months take en.'], ['en printemps', 'au printemps.'], ['au (?:été|hiver|automne)', 'en été, en automne, en hiver.'], ['dans le matin', 'le matin, without dans.'], ['(?:par|en|sur) pied', 'à pied.'], ['sur le (?:train|bus|métro)', 'dans le train, or en train.'],
      ['jou(?:e|es|ons|ez|ent|er|é) (?:le|la|les|l\') ?(?:piano|guitare|violon|foot|football|tennis|rugby|basket|cartes|échecs)', 'jouer takes du, de la (music) or au, à la, aux (games).'], ['(?:téléphon)(?:e|es|ons|ez|ent|er|é) (?:ma|mon|mes|sa|son|ses|le|la)', 'téléphoner takes à.'], ['écout(?:e|es|ons|ez|ent|er|é) (?:à|au|aux)', 'écouter has no à.'], ['(?:cherch(?:e|es|ons|ez|ent|er|é) pour|regard(?:e|es|ons|ez|ent|er|é) (?:pour|à|au)) (?:le|la|les|un|une|mon|ma|mes)', 'This verb has no preposition before its object.'], ['attend(?:s|ons|ez|ent|re|u)? pour (?:le|la|les|un|une|mon|ma|mes|toi|lui|elle)', 'attendre has no pour.'], ['demand(?:e|es|er|é) pour (?:un|une|le|la|des)', 'demander has no pour.'],
      ['visit(?:e|es|ons|ez|ent|er|é) (?:mon|ma|mes|ton|ta|un|une) (?:ami|amie|amis|amies|mère|père|parents|sœur|frère|grand-mère|grands-parents)', 'For people: rendre visite à, or aller voir.'], ['(?:sais|sait|savez|savons) (?:la|cette|une|ce|un) (?:ville|pays|homme|femme|restaurant|quartier|rue|personne|film)', 'For people and places: connaître.'], ['connai(?:s|t|ssez) (?:que (?:tu|il|elle|on|je|nous|vous|le|la|les)|qu\'(?:il|elle|on)|comment|où|pourquoi|si|quand)', 'For a fact: savoir.'],
      ['(?:vais|vas|va|allons|allez|vont|aller|allée?s?) (?:au|à la|à l\') ?(?:médecin|dentiste|coiffeur|boucher|boulanger|docteur)', 'To a person: chez le.'], ['(?:vais|vas|va|allons|allez|vont|aller|habite|habites|habitons|travaille|suis|sommes|arrive|arrives|jusqu\'|commence|mal) a (?=la |le |l\'|les |\\p{Lu}|\\d|une |cinq|six|sept|huit|neuf|dix|midi|pied|côté)', 'à takes an accent here.'],
      ['ai du (?=[' + VL + ']+(?:er|ir|re)' + E + ')', 'From devoir: dû.'], ['(?:ils|elles) son', 'From être: sont.'], ['(?:il|c\') ?et', 'From être: est.'], ['sa (?:va|fait|coûte|marche|dépend)', 'ça, with a cedilla.'], ['ca', 'ça, with a cedilla.'], ['(?:il|elle|on) ce (?=(?:lève|lave|couche|promène|appelle|trouve|repose|habille|réveille|souvient)(?![' + VL + ']))', 'Before a verb: se.'], ['(?:suis|es|est|sommes|êtes|sont|c\'est|habite|voilà) la(?=\\s*(?:[.!?,;]|$))', 'For the place: là.'], ['suis sur(?=\\s*(?:[.!?,;]|$)| qu)', 'For certain: sûr or sûre.'],
      ['(?:parl|appren|étudi)[' + VL + ']* (?:le )?(?:Français|Anglais|Espagnol|Italien|Allemand|Irlandais|Chinois|Arabe|Russe)', 'Languages take a small letter.'], ['(?<=[a-zé,] )(?:Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche|Janvier|Février|Avril|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre)', 'Days and months take a small letter.'],
      ['(?:Quoi (?:tu|vous|il|elle|on)(?= )|Que (?:tu|vous) (?:fais|faites|veux|voulez|manges|mangez|aimes|aimez|cherches|cherchez|regardes|bois|buvez))', 'In a question: qu’est-ce que.'], ['Quoi (?:est|sont|fais|faites|fait)', 'In a question: que, or qu’est-ce que.'], ['tout le monde (?:sont|ont|vont|font|veulent|aiment|parlent)', 'tout le monde is singular.'], ['(?:en|dans) le (?:Portugal|Canada|Japon|Mexique|Brésil)', 'au.'], ['visit(?:e|é|er|es|ez|ons) (?:' + FC.slice(3), 'A country has its article: la France.'], ['plus (?:grande?|petite?|jeune|vieille|vieux|cher|chère|belle|beau|haute?)s? (?:de|comme) (?:moi|toi|lui|elle|nous|vous|mon|ma)', 'After plus: que.'], ['aussi (?:grande?|petite?|jeune|cher|chère|belle|beau)s? (?:comme|de) ', 'After aussi: que.'],
      ['vous faisez', 'vous faites.'], ['(?:quel|quelle) âge (?:es-tu|êtes-vous|est-il|est-elle|suis-je|es|est|êtes|suis)(?![-\\p{L}])', 'Age takes avoir.'], ["(?<!c')est ce qu(?:e|')(?=[^.!]*\\?)", 'est-ce que, with a hyphen.'], ['y-a-t-il', 'y a-t-il.'], ['y a-il', 'y a-t-il.'], ['(?:Avez|Êtes|Pouvez|Voulez|Allez|Parlez|Habitez|Connaissez) vous(?=[^.!]*\\?)', 'The verb before vous takes a hyphen.'], ['(?:habite|vis) (?:[' + VL + '’\']+ ){1,3}pendant (?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|\\d+) (?:ans?|mois|semaines?)', 'Still true today: depuis.'], ["(?<![ml]')(?:ai|as|a|avons|avez|ont) (?:pas |déjà )?(?:descendu|sorti|rentré) (?=(?:avec|à|au|de|du|chez|hier|tard) )", 'This verb makes its perfect with être.'], ['(?:ai|as|a|avons|avez|ont) (?:pas |déjà )?(?:prendu|faisé|mettu|metté|écrivé|lisé|voyé|boivé|buvé|pouvé|voulé|dormé|ouvré|ouvri|apprendu|comprendu|disé|recevu|offri|vivé|teni|descendé|perdé|vendé|attendé|répondé|choisé|devé|conduisé)', 'Look at the past participle.'], ["(?<!c')(?:est|sont|suis|es|êtes) (?:une?|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|\\d+)(?:[ -](?:et[ -])?[" + VL + '-]+)? ans', 'Age takes avoir.'], ['(?:sais|sait|savez|demande) (?:pas )?ou (?=il|elle|je|tu|on|nous|vous|ils|c\'|est|se|j\')', 'For the place: où.'], ['vous disez', 'vous dites.'], ['(?:sais|sait|savez) \\p{Lu}[' + VL + ']+', 'For people and places: connaître.'], ['(?:donn|téléphon|demand)(?:e|es|ez|ons|ent|é) à (?:lui|elle|moi|toi|eux)', 'The pronoun goes before the verb: lui, me, te, leur.'], ['(?:dis|dit|écris|écrit) à (?:lui|moi|toi|eux)', 'The pronoun goes before the verb: lui, me, te, leur.'], ['le plus (?:de )?mieux', 'le mieux.'], ['il y (?:est|sont) (?=une?|des|deux|trois|beaucoup)', 'There is, there are: il y a.'], ['Il (?:est|sont) (?:une?|des|deux|trois) (?=[' + VL + ']+ (?:dans|sur|ici|à))', 'There is, there are: il y a.'], 
      ['Ou (?:est|sont|es|habites|habitez|habite|vas|allez|va|se trouve)', 'For the place: où.'], ['D\'ou', 'D’où.'], ['(?:ville|maison|pays|rue|village|restaurant|hôtel|quartier|endroit|école) ou (?=(?:je|j\'|tu|il|elle|on|nous|vous|ils))', 'For the place: où.']
    ].forEach(function (r) { if (!r[1]) return; var re = new RegExp(B + r[0] + (ahead(r[0]) ? '' : E), 'gu' + (/^(Ou|Quoi|\(\?:Quoi|Il \(|D')/.test(r[0]) ? '' : /FC|\\p\{Lu\}|[A-ZÉ]\w+/.test(r[0]) ? '' : 'i')), m; while ((m = re.exec(T))) flag(m.index, m.index + m[0].length, r[1]); });
    if (/[^\p{L}](Que|que) (est|sont)(?!\p{L})/u.test(' ' + T)) { var qm = /(Que|que) (est)(?!\p{L})/u.exec(T); if (qm) flag(qm.index, qm.index + qm[0].length, 'Does que keep its vowel before est?'); }
    return out.sort(function (a, b) { return a.start - b.start; });
  } });
/* Checks of a conversation turn (desk/core/core.js asks for the types it does not know): a question, with its mark or a question word first;
 * proof: no mistake the writing check knows. The label then says which one. */
Desk.lang.check = function (c, text) {
  if (c.type === 'question') return { pass: /\?/.test(text) || /^[^\p{L}]*((est-ce|qu|que|quel|quelle|quels|quelles|qui|où|comment|combien|quand|pourquoi|quoi)(?![\p{L}])|\p{L}+-(t-)?(je|tu|il|elle|on|nous|vous|ils|elles)(?![\p{L}]))/iu.test(text), detail: '' };
  if (c.type === 'proof') { var r = Desk.lang.proof ? Desk.lang.proof(String(text)) : [], f = r && r.length ? r[0] : null; c.label = f ? '\u201C' + String(text).slice(f.start, f.end) + '\u201D: ' + f.msg.replace(/[.]$/, '') : 'the right forms'; return { pass: !f, detail: '' }; }
  return { pass: true, detail: '' };
};
/* A verb table prints X (or Y), allé(e), allé(e)(s). A learner types one of them, so each one is right. */
(function (L) {
  function forms(x) {
    x = String(x || ''); if (!/\((or |e\)|s\)|es\))/.test(x)) return [x];
    var m = /^(.*?) \(or (.*)\)([!?.]?)$/.exec(x), base = m ? m[1] + m[3] : x, list = [base], out = [];
    if (m) m[2].split(/, /).forEach(function (y) { list.push((/ /.test(y) || !/ /.test(base) ? y : y + base.slice(base.indexOf(' '))) + (/[!?.]$/.test(y) || / /.test(base) && !/ /.test(y) ? '' : m[3])); });
    list.forEach(function (w) { var ws = [w]; for (;;) { var k = /\((e|s|es)\)/.exec(ws[0]); if (!k) break; ws = ws.map(function (z) { return z.replace(k[0], k[1]); }).concat(ws.map(function (z) { return z.replace(k[0], ''); })); } out = out.concat(ws.filter(function (z) { return !/ss$/.test(z); })); });
    return out;
  }
  /* A dictation line: another spelling with the same sound (Ses clés, Ces clés) is right too. The page sends only the line. */
  function sameSound(it) {
    if ('alts' in it) return []; var c = Desk.currentChapter && Desk.currentChapter(), out = [];
    ((c && c.dictation) || []).forEach(function (d) { (d.lines || []).forEach(function (l) { if (l.x === it.x && l.alts) out = out.concat(l.alts); }); });
    return out;
  }
  /* the letter names of lesson 1.2, as a learner types them (with or without the accent): a name spelt with them is its letters (desk/core/pages.js) */
  L.letterNames = { a: 'A', 'bé': 'B', be: 'B', 'cé': 'C', ce: 'C', 'dé': 'D', de: 'D', e: 'E', effe: 'F', ef: 'F', 'gé': 'G', ge: 'G', hache: 'H', ache: 'H', i: 'I', ji: 'J', gi: 'J', ka: 'K',
    elle: 'L', el: 'L', emme: 'M', em: 'M', enne: 'N', en: 'N', o: 'O', 'pé': 'P', pe: 'P', cu: 'Q', ku: 'Q', erre: 'R', er: 'R', esse: 'S', es: 'S', 'té': 'T', te: 'T', u: 'U', 'vé': 'V', ve: 'V',
    'double vé': 'W', 'double ve': 'W', 'double v': 'W', 'doublevé': 'W', ixe: 'X', iks: 'X', 'i grec': 'Y', 'i grecque': 'Y', igrec: 'Y', 'zède': 'Z', zede: 'Z', zed: 'Z' };
  var g0 = L.grade; L.verbForms = forms;
  if (g0) L.grade = function (given, it) { var fs = forms(it.x).concat(sameSound(it)); return fs.length < 2 ? g0(given, it) : g0(given, Object.assign({}, it, { x: it.x, alts: fs.concat(it.alts || []) })); };
})(Desk.lang);
