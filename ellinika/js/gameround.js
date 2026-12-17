/* ============================================================================
 * GAME ROUND: Áptaista's part of the one round engine (../shared/round.js). Only what differs is here.
 * script: Greek text is drawn by UI.gr and UI.grText, spoken by EL, and typed in a plain box with the phone's own keyboard.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.ELCore, GI: window.ELItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'el', dir: null, name: 'Greek', field: 'el',
  pair: ['lexeis', 'frasis'], mix: 'paizo', words: 'lexeis', phrases: 'frasis',
  near: 'Almost: check the spelling',
  script: {
    api: function () { return window.EL; },
    node: window.UI.gr, text: window.UI.grText,
    pFlag: 'pEl', oFlag: 'optEl', promptCls: 'is-el', optCls: 'has-el', spCls: 'sp-el',
    sayText: function (item) { return item.sayEl || item.el; },
    variety: {},
    slip: function (typed, answer) {
      /* the answer checker's own note: a missing tonos, another word, a look-alike spelling */
      return window.EL && window.EL.note ? window.EL.note(typed, answer) || 'Check the spelling.' : null;
    },
    kbd: { key: 'aptaista.kbd', title: 'Add the Greek keyboard',
      text: 'Settings → General → Keyboard → Keyboards → Add New Keyboard → Greek, then tap 🌐 to switch.' }
  },
  opts: function (cfg) { return { topics: cfg.topics, irr: cfg.irr, theme: cfg.theme, themes: cfg.themes, talk: cfg.talk, pv: cfg.pv }; },
  known: function (cfg) { return window.ELItems.knownCounts(cfg.kind); },
  // after a miss: the question's own card (the vocative card for a vocative), opened over the round
  fbExtra: function (item, result) { return result !== 'good' && window.ELArcade && window.ELArcade.cardButton ? window.ELArcade.cardButton(item) : null; },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.ELItems, out = [], c = cfg.kind === 'lexeis' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'frasis') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
