/* ============================================================================
 * GAME ROUND: Svobodno's part of the one round engine (../shared/round.js). Only what differs is here.
 * script: Russian text is drawn by UI.ru and UI.ruText, spoken by RU, and typed on a keyboard of its own.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.RUCore, GI: window.RUItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'ru', dir: null, name: 'Russian', field: 'ru',
  pair: ['slova', 'frazy'], mix: 'igrat', words: 'slova', phrases: 'frazy',
  near: 'Almost: check the spelling',
  script: {
    api: function () { return window.RU; },
    node: window.UI.ru, text: window.UI.ruText,
    pFlag: 'pRu', oFlag: 'optRu', promptCls: 'is-ru', optCls: 'has-ru', spCls: 'sp-ru',
    sayText: function (item) { return item.sayRu || item.ru; },
    variety: {},
    slip: function (typed, answer) {
      var S = { sign: 'Mind the soft sign ь or the hard sign ъ.', kratkoe: 'Mind й (short i) and и.',
        shch: 'Mind щ (shch) and ш (sh).', e: 'Mind э (e) and е (ye).', spelling: 'Check the spelling.' };
      return window.RU && window.RU.slip ? S[window.RU.slip(typed, answer)] || S.spelling : null;
    },
    kbd: { key: 'svobodno.kbd', title: 'Add the Russian keyboard',
      text: 'Settings → General → Keyboard → Keyboards → Add New Keyboard → Russian, then tap 🌐 to switch.' }
  },
  opts: function (cfg) { return { topics: cfg.topics, irr: cfg.irr, theme: cfg.theme, themes: cfg.themes, talk: cfg.talk, pv: cfg.pv }; },
  known: function (cfg) { return window.RUItems.knownCounts(cfg.kind); },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.RUItems, out = [], c = cfg.kind === 'slova' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'frazy') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
