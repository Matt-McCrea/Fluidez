/* ============================================================================
 * GAME ROUND: Talaqa's part of the one round engine (../shared/round.js). Only what differs is here.
 * script: Arabic text is drawn by UI.ar and UI.arText, spoken by AR, and typed on a keyboard of its own.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.ARCore, GI: window.ARItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'ar', dir: 'rtl', name: 'Arabic', field: 'ar',
  pair: ['kalimat', 'ibarat'], mix: 'imir', words: 'kalimat', phrases: 'ibarat',
  near: 'Almost: check the spelling',
  script: {
    api: function () { return window.AR; },
    node: window.UI.ar, text: window.UI.arText,
    pFlag: 'pAr', oFlag: 'optAr', promptCls: 'is-ar', optCls: 'has-ar', spCls: 'sp-ar',
    sayText: function (item) { return item.sayAr || item.ar; },
    variety: { msa: 'Fuṣḥā', lev: 'Shāmī', amm: 'ʿAmmāni', egy: 'Maṣrī' },
    slip: function (typed, answer) {
      var S = { hamza: 'The hamza sits on a different seat.', marbuta: 'The ending is tāʾ marbūṭa, ة.',
        maqsura: 'The ending is alif maqṣūra, ى.', spelling: 'Check the spelling.' };
      return window.AR && window.AR.slip ? S[window.AR.slip(typed, answer)] || S.spelling : null;
    },
    kbd: { key: 'talaqa.kbd', title: 'Add the Arabic keyboard',
      text: 'Settings → General → Keyboard → Keyboards → Add New Keyboard → Arabic, then tap 🌐 to switch.' }
  },
  opts: function (cfg) { return { topics: cfg.topics, irr: cfg.irr, theme: cfg.theme, themes: cfg.themes, talk: cfg.talk, pv: cfg.pv }; },
  known: function (cfg) { return window.ARItems.knownCounts(cfg.kind); },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.ARItems, out = [], c = cfg.kind === 'kalimat' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'ibarat') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
