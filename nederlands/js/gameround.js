/* ============================================================================
 * GAME ROUND: Vlot's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.NLCore, GI: window.NLItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'nl', name: 'Dutch', field: 'nl', cueLang: 'en',
  pair: ['woorden', 'zinnen'], mix: 'speel', words: 'woorden', phrases: 'zinnen',
  near: 'Almost: check the spelling',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  known: function (cfg) { return window.NLItems.knownCounts(cfg.kind); },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.NLItems, out = [], c = cfg.kind === 'woorden' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'zinnen') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
