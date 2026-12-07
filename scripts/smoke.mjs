// Checks the built files the way consumers load them: require(), import and a <script> tag.
// Run `npm run build` first.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

function check(numeral, label) {
    assert.equal(typeof numeral, 'function', label);
    assert.equal(numeral.version, pkg.version, label);
    assert.equal(numeral(1234.567).format('$0,0.00'), '$1,234.57', label);
    assert.equal(numeral(0.1).add(0.2).value(), 0.3, label);
    assert.equal(numeral('1.5k').value(), 1500, label);
    assert.equal(numeral(1234567.891, { locale: 'de' }).format('0,0.00 $'), '1.234.567,89 €', label);
    assert.equal(numeral(1234567.891, { locale: 'en-in' }).format('$0,0.00'), '₹12,34,567.89', label);
}

// CommonJS, through the package's own exports map
const cjs = require('numeral-v2');

assert.equal(require('numeral-v2/locales/de'), cjs.localeData('de'));
assert.equal(require('numeral-v2/locales/en-in.js'), cjs.localeData('en-in'));
check(cjs, 'cjs');
assert.equal(require('numeral-v2/locales'), cjs, 'cjs: locales exports the same numeral');
assert.ok(Object.keys(cjs.locales).length >= 48);
assert.equal(require('numeral-v2/numeral'), cjs);

// the core alone and single formats register on the same numeral as the full library
assert.equal(require('numeral-v2/core'), cjs, 'cjs: core is the same numeral');
require('numeral-v2/formats/currency');
require('numeral-v2/formats/words.js');
assert.equal(cjs(21).format('Words'), 'Twenty-One', 'cjs');
assert.equal(cjs(10).plus(5).value(), 15, 'cjs');

// ES modules
const esm = (await import('numeral-v2')).default;

assert.equal((await import('numeral-v2/core')).default, esm, 'esm: core is the same numeral');
await import('numeral-v2/formats/currency');
await import('numeral-v2/formats/fraction.js');
assert.equal(esm(1.5).format('0 0/0'), '1 1/2', 'esm');

assert.notEqual(esm, cjs);
assert.equal((await import('numeral-v2/locales/de')).default, esm.localeData('de'));
assert.equal((await import('numeral-v2/locales/en-in.js')).default, esm.localeData('en-in'));
check(esm, 'esm');
assert.equal((await import('numeral-v2/locales')).default, esm, 'esm: locales exports the same numeral');
// instances are recognized across the two copies
assert.equal(esm.isNumeral(cjs(1)), true);
assert.equal(esm(cjs(5)).value(), 5);

// <script> tags
function browser(files) {
    const window = {};

    window.window = window;
    window.self = window;
    vm.createContext(window);
    files.forEach(function (file) {
        vm.runInContext(readFileSync(path.join(root, 'dist', file), 'utf8'), window, { filename: file });
    });

    return window.numeral;
}

check(browser(['numeral.min.js', 'locales/de.min.js', 'locales/en-in.min.js']), 'script: single locales');
check(browser(['numeral.min.js', 'locales.min.js']), 'script: all locales');
check(browser(['numeral.js', 'locales.min.js']), 'script: unminified');
assert.equal(require('numeral-v2/min/numeral.min.js')(1234.5).format('$0,0.00'), '$1,234.50', 'legacy min path');

// AMD
let amd;
const define = function (factory) {
    amd = factory();
};

define.amd = true;
vm.runInNewContext(readFileSync(path.join(root, 'dist', 'numeral.min.js'), 'utf8'), { define });
assert.equal(amd(1000).format('0,0'), '1,000', 'amd');

console.log('dist ok: CommonJS, ES modules, script tags and AMD.');
