/* ============================================================================
 * GAME ROUND: Vlot's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.NLCore, GI: window.NLItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'nl', name: 'Dutch', field: 'nl', cueLang: 'en',
  pair: ['woorden', 'zinnen'], mix: 'speel', words: 'woorden', phrases: 'zinnen',
  near: 'Almost: check the spelling',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  // what the end screen says about what is known by now
  cover: function (cfg) {
    var GI = window.NLItems, out = [];
    if ((cfg.kind === 'woorden' || cfg.kind === 'speel') && GI.bankCount('woorden')) {
      var c = GI.coverage(cfg.theme);
      out.push(c.theme ? c.theme.text : c.text);
    }
    if (cfg.kind === 'zinnen') {
      out.push(GI.phraseCoverage(cfg.themes).text);
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push('Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.');
    }
    return out;
  }
});
