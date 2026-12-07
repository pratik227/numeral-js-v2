// API added in 1.1.0 after the lessons of Moment.js and Day.js: arithmetic that does not
// change the numeral, plugins, a core without formats and locales built from Intl.

import { afterEach, describe, expect, it } from 'vitest';
import numeral from '../src/locales.js';

afterEach(function () {
    numeral.reset();
});

describe('Arithmetic that returns a new numeral', function () {
    it('leaves the original unchanged', function () {
        const price = numeral(10);

        expect(price.plus(5).value()).to.equal(15);
        expect(price.minus(1).value()).to.equal(9);
        expect(price.times(3).value()).to.equal(30);
        expect(price.dividedBy(4).value()).to.equal(2.5);
        expect(price.value()).to.equal(10);
    });

    it('is exact and chains', function () {
        expect(numeral(0.1).plus(0.2).value()).to.equal(0.3);
        expect(numeral(19.99).times(3).minus(0.97).dividedBy(2).value()).to.equal(29.5);
        expect(numeral('9007199254740993').plus(1).format('0,0')).to.equal('9,007,199,254,740,994');
    });

    it('keeps the options of the numeral', function () {
        expect(numeral(1, { locale: 'de' }).plus(1234.5).format('0,0.00')).to.equal('1.235,50');
    });

    it('still mutates with add, subtract, multiply and divide', function () {
        const n = numeral(10);

        expect(n.add(5)).to.equal(n);
        expect(n.value()).to.equal(15);
    });
});

describe('Plugins', function () {
    it('installs a plugin once and passes its options', function () {
        let calls = 0;

        function plugin(target, options) {
            calls++;
            target.fn.half = function () {
                return this.dividedBy(options.by);
            };
        }

        expect(numeral.extend(plugin, { by: 2 })).to.equal(numeral);
        numeral.extend(plugin, { by: 4 });

        expect(calls).to.equal(1);
        expect(numeral(9).half().value()).to.equal(4.5);

        delete numeral.fn.half;
    });

    it('rejects what is not a function', function () {
        expect(function () {
            numeral.extend({});
        }).to.throw(TypeError);
    });
});

describe('Locales from Intl', function () {
    function register(tag, settings) {
        return numeral.register('locale', 'intl-test', numeral.localeFromIntl(tag, settings));
    }

    afterEach(function () {
        delete numeral.locales['intl-test'];
    });

    it('reads delimiters and the currency symbol', function () {
        const german = register('de', { currency: 'EUR' });

        expect(german.delimiters).to.deep.equal({ thousands: '.', decimal: ',' });
        expect(german.currency.symbol).to.equal('€');
        expect(numeral(1234567.891, { locale: 'intl-test' }).format('0,0.00 $')).to.equal('1.234.567,89 €');
        expect(numeral('1.234,5', { locale: 'intl-test' }).value()).to.equal(1234.5);
    });

    it('reads Indian grouping and units', function () {
        const indian = register('en-IN', { currency: 'INR' });

        expect(indian.grouping).to.deep.equal([3, 2]);
        expect(numeral(1234567.891, { locale: 'intl-test' }).format('$0,0.00')).to.equal('₹12,34,567.89');
        expect(numeral(25000000, { locale: 'intl-test' }).format('0.0a')).to.equal('2.5Cr');
    });

    it('reads units that are not thousands', function () {
        const japanese = register('ja');

        expect(japanese.scale).to.include({ e4: 4, e8: 8 });
        expect(numeral(123456789, { locale: 'intl-test' }).format('0.0a')).to.equal('1.2億');
    });

    it('reads the digits of other scripts', function () {
        const arabic = register('ar-EG');

        expect(arabic.digits).to.equal('٠١٢٣٤٥٦٧٨٩');
        expect(numeral(numeral(1234.5, { locale: 'intl-test' }).format('0,0.0'), { locale: 'intl-test' }).value()).to.equal(
            1234.5
        );
        expect(numeral.localeFromIntl('ar-EG-u-nu-latn').digits).to.equal(undefined);
    });

    it('reads English compact units, short and long', function () {
        expect(numeral.localeFromIntl('en').abbreviations).to.deep.equal({
            thousand: 'K',
            million: 'M',
            billion: 'B',
            trillion: 'T'
        });
        expect(numeral.localeFromIntl('en', { compactDisplay: 'long' }).abbreviations.million).to.equal('million');
    });

    it('prints what it reads back', function () {
        ['sv-SE', 'fr', 'de-CH', 'pt-BR', 'ru', 'hi', 'th'].forEach(function (tag) {
            register(tag);

            const text = numeral(-1234567.25, { locale: 'intl-test' }).format('0,0.00');

            expect(numeral(text, { locale: 'intl-test' }).value(), tag).to.equal(-1234567.25);
        });
    });

    it('throws for a tag Intl does not know', function () {
        expect(function () {
            numeral.localeFromIntl('not a tag');
        }).to.throw(RangeError);
    });
});
