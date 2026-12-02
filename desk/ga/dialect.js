/* LÍOFA desk: answers in another form of Irish. A learner from school, or from Connacht, Munster or Ulster, may type a right sentence in
 * a form the course does not write. GADialect.make({ verbs, GA }) -> match(given, accepted[]) -> null or { kind: 'same' | 'dialect', notes: [...], tags: [...] }.
 *   SAME: two forms that are both standard or both ordinary words for one thing (céard and cad, cluin and clois, tig liom and is féidir liom): right, nothing said.
 *   FORM: a form that is not the standard one (rabh, bhíos, daofa): right, with a note that names the standard form.
 * Forms checked in Ó Dónaill (Foclóir Gaeilge Béarla) and An Caighdeán Oifigiúil 2017. Tested by tools/ga/test-dialect.js. */
(function (root) {
  'use strict';
  var U = 'Ulster', C = 'Connacht', M = 'Munster', CU = 'Connacht and Ulster', MU = 'Munster and Ulster', X = '';
  /* [form, standard, where]: whole words or phrases, one direction only */
  var FORM = [['rabh', 'raibh', CU], ['caidé', 'cad é', U], ['goidé', 'cad é', U], ['tuige', 'cén fáth', C], ['an mó', 'cé mhéad', M], ['canathaobh', 'cad ina thaobh', M],
    ['inteacht', 'éigin', U], ['eicínt', 'éigin', C], ['eicint', 'éigin', C], ['ariamh', 'riamh', CU], ['aríst', 'arís', C], ['in éindí', 'in éineacht', C], ['thar n-ais', 'ar ais', M],
    ['anso', 'anseo', M], ['ansan', 'ansin', M], ['fríd', 'tríd', U], ['fá', 'faoi', U], ['fán', 'faoin', U], ['fé', 'faoi', M], ['fén', 'faoin', M], ['roim', 'roimh', M], ['tré', 'trí', MU], ['fhéin', 'féin', C],
    ['dhom', 'dom', X], ['domh', 'dom', U], ['dhuit', 'duit', X], ['dhó', 'dó', X], ['dhi', 'di', X], ['dhúinn', 'dúinn', X], ['dhaoibh', 'daoibh', X], ['dhóibh', 'dóibh', X], ['daofa', 'dóibh', U], ['dófa', 'dóibh', C], ['díofa', 'díobh', CU],
    ['dhíom', 'díom', X], ['dhíot', 'díot', X], ['leofa', 'leo', CU], ['acub', 'acu', C], ['orthub', 'orthu', C], ['bhuaim', 'uaim', C], ['bhuait', 'uait', C], ['bhuaidh', 'uaidh', C], ['bhuaithi', 'uaithi', C], ['bhuainn', 'uainn', C], ['bhuaibh', 'uaibh', C], ['bhuathu', 'uathu', C],
    ['feiscint', 'feiceáil', M], ['cloisint', 'cloisteáil', M], ['fanúint', 'fanacht', M], ['ceannacht', 'ceannach', X], ['leanacht', 'leanúint', CU], ['tíocht', 'teacht', C], ['ag goil', 'ag dul', CU], ['tosnú', 'tosú', M], ['thosnaigh', 'thosaigh', M], ['tosnaíonn', 'tosaíonn', M], ['tosnóidh', 'tosóidh', M], ['tosnaím', 'tosaím', M], ['tosnaigh', 'tosaigh', M],
    ['toiseacht', 'tosú', U], ['thoisigh', 'thosaigh', U], ['toisíonn', 'tosaíonn', U], ['toiseoidh', 'tosóidh', U], ['toisím', 'tosaím', U], ['toisigh', 'tosaigh', U], ['foscail', 'oscail', U], ["d'fhoscail", "d'oscail", U], ['foscailte', 'oscailte', U], ['foscailt', 'oscailt', U], ['fosclaíonn', 'osclaíonn', U], ['fosclóidh', 'osclóidh', U],
    ['chím', 'feicim', M], ['chíonn', 'feiceann', M], ['chímid', 'feicimid', M], ['chífidh', 'feicfidh', M], ['chífimid', 'feicfimid', M], ['chífinn', "d'fheicfinn", M], ['chífeadh', "d'fheicfeadh", M], ['tchím', 'feicim', U], ['tchíonn', 'feiceann', U], ['tchí', 'feiceann', U], ['tchífidh', 'feicfidh', U], ['chonac', 'chonaic mé', M],
    ['raghaidh', 'rachaidh', M], ['raghad', 'rachaidh mé', M], ['raghainn', 'rachainn', M], ['raghadh', 'rachadh', M], ['raghaimid', 'rachaimid', M], ['raghaimis', 'rachaimis', M], ['gheibhim', 'faighim', MU], ['gheibheann', 'faigheann', MU], ['gheibhimid', 'faighimid', MU],
    ['chuaidh', 'chuaigh', X], ['deireann', 'deir', X], ['dúrt', 'dúirt mé', M], ['deinim', 'déanaim', M], ['deineann', 'déanann', M], ['deinimid', 'déanaimid', M], ['rinn', 'rinne', U],
    ['taoi', 'tá tú', M], ['tánn tú', 'tá tú', M], ['táid siad', 'tá siad', M], ['táid', 'tá siad', M], ['bead', 'beidh mé', M], ['ná fuil', 'nach bhfuil', M], ['ná raibh', 'nach raibh', M], ['chan fhuil', 'níl', U], ['char', 'níor', U],
    ['fataí', 'prátaí', C], ['bhfataí', 'bprátaí', C], ['fhataí', 'phrátaí', C], ['préataí', 'prátaí', U], ['phréataí', 'phrátaí', U], ['bpréataí', 'bprátaí', U], ['bomaite', 'nóiméad', U], ['bhomaite', 'nóiméad', U], ['mbomaite', 'nóiméad', U], ['bomaití', 'nóiméid', U],
    ['madadh', 'madra', U], ['mhadadh', 'mhadra', U], ['gaeilic', 'gaeilge', U], ['gaeilg', 'gaeilge', U], ['ngaeilic', 'ngaeilge', U], ['gaolainn', 'gaeilge', M], ['ngaolainn', 'ngaeilge', M], ['ag báisteach', 'ag cur báistí', C], ['caithte', 'caite', X], ['comh', 'chomh', X],
    ['dhen', 'den', C], ['dhon', 'don', C], ['dhe', 'de', C], ['dhíbh', 'daoibh', X], ['dhíbh', 'díbh', C], ['dhínn', 'dínn', C], ['dhíobh', 'díobh', C], ['léithi', 'léi', CU], ['goil', 'dul', CU], ['inseacht', 'insint', CU], ['amáireach', 'amárach', X], ['castáil', 'casadh', C], ['ins an', 'sa', X], ['ins an', 'san', X], ['ins na', 'sna', X], ['sul a', 'sula', X],
    ['gabhfaidh', 'rachaidh', CU], ['ghabhfaidh', 'rachaidh', CU], ['ngabhfaidh', 'rachaidh', CU], ['gabhfaimid', 'rachaimid', CU], ['ngabhfaimid', 'rachaimid', CU], ['ghabhfainn', 'rachainn', CU], ['ngabhfainn', 'rachainn', CU], ['ghabhfadh', 'rachadh', CU], ['ngabhfadh', 'rachadh', CU], ['ghabhfaimis', 'rachaimis', CU], ['ngabhfaimis', 'rachaimis', CU], ['ghabhfaidís', 'rachaidís', CU], ['ngabhfaidís', 'rachaidís', CU],
    ['im chónaí', 'i mo chónaí', M], ['id chónaí', 'i do chónaí', M], ['nílid', 'níl siad', M], ['bhfuilir', 'bhfuil tú', M], ['bhís', 'bhí tú', M], ['rabhais', 'raibh tú', M], ['ná feaca', 'nach bhfaca', M], ['dúras', 'dúirt mé', M], ['adúirt', 'dúirt', M], ['sa leagan so', 'sa leagan seo', M], ['gaoluinn', 'gaeilge', M], ['ngaoluinn', 'ngaeilge', M], ['dtige', 'dtaga', X], ['na céibhe', 'na cé', X],
    ['scairt mé', 'ghlaoigh mé', U], ['scairt tú', 'ghlaoigh tú', U], ['scairt sé', 'ghlaoigh sé', U], ['scairt sí', 'ghlaoigh sí', U], ['scairt siad', 'ghlaoigh siad', U], ['scairtfidh', 'glaofaidh', U], ['scairtfeadh', 'ghlaofadh', U], ['scairtfeadh', 'nglaofadh', U]];
  /* Munster dein (do, make) with its particles and endings: dhein sé, dheineas, níor dheinis, ar dheineadar, go ndein, deineadh */
  [['dhein', 'rinne'], ['níor dhein', 'ní dhearna'], ['ar dhein', 'an ndearna'], ['gur dhein', 'go ndearna'], ['nár dhein', 'nach ndearna'], ['ndein', 'ndearna'], ['go ndein', 'go ndearna'], ['nach ndein', 'nach ndearna'], ['ná dhein', 'nach ndearna']].forEach(function (x) {
    var r = /rinne$/.test(x[1]);
    /* no -eadh here: dheineadh is the past habitual, and after níor, ar, gur, nár the autonomous past keeps its d (níor deineadh, panel r4) */
    [['', ''], ['eas', ' mé'], ['is', ' tú'], ['ís', ' tú'], ['eamair', r ? 'amar' : 'mar'], ['eamar', r ? 'amar' : 'mar'], ['eadar', ' siad']].forEach(function (e) { FORM.push([x[0] + e[0], x[1] + e[1], M]); });
  });
  /* the imperative, the past habitual and the autonomous past of dein (panel r4) */
  [['dein', 'déan'], ['ná dein', 'ná déan'], ['dheineadh', 'dhéanadh'], ['ndeineadh', 'ndéanadh'], ['níor deineadh', 'ní dhearnadh'], ['ar deineadh', 'an ndearnadh'], ['gur deineadh', 'go ndearnadh'], ['nár deineadh', 'nach ndearnadh']].forEach(function (x) { FORM.push([x[0], x[1], M]); });
  [['deineadh', 'rinneadh'], ['dheintear', 'déantar'], ['deintear', 'déantar'], ['ndeintear', 'ndéantar'], ['dheineann', 'déanann'], ['ndeineann', 'ndéanann'], ['dheinfidh', 'déanfaidh'], ['dheinfead', 'déanfaidh mé'], ['dheinfinn', 'dhéanfainn'], ['ndeinfinn', 'ndéanfainn'],
    /* ní fheaca, an bhfeacaís: the Munster past of feic */
    ['thánag', 'tháinig mé'], ['thánamair', 'thángamar'], ['thánadar', 'tháinig siad'], ['thánais', 'tháinig tú'], ['dtánag', 'dtáinig mé'], ['dtánadar', 'dtáinig siad'],
    ['chugham', 'chugam'], ['chughat', 'chugat'], ['chughainn', 'chugainn'], ['chughaibh', 'chugaibh'], ['roimis an', 'roimh an'], ['roimis na', 'roimh na'], ['roimis', 'roimhe'],
    ['éinne', 'aon duine'], ['aoinne', 'aon duine'], ['n-éinne', 'aon duine'], ['théis', 'tar éis'], ["'théis", 'tar éis'], ['age baile', 'sa bhaile'], ['tigh', 'teach'], ['thigh', 'theach'], ['dtigh', 'dteach'], ['in aon chor', 'ar chor ar bith'], ['cím', 'feicim'], ['táir', 'tá tú'], ['comáint', 'tiomáint']
  ].forEach(function (x) { FORM.push([x[0], x[1], M]); });
  [['fheaca', 'fhaca'], ['bhfeaca', 'bhfaca'], ['feaca', 'fhaca']].forEach(function (x) {
    [['', ' mé'], ['', ''], ['s', ' mé'], ['is', ' tú'], ['ís', ' tú'], ['mair', 'mar'], ['mar', 'mar'], ['dar', ' siad']].forEach(function (e) { FORM.push([x[0] + e[0], x[1] + e[1], M]); });
  });
  /* the words of the three dialect pages of the grammar book (tools/ga/test-dialect.js checks every row) */
  [['canathaobh', 'cén fáth'], ['gaelainn', 'gaeilge'], ['ngaelainn', 'ngaeilge'], ['falla', 'balla'], ['garsún', 'buachaill'], ['chun an dochtúra', 'chuig an dochtúir'], ['molaimíd', 'molaimid']].forEach(function (x) { FORM.push([x[0], x[1], M]); });
  [['a dhéananns', 'a dhéanann'], ["'am", 'agam'], ["'ad", 'agat'], ["'ainn", 'againn'], ['thrí', 'trí'], ['chaon', 'gach aon'], ['fata', 'práta'], ['feilm', 'feirm'], ['feilméara', 'feirmeoir'], ['gallaoireach', 'gallúnach'], ['feiliúnach', 'oiriúnach'],
    ['fearacht', 'cosúil le'], ['cé is moite de', 'seachas'], ['cinnt ar', 'teip ar'], ['caoi mhaith', 'staid mhaith'], ['gasúr', 'páiste'], ['gasúir', 'páistí'], ['ngasúr', 'bpáistí'], ['aithneachtáil', 'aithint'], ['carrannaí', 'carranna'], ['áiteachaí', 'áiteanna'], ['bróig', 'bróg'], ['fuinneoig', 'fuinneog'], ['chuile shórt', 'gach rud'], ['mhaith léi a theacht', 'mhaith léi teacht'], ['mhaith leis a theacht', 'mhaith leis teacht'], ['mhaith liom a theacht', 'mhaith liom teacht']].forEach(function (x) { FORM.push([x[0], x[1], C]); });
  [['ghní', 'déanann'], ['ghním', 'déanaim'], ['bheir', 'tugann'], ['bheirim', 'tugaim'], ['bhéarfaidh', 'tabharfaidh'], ['go dtáinig', 'gur tháinig'], ['go dtug', 'gur thug'], ['beannóchaidh', 'beannóidh'], ['ceannóchaidh', 'ceannóidh'], ['a bhíos', 'a bhíonn'], ['dul a chaint', 'dul ag caint'], ['pill', 'fill'], ['phill', "d'fhill"], ['pillfidh', 'fillfidh'],
    ['fá dtaobh de', 'mar gheall ar'], ['eadar', 'idir'], ['ionsar', 'chuig'], ['fad le', 'go dtí'], ['chun an bhaile', 'abhaile'], ["'na bhaile", 'abhaile'], ['doiligh', 'deacair'], ['gasta', 'tapa'], ['gairid', 'gearr'], ['barúil', 'tuairim'], ['bealach mór', 'bóthar'], ['tábla', 'bord'], ['cál', 'cabáiste'], ['préata', 'práta'],
    ['girseach', 'cailín'], ['stócach', 'ógánach'], ['níon', 'iníon'], ['falsa', 'leisciúil'], ['gnóitheach', 'gnóthach'], ['pronntanas', 'bronntanas'], ['gaosán', 'srón'], ['brachán', 'leite'], ['cliú', 'clú'], ['coimhéad', 'féach'], ['chan', 'ní']].forEach(function (x) { FORM.push([x[0], x[1], U]); });
  [['iontub', 'iontu'], ['uathub', 'uathu'], ['dóib', 'dóibh'], ['leob', 'leo'], ['aoinneach', 'aon duine'], ['ortha', 'orthu']].forEach(function (x) { FORM.push([x[0], x[1], C]); });
  [["tá's", 'tá a fhios'], ["níl's", 'níl a fhios'], ["an bhfuil's", 'an bhfuil a fhios'], ['chloisint', 'chloisteáil'], ['cloisint', 'cloisteáil']].forEach(function (x) { FORM.push([x[0], x[1], x[0].indexOf('lois') >= 0 ? M : X]); });
  /* either way round, nothing said */
  var SAME = [['céard', 'cad'], ['cad é a', 'cad a'], ['cad é atá', 'cad atá'], ['cén uair a', 'cathain a'], ['cá huair a', 'cathain a'], ['cén uair atá', 'cathain atá'], ['cá huair atá', 'cathain atá'], ['cén uair is', 'cathain is'], ['cén áit a', 'cá'], ['cén áit ar', 'cár'],
    ['cad chuige a', 'cén fáth a'], ['cad chuige ar', 'cén fáth ar'], ['cad ina thaobh a', 'cén fáth a'], ['cad ina thaobh ar', 'cén fáth ar'], ['cad ina thaobh go', 'cén fáth a'], ['cad ina thaobh gur', 'cén fáth ar'], ['cad fáth a', 'cén fáth a'], ['cad fáth ar', 'cén fáth ar'], ['cén chaoi a bhfuil', 'conas atá'], ['cad é mar atá', 'conas atá'], ['conas tá', 'conas atá'], ['cén chaoi a raibh', 'conas a bhí'], ['cad é mar a bhí', 'conas a bhí'],
    ['cárb as', 'cad as'], ['cé as', 'cad as'], ['cá as', 'cad as'], ['fosta', 'freisin'], ['tada', 'dada'], ['faic', 'dada'], ['uilig', 'go léir'], ['ar fad', 'go léir'], ['go fóill', 'fós'], ['i dtólamh', 'i gcónaí'], ['an uair a', 'nuair a'], ['sílim', 'ceapaim'], ['seo thart', 'seo caite'],
    ['cionn is', 'toisc'], ['de bhrí', 'toisc'], ['as siocair', 'toisc'], ['siúd is', 'cé'], ['bíodh is', 'cé'], ['más é do thoil é', 'le do thoil'], ["má's é do thoil é", 'le do thoil'], ['ag cur fearthainne', 'ag cur báistí'], ['ag fearthainn', 'ag cur báistí'],
    ['ag amharc', 'ag féachaint'], ['ag breathnú', 'ag féachaint'], ["d'amharc", "d'fhéach"], ['bhreathnaigh', "d'fhéach"], ['níor amharc', 'níor fhéach'], ['níor bhreathnaigh', 'níor fhéach'], ['amharcann', 'féachann'], ['breathnaíonn', 'féachann'], ['amharcaim', 'féachaim'], ['breathnaím', 'féachaim'], ['amharcfaidh', 'féachfaidh'], ['breathnóidh', 'féachfaidh'], ['amharc ar', 'féach ar'], ['breathnaigh ar', 'féach ar'],
    ['druid', 'dún'], ['dhruid', 'dhún'], ['druidte', 'dúnta'], ['druideann', 'dúnann'], ['druidfidh', 'dúnfaidh']];
  SAME = SAME.concat([['dia agus muire', 'dia is muire'], ["dia's muire", 'dia is muire'], ['cad as thú', 'cad as duit'], ['cad as tú', 'cad as duit'], ['cá háit a', 'cá'], ['cad é mar a', 'conas a'],
    ['tá seans maith ann go', 'seans maith go'], ['tá seans maith go', 'seans maith go'], ['lasmuigh', 'amuigh'], ['taobh amuigh', 'amuigh'], ['laistiar', 'taobh thiar'], ['ag baile', 'sa bhaile'], ['ar oscailt', 'oscailte'], ['barraíocht', 'an iomarca'], ['go holc', 'go dona'], ['druidim', 'dúnadh'], ['dhruidim', 'dhúnadh'],
    ['de bharr go', 'toisc go'], ['de bharr gur', 'toisc gur'], ['de bharr nach', 'toisc nach'], ['de bharr nár', 'toisc nár'], ['mar go', 'toisc go'], ['mar gur', 'toisc gur'], ['mar nach', 'toisc nach'], ['mar nár', 'toisc nár'],
    ['cuidiú', 'cabhrú'], ['an bhliain seo caite', 'anuraidh'], ['a chlos', 'a chloisteáil'], ['airigh', 'clois'], ['d\'airigh', 'chuala'], ['ar airigh', 'ar chuala'], ['an airíonn', 'an gcloiseann'], ['feitheamh', 'fanacht'], ['ag feitheamh', 'ag fanacht'], ['chuidigh', 'chabhraigh'], ['cuidím', 'cabhraím'], ['cuidíonn', 'cabhraíonn'], ['chuidíonn', 'chabhraíonn'], ['gcuidíonn', 'gcabhraíonn'], ['cuideoidh', 'cabhróidh'], ['gcuideoidh', 'gcabhróidh'], ['chuideodh', 'chabhródh'], ['gcuideodh', 'gcabhródh'], ['cuidigh', 'cabhraigh'], ['gcuideofá', 'gcabhrófá'],
    ['chlis air', 'theip air'], ['chlis orm', 'theip orm'], ['chlis ort', 'theip ort'], ['chlis uirthi', 'theip uirthi'], ['chlis orainn', 'theip orainn'], ['chlis orthu', 'theip orthu']]);
  /* words for think, in a line of three words or more: in a gap the verb is often the question */
  var LONG = [['bhí mé ag ceapadh', 'cheap mé'], ['bhí sé ag ceapadh', 'cheap sé'], ['bhí sí ag ceapadh', 'cheap sí'], ['tá mé ag ceapadh', 'ceapaim'], ['táim ag ceapadh', 'ceapaim'], ['tá sé ag ceapadh', 'ceapann sé'], ['tá sí ag ceapadh', 'ceapann sí'], ['an bhfuil tú ag ceapadh', 'an gceapann tú'],
    ['mheas', 'cheap'], ['shíl', 'cheap'], ['measaim', 'ceapaim'], ['measann', 'ceapann'], ['síleann', 'ceapann'], ['is dóigh liom', 'ceapaim'], ['an síleann', 'an gceapann'], ['an measann', 'an gceapann']];
  /* to fail in or at: níor éirigh le, theip ar */
  /* panel r4 (learner-ga 3, 4): good Irish in other words (Ó Dónaill: an lá arna mhárach, moch, leacht cuimhneacháin, spraoi) */
  SAME = SAME.concat([['tada', 'aon rud'], ['dada', 'aon rud'], ['faic', 'aon rud'], ['an lá arna mhárach', 'an lá dár gcionn'], ['go moch', 'go luath'], ['ag spraoi', 'ag súgradh'], ['an leacht cuimhneacháin', 'an cuimhneachán'], ['leacht cuimhneacháin', 'cuimhneachán']]);
  [['liom', 'orm'], ['leat', 'ort'], ['leis', 'air'], ['léi', 'uirthi'], ['linn', 'orainn'], ['libh', 'oraibh'], ['leo', 'orthu']].forEach(function (x) { ['sa scrúdú', 'sna scrúduithe', 'sa scrúdú tiomána'].forEach(function (w) { SAME.push(['níor éirigh ' + x[0] + ' ' + w, 'theip ' + x[1] + ' ' + w]); }); });
  /* can: tig le (Ó Dónaill, no region) with every form of le */
  ['liom', 'leat', 'leis', 'léi', 'linn', 'libh', 'leo', 'le'].forEach(function (l) {
    [['ní thig', 'ní féidir'], ['an dtig', 'an féidir'], ['nach dtig', 'nach féidir'], ['go dtig', 'gur féidir'], ['a thig', 'is féidir'], ['thig', 'is féidir'], ['tig', 'is féidir']].forEach(function (x) { SAME.push([x[0] + ' ' + l, x[1] + ' ' + l]); });
    [['ní thiocfadh', 'níorbh fhéidir'], ['an dtiocfadh', 'arbh fhéidir'], ['nach dtiocfadh', 'nárbh fhéidir'], ['go dtiocfadh', 'gurbh fhéidir'], ['thiocfadh', "b'fhéidir"]].forEach(function (x) { SAME.push([x[0] + ' ' + l, x[1] + ' ' + l]); });
  });
  /* words for one thing, with whatever the start has: first the one compared */
  var WORDS = [['guthán', 'fón', 'teileafón'], ['gar', 'fabhar'], ['madra', 'gadhar'], ['carr', 'gluaisteán'], ['déanach', 'deireanach'], ['cinnte', 'siúráilte'], ['gnóthach', 'cruógach'], ['beagán', 'beagáinín'], ['comhghairdeas', 'comhghairdeachas']];
  /* cabhair (feminine) and cúnamh (masculine): one thing, but not one gender. The article and the adjective go with the word, and only then are they the same:
   * an cúnamh mór is an chabhair mhór; an cabhair and cabhair mór are mistakes and stay so. */
  var HELP = /(^| (?:ag|ar|as|chuig|leis|roimh|thar|tríd|um))?( an)? (c|ch|gc)únamh (?:(mór|maith|beag|deas|breá|práinneach|praiticiúil|gairmiúil|speisialta|bunúsach) )?/g;
  function help(s, G) {
    return s.replace(HELP, function (m, p, an, c, adj) { if (an && !p && c !== 'c') return m;
      return (p || '') + (an || '') + ' ' + (an && !p ? 'ch' : c) + 'abhair ' + (adj ? G.lenite(adj) + ' ' : ''); });
  }
  /* what a learner may add for stress: mise for mé, creidimse for creidim */
  var STRESS = { mise: 'mé', tusa: 'tú', thusa: 'thú', seisean: 'sé', sise: 'sí', eisean: 'é', ise: 'í', muidne: 'muid', sinne: 'sinn', sibhse: 'sibh', siadsan: 'siad', iadsan: 'iad',
    agamsa: 'agam', agatsa: 'agat', aigesean: 'aige', aicise: 'aici', againne: 'againn', agaibhse: 'agaibh', acusan: 'acu', liomsa: 'liom', leatsa: 'leat', leissean: 'leis', léise: 'léi', linne: 'linn', libhse: 'libh', leosan: 'leo', domsa: 'dom', duitse: 'duit', dósan: 'dó', dise: 'di', dúinne: 'dúinn', daoibhse: 'daoibh', dóibhsean: 'dóibh', ormsa: 'orm', ortsa: 'ort', airsean: 'air', uirthise: 'uirthi', orainne: 'orainn', oraibhse: 'oraibh', orthusan: 'orthu', uaimse: 'uaim', uaitse: 'uait' };
  function plain(s) { return s.replace(/[^ ]+/g, function (w) { return STRESS[w] || (/[^ ]{3,}[ií]mse$/.test(w) ? w.replace(/se$/, '') : w); }); }

  var WHO = { orm: 'mé', ort: 'tú', air: 'sé', uirthi: 'sí', orainn: 'muid', oraibh: 'sibh', orthu: 'siad' }, LIVE = { orm: 'i mo chónaí', ort: 'i do chónaí', air: 'ina chónaí', uirthi: 'ina cónaí', orainn: 'inár gcónaí', oraibh: 'in bhur gcónaí', orthu: 'ina gcónaí' };

  var LIVES = { 'tú': 'i do chónaí', 'sé': 'ina chónaí', 'sí': 'ina cónaí', muid: 'inár gcónaí', sibh: 'in bhur gcónaí', siad: 'ina gcónaí' };
  function make(o) {
    var G0 = o.GA;
    if (!FORM._mut) { FORM._mut = 1; var have = Object.create(null); FORM.forEach(function (f) { have[f[0]] = 1; });
      FORM.slice().forEach(function (f) { if (/ /.test(f[0]) || / /.test(f[1]) && !/^(tá|níl|ní|rinne|tháinig|chonaic|feicim) /.test(f[1])) return; var b = G0.demutate(f[0]), sb = G0.demutate(f[1].split(' ')[0]); if (b !== f[0]) return;
        [[G0.lenite(b), G0.lenite(sb)], [G0.eclipse(b), G0.eclipse(sb)]].forEach(function (x) { if (x[0] !== b && !have[x[0]] && x[1] !== sb) { have[x[0]] = 1; FORM.push([x[0], x[1] + f[1].slice(f[1].split(' ')[0].length), f[2]]); } }); }); }
    var G = o.GA, one = Object.create(null), we = Object.create(null), munster = Object.create(null), direct = Object.create(null), arPast = Object.create(null), before = Object.create(null), they = Object.create(null), clu = Object.create(null), past = Object.create(null), dep = Object.create(null);
    function put(m, k, v) { if (k && v && k !== v) { (m[k] = m[k] || []).indexOf(v) < 0 && m[k].push(v); } }
    function F(pt, v, t, p) { try { return G.formAfter(pt, v, t, p); } catch (e) { return null; } }
    (o.verbs || []).forEach(function (v) {
      /* the direct relative form of each dependent one (a bhfuair: a fuair; ar éirigh: a d'éirigh), and what follows sula, sular in the past */
      ['gnath', 'lait', 'gnathlait', 'caite', 'fhaist', 'coinn'].forEach(function (t) {
        var six = /^(abair|bí|déan|faigh|feic|téigh)$/.test(v.v);
        Object.keys(v.f[t] || {}).forEach(function (p) { var d = F('go', v, t, p), a = F('a', v, t, p); if (!d || !a) return;
          if (t !== 'caite') direct[d] = a; else { (six ? direct : arPast)[d] = a; before[a] = (six ? 'sula ' : 'sular ') + d; } });
      });
      ['lait', 'gnathlait', 'caite', 'fhaist', 'coinn', 'gnath'].forEach(function (t) {
        if (!v.f[t] || !v.f[t].se) return;
        ['', 'ní', 'an', 'go', 'nach', 'a', 'dá'].forEach(function (pt) {
          var b = F(pt, v, t, 'se'), m = F(pt, v, t, 'muid'), s = F(pt, v, t, 'siad'), f;
          if (!b) return;
          put(we, b, m); if (t === 'coinn' || t === 'gnath') put(they, b, s);
          if (t === 'caite' && m && v.v !== 'abair') { f = m.replace(/amar$/, ''); if (f === m) f = m.replace(/omar$/, ''); f = f.replace(/o$/, '');
            var br = /omar$/.test(m) ? 'o' : 'a'; put(munster, f + br + 's', b + ' mé'); put(munster, f + br + 'dar', b + ' siad');
            /* the you form: cheannaís, d'imís from -íomar (panel r4: not cheannaíais); chuiris, d'fhanais from -amar */
            if (br === 'o') put(munster, f + 's', b + ' tú');
            else { var f2 = /[eiéí][^aeiouáéíóú]*e$/.test(f) ? f.replace(/e$/, '') : f; put(munster, f2 + (f2 === f ? 'ais' : 'is'), b + ' tú'); put(munster, f2 + (f2 === f ? 'aís' : 'ís'), b + ' tú'); if (/a$/.test(f2)) { put(munster, f2 + 'is', b + ' tú'); put(munster, f2 + 'ís', b + ' tú'); } }
            put(munster, m.replace(/mar$/, 'mair'), m); }
          if (t !== 'caite' && m && /mid$|mis$/.test(m)) put(munster, m.replace(/mid$/, 'míd'), m);
          if (t === 'lait' && /(ann|aíonn|íonn)$/.test(b)) { put(munster, b.replace(/eann$/, 'ir').replace(/aíonn$/, 'aír').replace(/íonn$/, 'ír').replace(/ann$/, 'air'), b + ' tú'); put(munster, b.replace(/eann$/, 'id').replace(/aíonn$/, 'aíd').replace(/íonn$/, 'íd').replace(/ann$/, 'aid'), b + ' siad'); }
          if (t === 'fhaist' && /idh$/.test(b) && !/^(beidh|mbeidh)$/.test(b)) put(munster, b.replace(/idh$/, 'ir'), b + ' tú');
          if (t === 'fhaist' && /(f|fa)idh$/.test(b)) put(munster, b.replace(/faidh$/, 'fad').replace(/fidh$/, 'fead'), b + ' mé');
          if (t === 'fhaist' && /eoidh$|óidh$/.test(b)) put(munster, b.replace(/óidh$/, 'ód').replace(/eoidh$/, 'eod'), b + ' mé');
        });
        if (t === 'caite') Object.keys(v.f[t]).forEach(function (p) { var w = F('', v, t, p); if (w) past[w] = 1; var d = F('ní', v, t, p); if (d && /^(bí|téigh|feic|déan|faigh|abair)$/.test(v.v)) dep[G.demutate(d)] = G.eclipse(G.demutate(d)); });
        if (t === 'lait' && v.v === 'bí') dep.fuil = 'bhfuil';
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
      if (s.trim().split(' ').length > 2) LONG.forEach(function (x) { s = rep(s, x[0], x[1]); });
      s = s.replace(/ (tá|níl|bhfuil|bhí|raibh|beidh|bíonn) tuirse (orm|ort|air|uirthi|orainn|oraibh|orthu) /g, function (m, v, p) { return ' ' + v + ' ' + WHO[p] + ' tuirseach '; });
      s = s.replace(/ (tá|níl|bhfuil|bhí|raibh|bíonn|mbíonn) cónaí (orm|ort|air|uirthi|orainn|oraibh|orthu) (?=i |in |sa |san |sna )/g, function (m, v, p) { return ' ' + v + ' ' + WHO[p] + ' ' + LIVE[p] + ' '; });
      s = s.replace(/ cónaím (?=i |in |sa |san |sna |anseo |ansin )/g, ' tá mé i mo chónaí ').replace(/ cónaíonn (tú|sé|sí|muid|sibh|siad) (?=i |in |sa |san |sna |anseo |ansin )/g, function (m, p) { return ' tá ' + p + ' ' + LIVES[p] + ' '; }).replace(/ cá gcónaíonn (tú|sé|sí|sibh|siad) /g, function (m, p) { return ' cá bhfuil ' + p + ' ' + LIVES[p] + ' '; });
      s = s.replace(/ táim i mo chónaí /g, ' tá mé i mo chónaí ').replace(/ táimid inár gcónaí /g, ' tá muid inár gcónaí ');
      s = s.replace(/ cén chaoi a ([^ ]+) /g, function (m, w) { return direct[w] ? ' conas a ' + direct[w] + ' ' : /^(bhfuil|raibh|rinne[a-z]*)$/.test(w) || !G.isEclipsed(w) && /^[bcdfgpt]/.test(w) ? m : ' conas a ' + G.lenite(G.demutate(w)) + ' '; });
      s = s.replace(/ cén chaoi ar ([^ ]+) /g, function (m, w) { return arPast[w] ? ' conas a ' + arPast[w] + ' ' : m; });
      s = help(s, G);
      s = s.replace(/ (?:ar|ag) a (haon|dó|trí|ceathair|cúig|sé|seacht|hocht|naoi|deich|haon déag|dó dhéag)( a chlog)?(?= )/g, ' ag a $1');
      s = s.replace(/ gach uile ([^ ]+) /g, function (m, w) { return ' gach ' + G.demutate(w) + ' '; });
      s = s.replace(/(?<! ag) casadh (.+?) (?:orm|liom|dom)(?= )/g, function (m, w) { return ' bhuail mé ' + (/^an /.test(w) ? 'leis ' + w.replace(/^an t-?([aeiouáéíóú])/, 'an $1').replace(/^an ([bcfgp])/, function (z, c) { return 'an ' + G.eclipse(c); }) : 'le ' + G.hPrefix(w)); });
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
      /* do before the past (do bhris sé, do chonac): Munster, and older writing */
      re = /(^| (?:agus|ach|is|mar|nuair a|go|cé go|) ?)do ([^ ]+)(?= )/g; while ((m = re.exec(s))) if (past[m[2]] || munster[m[2]] || past[G.lenite(m[2])] || /^(fuair|cailleadh|rugadh|tógadh|[^ ]+(?:adh|eadh|odh|íodh))$/.test(m[2])) out.push([s.slice(0, m.index) + m[1] + s.slice(m.index + m[0].length - m[2].length), 'form', 'do ' + m[2], m[2], M]);
      FORM.forEach(function (f) { if (s.indexOf(' ' + f[0] + ' ') >= 0) out.push([rep(s, f[0], f[1]), 'form', f[0], f[1], f[2]]); });
      re = / ([^ ]+)(?= )/g; while ((m = re.exec(s))) {
        (munster[m[1]] || []).forEach(function (x) { out.push([rep(s, m[1], x), 'form', m[1], x, M]); });
        if ((m[1] === 'chuile' || m[1] === 'achan') && (re.lastIndex < s.length - 1)) { var nx = / (chuile|achan) ([^ ]+) /.exec(s); if (nx) out.push([s.replace(nx[0], ' gach ' + G.demutate(nx[2]) + ' '), 'form', nx[1], 'gach', nx[1] === 'achan' ? U : C]); }
      }
      if ((m = / cha ([^ ]+) /.exec(s))) { var b = G.lenite(G.demutate(m[1])); out.push([s.replace(m[0], ' ní ' + (m[1] === 'raibh' || m[1] === 'rabh' ? 'raibh' : b) + ' '), 'form', 'cha', 'ní', U]); }
      if ((m = / ([^ ]+) muid /.exec(s))) weForms(s).slice(1).forEach(function (x) { out.push([x, 'muid', m[1] + ' muid', x.slice(m.index).trim().split(' ')[0], '']); });
      if ((m = / t'([aeiouáéíóú][^ ]*|fh[^ ]*) /.exec(s))) out.push([rep(s, "t'" + m[1], "d'" + m[1]), 'form', "t'" + m[1], "d'" + m[1], CU]);
      if ((m = / sul má ([^ ]+) /.exec(s))) { var sl = before[m[1]] || (/^(a?tá)$/.test(m[1]) ? 'sula bhfuil' : 'sula ' + G.eclipse(G.demutate(m[1]))); out.push([s.replace(m[0], ' ' + sl + ' '), 'form', 'sul má ' + m[1], sl, X]); }
      if ((m = / (a|má|nuair a|mar a) ([^ ]+?)(fas|feas|eos|ós|bheas) /.exec(s)) || (m = / (a) ()(bheas) /.exec(s))) { var rl = m[2] + m[3], rs = rl.replace(/bheas$/, 'bheidh').replace(/fas$/, 'faidh').replace(/feas$/, 'fidh').replace(/eos$/, 'eoidh').replace(/ós$/, 'óidh'); out.push([rep(s, rl, rs), 'form', rl, rs, CU]); }
      if ((m = /(^| (?:níor|gur|ar|nár|agus) | ) ?h([aeiouáéíóú][^ ]*odh|[aeiouáéíóú][^ ]*adh) /.exec(s)) && /(^ ?$| (níor|gur|ar|nár|agus) $)/.test(s.slice(0, m.index) + m[1])) out.push([rep(s, 'h' + m[2], m[2]), 'form', 'h' + m[2], m[2], X]);
      if ((m = / san (mb|gc|nd|ng|bp|dt|[lnrsm])([^ ]+) /.exec(s))) out.push([s.replace(' san ' + m[1] + m[2], ' sa ' + m[1] + m[2]), 'form', 'san ' + m[1] + m[2], 'sa ' + m[1] + m[2], X]);
      if ((m = / ([^ ]+) siad /.exec(s))) (they[m[1]] || []).forEach(function (x) { out.push([s.replace(m[0], ' ' + x + ' '), 'siad', m[1] + ' siad', x, '']); });
      re = / ((?:ag|ar|as|chuig|faoi|le|leis|ó|roimh|thar|tríd|um) an|faoin|ón) ([bcfgp]h[^ ]+)/g; while ((m = re.exec(s))) { var e = G.eclipse(G.demutate(m[2])); out.push([s.replace(m[0], ' ' + m[1] + ' ' + e), 'uru', m[1] + ' ' + m[2], m[1] + ' ' + e, U]); }
      re = / ((?:ag|ar|as|chuig|leis|roimh|thar|tríd|um) an|faoin|ón|sa|den|don) t(s[aeiouáéíóúlnr][^ ]*)/g; while ((m = re.exec(s))) if (!/^(séú|seachtú)$/.test(m[2])) out.push([s.replace(m[0], ' ' + m[1] + ' ' + m[2]), 'uru', m[1] + ' t' + m[2], m[1] + ' ' + m[2], U]);
      re = / (sa|den|don) (mb|gc|nd|ng|bp|dt|bhf)([^ ]+)/g; while ((m = re.exec(s))) { var d = G.demutate(m[2] + m[3]), l = /^[dt]/.test(d) ? d : G.lenite(d), a = m[1] === 'sa' && /^f/.test(d) && !/^f[lr]/.test(d) ? 'san' : m[1]; out.push([s.replace(m[0], ' ' + a + ' ' + l), 'sa', m[1] + ' ' + m[2] + m[3], a + ' ' + l, m[1] === 'sa' ? C : M]); if (/^[dt]/.test(d)) { var z = out[out.length - 1]; z[1] = 'form'; z[4] = M; } }
      /* ar an dtraein, ag an ndoras: urú on d and t after a preposition and an */
      re = / ((?:ar|as|leis|roimh|thar|tríd|um) an|faoin|ón) (dt|nd)([^ ]+)/g; while ((m = re.exec(s))) out.push([s.replace(m[0], ' ' + m[1] + ' ' + m[2].charAt(1) + m[3]), 'form', m[1] + ' ' + m[2] + m[3], m[1] + ' ' + m[2].charAt(1) + m[3], M]);
      /* ná deachaigh, ná feaca, ná fuil: Munster ná for nach, with no urú */
      re = / ná ([^ ]+)(?= )/g; while ((m = re.exec(s))) { var nd = dep[m[1]] || (munster[G.eclipse(m[1])] || dep[G.demutate(m[1])] === G.eclipse(m[1])) && G.eclipse(m[1]); if (nd && !/^ná (fuil|raibh)$/.test('ná ' + m[1])) out.push([s.replace(m[0], ' nach ' + nd), 'form', 'ná ' + m[1], 'nach ' + nd, M]); }
      /* ana-mhaith, and leis for freisin at the end of a sentence */
      if ((m = / ana-([^ ]+) /.exec(s))) out.push([s.replace(m[0], ' an-' + m[1] + ' '), 'form', 'ana-' + m[1], 'an-' + m[1], M]);
      if (/ leis $/.test(s) && / [^ ]+ [^ ]+ [^ ]+ leis $/.test(s)) out.push([s.replace(/ leis $/, ' freisin '), 'form', 'leis', 'freisin', M]);
      /* Sin Eoin for Sin é Eoin: nothing said */
      if ((m = /^ (sin|seo) (?!é |í |iad )([^ ]+ )/.exec(s))) ['é', 'í', 'iad'].forEach(function (p) { out.push([' ' + m[1] + ' ' + p + ' ' + s.slice(m[1].length + 2), 'same', m[1], m[1] + ' ' + p, '']); });
      /* is for agus between two words: nothing said */
      re = / is (?=[^ ])/g; while ((m = re.exec(s))) if (m.index > 0 && !/ (an|ar|is|ná|nach|gur|cé|mar|chomh|é|í|iad|ba) $/.test(s.slice(0, m.index + 1))) out.push([s.slice(0, m.index) + ' agus ' + s.slice(m.index + 4), 'same', 'is', 'agus', '']);
      return out;
    }
    function key(s) { return same(pad(s)).trim(); }
    function match(given, accepted) {
      var g = G.fold(given); if (!g) return null;
      var acc = []; (accepted || []).forEach(function (x) { weForms(pad(G.fold(x))).forEach(function (y) { acc.push(y.trim()); }); });
      var keys = acc.map(key), k0 = key(g), r0 = G.check(k0, keys);
      if (r0 !== 'wrong') return { kind: 'same', near: r0 === 'near', notes: [], tags: [] };
      /* said with stress, or with a word of address the model does not have */
      var acc0 = (accepted || []).map(G.fold).join(' / '), gp = plain(g); if (!/ a chara\b/.test(acc0)) gp = gp.replace(/ a (chara|chairde)$/, '');
      [['slán go fóill', 'slán'], ['maidin mhaith duit', 'maidin mhaith'], ['oíche mhaith duit', 'oíche mhaith']].forEach(function (x) { if (acc0.indexOf(x[0]) < 0) gp = rep(pad(gp), x[0], x[1]).trim(); });
      if (gp !== g) { var rp = G.check(key(gp), keys); if (rp !== 'wrong') return { kind: 'same', near: rp === 'near', notes: [], tags: [] }; }
      var seen = {}, level = [[pad(g), []]], i, depth; seen[pad(g)] = 1; if (gp !== g) { level.push([pad(gp), []]); seen[pad(gp)] = 1; }
      for (depth = 0; depth < 4 && level.length; depth++) {
        var next = [];
        for (i = 0; i < level.length && next.length < 60; i++) steps(level[i][0]).forEach(function (st) { if (!seen[st[0]]) { seen[st[0]] = 1; next.push([st[0], level[i][1].concat([st])]); } });
        for (i = 0; i < next.length; i++) { var r = G.check(key(next[i][0].trim()), keys); if (r !== 'wrong' && next[i][1].every(function (z) { return z[1] === 'same'; })) return { kind: 'same', near: r === 'near', notes: [], tags: [] }; if (r !== 'wrong') return { kind: 'dialect', near: r === 'near', std: next[i][0].trim(), notes: next[i][1].filter(function (z) { return z[1] !== 'same'; }).map(function (z) { return note(z, given, G); }), tags: next[i][1].map(function (z) { return z[1]; }), steps: next[i][1] }; }
        level = next;
      }
      return null;
    }
    /* every form these rules know, for hints that must not call one misspelt */
    match.known = function (o) { [munster, clu, we, they, direct, past].forEach(function (mp) { Object.keys(mp).forEach(function (k) { o[k] = 1; }); }); return o; };
    return match;
  }
  /* names keep their capitals: the word as the learner wrote it (not the first of a sentence), and the same start on the standard word */
  function caps(s, given, G) {
    var raw = String(given).replace(/[,;:"“”]/g, ' ').split(/\s+/);
    return s.split(' ').map(function (w) {
      if (/^n?g(aeilg|aeilic|aolainn|aeilge)$/.test(w)) return w.replace(/g(?=a)/, 'G');
      for (var i = 1; i < raw.length; i++) { var t = raw[i].replace(/[.!?]+$/, ''); if (/[A-ZÁÉÍÓÚ]/.test(t) && !/[.!?]$/.test(raw[i - 1])) { if (G.fold(t) === w) return t; var d = G.demutate(t); if (d && G.fold(d) === G.demutate(w)) { d = d.charAt(0).toUpperCase() + d.slice(1); return G.isEclipsed(w) ? G.eclipse(d) : G.isLenited(w) ? G.lenite(d) : d; } } }
      return w;
    }).join(' ');
  }
  function note(st, given, G) {
    var a = caps(st[2], given, G), b = caps(st[3], given, G), w = st[4];
    if (st[1] === 'muid') return a + ' and ' + b + ' are both standard.';
    if (st[1] === 'siad') return a + ' is what many people say. It is not the standard form: ' + b + '.';
    if (st[1] === 'uru') return a + ' is the Ulster way, and standard too. This course writes ' + b + '.';
    if (st[1] === 'sa') return a + ' is the ' + w + ' way, and standard too. This course writes ' + b + '.';
    return a + (w === U ? ' is an Ulster form' : w ? ' is a ' + w + ' form' : ' is a common form') + ', not the standard one: ' + b + '.';
  }
  /* units whose very point is to put dialect into the standard: there only what is standard too is taken (ar an bhord, sa mbaile, muid,
   * céard); for the rest the note says why not */
  var POINT = { 'b2-21': 1 };
  function standardToo(m, given) { return !!m && !/(^| )(n?dh?ein|ch?luin)/i.test(given) && (m.tags || []).every(function (t) { return t === 'uru' || t === 'sa' || t === 'muid'; }); }
  var A = { make: make, FORM: FORM, SAME: SAME, POINT: POINT, standardToo: standardToo };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else root.GADialect = A;
})(typeof window !== 'undefined' ? window : this);
