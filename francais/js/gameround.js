/* ============================================================================
 * GAME ROUND: Couramment's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.FRCore, GI: window.FRItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'fr', name: 'French', field: 'fr', cueLang: 'en',
  pair: ['mots', 'phrases'], mix: 'jouer', words: 'mots', phrases: 'phrases',
  near: 'Almost: check the accents',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  // what the end screen says about what is known by now
  cover: function (cfg) {
    var GI = window.FRItems, out = [];
    if ((cfg.kind === 'mots' || cfg.kind === 'jouer') && GI.bankCount('mots')) {
      var c = GI.coverage(cfg.theme);
      out.push(c.theme ? c.theme.text : c.text);
    }
    if (cfg.kind === 'phrases') {
      out.push(GI.phraseCoverage(cfg.themes).text);
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push('Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.');
    }
    return out;
  }
});
