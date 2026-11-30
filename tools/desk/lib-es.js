'use strict';
// Loads the phone app's Spanish data and lesson builder into a vm sandbox (window = global).
const vm = require('vm'), fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../..') + '/';
function makeSandbox(files) {
  const sb = { console, Math, Date, JSON };
  sb.window = sb; sb.globalThis = sb; sb.self = sb;
  sb.document = { addEventListener() {}, createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; }, getElementById() { return null; }, querySelector() { return null; }, readyState: 'complete', head: { appendChild() {} } };
  sb.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
  sb.navigator = { userAgent: 'node' };
  sb.addEventListener = function () {};
  sb.setTimeout = setTimeout; sb.clearTimeout = clearTimeout;
  vm.createContext(sb);
  files.forEach(f => {
    try { vm.runInContext(fs.readFileSync(R + f, 'utf8'), sb, { filename: f }); }
    catch (e) { console.error('load error', f, e.message); }
  });
  return sb;
}
module.exports = { R, makeSandbox };
