'use strict';
// the desk's verb pages, typed dialect answers and the practice between explanations (test-gaeilge.js runs this)
const { spawnSync } = require('child_process'), path = require('path');
module.exports = ({ eq }) => [['test-verb-tables.js'], ['test-dialect.js'], ['test-grade.js'], ['inline.js', 'check']].map(a => {
  const r = spawnSync(process.execPath, [path.join(__dirname, '..', a[0])].concat(a.slice(1)), { encoding: 'utf8' });
  eq(r.status, 0, 'tools/ga/' + a.join(' ') + ': ' + String(r.stdout).split('\n').slice(0, 4).join(' | '));
  return a[0];
}).join(', ');
