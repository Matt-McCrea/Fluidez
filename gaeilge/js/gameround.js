/* ============================================================================
 * GAME ROUND: Líofa's part of the one round engine (../shared/round.js). Only what differs is here.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GC: window.GACore, GI: window.GAItems, GS: window.GameScore, SRS: window.SRS,
  lang: 'ga', name: 'Irish', field: 'ga', cueLang: 'en',
  pair: ['focail', 'frasai'], mix: 'imir', words: 'focail', phrases: 'frasai',
  near: 'Almost: check fadas and hyphens',
  opts: function (cfg) { return { tenses: cfg.tenses, topics: cfg.topics, vf: cfg.vf, theme: cfg.theme, themes: cfg.themes }; },
  // what the end screen says about what is known by now
  cover: function (cfg) {
    var GI = window.GAItems, out = [];
    if ((cfg.kind === 'focail' || cfg.kind === 'imir') && GI.bankCount('focail')) {
      var c = GI.coverage(cfg.theme);
      out.push(c.theme ? c.theme.text : c.text);
    }
    if (cfg.kind === 'frasai') {
      out.push(GI.phraseCoverage(cfg.themes).text);
      var r = GI.mineReady(cfg.themes);
      if (r.low) out.push('Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.');
    }
    return out;
  }
});
