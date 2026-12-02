/* DESK Irish proofreader: rules that are safe without understanding the sentence. The same logic as tools/ga/verify.js,
 * over data the desk already has: the nouns of data-rooms.js, the phone app's verbs and words, and ga-text.js.
 * GAProof.make({nouns, verbs, words}) -> function (text) -> [{start, end, msg, id}]. Test: node tools/ga/test-proof.js */
(function (root) {
  'use strict';
  var GA = root.GA || (typeof require === 'function' ? require('../../gaeilge/js/ga-text.js') : null);
  function set(s) { var o = Object.create(null); s.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; }
  var FUNC = set("an na a is agus ach nó nuair má dá mura murar go gur nach nár má ní níor ar ag as le leis do de ó i in sa san sna faoi faoin chuig chun trí tríd roimh thar um idir gan mar cé cad céard conas cathain cá cár cén ba ab arb gurb gurbh narb nárbh níorbh mo ár bhur mé tú thú sé sí sinn muid sibh siad é í iad mise tusa seisean sise eisean ise iadsan muidne sinne sibhse siadsan seo sin siúd eile gach aon dara tríú ceathrú cúigiú séú seachtú ochtú naoú deichiú méid euro Dé dé cibé pé féin anois ansin anseo inné inniu amárach aréir anuraidh arís fós riamh freisin chomh ea sea ná den don ón lena ina inar óna faoina trína dom duit dó di dúinn daoibh dóibh éis tar níl atá bhfuil tá bhí raibh beidh mbeidh bheadh mbeadh thar thall thuas thíos suas síos isteach amach istigh amuigh abhaile mór deara dtí dtús iomaí mhéad mhéid leor lán cúpla dhá trí ceithre cúig seacht ocht naoi deich déag fiche");
  var FEEL = set('ocras tart tuirse áthas brón fearg eagla imní náire uaigneas bród codladh slaghdán');
  var LANG = { gaeilge: 'Gaeilge', ghaeilge: 'Ghaeilge', ngaeilge: 'nGaeilge', béarla: 'Béarla', bhéarla: 'Bhéarla', mbéarla: 'mBéarla', fraincis: 'Fraincis', fhraincis: 'Fhraincis', spáinnis: 'Spáinnis', gearmáinis: 'Gearmáinis', ghearmáinis: 'Ghearmáinis', iodáilis: 'Iodáilis', éire: 'Éire', éirinn: 'Éirinn', éireann: 'Éireann', gaeltacht: 'Gaeltacht', ghaeltacht: 'Ghaeltacht', eanáir: 'Eanáir', feabhra: 'Feabhra', aibreán: 'Aibreán', bealtaine: 'Bealtaine', meitheamh: 'Meitheamh', lúnasa: 'Lúnasa' };
  var DAYS = { luain: 'Luain', 'máirt': 'Máirt', 'céadaoin': 'Céadaoin', haoine: 'hAoine', aoine: 'hAoine', sathairn: 'Sathairn', satharn: 'Sathairn', domhnaigh: 'Domhnaigh', domhnach: 'Domhnaigh', luan: 'Luain' };
  var FALSEV = { téfaidh: 'rachaidh', théfaidh: 'rachaidh', tagfaidh: 'tiocfaidh', deirfidh: 'déarfaidh', abairim: 'deirim', faighfidh: 'gheobhaidh', ithfidh: 'íosfaidh', beirfidh: 'béarfaidh', rachfaidh: 'rachaidh', rachfainn: 'rachainn', tabharfidh: 'tabharfaidh', dulaim: 'téim', bheifidh: 'beidh', bhíeann: 'bíonn' };
  var DEPS = { raibh: 'bhí', bhfuil: 'tá', ndeachaigh: 'chuaigh', ndearna: 'rinne', bhfaca: 'chonaic', bhfuair: 'fuair' };
  var NUM_L = set('dhá trí ceithre cúig'), NUM_E = set('seacht ocht naoi deich');
  var COMP = [['ar', 'feadh'], ['ar', 'fud'], ['ar', 'son'], ['de', 'bharr'], ['de', 'réir'], ['i', 'gcoinne'], ['i', 'lár'], ['i', 'láthair'], ['i', 'measc'], ['i', 'ndiaidh'], ['in', 'aghaidh'], ['le', 'haghaidh'], ['le', 'linn'], ['os', 'cionn'], ['os', 'comhair'], ['tar', 'éis'], ['thar', 'ceann'], ['i', 'rith'], ['go', 'ceann'], ['i', 'gceann'], ['ar', 'chúl'], ['i', 'gcomhair'], ['i', 'dteannta'], ['chun', ''], ['trasna', ''], ['timpeall', '']];
  var NAMES = set('Seán Siobhán Máire Micheál Pádraig Cáit Bríd Tomás Colm Ciarán Cathal Brian Fionnuala Peadar Pól Treasa Gráinne Sinéad Bairbre Diarmaid Donncha Dónall Tadhg Mairéad Méabh Síle Sorcha Fiachra Caitríona');
  var SAY = set('ceapaim sílim creidim measaim deirtear meastar ceaptar creidtear síltear');
  var INDEP = set('tá bhí beidh bheadh bíonn níl is nílim táim táimid bhíomar');
  var DEPOF = { tá: 'go bhfuil', bhí: 'go raibh', beidh: 'go mbeidh', bheadh: 'go mbeadh', bíonn: 'go mbíonn', níl: 'nach bhfuil', is: 'gur', nílim: 'nach bhfuilim', táim: 'go bhfuilim', táimid: 'go bhfuilimid', bhíomar: 'go rabhamar' };
  var PLACES = set('Gaillimh Corcaigh Conamara Ciarraí Cill Baile Béal Dún Tír Port Cúige Contae Dúlainn Corca Daingean Doire Trá Tiobraid Ceatharlach Cluain Dún Gaoth Páras Béarla Gaeilge Fraincis');
  /* English words that are no Irish word: in a text they are almost always the missing one */
  var ENG = set('so but and the with for you your not because very really like then when what who how why where there here this that these those all some good bad just still again also too new old people was were are has have had will would could should can\'t don\'t didn\'t it\'s i\'m he she they them their his her our we us my mine from of by about after before if or than more most much many lot little big small nice great happy sad tired day week month year time today tomorrow yesterday morning evening night house home school work job friend friends family mother father brother sister boy girl woman car bus shop money food water love want need think know see hear say said go going went come came make made take took get got give gave buy bought sell eat drink drank play played read write wrote speak talk watch walk run swim sleep live lived anyway maybe actually well okay ok yes no sorry please thanks hello bye one two three four five six seven eight nine ten first last next every always never sometimes often usually however although which while until since during between under over into out off up down back away other another same different'.replace(/\\'/g, "'"));
  var ENG_OK = set('a an as at do go am is in on me to be i no one time ten ban fear bean mar can sin ore live out back first last off under over us her our he us off');
  var ENGHINT = { so: 'For therefore: mar sin or dá bhrí sin. For so big: chomh.', but: 'But is ach.', and: 'And is agus.', because: 'Because is mar or toisc go.', 'very': 'Very is an-.' };
  var ATTR = set('mór beag nua deas álainn dubh bán donn dearg glas gorm buí óg sean');
  var VOW = /^[aeiouáéíóú]/i, PP = { me: 'mé', tu: 'tú', muid: 'muid', siad: 'siad' };
  function mutable(w) { return (/^[bcdfgmpt]/i.test(w) && w.charAt(1).toLowerCase() !== 'h') || /^s[aeiouáéíóúlnr]/i.test(w); }
  function L(w) { return GA.lenite(w); }
  function E(w) { return GA.eclipse(w, { noVowel: true }); }

  function lexicon(d) {
    var map = Object.create(null), person = Object.create(null);
    function add(form, a) { if (!form || /\s/.test(form)) return; (map[form] = map[form] || []).push(a); }
    var done = Object.create(null);
    (d.nouns || []).forEach(function (r) {
      var w = r[0], g = r[2], gs = r[3], pl = r[4], gp = r[5], fo = { w: w, g: g, gs: gs, pl: pl, gp: gp };
      done[w + g] = 1; add(w, { p: 'n', n: 's', c: 'n', f: fo, full: 1 }); if (gs) add(gs, { p: 'n', n: 's', c: 'g', f: fo, full: 1 }); if (pl) add(pl, { p: 'n', n: 'p', c: 'n', f: fo, full: 1 }); if (gp) add(gp, { p: 'n', n: 'p', c: 'g', f: fo, full: 1 });
      if (+r[8]) person[w] = 1;
    });
    (d.words || []).forEach(function (w) {
      var x = w.ga; if (!x) return;
      if (w.pos === 'n' && !done[x + w.g]) { var fo = { w: x, g: w.g, gs: w.gs, pl: w.pl }; add(x, { p: 'n', n: 's', c: 'n', f: fo }); if (w.gs) add(w.gs, { p: 'n', n: 's', c: 'g', f: fo }); if (w.pl) { add(w.pl, { p: 'n', n: 'p', c: 'n', f: fo }); } }
      else if (w.pos === 'adj') { add(x, { p: 'a' }); add(x + 'a', { p: 'a2' }); add(x + 'e', { p: 'a2' }); }
      else if (w.pos !== 'n' && w.pos !== 'v') add(x, { p: 'x' });
    });
    (d.verbs || []).forEach(function (v) {
      if (v.vn) add(v.vn, { p: 'vn' }); if (v.va) add(v.va, { p: 'va' });
      Object.keys(v.f).forEach(function (t) { Object.keys(v.f[t]).forEach(function (pn) { var s = v.f[t][pn]; add(s[0], { p: 'v', v: v.v, t: t, pn: pn, syn: s[2] }); if (s[1] && s[1] !== s[0]) add(s[1], { p: 'v', v: v.v, t: t, pn: pn, dep: 1 }); }); });
    });
    var cache = Object.create(null);
    function bases(tok) {
      var out = [[tok, '']], m;
      if ((m = /^([dmb])'(.+)$/i.exec(tok))) { bases(m[2]).forEach(function (b) { out.push([b[0], m[1].toLowerCase() + "'" + b[1]]); }); return out; }
      if ((m = /^n-([aeiouáéíóú].*)$/.exec(tok)) || (m = /^n([AEIOUÁÉÍÓÚ].*)$/.exec(tok))) out.push([m[1], 'E']);
      if ((m = /^t-([aeiouáéíóú].*)$/.exec(tok)) || (m = /^t([AEIOUÁÉÍÓÚ].*)$/.exec(tok))) out.push([m[1], 't']);
      if ((m = /^h([aeiouáéíóú].*)$/i.exec(tok))) out.push([m[1], 'h']);
      if (/^bhf/i.test(tok)) out.push([tok.slice(2), 'E']);
      if (/^(mb|gc|nd|bp|dt|ng)/i.test(tok)) out.push([tok.slice(1), 'E']);
      if (/^ts[aeiouáéíóúlnr]/i.test(tok)) out.push([tok.slice(1), 'ts']);
      if (/^[bcdfgmpst]h/i.test(tok)) out.push([tok.charAt(0) + tok.slice(2), 'L']);
      return out;
    }
    function cands(tok) {
      if (cache[tok]) return cache[tok];
      var out = []; bases(tok).forEach(function (b) { var an = map[b[0]] || []; var lo = b[0].charAt(0).toLowerCase() + b[0].slice(1); if (lo !== b[0] && map[lo]) an = an.concat(map[lo]); if (an.length) out.push({ b: b[0], mut: b[1], an: an }); });
      return (cache[tok] = out);
    }
    return { cands: cands, person: person, map: map };
  }

  function dist(a, b) { var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[m][n]; }
  function make(data) {
    var lex = lexicon(data), cands = lex.cands, FORMS = set(data.forms || ''), WATCH = (data.watch || []).map(function (x) { return { bad: x[0].split(' '), say: x[1], right: x[2] || [], end: x[3] }; });
    /* a word in no list of the course: is it spelt right? Only where a course word is near it, or it is written small */
    function spelling(w) {
      var l = w.toLowerCase().replace(/[’‘]/g, "'"); if (l.length < 4 || FORMS[l] || FUNC[l] || ENG[l] || cands(w).length || cands(l).length || FORMS[GA.demutate(l)] || /\d/.test(l)) return '';
      var near = '', bd = 3; if (l.length >= 5) Object.keys(FORMS).forEach(function (f) { if (Math.abs(f.length - l.length) > 2 || f.charAt(0) !== l.charAt(0) && f.charAt(1) !== l.charAt(1)) return; var d = dist(l, f); if (d < bd && d <= (l.length >= 7 ? 2 : 1)) { bd = d; near = f; } });
      if (/^[A-ZÁÉÍÓÚ]/.test(w) && !near) return '';
      return '“' + w + '” is not in this course. Is it spelt right?' + (near ? ' The course has ' + (/^[A-ZÁÉÍÓÚ]/.test(w) ? near.charAt(0).toUpperCase() + near.slice(1) : near) + '.' : '');
    }
    function some(c, f) { return c.some(function (x) { return x.an.some(f); }); }
    function isN(a) { return a.p === 'n'; } function isV(a) { return a.p === 'v'; } function isVN(a) { return a.p === 'vn'; } function isA(a) { return a.p === 'a' || a.p === 'a2' || a.p === 'va'; }
    function verbOnly(tok) { var c = cands(tok); return some(c, isV) && !some(c, function (a) { return a.p !== 'v'; }) && !FUNC[tok.toLowerCase()]; }
    function nounOnly(c) { return c.length && c.every(function (x) { return x.an.every(isN); }); }
    /* a noun that is here in its plain singular form and in no other reading */
    function plainSg(c, full) { return c.length && c.every(function (x) { return x.an.every(function (a) { return isN(a) && a.n === 's' && a.c === 'n' && (!full || a.full); }); }); }
    function notGen(c) { return c.length && c.every(function (x) { return x.an.every(function (a) { return (isN(a) && a.full && a.c === 'n' && a.n === 's' && a.f.gs && a.f.gs !== x.b && a.f.gp !== x.b); }); }); }
    function noun0(c) { return c.length && c.some(function (x) { return x.an.some(isN); }); }
    function genOf(c) { return c[0].an[0].f.gs; }

    return function (text, opts) {
      text = String(text || ''); opts = opts || {}; var src = text.replace(/[’‘]/g, "'"), out = [], W = [], m, re = /[\p{L}\p{M}]+(?:[-'][\p{L}\p{M}]+)*/gu;
      while ((m = re.exec(src))) W.push({ w: m[0], l: m[0].toLowerCase(), s: m.index, e: m.index + m[0].length });
      W.forEach(function (t, i) { t.start = i === 0 || /[.!?:;\n"“”()]/.test(src.slice(W[i - 1].e, t.s)); t.adj = i > 0 && /^[ \t]+$/.test(src.slice(W[i - 1].e, t.s)); });
      function at(i) { return W[i] || null; }
      function nextTo(i) { return W[i + 1] && W[i + 1].adj ? W[i + 1] : null; }
      function rep(i, j, msg, id) { var s = W[i].s, e = W[j].e; if (!out.some(function (o) { return o.start === s && o.end === e; })) out.push({ start: s, end: e, msg: msg, id: id }); }
      function ask(i, w, n) { rep(i, i + 1, 'What does ' + w + ' do to the start of the next word? Look again at ' + n + '.', w); }
      /* a plural after a number: people have their own numbers; anything else is singular, with the start the number gives it (trí chapall, seacht gcapall) */
      /* a genitive singular cannot follow a number, and a word list entry of the plural itself (páistí, children) is the plural */
      function numPlural(nc) { return nc.length && nc.every(function (c) { if (/^(bliana|uaire|cinn|seachtaine|pingine|troithe|orlaí|ceann)$/.test(c.b)) return false; var pl = c.an.filter(function (a) { return isN(a) && a.n === 'p' && a.f.w !== c.b; }); return pl.length && c.an.every(function (a) { return pl.indexOf(a) >= 0 || isN(a) && (a.n === 's' && a.c === 'g' || a.f.w === c.b && !a.full); }); }); }
      function numPl(i, w, nc) {
        /* trí after a verb of motion is through: Chuaigh sé trí pháirceanna */
        var q = i > 0 && W[i].adj ? W[i - 1] : null; if (w.toLowerCase() === 'trí' && q && (/^(mé|tú|sé|sí|muid|sibh|siad|é|í|iad)$/.test(q.l) || some(cands(q.w), isV) && !/^(tá|bhí|níl|beidh|bíonn|bhfuil|raibh|táim|bhíodh|bheadh)$/.test(q.l))) return;
        if (nc.some(function (c) { return c.an.some(function (a) { return lex.person[a.f.w]; }); })) { rep(i, i + 1, 'People are counted with their own numbers: beirt, triúr, ceathrar, cúigear, seisear, seachtar, ochtar, naonúr, deichniúr.', 'people'); return; }
        var sg = nc[0].an[0].f.w, l = w.toLowerCase(), f = /^(seacht|ocht|naoi|deich)$/.test(l) ? GA.eclipse(sg) : l === 'dhá' || /^(trí|ceithre|cúig|sé)$/.test(l) ? L(sg) : sg;
        rep(i, i + 1, 'After a number the noun is singular: ' + w + ' ' + f + '.', 'number-sg');
      }
      var sentBi = false, sentLeave = false, lastSay = -1;
      for (var i = 0; i < W.length; i++) {
        var t = W[i], w = t.w, l = t.l, nx = nextTo(i), n = nx && nx.w, nl = nx && nx.l, n2 = nx && nextTo(i + 1), nn = n2 && n2.l, p = t.adj ? W[i - 1].l : '', pp = p && W[i - 1].adj ? W[i - 2].l : '';
        if (t.start) { sentBi = false; sentLeave = false; }
        var my = cands(w);
        if (some(my, function (a) { return isV(a) && a.v === 'bí'; }) || /^(is|ba|b'|gur|gurb|nach|an|ní|ea)$/.test(l) && l !== 'an') sentBi = true;
        if (some(my, function (a) { return isV(a) && /^(fág|coinnigh|déan|faigh|éirigh|fan|feic)$/.test(a.v); }) || /^(fágáil|choinneáil|coinneáil|dhéanamh|déanamh)$/.test(l)) sentLeave = true;

        /* spelling of names, whole words */
        if (LANG[l] && w === l && w !== LANG[l]) rep(i, i, LANG[l] + ' has a capital letter.', 'capital');
        if (FALSEV[l]) rep(i, i, 'This verb is irregular. Look up ' + FALSEV[l] + '.', 'irregular');
        var prevGap = i > 0 ? src.slice(W[i - 1].e, t.s) : '';
        if (i > 0 && /^[.!?] +$/.test(prevGap) && /^[a-záéíóú]/.test(w) && /^[a-záéíóú'-]{4,}$/.test(W[i - 1].w) && !/^(arsa|ar|a)$/.test(l) && !/^([a-z]|uimh|lch|srl|m|n|t)$/i.test(W[i - 1].w) && !/^(h|n|t|bh|mb|gc|nd|ng|bp|dt)[AEIOUÁÉÍÓÚBCDFGPT]/.test(w)) rep(i, i, 'A sentence starts with a capital letter.', 'capital');
        if (l === 'áfach' && t.start && src.charAt(t.e) === ',') rep(i, i, 'Áfach comes later in the sentence, not first: Níor imigh sé, áfach.', 'english');
        if (/^an-[bcfgmp](?!h)/i.test(w) && !/^an-(gh|ch)/i.test(w)) rep(i, i, 'What does an- do to the next letter?', 'an-');
        if (ENG[l] && !ENG_OK[l] && !FUNC[l] && w === l && !my.length) rep(i, i, '"' + w + '" looks like English. Which Irish word is it here?' + (ENGHINT[l] ? ' ' + ENGHINT[l] : ''), 'english-word');
        if (/^(agam|agat|aige|aici|againn|agaibh|acu)$/.test(l) && nx && ATTR[nl] && !(n2 && /^(agus|ach|é|í|iad|go|a|le|do|don)$/.test(nn)) && p && /^(tá|níl|bhí)$/.test(pp) && some(cands(W[i - 1].w), isN) && !/^(cuid|suim|spéis|fáilte)$/.test(p)) rep(i - 1, i + 1, 'The adjective goes straight after its noun: ' + W[i - 1].w + ' ' + n + ' ' + w + '.', 'adjective-place');
        if (l === 'is' && t.start && /^(mé|tú|sé|sí|muid|siad)$/.test(nl) && n2 && /^an-/.test(nn)) rep(i, i + 2, 'How somebody is, with an adjective: is or tá?', 'is-tá');
        if (l === 'go' && nl === 'an' && n2 && !/^-/.test(nn)) rep(i, i + 1, 'To a place with an: go dtí an, or go dtí.', 'go-an');
        if (!nx) continue;
        var nc = cands(n), noun = some(nc, isN), strictN = noun && !FUNC[nl], onlyN = strictN && nounOnly(nc), hasV = some(nc, isV), vonly = verbOnly(n), un = mutable(n) && nc.length && nc.every(function (c) { return c.mut === ''; });

        /* days */
        if (l === 'dé' && DAYS[nl] && (w !== 'Dé' || n !== DAYS[nl])) { rep(i, i + 1, 'How is the day written? Dé ' + DAYS[nl] + ', with two capitals.', 'day'); }
        if (/^(ar|i)$/.test(l) && n === 'Dé' && n2 && DAYS[nn]) rep(i, i + 2, 'Dé already means on. Leave out ' + w + '.', 'day');

        /* go, nach, an, ní, má and friends before a verb */
        if (/^(go|nach|an|ní|gur|nár|ar|má|mura|dá|sula)$/.test(l) && !(l === 'ar' && !t.start) && !(l === 'an' && n === 'is')) {
          if (/^(go|nach)$/.test(l) && /^(tá|bhí|beidh|bheadh|bíonn|níl|is|táim|táimid|chonaic|chuaigh|rinne|fuair|chonacthas|chuathas|rinneadh|fuarthas|dúradh|chonaiceamar|chuamar|rinneamar|fuaireamar|bhíomar|bhíothas)$/.test(nl) && !(l === 'nach' && nl === 'is')) rep(i, i + 1, 'After ' + l + ' the verb has another form. What is ' + n + ' after ' + l + '?', 'go-tá');
          else if (/^(gur|nár)$/.test(l) && /^(tá|bhí|raibh|beidh|níl|rinne|chonaic|chuaigh|dúirt|fuair|is|bhfuil)$/.test(nl)) rep(i, i + 1, 'This verb takes ' + (l === 'gur' ? 'go' : 'nach') + ', not ' + l + ', and its own form.', 'gur-irregular');
          else if (l === 'ar' && /^(raibh|bhí|rinne|chonaic|chuaigh|dúirt|fuair)$/.test(nl)) rep(i, i + 1, 'This verb takes an, not ar, and its own form.', 'ar-irregular');
          else if (/^(an|ní|mura)$/.test(l) && /^(tá|bhí|rinne|chonaic|chuaigh)$/.test(nl) && !(l === 'ní' && nl === 'bhí')) rep(i, i + 1, 'What form does ' + n + ' have after ' + l + '?', 'dep');
          else if (l === 'má' && /^(bheinn|bheifeá|bheadh|bheimis|bheidís)$/.test(nl)) rep(i, i + 1, 'Má does not go with would. Use dá and the conditional, or má and the present.', 'má-cond');
          else if (l === 'má' && some(nc, isV) && nc.every(function (c) { return c.an.every(function (a) { return isV(a) && a.t === 'coinn'; }); })) rep(i, i + 1, 'Má does not go with would. Use dá and the conditional, or má and the present.', 'má-cond');
          else if (l === 'má' && (/^bh?eidh$/.test(nl) || some(nc, isV) && nc.every(function (c) { return c.an.every(function (a) { return isV(a) && a.t === 'fhaist' && a.v !== 'faigh'; }); }))) rep(i, i + 1, 'After má Irish uses the present, not the future: má bhíonn, má thagann.', 'má-future');
          else if (l === 'dá' && /^(bheadh|bheinn|bheifeá|bheimis|bheidís)$/.test(nl)) rep(i, i + 1, 'What does dá do to the start of the verb?', 'dá');
        }
        if (l === 'níor' && /^(raibh|bhí|rinne|rinneadh|chonaic|chonacthas|chuaigh|dúirt|fuair|dhéan|dhearna|dheachaigh|fhaca)$/.test(nl)) rep(i, i + 1, 'This verb takes ní, not níor: ní raibh, ní dhearna, ní fhaca, ní dheachaigh, ní dúirt, ní bhfuair.', 'níor-irregular');
        else if (/^(níor|gur|nár)$/.test(l) && /^d'/i.test(n)) rep(i, i + 1, 'After ' + l + ' the verb has no d\'.', "d'");
        else if (l === 'níor' && mutable(n) && !/(adh|ádh|eadh|íodh|odh|tas|thas)$/.test(nl) && !/^s[cfmptv]/i.test(n) && !GA.isEclipsed(n)) ask(i, w, n);
        else if (l === 'níor' && GA.isEclipsed(n)) ask(i, w, n);
        if (hasV && vonly && !(/^[A-ZÁÉÍÓÚ]/.test(n)) && !(l === 'an' && /^th?é$/.test(n))) {
          var want = null, vc = nc.filter(function (c) { return c.an.some(isV); });
          var ab = function (c) { return c.an.some(function (a) { return a.v === 'abair'; }); }, fa = function (c) { return c.an.some(function (a) { return a.v === 'faigh'; }); }, au = function (c) { return c.an.some(function (a) { return isV(a) && a.pn === 'saor' && a.t === 'caite'; }); };
          if (l === 'ní') want = [].concat.apply([], vc.map(function (c) { return ab(c) ? [c.b] : fa(c) ? (c.an.some(function (a) { return a.v === 'faigh' && /^(caite|fhaist|coinn)$/.test(a.t); }) ? [E(c.b), L(c.b)] : [L(c.b)]) : [L(c.b)]; }));
          else if (/^(an|mura|go|nach|sula|cá|dá)$/.test(l) && !/^t(-|s|[A-ZÁÉÍÓÚ])/.test(n)) want = vc.map(function (c) { return GA.eclipse(c.b, { noVowel: l === 'an' }); });
          else if (/^(nár|gur|murar|sular|cár)$/.test(l)) want = [].concat.apply([], vc.map(function (c) { return au(c) ? [c.b, L(c.b)] : [L(c.b)]; }));
          if (l === 'go' && vc.some(function (c) { return c.an.some(function (a) { return a.t === 'caite' && !/^(bí|feic|déan|faigh|téigh|abair)$/.test(a.v) && a.pn !== 'saor'; }) && c.mut === 'L'; })) { rep(i, i + 1, 'In the past, go becomes gur before most verbs.', 'gur'); want = null; }
          if (want && want.length && want.map(function (x) { return x.toLowerCase(); }).indexOf(nl) < 0) ask(i, w, n);
          if (l === 'a' && mutable(n) && !/^[sm]/i.test(n) && vc.every(function (c) { return c.mut === '' && !ab(c) && !c.an.some(function (a) { return a.pn === 'saor' || a.v === 'faigh' && a.t === 'caite' || a.t === 'ord' && a.pn === 'tu'; }); })) ask(i, w, n);
        }
        if (l === 'a' && n === 'tá') rep(i, i + 1, 'After a, how is tá written? One word.', 'atá');
        if (l === 'a' && /^(bí|bíonn|beidh|beadh)$/.test(n) && n === nl && /^(nuair|conas|cathain|rud|duine|fear|bean|daoine|áit)$/.test(p)) ask(i, w, n);
        if (l === 'nuair' && /^(tá|bhí|beidh|chuaigh|rinne|tháinig|bíonn|chonaic|fuair|thagann)$/.test(nl)) rep(i, i + 1, 'Nuair is followed by a: nuair a.', 'nuair');
        if (/^(nuair|conas|cathain)$/.test(l) && nl === 'a' && n2 && DEPS[nn] && n2.adj) rep(i, i + 2, 'After ' + l + ' a, which form of the verb? Look again at ' + n2.w + '.', 'nuair');
        if (l === 'cá' && /^(tá|bhí|atá|rinne|chuaigh|chonaic)$/.test(nl)) rep(i, i + 1, 'What form does the verb have after cá?', 'cá');

        /* that: a saying verb and then a main verb with nothing between */
        if (INDEP[nl] || /^(tá|bhí)$/.test(nl)) {
          var saying = SAY[l] || (/^(mé|tú|sé|sí|muid|siad|sibh)$/.test(l) && /^(cheap|shíl|chreid|mheas|ceapann|síleann|creideann|deir|dúirt|chuala|measann)$/.test(p)) || (/^[A-ZÁÉÍÓÚ]/.test(w) && /^(deir|dúirt|cheap|shíl|ceapann)$/.test(p) && t.adj) || (pp && p === 'an' && /^(dúirt|deir|ceapann|shíl|cheap|síleann)$/.test(pp) && noun0(my)) || (/^(dom|duit|dó|di|dúinn|daoibh|dóibh)$/.test(l) && p === 'iúl') || (l === 'liom' && p === 'dóigh') || (l === 'agam' && /^(súil|fhios)$/.test(p)) || (l === 'cinnte' && /^(mé|sé|sí|tú|táim)$/.test(p) && /^(tá|bhí|)$/.test(pp));
          if (saying && DEPOF[nl]) rep(i, i + 1, 'Is there a word for that missing? ' + n + ' becomes ' + DEPOF[nl] + ' here.', 'missing-go');
        }
        /* is and tá */
        if (/^(tá|bhí|beidh|bíonn|bheadh|níl|bhfuil|raibh|mbeidh|mbeadh)$/.test(l) && /^(mé|tú|sé|sí|muid|sibh|siad)$/.test(nl) && n2) {
          var c2 = cands(n2.w), b2 = n2.w, n3 = nextTo(i + 2);
          if (lex.person[b2] && !some(c2, function (a) { return !isN(a); }) && !/^(duine|fear|bean|cara|ball|éireannach|sasanach|meiriceánach|francach|gearmánach|[a-záéíóú]+ach|críostaí)$/i.test(b2)) rep(i, i + 2, 'Is or tá? Which one says what somebody is?', 'tá-noun');
          else if (/^(ball|cara|duine|fear|bean|cailín|buachaill)$/.test(b2)) rep(i, i + 2, 'Is or tá? Which one says what somebody is?', 'tá-noun');
          else if (FEEL[b2] && !(n3 && b2 === 'codladh')) rep(i, i + 2, 'How does Irish say this feeling? Tá ' + b2 + ' on somebody.', 'feeling');
        }
        if (/^(táim|táimid|bhíos|nílim)$/.test(l) && lex.person[n] && !some(nc, function (a) { return !isN(a); })) rep(i, i + 1, 'Is or tá? Which one says what somebody is?', 'tá-noun');
        if (/^(mé|tú|sé|sí|muid|sibh|siad)$/.test(l) && /^(tá|bhí|beidh|bíonn|níl|bhfuil|raibh|mbeidh)$/.test(p) && /^(ina|i)$/.test(nl) && n2) {
          var k2 = n2, isI = nl === 'i', poss = isI ? n2.l : '', it = isI ? (poss === 'mo' || poss === 'do') && nextTo(i + 2) : k2;
          if (it) {
            var b0 = GA.demutate(it.w).toLowerCase();
            if (/^(cónaí|suí|seasamh|luí|codladh|dúiseacht|tost)$/.test(b0)) {
              var st = { cónaí: ['chónaí', 'cónaí', 'gcónaí'], suí: ['shuí', 'suí', 'suí'], seasamh: ['sheasamh', 'seasamh', 'seasamh'], luí: ['luí', 'luí', 'luí'], codladh: ['chodladh', 'codladh', 'gcodladh'], dúiseacht: ['dhúiseacht', 'dúiseacht', 'ndúiseacht'], tost: ['thost', 'tost', 'dtost'] }[b0];
              var need = { mé: 'i mo ' + st[0], tú: 'i do ' + st[0], sé: 'ina ' + st[0], sí: 'ina ' + st[1], siad: 'ina ' + st[2], muid: 'inár ' + st[2], sibh: 'in bhur ' + st[2] }[l], have = (isI ? 'i ' + poss + ' ' : 'ina ') + it.l;
              if (need !== have) rep(i, W.indexOf(it), 'Who is meant? ' + t.w + ' needs its own word: i mo, i do, ina, inár.', 'state');
            }
          }
        }
        if (l === 'is' && t.start && /^(sé|sí|siad)$/.test(nl) && !(n2 && (strictN || cands(n2.w).some(function (c) { return c.an.some(isN); }) && nl === 'sé'))) rep(i, i + 1, 'After is, use é, í or iad.', 'is-é');
        if (l === 'is' && /^(mé|tú|muid)$/.test(nl) && n2 && /^(ag|as|i|ó)$/.test(nn) && t.start) rep(i, i + 2, 'Is or tá? Or does the place come first: Is as Gaillimh mé.', 'is-mé');

        /* pronoun said twice, and pronoun after a preposition */
        if (/^(mé|tú|muid|sinn|siad)$/.test(nl) && my.length && my.every(function (c) { return c.an.every(isV); })) {
          var key = { mé: 'me', tú: 'tu', muid: 'muid', sinn: 'muid', siad: 'siad' }[nl];
          if (my.every(function (c) { return c.an.every(function (a) { return a.syn && a.pn === key && !(a.t === 'ord'); }); })) rep(i, i + 1, 'The ending of ' + w + ' already says ' + n + '. Leave out the pronoun.', 'double');
        }
        if (/^(le|do|de|faoi|chuig|roimh|ag)$/.test(l) && /^(mé|tú|muid|sinn|sibh|siad|mise|tusa)$/.test(nl) && !(n2 && /^(a|féin|ag)$/.test(nn)) && !(/^(mise|tusa)$/.test(nl) && l !== 'le')) rep(i, i + 1, 'Preposition and pronoun become one word: le mé is liom, do mé is dom, ag mé is agam.', 'prep-pronoun');
        if (l === 'i' && /^(mé|tú|é|í|iad|muid|sibh)$/.test(nl)) rep(i, i + 1, 'Preposition and pronoun become one word: ionam, ionat, ann, inti.', 'prep-pronoun');

        /* preposition + an, a, na */
        var join = { 'le an': 'leis an', 'le na': 'leis na', 'i an': 'sa or san', 'i na': 'sna', 'de an': 'den', 'do an': 'don', 'ó an': 'ón', 'faoi an': 'faoin', 'trí an': 'tríd an', 'roimh a': '', 'le a': 'lena', 'faoi a': 'faoina', 'ó a': 'óna', 'i a': 'ina', 'le ár': 'lenár', 'i ár': 'inár', 'do a': 'dá' }[l + ' ' + nl];
        if (join && !(nl === 'an' && l !== 'i' && !(n2 && n2.adj && some(cands(n2.w), isN) && !some(cands(n2.w), isV))) && w !== 'I' && !(n === 'A') && !(/ a$/.test(l + ' ' + nl) && (n2 && /^(haon|dó|trí|ceathair|cúig|sé|seacht|hocht|naoi|deich|chéile)$/.test(nn))) && !(l === 'ó' && t.start) && !(l === 'le' && nl === 'a' && n2 && /^(chéile)$/.test(nn))) rep(i, i + 1, w + ' ' + n + ' become one word: ' + join + '.', 'join');

        /* i, in, sa, san, sna */
        if (l === 'i' && w !== 'I' && !/^d'/i.test(n) && nl !== 'do') {
          if (VOW.test(n) && !/^(a|é|í|iad|an|ár)$/.test(nl)) rep(i, i + 1, 'Which form does i have before a vowel?', 'in');
          else if (/^[bcdfgpt]/i.test(n) && !GA.isEclipsed(n) && !GA.isLenited(n) && !/^(tú|dtí)$/.test(nl) && (/^[a-záéíóú]/.test(n) || PLACES[n] || noun)) ask(i, w, n);
        }
        if (l === 'in' && /^[bcdfgmpst]/i.test(n) && !/^(bhur|dhá|gach)$/.test(nl) && (PLACES[n] || /^[a-z]/.test(n) && (noun || /^(mo|do)$/.test(nl)))) rep(i, i + 1, 'In is for before a vowel. What is it before ' + n.charAt(0) + ', and what happens to ' + n + '?', 'in');
        if (l === 'sa' && (VOW.test(n) || /^fh?[aeiouáéíóú]/i.test(n)) && !/^bhf/i.test(n)) rep(i, i + 1, 'Which form does sa have before a vowel or f?', 'san');
        if (/^(sa|den|don)$/.test(l) && /^[bcfgmp]/i.test(n) && un && !FUNC[nl] && !(l === 'sa' && /^f[aeiouáéíóú]/i.test(n)) && (some(nc, function (a) { return isN(a); }))) {
          if (nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.n === 'p'; }); })) rep(i, i + 1, 'One or more than one? Look again at ' + w + ' ' + n + '.', 'sna');
          else ask(i, w, n);
        } else if (/^(sa|den|don)$/.test(l) && !nc.length && /^[bcfgmp](?!h)/.test(n) && !GA.isEclipsed(n) && !FUNC[nl] && !(l === 'sa' && /^f[aeiouáéíóú]/i.test(n))) ask(i, w, n);
        if (/^(sa|san|den|don|ón|faoin)$/.test(l) && strictN && nc.length && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 'p' && a.c === 'n' && a.f.gs !== c.b && a.f.gp !== c.b; }); })) rep(i, i + 1, 'One or more than one? Look again at ' + w + ' ' + n + '.', 'sna');
        if (l === 'sna' && strictN && plainSg(nc, 1) && nc.every(function (c) { return c.an.every(function (a) { return a.f.pl && a.f.pl !== c.b && a.f.gp !== c.b; }); })) rep(i, i + 1, 'One or more than one? Look again at ' + w + ' ' + n + '.', 'sna');

        /* mo do ár bhur */
        if (l === 'mo') {
          if (VOW.test(n) && !FUNC[nl]) rep(i, i + 1, "What happens to mo before a vowel? m'.", 'mo');
          else if (/^fh?[aeiouáéíóú]/i.test(n)) rep(i, i + 1, "What happens to mo before f and a vowel? m'fh.", 'mo');
          else if (mutable(n) && !FUNC[nl] && !GA.isEclipsed(n) && !/^(gcuid)$/.test(nl)) ask(i, w, n);
        }
        if (l === 'do' && strictN && !hasV && /^[a-záéíóú]/.test(n)) {
          if (VOW.test(n)) rep(i, i + 1, "What happens to do before a vowel? d'.", 'do');
          else if (un) ask(i, w, n);
        }
        if ((l === 'ár' || l === 'bhur') && mutable(n) && /^[bcdfgpt]/i.test(n) && !GA.isEclipsed(n) && !FUNC[nl]) ask(i, w, n);
        else if ((l === 'ár' || l === 'bhur') && (GA.isLenited(n) && !/^bhf/i.test(n) || VOW.test(n) && strictN)) ask(i, w, n);

        /* one-word prepositions */
        if (/^(de|faoi|ó|roimh|mar)$/.test(l) && !(l === 'de' && /^[A-Z]/.test(n)) && !(w === 'Ó' && /^[A-ZÁÉÍÓÚ]/.test(n)) && strictN && !hasV && un && !(l === 'ó' && /^(fada)$/.test(p)) && !/^(deara|seach|sin|seo|mar)$/.test(nl) && !(l === 'faoi' && n2 && false)) ask(i, w, n);
        if (/^(le|ag|as|chuig)$/.test(l) && onlyN && nc.every(function (c) { return c.mut === 'L' || c.mut === 'E'; }) && !/^(chéile|bhur)$/.test(nl)) rep(i, i + 1, w + ' does not change the next word. Look again at ' + n + '.', 'no-mutation');
        if (/^(ag|le)$/.test(l) && nc.length && nc.every(function (c) { return (c.mut === 'L' || c.mut === 'E') && c.an.every(isVN); })) rep(i, i + 1, w + ' does not change the next word. Look again at ' + n + '.', 'no-mutation');
        if (/^(le|go|chomh)$/.test(l) && VOW.test(n) && (l === 'chomh' ? !/^(is|agus)$/.test(nl) : nc.length && !hasV && !FUNC[nl] && (l === 'le' ? some(nc, function (a) { return isN(a) || isVN(a); }) : some(nc, function (a) { return isA(a) || isN(a); })))) rep(i, i + 1, 'What does ' + w + ' put before a vowel?', 'h');
        if (l === 'ná' && VOW.test(n) && vonly && t.start) rep(i, i + 1, 'What does ná put before a vowel?', 'h');

        /* an + noun */
        var prepAn = l === 'an' && /^(ar|ag|as|chuig|leis|roimh|thar|tríd|um)$/.test(p) || /^(ón|faoin)$/.test(l);
        if (prepAn && !(p === 'leis' && /^(cé|ar|is|gur|maith|mhaith|fearr|breá|fuath|nach|an|nár|ní)$/.test(pp)) && !/^[A-Z]/.test(w) && strictN && un && /^[bcfgp]/i.test(n) && some(nc, function (a) { return isN(a) && a.n === 's'; }) && !hasV) rep(l === 'an' ? i - 1 : i, i + 1, 'What happens to a noun after ' + (l === 'an' ? p + ' an' : l) + '? Look again at ' + n + '.', 'prep-an');
        if (l === 'an' && !prepAn && onlyN && !t.start && w === 'an' && !/^(ní|cé|cad|fiafraigh|fhiafraigh|fios|céard|agus|nó|mé|sé|sí|tú|siad|muid|linn|liom|leis|léi|den|dó|di|díom|de)$/.test(p) && !(/^[A-ZÁÉÍÓÚ]/.test(n))) {
          var sing = nc.every(function (c) { return c.an.every(function (a) { return a.full; }); });
          if (sing && nc.every(function (c) { return c.mut === '' && c.an.every(function (a) { return a.n === 's' && a.c === 'n' && a.f.g === 'f' && a.f.gs !== c.b; }); })) {
            if (/^[bcfgmp]/.test(n) && un || /^s[aeiouáéíóúlnr]/.test(n)) rep(i, i + 1, 'What happens to a feminine noun after an? Look again at ' + n + '.', 'an-fem');
          } else if (sing && nc.every(function (c) { return c.an.every(function (a) { return a.n === 's' && a.f.g === 'm' && a.c === 'n' && a.f.gs !== c.b; }); })) {
            if (nc.every(function (c) { return c.mut === '' && VOW.test(c.b); })) rep(i, i + 1, 'What happens to a masculine noun with a vowel after an? Look again at ' + n + '.', 'an-masc');
            else if (nc.every(function (c) { return c.mut === 'L'; })) rep(i, i + 1, 'Does a masculine noun change after an here? Look again at ' + n + '.', 'an-masc');
          } else if (sing && nc.every(function (c) { return c.mut === '' && c.an.every(function (a) { return isN(a) && a.n === 'p' && a.c === 'n' && a.f.gs !== c.b && a.f.gp !== c.b; }); })) rep(i, i + 1, 'One or more than one? An is for one, na for more.', 'an-plural');
          if (nc.every(function (c) { return c.mut === 'E'; }) && !/^(dtí)$/.test(nl)) rep(i, i + 1, 'Does the noun change like this after an here? Look again at ' + n + '.', 'an-ecl');
        }
        if (/^dtí$/.test(p) && l === 'an' && nc.length && nc.every(function (c) { return c.mut === 'E' && c.an.every(isN); })) rep(i - 1, i + 1, 'After go dtí an the noun does not take urú. Look again at ' + n + '.', 'go-dtí');
        if (l === 'na' && !t.start && !/^(céad|bá|mbá)$/.test(nl) && strictN && onlyN && nc.every(function (c) { return c.an.every(function (a) { return a.full; }); })) {
          var okNa = false; nc.forEach(function (c) { c.an.forEach(function (a) { if (a.n === 'p' && a.c === 'n' && (c.mut === (VOW.test(c.b) ? 'h' : ''))) okNa = true; if (a.n === 'p' && a.c === 'g' && (c.mut === 'E' || !(mutable(c.b) && !/^[ms]/i.test(c.b) || VOW.test(c.b)))) okNa = true; if (a.n === 's' && a.c === 'g' && a.f.g === 'f' && c.mut === (VOW.test(c.b) ? 'h' : '')) okNa = true; }); });
          if (!okNa && !/^[lmnrsLMNRSA-Z]/.test(n) && nc.every(function (c) { return c.mut !== 'E'; })) rep(i, i + 1, 'Na is for more than one, or means of the with a feminine noun. Look again at ' + n + '.', 'na');
        }
        /* feminine noun + adjective, masculine noun + adjective */
        if (n2 && l === 'an' && !sentBi && !sentLeave && !/^(ar|ag|as|chuig|leis|roimh|thar|tríd|um)$/.test(p)) {
          var ca = cands(n2.w), adj1 = ca.length && ca.every(function (c) { return c.an.every(function (a) { return a.p === 'a'; }); }) && !FUNC[nn];
          if (adj1 && nc.length && nounOnly(nc) && nc.every(function (c) { return (c.mut === 'L' || c.mut === 'ts' || c.mut === '') && c.an.every(function (a) { return a.full && a.n === 's' && a.c === 'n' && a.f.g === 'f' && a.f.gs !== c.b; }); }) && ca.every(function (c) { return c.mut === ''; }) && /^[bcfgmp](?!h)/.test(n2.w)) rep(i + 1, i + 2, 'What happens to an adjective after a feminine noun? Look again at ' + n2.w + '.', 'adj-fem');
          if (adj1 && nc.length && nounOnly(nc) && nc.every(function (c) { return (c.mut === 't' || c.mut === '') && c.an.every(function (a) { return a.full && a.n === 's' && a.c === 'n' && a.f.g === 'm' && a.f.gs !== c.b; }); }) && ca.every(function (c) { return c.mut === 'L'; })) rep(i + 1, i + 2, 'Does an adjective change after a masculine noun here? Look again at ' + n2.w + '.', 'adj-masc');
        }

        /* numbers */
        var b = GA.demutate(n), isBl = /^(bliain|bliana|blianta|bhliain|bhliana|mbliana|mbliain|bhlianta)$/.test(nl), numOk = p !== 'a' && p !== 'ag';
        if (isBl && numOk && /^(dhá|trí|ceithre|cúig|sé|seacht|ocht|naoi|deich|fiche|tríocha|daichead|caoga|céad|aon)$/.test(l)) {
          var wantB = /^(trí|ceithre|cúig|sé)$/.test(l) ? 'bliana' : /^(seacht|ocht|naoi|deich)$/.test(l) ? 'mbliana' : /^(dhá|aon)$/.test(l) ? 'bhliain' : 'bliain';
          if (nl !== wantB && !(l === 'trí' && nl === 'bhliain') && !(l === 'sé' && !/^bh?liana?$/.test(nl)) && !(l === 'sé' && /^(tá|bhí|is|beidh|níl)$/.test(p) && nl === 'bliain')) rep(i, i + 1, 'Which form of bliain comes after ' + w + '?', 'bliain');
        } else if (numOk && (NUM_L[l] || NUM_E[l]) && strictN && !hasV && !/^(bliana|huaire|uaire|cinn|scór|gcinn|euro|cent|seachtaine|horlaí|troithe|fichid|pingine|lá|míle)$/.test(nl) && !(n2 && /^(déag|dhéag)$/.test(nn) && false)) {
          if (l === 'trí' && nl === 'uair' && !(n2 && nn === 'an') || /^(ceithre|cúig)$/.test(l) && /^h?uair$/.test(nl) && !(n2 && nn === 'an')) rep(i, i + 1, 'Three times is trí huaire. For hours say trí uair an chloig.', 'uair');
          else if (numPlural(nc)) numPl(i, w, nc);   /* panel r4: ceithre páistí is asked about the plural first, so that ceithre pháistí is not left */
          else if (NUM_L[l] && un) ask(i, w, n);
          else if (NUM_E[l] && nc.every(function (c) { return c.mut !== 'E'; }) && (/^[bcdfgpt]/i.test(n) || VOW.test(n))) ask(i, w, n);
          else if ((l !== 'trí' || nc.every(function (c) { return c.mut === ''; })) && nc.every(function (c) { return c.an.some(function (a) { return a.n === 'p'; }) && c.an.every(function (a) { return isN(a) && a.full && (a.n === 'p' || a.c === 'g') && a.f.w !== c.b && a.f.gp !== c.b; }); })) rep(i, i + 1, 'One or more than one? After a number the noun stays singular.', 'num-plural');
        }
        if ((NUM_L[l] || NUM_E[l] || /^(sé|aon|an)$/.test(l)) && /^(n-?euro|h-?euro|t-?euro|gcent|chent)$/.test(nl)) rep(i, i + 1, 'The words euro and cent do not change: ocht euro, trí cent, an euro.', 'euro');
        if ((NUM_L[l] || NUM_E[l] || /^(sé|aon)$/.test(l)) && n2 && /^dh?éag$/.test(nn) && (nn === 'dhéag') !== (/[aeiouáéíóú]$/.test(nl) && !/^(m?bh?liana|n-uaire|h?uaire|seachtaine|b?pingine|d?troithe|g?cloigne|d?treana|bhf?ichid|euro)$/.test(nl))) rep(i + 1, i + 2, 'Déag or dhéag? Look at the last letter of ' + n + (nl === 'euro' ? '. After euro it is déag.' : '.'), 'déag');
        if (l === 'cúpla' && strictN && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 'p' && a.f.w !== c.b && a.f.gp !== c.b && a.f.gs !== c.b; }); })) rep(i, i + 1, 'After cúpla the noun stays singular.', 'num-plural');
        if (l === 'gach' && strictN && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 'p' && a.f.w !== c.b && a.f.gp !== c.b && a.f.gs !== c.b; }); })) rep(i, i + 1, 'After gach the noun stays singular.', 'num-plural');
        if (/^(ceithre|cúig|seacht|ocht|naoi|deich)$/.test(l) && /^n?dh?aoine$/.test(nl)) rep(i, i + 1, 'People have their own numbers: triúr, ceathrar, cúigear.', 'people');
        if (l === 'le' && n2 && /^(bliain|bliana|mbliana|lá|seachtaine|mhí|mí|bhliain|seachtain)$/.test(nn) && W[i + 3] && W[i + 3].adj && W[i + 4] && W[i + 3].l === 'ó' && W[i + 4].l === 'shin') rep(i, i + 4, 'Le or ó shin? Use one of the two.', 'le-ó-shin');
        if (/^(bun|lár|barr|tús|doras|deireadh|taobh|ceann|teach|ainm|muintir|fear|bean)$/.test(GA.demutate(l)) && p === 'an' && /^(an|na)$/.test(nl) && n2 && some(cands(n2.w), function (a) { return isN(a) && a.c === 'g'; }) && plainSg(my, 0) && !sentBi && false) rep(i - 1, i + 1, 'The first noun has no an of its own.', 'two-articles');

        /* the genitive */
        var obj = -1, why = '';
        if (l === 'ag' && nc.length && some(nc, isVN) && nc.some(function (c) { return c.mut === ''; }) && n2) { obj = i + 2; why = 'ag'; }
        COMP.forEach(function (c) { if (c[1] ? l === c[0] && nl === c[1] : l === c[0]) { var k = i + (c[1] ? 2 : 1); if (W[k] && W[k].adj) { obj = k; why = (c[0] + ' ' + c[1]).trim(); } } });
        if (l === 'ag' && nc.length && some(nc, isVN) && n2 && /^(é|í|iad)$/.test(nn) && !/^(bheith|teacht|dul|imeacht|iarraidh)$/.test(nl) && !(nextTo(i + 2) && nextTo(i + 2).l === 'a') && !(nextTo(i + 2) && nextTo(i + 2).l === 'féin')) rep(i, i + 2, 'With ag + verbal noun, how does Irish say him, her, it and them? á.', 'á');
        if (obj > 0 && W[obj] && W[obj].adj) {
          var k = obj, art = W[k].l === 'an', k0 = obj; if (art && W[k + 1] && W[k + 1].adj) k++;
          var o = W[k], oc = cands(o.w), after = W[k + 1] && W[k + 1].adj ? W[k + 1] : null, aft2 = after && W[k + 2] && W[k + 2].adj ? W[k + 2] : null;
          if (o !== W[k0] || !art) if (!FUNC[o.l] && (notGen(oc) || art && oc.length && oc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 's' && a.f.g === 'f'; }); }))) {
            var blockedVN = [k + 1, k + 2, k + 3, k + 4].some(function (z) { return W[z] && W[z].adj && (z === k + 1 || W[z - 1].adj) && W[z].l === 'a' && W[z + 1] && W[z + 1].adj; }), endish = !after || /^(agus|ach|ag|ar|i|in|sa|san|sna|le|leis|do|don|as|go|gach|anois|inniu|inné|anseo|ansin|arís|nuair|má|mar|ó|faoi|nó|roimh|is)$/.test(after.l);
            if (!blockedVN) {
              if (art) rep(i, k, 'After ' + (why === 'ag' ? 'ag and the verbal noun' : why) + ', of the: ' + (oc[0].an[0].f.g === 'f' ? 'na' : 'an') + ' and the genitive. Look again at ' + W[k - 1].w + ' ' + o.w + '.', 'genitive');
              else if (endish && !/^[A-ZÁÉÍÓÚ]/.test(o.w) && !(why === 'ag' && after) && !some(oc, isVN) && o.l !== 'breis' && oc.every(function (c) { return c.mut === ''; }) && !/^(chun|timpeall|tar éis)$/.test(why)) rep(i, k, 'Does ' + o.w + ' need the genitive here? Its genitive is ' + genOf(oc) + '.', 'genitive');
            }
          }
        }
        if ((/^(mo|do|a|ár|bhur)$/.test(p) && /^(chuid|cuid|gcuid)$/.test(l) || l === 'iomarca' && p === 'an' || l === 'leor' && p === 'go' || l === 'lán' && p === 'a') && nl !== 'rud' && strictN && notGen(nc) && nc.every(function (c) { return c.mut === ''; })) {
          var aq = n2 ? cands(nn) : []; if (!n2 || !some(aq, function (a) { return isA(a) || isN(a); }) && /^(le|ag|ar|i|in|sa|san|sna|agus|ach|a|ann|agam|agat|aige|aici|againn|acu|déanta|inniu|anseo|ansin|do|don|as|go)$/.test(nn)) rep(i, i + 1, 'After ' + (p === 'an' || p === 'go' || p === 'a' && l === 'lán' ? p + ' ' : '') + w + ' comes the genitive. The genitive of ' + n + ' is ' + genOf(nc) + '.', 'genitive');
        }
        if (/^(fh?oirm|bhfoirm)$/.test(l) && nl === 'iarratas') rep(i, i + 1, 'A form of what? The genitive of iarratas is iarratais.', 'genitive');
        if (/^(dh?eireadh|ndeireadh)$/.test(l) && nl === 'seachtain') rep(i, i + 1, 'The end of what? The genitive of seachtain is seachtaine.', 'genitive');

        /* sure patterns */
        var PRON = /^(mé|tú|sé|sí|muid|sibh|siad)$/, LIOM = /^(liom|leat|leis|léi|linn|libh|leo)$/;
        if (l === 'níos' && /[bcdfghlmnprst]$/.test(nl) && !/^(fearr)$/.test(nl)) rep(i, i + 1, 'Níos needs the comparative. What is the comparative of ' + n + '?', 'comparison');
        if (l === 'chomh' && n2 && nn === 'ná' && n2.adj) rep(i, i + 2, 'Chomh goes with le: chomh mór le.', 'chomh');
        if (/^(go|gur)$/.test(l) && /^(ba|níor|ní|nár)$/.test(nl) || l === 'nach' && nl === 'ba') rep(i, i + 1, nl === 'ba' ? 'Go and ba: what do they become? gur, gurbh.' : 'That not is one word: nach, or nár in the past.', 'gur');
        if (/^(chóir|cheart)$/.test(l) && PRON.test(nl) && /^(ba|gur|nár|níor)$/.test(p)) rep(i, i + 1, 'I should: ba cheart dom. Which word does ' + n + ' become?', 'cheart');
        if (PRON.test(nl) && /^(sé|sí|siad)$/.test(nl) && my.length && (/^(rugadh|tógadh|gortaíodh|toghadh|maraíodh|scaoileadh)$/.test(l) || mutable(w) && my.every(function (c) { return c.mut === '' && c.an.every(function (a) { return isV(a); }) && c.an.some(function (a) { return a.pn === 'saor' && a.t === 'caite'; }); }) && /(adh|eadh|íodh)$/.test(l) && !/^(ní|an|go|nach|a|má|ná|lena)$/.test(p))) rep(i, i + 1, 'This form has no subject. Who was it done to: é, í or iad?', 'autonomous');
        if (w === 'An' && nl === 'mhaith' && n2 && (LIOM.test(nn) || nn === 'le')) rep(i, i + 1, 'Do you like: an maith leat. Would you like: ar mhaith leat. Which one?', 'copula');
        if (/^bá$/.test(l) && /^(é|í|iad|mhaith|bhreá|dhuine|cheart)$/.test(nl)) rep(i, i, 'Ba, the past of is, has no long mark.', 'ba');
        if (/^(theip|thaitin|thaitneodh|taitníonn|taitneoidh|éiríonn|d'éirigh)$/.test(l) && /^(mé|tú|muid|siad)$/.test(nl) && n2 && (/^(theip|th?ait)/.test(l) && /^(an|na|sa|san|seo|sin)$/.test(nn) || /éir/.test(l) && /^(sa|san|an)$/.test(nn) && nextTo(i + 2) && /^(scrúdú|rás|chluiche|cluiche|tástáil)$/.test(nextTo(i + 2).l))) rep(i, i + 1, /^theip/.test(l) ? 'Theip orm: I failed. Which preposition goes with the person?' : /^th?ait/.test(l) ? 'Thaitin an cúrsa liom: who comes last, with le.' : "D'éirigh liom: I succeeded. Which word says who?", 'impersonal');
        if ((FEEL[l] && l !== 'codladh' && l !== 'bród') && /^(agam|agat|aige|aici|againn|agaibh|acu)$/.test(nl) && /^(tá|bhí|níl|bhfuil|raibh|beidh|bíonn)$/.test(p)) rep(i, i + 1, 'A feeling is ar somebody in Irish. Look again at ' + n + '.', 'feeling');
        if (l === 'cuairt' && /^(do|don|chuig)$/.test(nl) && W.slice(Math.max(0, i - 3), i).some(function (z) { return /^(thug|tugann|tabhairt|tabharfaidh|tabharfaimid|thabharfaimid|tabhair|thabharfainn|thugamar)$/.test(z.l); })) rep(i, i + 1, 'Which preposition goes with tabhair cuairt? ar.', 'preposition');
        if (/^(aird|béim)$/.test(l) && /^(le|leis)$/.test(nl)) rep(i, i + 1, 'Which preposition goes with ' + l + '? ar.', 'preposition');
        if (l === 'fáilte' && /^(dom|duit|dó|di|dúinn|daoibh|dóibh)$/.test(nl) && W.slice(Math.max(0, i - 3), i).some(function (z) { return /^(chuir|cuireann|cuirfidh|cuir)$/.test(z.l); })) rep(i, i + 1, 'Which preposition goes with cuir fáilte? roimh.', 'preposition');
        if (l === 'fhios' && n2 && /^(agam|agat|aige|aici|againn|agaibh|acu)$/.test(nl) && nn === 'má') rep(i, i + 2, 'If in the sense of whether is an, ar or the like, not má.', 'whether');
        if (/^d'fhiafraigh$/.test(l) && [2, 3].some(function (z) { return W[i + z] && W[i + z].adj && W[i + z].l === 'má'; })) rep(i, i, 'After d\'fhiafraigh, if is an or ar, not má.', 'whether');
        if (/^(faoi|de|do|roimh|mar)$/.test(l) && /^(mb|gc|nd|bhf|bp|dt|ng)/.test(n) && !hasV && !/^(dtí|dtús|ndeara)$/.test(nl)) rep(i, i + 1, 'Does ' + l + ' put urú or séimhiú on the next word? Look again at ' + n + '.', 'len-ecl');
        if (l === 'na' && VOW.test(n) && n === nl && !t.start) rep(i, i + 1, 'What does na put before a vowel? h, or n- when it means of the (more than one).', 'na');
        if (/^(cé|cad)$/.test(l) && nl === 'tá') rep(i, i + 1, 'After ' + l + ', tá becomes atá.', 'atá');
        if (l === 'dá' && nl === 'mbeidh') rep(i, i + 1, 'Dá goes with the conditional: dá mbeadh.', 'dá');
        if (LIOM.test(l) && nl === 'ag' && n2 && some(cands(n2.w), isVN) && /^(maith|breá|fearr|mhaith|bhreá|fhearr|ghnách|gnách)$/.test(p)) rep(i, i + 2, 'After ' + p + ' ' + w + ', is ag needed before the verbal noun?', 'ag');
        if (LIOM.test(l) && /^(mhaith|bhreá|fhearr|féidir)$/.test(p) && vonly && nc.every(function (c) { return c.mut === '' && c.an.some(function (a) { return a.t === 'ord' && a.pn === 'tu'; }); })) rep(i, i + 1, 'Which form of the verb comes after ' + p + ' ' + w + '? The verbal noun.', 'verbal-noun');
        if (l === 'mhéad' && p === 'cé' && strictN && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 'p' && a.c === 'n' && a.f.gs !== c.b && a.f.w !== c.b && a.f.gp !== c.b; }); })) rep(i, i + 1, 'After cé mhéad the noun stays singular.', 'num-plural');
        if (/^(an|na|sa|san)$/.test(l) && /^(Meiriceá|Mheiriceá|Sasana|Shasana|tSasana)$/.test(n)) rep(i, i + 1, 'This country has no article in Irish: i Meiriceá, go Sasana.', 'country');
        if (l === 'an' && w === 'an' && /^(Gaeilge|Gearmáinis|Fraincis|Polainnis|Frainc|Gearmáin|Polainn|Gréig|Portaingéil)$/.test(n)) rep(i, i + 1, 'What happens to a feminine noun after an? Look again at ' + n + '.', 'an-fem');
        if (l === 'sa' && /^s[aeiouáéíóúlnr]/.test(n) && onlyN && nc.every(function (c) { return c.mut === '' && c.an.every(function (a) { return a.full && a.n === 's' && a.c === 'n' && a.f.g === 'f'; }); })) rep(i, i + 1, 'What happens to a feminine noun with s after sa? ts.', 'an-fem');
        if (l === 'an' && !t.start && onlyN && un && /^[bcfgmp]/i.test(n) && !prepAn && !/^(ní|cé|cad)$/.test(p) && nc.every(function (c) { return c.an.every(function (a) { return a.full && a.f.g === 'm' && a.n === 's' && a.c === 'g' && a.f.w !== c.b; }); })) rep(i, i + 1, 'Of the, with a masculine noun: what happens to the start of ' + n + '?', 'genitive');
        if (/^(lár|bun|barr|muintir|tús|deireadh)$/.test(GA.demutate(l)) && !/^(an|na|aon|gach|dá|sa|ó|don|den|ón)$/.test(p) && nl === 'an' && n2 && !FUNC[nn]) { var gq = cands(n2.w); if (!(nextTo(i + 2) && nextTo(i + 2).l === 'a') && (notGen(gq) || gq.length && gq.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 's' && a.f.g === 'f'; }); }))) rep(i, i + 2, 'Of the needs the genitive. Look again at ' + n + ' ' + n2.w + '.', 'genitive'); }
        if (obj > 0 && W[obj] && W[obj].adj && W[obj].l === 'na' && W[obj + 1] && W[obj + 1].adj && !(W[obj + 2] && W[obj + 2].adj && W[obj + 2].l === 'a')) { var pq = cands(W[obj + 1].w); if (/^[bcdfgpt]/.test(W[obj + 1].w) && nounOnly(pq) && pq.every(function (c) { return c.mut === '' && c.an.every(function (a) { return a.full && a.n === 'p'; }); })) rep(obj, obj + 1, 'Of the, with more than one: what does na do to the next word?', 'genitive'); }
        if (nl === 'a' && n2 && noun0(my) && mutable(n2.w) && !/^[sm]/.test(n2.w) && cands(n2.w).length && cands(n2.w).every(function (c) { return c.mut === '' && c.an.every(isVN); }) && W.slice(Math.max(0, i - 6), i).some(function (z) { return /^(liom|leat|leis|léi|linn|leo|caithfidh|caithfimid|chun|orm|ort|air|uirthi)$/.test(z.l); })) rep(i + 1, i + 2, 'To do something: a and the verbal noun with séimhiú. Look again at ' + n2.w + '.', 'a-vn');
        if (/^(áit)$/.test(GA.demutate(l).replace(/^t-/, '')) && p === 'an' && nl === 'a' && n2 && /^(bhí|tá|chuaigh|rinne|fuair|chonaic)$/.test(nn) && nextTo(i + 2) && /^(mé|tú|sé|sí|muid|siad)$/.test(nextTo(i + 2).l)) rep(i + 1, i + 2, 'The place where: which form of the verb comes after a here? Look again at ' + n2.w + '.', 'indirect');
        if (/^(de|do|ó|faoi|roimh)$/.test(l) && w !== 'Ó' && NAMES[n]) ask(i, w, n);

        /* word for word from English */
        if (l === 'isteach' && /^(cur|chur|chuir|cuir|cuireann|cuirfidh|chuirfinn|cuirim|gcuir|chuireann)$/.test(p) || l === 'isteach' && /^(mé|tú|sé|sí|muid|siad)$/.test(p) && /^(chuir|cuireann|cuirfidh|chuirfeadh)$/.test(pp)) {
          if (/^(le|leis|do|don)$/.test(nl)) for (var q = i + 2; q < Math.min(W.length, i + 5) && W[q].adj; q++) if (/^(b?ph?ost|bpost|obair|scoláireacht|cúrsa|gcúrsa|chúrsa|phost|folúntas|ról|áit)$/.test(W[q].l)) { rep(i - 1, q, 'Which preposition goes with cur isteach when you apply for a job?', 'cur-isteach'); break; }
        }
        if (/^(suim|spéis)$/.test(l) && n2 && false) ask(i, w, n);
        if (/^(sh?uim|spéis)$/.test(l) && /^(agam|agat|aige|aici|againn|agaibh|acu)$/.test(nl) && n2 && nn === 'ar') rep(i, i + 2, 'Which preposition goes with ' + l + '? ' + l + ' i.', 'preposition');
        if (/^d'fhiafraigh$/.test(l) && /^(mé|tú|sé|sí|muid|siad)$/.test(nl) && n2) {
          var fq = nextTo(i + 2); if (/^(é|í|iad|mé|tú)$/.test(nn) || nn === 'an' && fq && nounOnly(cands(fq.w)) && !verbOnly(fq.w)) rep(i, i + 2, 'D\'fhiafraigh mé de somebody. Is de missing?', 'fiafraigh');
        }
        if (/^(d'iarr|iarr)$/.test(l) && /^(mé|tú|sé|sí|muid|siad)$/.test(nl) && n2 && /^(dom|duit|dó|di|dúinn|daoibh|dóibh|de|díom|díot|díobh)$/.test(nn) && n2.l !== 'de') rep(i, i + 2, 'Which preposition goes with iarr when you ask somebody to do something? Iarr ar.', 'iarr');
        if (l === 'ag' && /^(éisteacht|féachaint|fanacht)$/.test(nl) && n2 && /^(an|na|mo|do)$/.test(nn)) { var eq = nextTo(i + 2); if (eq && !verbOnly(eq.w) && !(nn === 'an' && nl === 'féachaint' && /^(bhfuil|raibh|mbeidh|mbeadh)$/.test(eq.l))) rep(i, i + 2, { éisteacht: 'You listen le something: ag éisteacht leis an.', féachaint: 'You look ar something: ag féachaint ar an.', fanacht: 'You wait le something: ag fanacht leis an.' }[nl], 'preposition'); }
        if (/^(sin|seo)$/.test(l) && /^(é|í|iad)$/.test(nl) && n2 && /^(an|na)$/.test(nn)) { var x3 = nextTo(i + 2), x4 = x3 && nextTo(i + 3), x5 = x4 && nextTo(i + 4); if (x4 && x4.l === 'cé' && x5 && /^(a|atá)$/.test(x5.l)) rep(i + 3, i + 4, 'Who and which are just a here. Leave out cé.', 'cé'); }
        if (l === 'sin' && nl === 'cad' && n2 && nn === 'a') rep(i, i + 2, 'That is what: Sin a. Leave out cad.', 'english');
        if (l === 'fáil' && /^(pósta|phósta)$/.test(nl) || /^(fuair|gheobhaidh)$/.test(l) && /^(sé|sí|siad|mé|muid)$/.test(nl) && n2 && nn === 'pósta') rep(i, l === 'fáil' ? i + 1 : i + 2, 'To get married is one verb: pós.', 'english');
        if (l === 'níos' && nl === 'mó' && n2 && cands(n2.w).length && cands(n2.w).every(function (c) { return c.an.every(function (a) { return a.p === 'a'; }); })) rep(i, i + 2, 'More + adjective: níos and one form of the adjective. Look up ' + n2.w + '.', 'comparison');
        if (l === 'rinne' && n2 && nn === 'dearmad' && W[i + 3] && W[i + 3].adj && W[i + 3].l === 'chun') rep(i, i + 3, 'Dearmad has no chun after it: Rinne mé dearmad glaoch.', 'english');
        /* panel r3: the Watch outs of the lessons, as patterns */
        if (l === 'is' && t.start && /^(mé|tú|muid|sibh|sinn)$/.test(nl) && n2 && !/^(an|na|a|féin|atá|ar|ag|as|i|ó|sa|san|le|leis|mise|é|í|iad|mo|do|ár|bhur|go|nach|ná|seo|sin)$/.test(nn) && !/^[A-ZÁÉÍÓÚ]/.test(n2.w) && cands(n2.w).length) rep(i, i + 2, 'Is or tá? With is the noun comes first: Is dalta mé. With an adjective, tá: Tá mé tuirseach.', 'is-mé');
        if (l === 'is' && t.start && n2 && /^(sé|sí|siad)$/.test(nn) && nounOnly(nc) && !nextTo(i + 2)) rep(i + 2, i + 2, 'After is, use é, í or iad.', 'is-é');
        if (l === 'as' && n === 'Éire') rep(i, i + 1, 'From Ireland: as Éirinn.', 'éire');
        if (l === 'an' && /^(sé|sí|mé|tú|muid|siad|sibh|é|í|iad)$/.test(p) && /^(tá|bhí|níl|beidh|bhfuil|raibh|bíonn|táim|táimid)$/.test(pp) && some(nc, isA) && !noun) rep(i, i + 1, 'Very is one word with a hyphen: an-' + (/^[dts]/i.test(n) ? n : L(n)) + '.', 'an-');
        if (l === 'go' && /^(sásta|tuirseach|tinn|gnóthach|beag|ard|óg|sean|ocrach|réidh|fliuch|tirim|blasta|saibhir|bocht|ciúin|lag|deacair|éasca|daor|leisciúil|cairdiúil|cliste)$/.test(nl) && p && (/^(tá|bhí|níl|beidh|bhfuil|raibh|bíonn|táim|táimid|nílim|bhíos)$/.test(p) || /^(tá|bhí|níl|beidh|bhfuil|raibh|bíonn)$/.test(pp) && /^(mé|tú|sé|sí|muid|sibh|siad)$/.test(p))) { /* the learner's own verb and person (panel r4: not Tá mé deacair for Níl sé go deacair) */
          var pron = /^(mé|tú|sé|sí|muid|sibh|siad)$/.test(p), vb = pron ? pp : p, said = (pron ? W[i - 2].w + ' ' + W[i - 1].w : W[i - 1].w) + ' ' + n;
          rep(i, i + 1, 'After ' + vb + ', ' + n + ' takes no go: ' + said.charAt(0).toUpperCase() + said.slice(1) + '. Only a few words take go, like go maith, go breá, go hiontach.', 'go-adj'); }
        if (l === 'an' && (p === 'idir' || p === 'dtí' && pp === 'go') && GA.isLenited(n) && nc.length && nc.every(function (c) { return c.mut === 'L' && c.an.every(function (a) { return isN(a) && a.f.g === 'm'; }) && c.an.some(function (a) { return a.c === 'n' && a.n === 's'; }); })) rep(i, i + 1, 'After ' + (p === 'idir' ? 'idir an' : 'go dtí an') + ', ' + GA.demutate(n) + ' does not change: ' + w + ' ' + GA.demutate(n) + '.', 'go-dti');
        /* after tá, bhí ... the word sé is he; any other number there counts (panel r4: Tá trí chapaill) */
        if (/^(dhá|trí|ceithre|cúig|sé|seacht|ocht|naoi|deich)$/.test(l) && !(l === 'sé' && /^(tá|bhí|níl|is|go|nach|an|ní|dúirt|deir)$/.test(p)) && !(l === 'sé' && i > 0 && some(cands(W[i - 1].w), isV)) && noun && numPlural(nc)) {
          if (nc.some(function (c) { return c.an.some(function (a) { return lex.person[a.f.w]; }); }) || l !== 'sé') numPl(i, w, nc);
        }
        if (/^m'[^aeiouáéíóú]/i.test(w) && !/^m'fh[aeiouáéíóúlr]/i.test(w)) rep(i, i, 'M\' is only for a vowel or fh. Before ' + w.slice(2) + ': mo ' + L(w.slice(2)) + '.', 'mo');
        if (some(my, function (a) { return isV(a) && a.v === 'íoc'; }) && (/^(do|don)$/.test(nl) ? n2 : /^(mé|tú|sé|sí|muid|sibh|siad)$/.test(nl) && n2 && /^(do|don)$/.test(nn) && nextTo(i + 2))) { var ip = /^(do|don)$/.test(nl) ? n2 : nextTo(i + 2), ipw = GA.demutate(ip.l === 'an' && nextTo(W.indexOf(ip)) ? nextTo(W.indexOf(ip)).w : ip.w); if (!lex.person[ipw] && !NAMES[ipw] && !/^[A-ZÁÉÍÓÚ]/.test(ipw)) rep(i, W.indexOf(ip) - 1, 'To pay for something is íoc as: D\'íoc mé as an ticéad.', 'íoc'); }
        if (some(my, function (a) { return isV(a) && a.v === 'scríobh' && a.t === 'caite'; }) && /^(scríobh|níor|nár|gur|ar)$/.test(l) === (l === 'scríobh') && n2 && /^(dom|duit|dó|di|dúinn|daoibh|dóibh)$/.test(nn) && !FUNC[nl] || l === 'scríobh' && n2 && /^(éinne|duine|sé|sí|mé|tú|siad|muid)$/.test(nl) && /^(dom|duit|dó|di|dúinn|daoibh|dóibh)$/.test(nn)) { var sx = nextTo(i + 2); /* Scríobh sé dom é: wrote it for me (panel r4) */ if (!(sx && /^(é|í|iad|sin|seo|an|na|litir|nóta|amhrán|dán|píosa|alt)$/.test(sx.l))) rep(i, i + 2, 'Wrote to somebody is scríobh chuig: Scríobh sí chugam.', 'scríobh'); }
        /* glaoigh ... amach is to call out (Ghlaoigh sé na huimhreacha amach, panel r4) */
        if (/^(ghlaoigh|glaoigh|glaoim|glaonn|glaofaidh)$/.test(l) && /^(mé|tú|sé|sí|muid|sibh|siad)$/.test(nl) && n2 && !/(^|[^\p{L}])amach(?![\p{L}])/iu.test(src.slice(n2.e).split(/[.!?;\n]/)[0] || '') && (/^(an|na)$/.test(nn) || /^[A-ZÁÉÍÓÚ]/.test(n2.w) && NAMES[n2.w])) rep(i, i + 2, 'To phone somebody is glaoigh ar: Ghlaoigh mé ar an oifig.', 'glaoigh');
        if (GA.isLenited(w) && !/^(ní|níor|an|ar|go|gur|nach|nár|ná|mura|murar|cá|cár|sula|sular|dá|a)$/.test(p) && /^(é|í|iad|mé|thú|sinn|sibh)$/.test(nl) && my.length && my.every(function (c) { return c.mut === 'L' && c.an.every(isV); }) && some(my, function (a) { return a.pn === 'saor' && a.t === 'caite'; })) rep(i, i, 'No séimhiú on this form of the past: ' + GA.demutate(w) + ' ' + n + '.', 'saor');
        if (l === 'a' && /^(é|í|iad|sin|seo)$/.test(p) && mutable(n) && !/^[sm]/i.test(n) && nc.length && nc.every(function (c) { return c.mut === '' && c.an.every(isVN); })) ask(i, w, n);
        if (l === 'na' && GA.isEclipsed(n) && nc.length && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.full && a.n === 's' && a.f.gp && a.f.gp !== c.b; }); })) rep(i, i + 1, 'After na the plural has its own form: na ' + GA.eclipse(nc[0].an[0].f.gp) + '.', 'na-gp');
        if (l === 'beirt' && nc.length && nc.every(function (c) { return c.an.every(function (a) { return isN(a) && a.n === 'p' && a.c === 'n' && a.f.gp && a.f.gp !== c.b; }); })) rep(i, i + 1, 'After beirt the noun is not this plural: beirt ' + L(nc[0].an[0].f.w) + '.', 'beirt');
        if (l === 'na' && nl === 'muintir') rep(i, i + 1, 'Muintir is one word for a group, and singular: an mhuintir.', 'muintir');
        /* panel r2 */
        if (l === 'de' && /^(Márta|Bealtaine|Meitheamh|Feabhra|Samhain|Mí)$/.test(n)) ask(i, w, n);
        if (l === 'tine' && nl === 'cnámh') ask(i, w, n);
        if (l === 'an' && /^(ar|ag|as|chuig|leis|roimh|thar|tríd|um)$/.test(p) && /^[dt]h[aeiouáéíóúlrn]/.test(nl) && !/^th?é$/.test(nl) && noun) rep(i - 1, i + 1, 'After ' + p + ' an, d and t stay as they are. Look again at ' + n + '.', 'an-dt');
        if (l === 'is' && t.start && /^(maith|breá|fearr|fuath|féidir|cuimhin|dóigh)$/.test(nl) && n2 && /^(leat|libh)$/.test(nn)) { var qe = src.slice(t.e).search(/[.!?\n]/); if (qe >= 0 && src.charAt(t.e + qe) === '?' && !/,|\bnach\b/.test(src.slice(t.e, t.e + qe))) rep(i, i + 2, 'A question with is begins another way. Which little word asks?', 'is-question'); }
        if (l === 'dá' && nl === 'bhfuil' && (t.start || /,/.test(prevGap))) rep(i, i + 1, 'Dá goes with would: dá mbeadh. For a real if: má tá.', 'dá');
        if (l === 'ar' && nl === 'barr' && n2 && /^(an|na)$/.test(nn)) ask(i, w, n);
        if (/^(is|ba|ní|nach|gur)$/.test(l) && nl === 'fear' && n2 && /^(liom|leat|leis|léi|linn|libh|leo)$/.test(nn)) rep(i, i + 2, 'How is better spelt? Fear is man.', 'fearr');
        if (/^(daoine|páistí|fir|mná|cailíní|buachaillí|múinteoirí|cairde|tithe|rudaí|leabhair|seandaoine)$/.test(l) && p === 'na' && /^(óg|[mb]h?(ór|eag)|dh?eas|bh?ocht|ch?iúin)$/.test(nl)) rep(i, i + 1, 'More than one: what does ' + n + ' add?', 'plural-adj');
        if (l === 'an' && n === 'comhairle' && !/^(ar|ag|as|chuig|leis|roimh|thar|tríd|um)$/.test(p)) ask(i, w, n);
        if (/^(bailiú|gearradh|ceannach|díol|baint|cruinniú)$/.test(l) && p === 'ag' && nl === 'adhmad') rep(i, i + 1, 'After ag and the verb, the noun is in the genitive. What becomes of ' + n + '?', 'vn-gen');
        if (/^a$/.test(l) && i > 0 && NAMES[n] && src.slice(W[i - 1].e, t.s).indexOf(',') >= 0 && /^[A-ZÁÉÍÓÚ]/.test(n) && mutable(n) && !GA.isLenited(n) && /^\s*([.,!?]|$)/.test(src.slice(W[i + 1].e)) && !/^S[cfmptv]/.test(n)) ask(i, 'a', n);
      }
      /* the lessons' own warnings, word for word */
      var sents = [], si = 0; W.forEach(function (t, i) { if (t.start && i) si++; t.si = si; });
      function sentOf(k) { return ' ' + W.filter(function (t) { return t.si === k; }).map(function (t) { return t.l.replace(/[’‘]/g, "'"); }).join(' ') + ' '; }
      WATCH.forEach(function (w) {
        for (var i = 0; i + w.bad.length <= W.length; i++) {
          var ok = true; for (var k = 0; k < w.bad.length && ok; k++) { var t = W[i + k]; ok = t.l.replace(/[’‘]/g, "'") === w.bad[k] && (k === 0 || t.adj); }
          if (!ok) continue; var j = i + w.bad.length - 1, sn = sentOf(W[i].si);
          if (w.right.some(function (r) { return r && (' ' + w.bad.join(' ') + ' ').indexOf(' ' + r + ' ') < 0 && sn.indexOf(' ' + r + ' ') >= 0; })) continue;
          if (w.end && W[j + 1] && W[j + 1].si === W[j].si) continue;
          if (!out.some(function (o) { return o.start < W[j].e && o.end > W[i].s; })) rep(i, j, w.say, 'watch');
        }
      });
      if (opts.spell) W.forEach(function (t, i) { if (t.start && /^[A-ZÁÉÍÓÚ]/.test(t.w) && !/^[A-ZÁÉÍÓÚ][a-záéíóú]/.test(t.w) || out.some(function (o) { return o.start <= t.s && o.end >= t.e; })) return; var m = spelling(t.start ? t.w.charAt(0).toLowerCase() + t.w.slice(1) : t.w); if (m) rep(i, i, m, 'spelling'); });
      return out.sort(function (a, b) { return a.start - b.start; });
    };
  }
  var api = { make: make };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GAProof = api;
})(typeof window !== 'undefined' ? window : globalThis);
