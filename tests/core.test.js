// The core entry has the engine and no formats; formats are added by importing them.
// This file must not import src/numeral.js, which would register every format.

import { describe, expect, it } from 'vitest';
import numeral from '../src/core.js';

describe('numeral-v2/core', function () {
    it('formats, parses and calculates without any format registered', function () {
        expect(Object.keys(numeral.formats)).to.deep.equal([]);
        expect(numeral(1234567.891).format('0,0.00')).to.equal('1,234,567.89');
        expect(numeral(1234567.891).format('0.0a')).to.equal('1.2m');
        expect(numeral(1234567.891).format('@@@')).to.equal('1230000');
        expect(numeral(-5).format('(0) "items"')).to.equal('(5) items');
        expect(numeral('1.5k').value()).to.equal(1500);
        expect(numeral(0.1).plus(0.2).value()).to.equal(0.3);
    });

    it('prints the tokens of a missing format as text', function () {
        expect(numeral(1234.5).format('$0,0.00')).to.equal('$1,234.50');
        expect(numeral(0.25).format('0%')).to.equal('0%');
    });

    it('gains a format when it is imported', async function () {
        await import('../src/formats/percentage.js');

        expect(Object.keys(numeral.formats)).to.deep.equal(['percentage']);
        expect(numeral(0.25).format('0%')).to.equal('25%');
        expect(numeral('25%').value()).to.equal(0.25);
    });
});
