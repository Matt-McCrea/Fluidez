/* ============================================================================
 * GAME ROUND: Juegos' part of the one round engine (../shared/round.js). Only what differs is here.
 * The classic app keeps js/gameround.js.
 * ========================================================================== */
window.GameRound = window.Round.make({
  UI: window.UI, GI: window.GameItems, GS: window.GameScore, SRS: window.SRS,
  GC: { shuffle: function (a) { return window.ENGINE.shuffle(a.slice()); }, bandIndex: function (b) { return Math.max(0, ['A1', 'A2', 'B1', 'B2', 'C1'].indexOf(b)); } },
  lang: 'es', name: 'Spanish', field: 'es', cueLang: null, voiceOnly: true,
  pair: ['vocab', 'translate'], mix: 'smix', words: 'sword', phrases: 'sphrase',
  near: 'Almost: check the accents',
  opts: function (cfg) {
    return { silent: cfg.silent, tense: cfg.lockTense, tenses: cfg.tenses, anyBand: cfg.anyBand, theme: cfg.theme, only: cfg.only,
      tapFirst: cfg.tapFirst, themes: cfg.themes, tile: cfg.tile, tags: cfg.tags, vfilter: cfg.vfilter };
  },
  // "Mine is right too" (js/accepted.js)
  claim: function (prompt, said) { if (window.Accepted) window.Accepted.add(prompt, said); },
  known: function (cfg) { return window.GameItems.knownCounts(cfg.kind, cfg.tile); },
  // what else the end screen says (the words are js/arcade.js's)
  cover: function (cfg) {
    var H = window.GameRound.adapter.says || {}, out = [];
    if (cfg.kind === 'sword' && cfg.theme && H.words) out.push(H.words(cfg.theme));
    if (cfg.kind === 'sphrase') {
      var r = window.GameItems.mineReady(cfg.themes);
      if (r.low) out.push((r.ready ? 'Only ' + r.ready + ' of your phrases ' + (r.ready === 1 ? 'is' : 'are') + ' ready to practise today. Add more to keep your rounds full.' : 'Your phrases are all done for today. They come back when they are due.'));
    }
    return out;
  }
});
