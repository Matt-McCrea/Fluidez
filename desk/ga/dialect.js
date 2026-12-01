/* LÍOFA desk: answers in another form of Irish. A learner from school, or from Connacht, Munster or Ulster, may type a right sentence in
 * a form the course does not write. GADialect.make({ verbs, GA }) -> match(given, accepted[]) -> null or { kind: 'same' | 'dialect', notes: [...], tags: [...] }.
 *   SAME: two forms that are both standard or both ordinary words for one thing (céard and cad, cluin and clois, fón and guthán): right, nothing said.
 *   FORM: a form that is not the standard one (rabh, bhíos, daofa): right, with a note that names the standard form.
 * Forms checked in Ó Dónaill (Foclóir Gaeilge Béarla) and An Caighdeán Oifigiúil 2017. Tested by tools/ga/test-dialect.js. */
(function (root) {
  'use strict';
  var U = 'Ulster', C = 'Connacht', M = 'Munster', CU = 'Connacht and Ulster', MU = 'Munster and Ulster', X = '';
  /* [form, standard, where]: whole words or phrases, one direction only */
  var FORM = [['rabh', 'raibh', CU], ['caidé', 'cad é', U], ['goidé', 'cad é', U], ['tuige', 'cén fáth', C], ['an mó', 'cé mhéad', M],
    ['inteacht', 'éigin', U], ['eicínt', 'éigin', C], ['eicint', 'éigin', C], ['ariamh', 'riamh', CU], ['aríst', 'arís', C], ['in éindí', 'in éineacht', C], ['thar n-ais', 'ar ais', M],
    ['anso', 'anseo', M], ['ansan', 'ansin', M], ['fríd', 'tríd', U], ['fá', 'faoi', U], ['fán', 'faoin', U], ['fé', 'faoi', M], ['fén', 'faoin', M], ['roim', 'roimh', M], ['tré', 'trí', MU], ['fhéin', 'féin', C],
    ['dhom', 'dom', X], ['domh', 'dom', U], ['dhuit', 'duit', X], ['dhó', 'dó', X], ['dhi', 'di', X], ['dhúinn', 'dúinn', X], ['dhaoibh', 'daoibh', X], ['dhóibh', 'dóibh', X], ['daofa', 'dóibh', U], ['dófa', 'dóibh', C], ['díofa', 'díobh', CU],
    ['dhíom', 'díom', X], ['dhíot', 'díot', X], ['leofa', 'leo', CU], ['acub', 'acu', C], ['orthub', 'orthu', C], ['bhuaim', 'uaim', C], ['bhuait', 'uait', C], ['bhuaidh', 'uaidh', C], ['bhuaithi', 'uaithi', C], ['bhuainn', 'uainn', C], ['bhuaibh', 'uaibh', C], ['bhuathu', 'uathu', C],
    ['feiscint', 'feiceáil', M], ['cloisint', 'cloisteáil', M], ['fanúint', 'fanacht', M], ['ceannacht', 'ceannach', C], ['leanacht', 'leanúint', CU], ['tíocht', 'teacht', C], ['ag goil', 'ag dul', CU], ['tosnú', 'tosú', M], ['thosnaigh', 'thosaigh', M], ['tosnaíonn', 'tosaíonn', M], ['tosnóidh', 'tosóidh', M], ['tosnaím', 'tosaím', M], ['tosnaigh', 'tosaigh', M],
    ['toiseacht', 'tosú', U], ['thoisigh', 'thosaigh', U], ['toisíonn', 'tosaíonn', U], ['toiseoidh', 'tosóidh', U], ['toisím', 'tosaím', U], ['toisigh', 'tosaigh', U], ['foscail', 'oscail', U], ["d'fhoscail", "d'oscail", U], ['foscailte', 'oscailte', U], ['foscailt', 'oscailt', U], ['fosclaíonn', 'osclaíonn', U], ['fosclóidh', 'osclóidh', U],
    ['chím', 'feicim', M], ['chíonn', 'feiceann', M], ['chímid', 'feicimid', M], ['chífidh', 'feicfidh', M], ['chífimid', 'feicfimid', M], ['chífinn', "d'fheicfinn", M], ['chífeadh', "d'fheicfeadh", M], ['tchím', 'feicim', U], ['tchíonn', 'feiceann', U], ['tchí', 'feiceann', U], ['tchífidh', 'feicfidh', U], ['chonac', 'chonaic mé', M],
    ['raghaidh', 'rachaidh', M], ['raghad', 'rachaidh mé', M], ['raghainn', 'rachainn', M], ['raghadh', 'rachadh', M], ['raghaimid', 'rachaimid', M], ['raghaimis', 'rachaimis', M], ['gheibhim', 'faighim', MU], ['gheibheann', 'faigheann', MU], ['gheibhimid', 'faighimid', MU],
    ['chuaidh', 'chuaigh', X], ['deireann', 'deir', X], ['dúrt', 'dúirt mé', M], ['deinim', 'déanaim', M], ['deineann', 'déanann', M], ['deinimid', 'déanaimid', M], ['rinn', 'rinne', U],
    ['taoi', 'tá tú', M], ['tánn tú', 'tá tú', M], ['táid siad', 'tá siad', M], ['táid', 'tá siad', M], ['bead', 'beidh mé', M], ['ná fuil', 'nach bhfuil', M], ['ná raibh', 'nach raibh', M], ['chan fhuil', 'níl', U], ['char', 'níor', U],
    ['fataí', 'prátaí', C], ['bhfataí', 'bprátaí', C], ['fhataí', 'phrátaí', C], ['préataí', 'prátaí', U], ['phréataí', 'phrátaí', U], ['bpréataí', 'bprátaí', U], ['bomaite', 'nóiméad', U], ['bhomaite', 'nóiméad', U], ['mbomaite', 'nóiméad', U], ['bomaití', 'nóiméid', U],
    ['madadh', 'madra', U], ['mhadadh', 'mhadra', U], ['tig liom', 'is féidir liom', U], ['tig leat', 'is féidir leat', U], ['an dtig leat', 'an féidir leat', U], ['an dtig liom', 'an féidir liom', U], ['ní thig liom', 'ní féidir liom', U], ['ní thig leat', 'ní féidir leat', U], ['ní thig linn', 'ní féidir linn', U], ['gaeilic', 'gaeilge', U], ['gaeilg', 'gaeilge', U], ['ngaeilic', 'ngaeilge', U], ['gaolainn', 'gaeilge', M], ['ngaolainn', 'ngaeilge', M], ['ag báisteach', 'ag cur báistí', C], ['caithte', 'caite', X], ['comh', 'chomh', X]];
  /* either way round, nothing said */
  var SAME = [['céard', 'cad'], ['cad é a', 'cad a'], ['cad é atá', 'cad atá'], ['cén uair a', 'cathain a'], ['cá huair a', 'cathain a'], ['cén uair atá', 'cathain atá'], ['cá huair atá', 'cathain atá'], ['cén uair is', 'cathain is'], ['cén áit a', 'cá'], ['cén áit ar', 'cár'],
    ['cad chuige a', 'cén fáth a'], ['cad chuige ar', 'cén fáth ar'], ['cad ina thaobh a', 'cén fáth a'], ['cad ina thaobh ar', 'cén fáth ar'], ['cad fáth a', 'cén fáth a'], ['cad fáth ar', 'cén fáth ar'], ['cén chaoi a bhfuil', 'conas atá'], ['cad é mar atá', 'conas atá'], ['conas tá', 'conas atá'], ['cén chaoi a raibh', 'conas a bhí'], ['cad é mar a bhí', 'conas a bhí'],
    ['cárb as', 'cad as'], ['cé as', 'cad as'], ['cá as', 'cad as'], ['fosta', 'freisin'], ['tada', 'dada'], ['faic', 'dada'], ['uilig', 'go léir'], ['ar fad', 'go léir'], ['go fóill', 'fós'], ['i dtólamh', 'i gcónaí'], ['an uair a', 'nuair a'], ['sílim', 'ceapaim'], ['seo thart', 'seo caite'],
    ['cionn is', 'toisc'], ['de bhrí', 'toisc'], ['as siocair', 'toisc'], ['siúd is', 'cé'], ['bíodh is', 'cé'], ['más é do thoil é', 'le do thoil'], ["má's é do thoil é", 'le do thoil'], ['ag cur fearthainne', 'ag cur báistí'], ['ag fearthainn', 'ag cur báistí'],
    ['ag amharc', 'ag féachaint'], ['ag breathnú', 'ag féachaint'], ["d'amharc", "d'fhéach"], ['bhreathnaigh', "d'fhéach"], ['níor amharc', 'níor fhéach'], ['níor bhreathnaigh', 'níor fhéach'], ['amharcann', 'féachann'], ['breathnaíonn', 'féachann'], ['amharcaim', 'féachaim'], ['breathnaím', 'féachaim'], ['amharcfaidh', 'féachfaidh'], ['breathnóidh', 'féachfaidh'], ['amharc ar', 'féach ar'], ['breathnaigh ar', 'féach ar'],
    ['druid', 'dún'], ['dhruid', 'dhún'], ['druidte', 'dúnta'], ['druideann', 'dúnann'], ['druidfidh', 'dúnfaidh'],
    ['níor dhein', 'ní dhearna'], ['ar dhein', 'an ndearna'], ['gur dhein', 'go ndearna'], ['nár dhein', 'nach ndearna'], ['níor dheineamar', 'ní dhearnamar'], ['níor deineadh', 'ní dhearnadh'], ['dhein', 'rinne'], ['dheineamar', 'rinneamar'], ['deineadh', 'rinneadh']];
  /* words for one thing, with whatever the start has: first the one compared */
  var WORDS = [['guthán', 'fón', 'teileafón'], ['gar', 'fabhar'], ['madra', 'gadhar'], ['carr', 'gluaisteán']];

  function make(o) {
    var G = o.GA, one = Object.create(null), we = Object.create(null), munster = Object.create(null), they = Object.create(null), clu = Object.create(null);
    function put(m, k, v) { if (k && v && k !== v) { (m[k] = m[k] || []).indexOf(v) < 0 && m[k].push(v); } }
    function F(pt, v, t, p) { try { return G.formAfter(pt, v, t, p); } catch (e) { return null; } }
    (o.verbs || []).forEach(function (v) {
      ['lait', 'gnathlait', 'caite', 'fhaist', 'coinn', 'gnath'].forEach(function (t) {
        if (!v.f[t] || !v.f[t].se) return;
        ['', 'ní', 'an', 'go', 'nach', 'a', 'dá'].forEach(function (pt) {
          var b = F(pt, v, t, 'se'), m = F(pt, v, t, 'muid'), s = F(pt, v, t, 'siad'), f;
          if (!b) return;
          put(we, b, m); if (t === 'coinn' || t === 'gnath') put(they, b, s);
          if (t === 'caite' && m && v.v !== 'abair') { f = m.replace(/amar$/, ''); if (f === m) f = m.replace(/omar$/, ''); f = f.replace(/o$/, '');
            var br = /omar$/.test(m) ? 'o' : 'a'; put(munster, f + br + 's', b + ' mé'); put(munster, f + br + 'dar', b + ' siad'); }
          if (t === 'fhaist' && /(f|fa)idh$/.test(b)) put(munster, b.replace(/faidh$/, 'fad').replace(/fidh$/, 'fead'), b + ' mé');
          if (t === 'fhaist' && /eoidh$|óidh$/.test(b)) put(munster, b.replace(/óidh$/, 'ód').replace(/eoidh$/, 'eod'), b + ' mé');
        });
        if (v.v === 'clois') Object.keys(v.f[t]).forEach(function (p) { ['', 'ní', 'an'].forEach(function (pt) { var w = F(pt, v, t, p); if (w && /clois/.test(w)) clu[w.replace('clois', 'cluin')] = w; if (w && /chlois/.test(w)) clu[w.replace('chlois', 'chluin')] = w; }); });
      });
    });
    clu.cluinstin = 'cloisteáil'; clu.chluinstin = 'chloisteáil'; clu.cluinte = 'cloiste';
    function pad(s) { return ' ' + s + ' '; }
    function rep(s, a, b) { var p = ' ' + a + ' ', r = ' ' + b + ' ', n = 0; while (s.indexOf(p) >= 0 && n++ < 6) s = s.replace(p, r); return s; }
    function words(s, fn) { return s.replace(/[^ ]+/g, fn); }
    /* the same start on another word: ar ghuthán for ar fhón */
    function startOf(w, base) { return w === base ? 'n' : w === G.lenite(base) ? 'l' : w === G.eclipse(base) ? 'e' : ''; }
    function same(s) {
      SAME.forEach(function (x) { s = rep(s, x[0], x[1]); });
      s = s.replace(/ chomh maith $/, ' freisin ');
      s = s.replace(/ iontach (?=[^ ])([^ ]+)/g, function (m, w) { return ' an-' + (/^[dts]/.test(w) ? w : G.lenite(w)); });
      if (/ [gd]?c?h?u(?:ir|r)[^ ]* /.test(s) || / (chuir|cur|fuair|faigh) /.test(s)) s = s.replace(/ (scairt|glao|scairt ghutháin) /g, ' glaoch ');
      s = words(s, function (w) {
        if (clu[w]) return clu[w];
        for (var i = 0; i < WORDS.length; i++) for (var k = 1; k < WORDS[i].length; k++) { var st = startOf(w, WORDS[i][k]), b = WORDS[i][0]; if (st) return st === 'n' ? b : st === 'l' ? G.lenite(b) : G.eclipse(b); }
        return w;
      });
      return s;
    }
    /* every reading with "muid" turned into the one word form */
    function weForms(s) {
      var out = [s], m = / ([^ ]+) muid /.exec(s); if (!m) return out;
      var w = m[1], l = (we[w] || []).slice(), g;
      if (!l.length) { g = w.replace(/eann$/, 'imid').replace(/aíonn$/, 'aímid').replace(/íonn$/, 'ímid').replace(/ann$/, 'aimid').replace(/faidh$/, 'faimid').replace(/fidh$/, 'fimid').replace(/óidh$/, 'óimid').replace(/eoidh$/, 'eoimid').replace(/feadh$/, 'fimis').replace(/fadh$/, 'faimis').replace(/eodh$/, 'eoimis').replace(/ódh$/, 'óimis'); if (g !== w) l.push(g); }
      l.forEach(function (x) { out.push(s.replace(m[0], ' ' + x + ' ')); });
      return out;
    }
    /* one step: every way to put one thing into the standard -> [[text, tag, from, to, where]] */
    function steps(s) {
      var out = [], m, re;
      FORM.forEach(function (f) { if (s.indexOf(' ' + f[0] + ' ') >= 0) out.push([rep(s, f[0], f[1]), 'form', f[0], f[1], f[2]]); });
      re = / ([^ ]+)(?= )/g; while ((m = re.exec(s))) {
        (munster[m[1]] || []).forEach(function (x) { out.push([rep(s, m[1], x), 'form', m[1], x, M]); });
        if ((m[1] === 'chuile' || m[1] === 'achan') && (re.lastIndex < s.length - 1)) { var nx = / (chuile|achan) ([^ ]+) /.exec(s); if (nx) out.push([s.replace(nx[0], ' gach ' + G.demutate(nx[2]) + ' '), 'form', nx[1], 'gach', nx[1] === 'achan' ? U : C]); }
      }
      if ((m = / cha ([^ ]+) /.exec(s))) { var b = G.lenite(G.demutate(m[1])); out.push([s.replace(m[0], ' ní ' + (m[1] === 'raibh' || m[1] === 'rabh' ? 'raibh' : b) + ' '), 'form', 'cha', 'ní', U]); }
      if ((m = / ([^ ]+) muid /.exec(s))) weForms(s).slice(1).forEach(function (x) { out.push([x, 'muid', m[1] + ' muid', x.slice(m.index).trim().split(' ')[0], '']); });
      if ((m = / ([^ ]+) siad /.exec(s))) (they[m[1]] || []).forEach(function (x) { out.push([s.replace(m[0], ' ' + x + ' '), 'siad', m[1] + ' siad', x, '']); });
      re = / ((?:ag|ar|as|chuig|faoi|le|leis|ó|roimh|thar|tríd|um) an|faoin|ón) ([bcfgp]h[^ ]+)/g; while ((m = re.exec(s))) { var e = G.eclipse(G.demutate(m[2])); out.push([s.replace(m[0], ' ' + m[1] + ' ' + e), 'uru', m[1] + ' ' + m[2], m[1] + ' ' + e, U]); }
      re = / (sa|den|don) (mb|gc|nd|ng|bp|dt|bhf)([^ ]+)/g; while ((m = re.exec(s))) { var d = G.demutate(m[2] + m[3]), l = /^[dt]/.test(d) ? d : G.lenite(d), a = m[1] === 'sa' && /^f/.test(d) && !/^f[lr]/.test(d) ? 'san' : m[1]; out.push([s.replace(m[0], ' ' + a + ' ' + l), 'sa', m[1] + ' ' + m[2] + m[3], a + ' ' + l, m[1] === 'sa' ? C : M]); }
      return out;
    }
    function key(s) { return same(pad(s)).trim(); }
    return function match(given, accepted) {
      var g = G.fold(given); if (!g) return null;
      var acc = []; (accepted || []).forEach(function (x) { weForms(pad(G.fold(x))).forEach(function (y) { acc.push(y.trim()); }); });
      var keys = acc.map(key), k0 = key(g), r0 = G.check(k0, keys);
      if (r0 !== 'wrong') return { kind: 'same', near: r0 === 'near', notes: [], tags: [] };
      var seen = {}, level = [[pad(g), []]], i, depth; seen[pad(g)] = 1;
      for (depth = 0; depth < 4 && level.length; depth++) {
        var next = [];
        for (i = 0; i < level.length && next.length < 60; i++) steps(level[i][0]).forEach(function (st) { if (!seen[st[0]]) { seen[st[0]] = 1; next.push([st[0], level[i][1].concat([st])]); } });
        for (i = 0; i < next.length; i++) { var r = G.check(key(next[i][0].trim()), keys); if (r !== 'wrong') return { kind: 'dialect', near: r === 'near', std: next[i][0].trim(), notes: next[i][1].map(note), tags: next[i][1].map(function (z) { return z[1]; }), steps: next[i][1] }; }
        level = next;
      }
      return null;
    };
  }
  function note(st) {
    var a = st[2], b = st[3], w = st[4];
    if (st[1] === 'muid') return a + ' and ' + b + ' are both standard.';
    if (st[1] === 'siad') return a + ' is what many people say. It is not the standard form: ' + b + '.';
    if (st[1] === 'uru') return a + ' is the Ulster way, and standard too. This course writes ' + b + '.';
    if (st[1] === 'sa') return a + ' is allowed too (' + w + '). This course writes ' + b + '.';
    return a + (w ? ' is a ' : ' is a common ') + (w ? w + ' form' : 'form') + ', not the standard one: ' + b + '.';
  }
  /* units whose very point is to put dialect into the standard: there the answer is not taken, and the note says why */
  var POINT = { 'b2-21': 1 };
  var A = { make: make, FORM: FORM, SAME: SAME, POINT: POINT };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.GADialect = A;
})(typeof window !== 'undefined' ? window : this);
