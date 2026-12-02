/* ============================================================================
 * GAME ROUND: Líofa's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.GACore, GI: window.GAItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'ga', name: 'Irish', field: 'ga', cueLang: 'en',
  pair: ['focail', 'frasai'], mix: 'imir', words: 'focail', phrases: 'frasai',
  near: 'Almost: check fadas and hyphens',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  known: function (cfg) { return window.GAItems.knownCounts(cfg.kind); },
  // what else the end screen says
  cover: function (cfg) {
    var GI = window.GAItems, out = [], c = cfg.kind === 'focail' && cfg.theme ? GI.coverage(cfg.theme).theme : null;
    if (c) out.push(c.text);
    if (cfg.kind === 'frasai') {
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
