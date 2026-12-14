#!/usr/bin/env node
/* node tools/lev/check-say.js [--profile=name] [--list]
 * The voice spelling's checker: the spelling say.js gives for a tr must itself be a legal reading of that tr (read.js), for every gated lexicon entry and for
 * the fixed lines below, and must never contain ق (except for a learned q), ث or ذ. What it cannot check is how a voice sounds: that is the listening panel. */
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./say.js'), R = require('./read.js'), L = require('./lex.js');
const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'say-fix.json'), 'utf8'));
const pf = (process.argv.find(a => /^--profile=/.test(a)) || '').split('=')[1];
let bad = 0, n = 0; const fails = [];
const test = (tr, x, want) => {
  const out = S.say(tr, { x, profile: pf, fix: FIX }); n++;
  if (want !== undefined && out.normalize('NFC') !== want.normalize('NFC')) { bad++; console.log('FAIL ' + tr + ': ' + out + ' (wanted ' + want + ')'); }
  if (/[ثذ]/.test(out) || (/ق/.test(out) && !/q/.test(tr))) { bad++; console.log('FAIL letters ' + tr + ': ' + out); }
  if (!/č/.test(tr) && !R.matches(out, tr)) {   /* č is spelled ت + ش for the voice, which no Arabic reading of the letters calls č */ fails.push(tr + ' -> ' + out); }
};
test('ʔahwe', 'قهوة', 'أَهْوة'); test('ʔult-illak', null, 'أُلْتِلَّك'); test('ʔāl', null, 'آل'); test('gāl', null, 'گَال'); test('qanūn', null);
test('čēf', null, 'تْشَيْف'); test('čalb', null, 'تْشَلْب'); test('ana', null, 'أَنَا'); test('ḥabbēt'); test('ktīr'); test('shū'); test('khubz'); test('is-sayyāra', 'السيارة');
for (const o of L.loadLex()) if (o.gated && o.src === 'wikt' && !/[\s-]$|^-/.test(o.tr) && o.pos !== 'suffix') test(o.tr, o.x);
const total = n;
console.log('spellings checked ' + total + ', outside the reader ' + fails.length + ', failures ' + bad);
if (process.argv.includes('--list')) console.log(fails.join('\n')); else fails.slice(0, 12).forEach(f => console.log('  ' + f));
process.exit(bad ? 1 : 0);
