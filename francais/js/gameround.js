/* ============================================================================
 * GAME ROUND: Couramment's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.FRCore, GI: window.FRItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'fr', name: 'French', field: 'fr', cueLang: 'en',
  pair: ['mots', 'phrases'], mix: 'jouer', words: 'mots', phrases: 'phrases',
  near: 'Almost: check the accents',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  known: function (cfg) { return window.FRItems.knownCounts(cfg.kind); },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.FRItems, out = [], c = cfg.kind === 'mots' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'phrases') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
