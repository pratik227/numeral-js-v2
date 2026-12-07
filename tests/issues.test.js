// Regression tests for bugs and requests reported against Numeral.js
// (https://github.com/adamwdraper/Numeral-js/issues). The number in each title is the issue.

import { afterEach, describe, expect, it } from 'vitest';
import numeral from '../src/locales.js';

function each(tests, run) {
    tests.forEach(function (test) {
        expect(run.apply(null, test), test.map(String).join(' | ')).to.equal(test[test.length - 1]);
    });
}

function format(value, pattern) {
    return numeral(value).format(pattern);
}

afterEach(function () {
    numeral.reset();
});

describe('Formatting', function () {
    it('formats the reports that were checked after 1.0.0 (#793 #712 #606 #589 #586 #778 #473)', function () {
        each(
            [
                [30, '0,00.0000000000000000000000000a', '30.0000000000000000000000000'],
                [1.155, '0.00', '1.16'],
                [2.155, '0.00', '2.16'],
                [-2100, '( $ 0,0.00 )', '( $ 2,100.00 )'],
                ['11202.6', '$0,0.00', '$11,202.60'],
                ['1.0000000000000000000001', '0.00000000000000000000000000', '1.00000000000000000000010000'],
                [400, '0,0', '400']
            ],
            format
        );

        expect(
            numeral(10n ** 20n)
                .add(1n)
                .format('0,0')
        ).to.equal('100,000,000,000,000,000,001');
    });

    it('formats very small numbers instead of NaN (#796 #784 #698 #682 #596 #563 #543 #512 #492)', function () {
        each(
            [
                [1e-7, '0.00', '0.00'],
                [1e-7, '0.0000000', '0.0000001'],
                [1e-10, '0,0.[0000000000]', '0.0000000001'],
                [-1e-7, '0.0', '0.0'],
                [2.5e-7, '0.0%', '0.0%'],
                [1.5e-7, '$0,0.00', '$0.00'],
                [1e-7, '0.00a', '0.00'],
                [1.23e-8, '0.00e+0', '1.23e-8'],
                [0.000001, '0.[000000]', '0.000001'],
                [5e-324, '0.00', '0.00']
            ],
            format
        );
    });

    it('formats very large numbers digit for digit (#724 #545 #666 #633 #718 #611 #791 #495)', function () {
        each(
            [
                [1e21, '0,0', '1,000,000,000,000,000,000,000'],
                [1e21, '0.00', '1000000000000000000000.00'],
                [1.5e25, '0,0.0a', '15,000,000,000,000.0t'],
                ['9007199254740993', '0,0', '9,007,199,254,740,993'],
                ['123456789012345678901234567890.123456789', '0,0.000000000', '123,456,789,012,345,678,901,234,567,890.123456789'],
                [123456789012345678901234567890n, '0,0', '123,456,789,012,345,678,901,234,567,890'],
                [2n ** 64n, '0,0', '18,446,744,073,709,551,616'],
                ['0.1234567890123456789', '0.0000000000000000000', '0.1234567890123456789'],
                [1e21, '$0,0.00a', '$1,000,000,000.00t'],
                [Number.MAX_SAFE_INTEGER, '0,0', '9,007,199,254,740,991']
            ],
            format
        );
    });

    it('puts the minus sign in front of the currency symbol (#777 #691 #640 #615 #595 #467 #549 #508)', function () {
        each(
            [
                [-5, '$0,0.00', '-$5.00'],
                [-5, '$ 0,0.00', '-$ 5.00'],
                [-5, '0,0.00$', '-5.00$'],
                [-5, '0,0.00 $', '-5.00 $'],
                [-1234.5, '$0,0.00a', '-$1.23k'],
                [-5, '$-0,0.00', '$-5.00'],
                [-5, '-$0,0.00', '-$5.00'],
                [5, '+$0,0.00', '+$5.00'],
                [-5, '+$0,0.00', '-$5.00'],
                [-5, '($0,0.00)', '($5.00)'],
                [-5, '$(0,0.00)', '$(5.00)']
            ],
            format
        );
    });

    it('never prints a negative zero (#714 #676 #645 #558 #442)', function () {
        each(
            [
                [-0.001, '0.00', '0.00'],
                [-0.001, '$0.00', '$0.00'],
                [-0.4, '0', '0'],
                [-0.001, '(0.00)', '0.00'],
                [-0.0001, '0.0%', '0.0%'],
                [-0, '0.0', '0.0'],
                [-0.001, '+0.00', '+0.00'],
                [-0.005, '0.00', '-0.01']
            ],
            format
        );
    });

    it('rounds decimals the way they are written (#679 #616 #714 #645 #280)', function () {
        each(
            [
                [1.005, '0.00', '1.01'],
                [-1.005, '0.00', '-1.01'],
                [0.615, '0.00', '0.62'],
                [1.45, '0.0', '1.5'],
                [8.345, '0.00', '8.35'],
                [2.5, '0', '3'],
                [-2.5, '0', '-3'],
                [-1.5, '0', '-2'],
                [1.255, '0.00', '1.26'],
                [10.235, '0.00', '10.24'],
                [0.07, '0%', '7%'],
                [0.58, '0%', '58%'],
                [0.57, '0.00%', '57.00%'],
                [0.145, '0.0%', '14.5%'],
                [1.1, '0.[00]%', '110%']
            ],
            format
        );

        expect(numeral(0.3363).format('0.00%', Math.floor)).to.equal('33.63%');
        expect(numeral(1.15).format('0.0', Math.floor)).to.equal('1.1');
        expect(numeral(4.35).format('0.0', Math.ceil)).to.equal('4.4');
        expect(numeral(0.57).format('0%', Math.floor)).to.equal('57%');
        expect(numeral(-0.433).format('0.0', Math.floor)).to.equal('-0.5');
        expect(numeral(-0.433).format('0.0', Math.ceil)).to.equal('-0.4');
    });

    it('moves to the next abbreviation when rounding gets there (#788 #711 #684 #546 #521)', function () {
        each(
            [
                [999999, '0a', '1m'],
                [999999, '0.0a', '1.0m'],
                [999500, '0.0a', '999.5k'],
                [999949, '0.0a', '999.9k'],
                [999950, '0.0a', '1.0m'],
                [999, '0a', '999'],
                [999.9, '0a', '1k'],
                [-999999, '0a', '-1m'],
                [999999999, '0.0a', '1.0b'],
                [999999999999, '0a', '1t'],
                [999999999999999, '0a', '1000t'],
                [1000, '0a', '1k'],
                [999999, '0 a', '1 m'],
                [999999, '$0.00a', '$1.00m']
            ],
            format
        );
    });

    it('only abbreviates with a standalone a (#396 #125)', function () {
        each(
            [
                [1500, '0 apples', '1500 apples'],
                [1500, '0,0 "a day"', '1,500 a day'],
                [1500, '0a "a day"', '2k a day']
            ],
            format
        );
    });

    it('carries into the exponent (#643)', function () {
        each(
            [
                [9.99e5, '0.0e+0', '1.0e+6'],
                [0.000123, '0.00e+0', '1.23e-4'],
                [0, '0e+0', '0e+0'],
                [99999, '0e+0', '1e+5'],
                [-0.00099, '0.0e+0', '-9.9e-4'],
                [1e21, '0.00e+0', '1.00e+21'],
                [1e-7, '0.0e+0', '1.0e-7']
            ],
            format
        );
    });

    it('prints Infinity (#469)', function () {
        each(
            [
                [Infinity, '0,0', '∞'],
                [-Infinity, '0,0.00', '-∞'],
                [Infinity, '$0.00', '$∞'],
                [Infinity, '0%', '∞%'],
                [-Infinity, '(0)', '(∞)']
            ],
            format
        );
    });

    it('rounds time before splitting it into parts (#468 #169 #292 #322)', function () {
        each(
            [
                [3599.6, '00:00:00', '1:00:00'],
                [59.5, '00:00:00', '0:01:00'],
                [-90, '00:00:00', '-0:01:30'],
                [90.5, '00:00:00.000', '0:01:30.500'],
                [4000000, '0,0:00:00', '1,111:06:40'],
                [4000000, '00:00:00', '1111:06:40'],
                [-0.2, '00:00:00', '0:00:00']
            ],
            format
        );
    });

    it('formats zero, negative and fractional bytes (#222 #568)', function () {
        each(
            [
                [0, '0b', '0B'],
                [0, '0.0 ib', '0.0 B'],
                [-1024, '0 ib', '-1 KiB'],
                [-2500000, '0.0 b', '-2.5 MB'],
                [0.5, '0.0 b', '0.5 B'],
                [999999, '0.0 b', '1.0 MB'],
                [1023.99, '0 ib', '1 KiB'],
                [1e30, '0,0 b', '1,000,000 YB']
            ],
            format
        );
    });

    it('prints quoted text as it is (#396 #125 #142 #281 #613 #165 #719)', function () {
        each(
            [
                [5, '0 "apples"', '5 apples'],
                [1234.5, '"Total: "0,0.00', 'Total: 1,234.50'],
                [-1234.5, '"Total: "0,0.00', 'Total: -1,234.50'],
                [1234, "'USD' 0,0", 'USD 1,234'],
                [1234, '0,0 CAD', '1,234 CAD'],
                [1234, '0,0 "boxes of $5 at 10%"', '1,234 boxes of $5 at 10%'],
                [3.5, '0.0 "km/h"', '3.5 km/h'],
                [1234, '"€" 0,0.00', '€ 1,234.00'],
                [0.25, '0% "off: today"', '25% off: today'],
                [12, '0 "o\'clock"', "12 o'clock"]
            ],
            format
        );
    });

    it('gives the ordinal on its own (#203)', function () {
        each(
            [
                [1, 'o', 'st'],
                [22, 'o', 'nd'],
                [22, '0o', '22nd'],
                [1.6, '0o', '2nd'],
                [1000, '0,0o', '1,000th'],
                [3, '0 "to go"', '3 to go']
            ],
            format
        );
    });

    it('keeps leading zeros and optional decimals', function () {
        each(
            [
                [5, '000', '005'],
                [-5, '000.00', '-005.00'],
                [1234, '000', '1234'],
                [1.5, '0.[00]', '1.5'],
                [1, '0.[00]', '1'],
                [1.999, '0.[00]', '2'],
                [1.5, '0[.]00', '1.50'],
                [1, '0[.]00', '1']
            ],
            format
        );
    });
});

describe('Parsing', function () {
    function value(string) {
        return numeral(string).value();
    }

    it('does not read currency codes as bytes (#725 #445 #584)', function () {
        each(
            [
                ['USD 100', 100],
                ['100 GBP', 100],
                ['RUB 1,000.50', 1000.5],
                ['CAD 50', 50],
                ['100 BRL', 100],
                ['BTC 0.5', 0.5],
                ['5 MB', 5000000],
                ['5MiB', 5242880],
                ['1.5 KB', 1500],
                ['(2 KB)', -2000]
            ],
            value
        );
    });

    it('reads exponents in either case (#574 #470 #597)', function () {
        each(
            [
                ['1e3', 1000],
                ['1.5E3', 1500],
                ['1e-7', 1e-7],
                ['1E+2', 100],
                ['-2.5e-3', -0.0025],
                ['1.23e+5', 123000]
            ],
            value
        );
        expect(numeral(1e-7).value()).to.equal(1e-7);
    });

    it('reads signs only around the number (#721 #471)', function () {
        each(
            [
                ['(1,000)', -1000],
                ['-1,000', -1000],
                ['1,000-', -1000],
                ['-(5)', 5],
                ['$-5.50', -5.5],
                ['-$5.50', -5.5],
                ['($5.50)', -5.5],
                ['-', null],
                ['--', null],
                ['−5', -5],
                ['+5', 5]
            ],
            value
        );
    });

    it('rejects what is not a number (#449 #440)', function () {
        each(
            [
                ['123what456', null],
                ['2020-01-01', null],
                ['abc', null],
                ['1.2.3', null],
                ['$', null],
                ['.', null]
            ],
            value
        );
    });

    it('reads a decimal point in comma locales (#710 #475 #525)', function () {
        numeral.locale('de');
        each(
            [
                ['1.234,56', 1234.56],
                ['243.7', 243.7],
                ['1234.5', 1234.5],
                ['1.234', 1234],
                ['1.234.567', 1234567],
                ['0,5', 0.5],
                ['12,5 %', 0.125]
            ],
            value
        );

        numeral.locale('fr');
        each(
            [
                ['1 234,56', 1234.56],
                ['1\u00a0234,56', 1234.56],
                ['1\u202f234,56 €', 1234.56],
                ['12.5', 12.5]
            ],
            value
        );

        numeral.locale('en');
        each(
            [
                ['1,234', 1234],
                ['1,234.56', 1234.56],
                ['1.234,56', 1234.56],
                ['1,00,000', 100000]
            ],
            value
        );
    });

    it('reads percentages exactly (#648 #723 #593)', function () {
        each(
            [
                ['7%', 0.07],
                ['33.63%', 0.3363],
                ['0.07%', 0.0007],
                ['110%', 1.1],
                ['14.5 %', 0.145],
                ['-58%', -0.58]
            ],
            value
        );
    });

    it('reads abbreviations in any case and digits of other scripts (#179)', function () {
        each(
            [
                ['1.5k', 1500],
                ['1.5K', 1500],
                ['2M', 2000000],
                ['$3.2b', 3200000000],
                ['١٢٣٤', 1234],
                ['１２３', 123],
                ['१,२३४.५', 1234.5]
            ],
            value
        );
    });
});

describe('Validate', function () {
    it('validates without guessing (#531 #459 #213 #590)', function () {
        const tests = [
            ['1,000.50', true],
            ['1000', true],
            ['-1,000', true],
            ['(1,000)', true],
            ['$1,000.50', true],
            ['1.5k', true],
            ['25%', true],
            ['1st', true],
            ['12abc', false],
            ['abc', false],
            [' ', false],
            ['', false],
            ['1.000,50', false],
            ['1..5', false],
            ['$', false]
        ];

        tests.forEach(function (test) {
            expect(numeral.validate(test[0], 'en'), test[0]).to.equal(test[1]);
        });

        expect(numeral.validate('1.000,50', 'de')).to.equal(true);
        expect(numeral.validate('1.000,50 €', 'de')).to.equal(true);
        expect(numeral.validate('1 000,50', 'fr')).to.equal(true);
        expect(numeral.validate(1234.5, 'en')).to.equal(true);
        // an unknown culture falls back to the current locale without throwing
        expect(numeral.validate('1,000', 'xx-yy')).to.equal(true);
        // and the current locale is untouched
        expect(numeral.locale()).to.equal('en');
    });
});

describe('Arithmetic', function () {
    it('treats null as zero (#685 #681)', function () {
        expect(numeral(null).add(5).value()).to.equal(5);
        expect(numeral(1).add(null).value()).to.equal(1);
        expect(numeral(null).subtract(2).value()).to.equal(-2);
        expect(numeral(null).multiply(2).value()).to.equal(0);
        expect(numeral(5).add(undefined).value()).to.equal(5);
    });

    it('calculates in decimals (#789 #579 #657 #612 #530)', function () {
        expect(numeral(0.1).add(0.2).value()).to.equal(0.3);
        expect(numeral(0.1).multiply(3).value()).to.equal(0.3);
        expect(numeral(1.1).multiply(1.1).value()).to.equal(1.21);
        expect(numeral(35).subtract(34.99).value()).to.equal(0.01);
        expect(numeral(0.7).add(0.1).value()).to.equal(0.8);
        expect(numeral(4.35).multiply(100).value()).to.equal(435);
        expect(numeral(1).divide(3).value()).to.equal(1 / 3);
        expect(numeral(0.3).divide(0.1).value()).to.equal(3);
        expect(numeral('0.1').add('0.2').value()).to.equal(0.3);
        expect(numeral(1000).add('1,000').value()).to.equal(2000);
        expect(numeral(5).divide(0).value()).to.equal(Infinity);
        expect(numeral(0.3).difference(0.1)).to.equal(0.2);
        expect(numeral(1.15).multiply(100).format('0')).to.equal('115');
    });

    it('keeps every digit of big integers', function () {
        expect(numeral(10n).add(5).value()).to.equal(15);
        expect(numeral('9007199254740993').add(1).format('0,0')).to.equal('9,007,199,254,740,994');
        expect(
            numeral(2n ** 64n)
                .multiply(2n ** 64n)
                .format('0,0')
        ).to.equal('340,282,366,920,938,463,463,374,607,431,768,211,456');
        expect(numeral('0.1234567890123456789').add('0.0000000000000000001').format('0.0000000000000000000')).to.equal(
            '0.1234567890123456790'
        );
    });
});

describe('Locales', function () {
    it('ignores a locale that is not registered (#766 #548 #517 #497 #660)', function () {
        expect(numeral.locale('xx-unknown')).to.equal('en');
        expect(numeral(1234.5).format('$0,0.00')).to.equal('$1,234.50');
        numeral.options.currentLocale = 'nope';
        expect(numeral(1234.5).format('0,0.0')).to.equal('1,234.5');
        expect(function () {
            numeral.localeData('nope-nope');
        }).to.throw();
    });

    it('falls back to the closest locale (#115 #55 #227 #130 #776)', function () {
        each(
            [
                ['de-AT', 'de'],
                ['pt_BR', 'pt-br'],
                ['PT-br', 'pt-br'],
                ['nl', 'nl-nl'],
                ['nb', 'no'],
                ['nb-NO', 'no'],
                ['zh-Hans-CN', 'zh-cn'],
                ['zh-HK', 'zh-tw'],
                ['en-US', 'en'],
                ['fa-IR', 'fa'],
                ['sv', 'sv-se'],
                [['xx', 'fr-BE'], 'fr'],
                ['in', 'in']
            ],
            function (key) {
                numeral.locale('en');

                return numeral.locale(key);
            }
        );
    });

    it('lets a locale be registered again (#503 #658)', function () {
        const first = { delimiters: { thousands: '_', decimal: '.' } };
        const second = { delimiters: { thousands: '~', decimal: '.' } };

        numeral.register('locale', 'test-twice', first);
        numeral.register('locale', 'test-twice', second);
        expect(numeral(1234, { locale: 'test-twice' }).format('0,0')).to.equal('1~234');
        delete numeral.locales['test-twice'];
    });

    it('completes a partial locale definition', function () {
        numeral.register('locale', 'test-partial', { delimiters: { thousands: ' ', decimal: ',' } });

        const n = numeral(1234567.891, { locale: 'test-partial' });

        expect(n.format('0,0.00')).to.equal('1 234 567,89');
        expect(n.format('0.0a')).to.equal('1,2m');
        expect(n.format('$0,0')).to.equal('$1 234 568');
        expect(n.format('0o')).to.equal('1234568');
        delete numeral.locales['test-partial'];
    });

    it('formats one value in another locale (#567 #209 #116 #257)', function () {
        expect(numeral(1234.5, { locale: 'de' }).format('0,0.00 $')).to.equal('1.234,50 €');
        expect(numeral(1234.5).locale('fr').format('0,0.00 $')).to.equal('1 234,50 €');
        expect(numeral('1.234,5', { locale: 'de' }).value()).to.equal(1234.5);
        expect(numeral(1234.5, { locale: 'de' }).clone().format('0,0.0')).to.equal('1.234,5');
        expect(numeral(1234.5, { locale: 'de' }).locale()).to.equal('de');
        expect(numeral.locale()).to.equal('en');
        expect(numeral(1234.5).format('0,0.00 $')).to.equal('1,234.50 $');
    });

    it('formats every locale and reads it back', function () {
        Object.keys(numeral.locales).forEach(function (key) {
            numeral.locale(key);

            ['0,0.00', '0,0', '$0,0.00', '0,0.00 $', '0.00%', '(0,0.0)'].forEach(function (pattern) {
                [1234567.89, -1234.5, 0.25, 999].forEach(function (value) {
                    const text = numeral(value).format(pattern);
                    const back = numeral(text).value();

                    // reading the text back and formatting it again gives the same text
                    expect(Number.isFinite(back), key + ' ' + pattern + ' ' + text).to.equal(true);
                    expect(numeral(back).format(pattern), key + ' ' + pattern + ' ' + text + ' -> ' + back).to.equal(text);
                    expect(numeral.validate(numeral(Math.abs(value)).format('0,0.00'), key), key + ' validate').to.equal(true);
                });
            });
        });
    });
});

describe('Options', function () {
    it('overrides the currency symbol (#613 #165 #448 #719)', function () {
        expect(numeral(1234.5, { currencySymbol: '£' }).format('$0,0.00')).to.equal('£1,234.50');
        expect(numeral(1234.5, { currencySymbol: 'USD ' }).format('$0,0.00')).to.equal('USD 1,234.50');
        expect(numeral(-5, { currencySymbol: 'kr' }).format('0.00 $')).to.equal('-5.00 kr');
        numeral.options.currencySymbol = '₿';
        expect(numeral(1.5).format('$0.0')).to.equal('₿1.5');
        expect(numeral('₿1.5').value()).to.equal(1.5);
    });

    it('scales percentages per instance (#628 #329)', function () {
        expect(numeral(25, { scalePercentBy100: false }).format('0%')).to.equal('25%');
        expect(numeral('25%', { scalePercentBy100: false }).value()).to.equal(25);
        expect(numeral(0.25).format('0%')).to.equal('25%');
    });

    it('prints non-breaking spaces on request (#695)', function () {
        expect(numeral(1234.5, { locale: 'fr', nonBreakingSpace: true }).format('0,0.00 $')).to.equal(
            '1\u00a0234,50\u00a0€'
        );
        expect(numeral(1234.5, { locale: 'fr' }).format('0,0.00 $')).to.equal('1 234,50 €');
    });

    it('rounds with a named mode (#280 #505 #515 #706)', function () {
        each(
            [
                [2.5, 'halfEven', '2'],
                [3.5, 'halfEven', '4'],
                [2.5, 'halfExpand', '3'],
                [-2.5, 'halfExpand', '-3'],
                [-2.5, 'halfCeil', '-2'],
                [-2.5, 'halfFloor', '-3'],
                [2.5, 'halfTrunc', '2'],
                [2.9, 'trunc', '2'],
                [-2.9, 'trunc', '-2'],
                [2.1, 'ceil', '3'],
                [-2.1, 'ceil', '-2'],
                [2.9, 'floor', '2'],
                [-2.1, 'floor', '-3'],
                [2.1, 'expand', '3'],
                [-2.1, 'expand', '-3']
            ],
            function (value, mode) {
                return numeral(value).format('0', mode);
            }
        );

        numeral.options.rounding = 'halfEven';
        expect(numeral(0.125).format('0.00')).to.equal('0.12');
        numeral.reset();
        expect(numeral(0.125).format('0.00')).to.equal('0.13');
        expect(numeral(0.125, { rounding: 'trunc' }).format('0.00')).to.equal('0.12');
        expect(function () {
            numeral(1).format('0', 'sideways');
        }).to.throw(RangeError);
    });

    it('accepts any rounding function', function () {
        expect(
            numeral(1.005).format('0.00', function (value) {
                return Math.round(value);
            })
        ).to.equal('1.01');
        expect(
            numeral(1.999).format('0.00', function (value) {
                return Math.trunc(value);
            })
        ).to.equal('1.99');
        expect(numeral(12345678901234567890n).format('0,0', Math.floor)).to.equal('12,345,678,901,234,567,890');
    });

    it('applies zero and null formats per instance', function () {
        expect(numeral(0, { zeroFormat: 'N/A' }).format('0.0')).to.equal('N/A');
        expect(numeral(null, { nullFormat: '-' }).format('0.0')).to.equal('-');
        expect(numeral('N/A', { zeroFormat: 'N/A' }).value()).to.equal(0);
        expect(numeral(0).format('0.0')).to.equal('0.0');
    });
});

describe('Custom formats', function () {
    it('are tried before the built-in ones (#599 #571)', function () {
        numeral.register('format', 'speed', {
            regexps: { format: /km\/h/, unformat: /km\/h/ },
            format: function (value, pattern, rounding) {
                return numeral._.numberToFormat(value, pattern.replace('km/h', numeral._.literal('km/h')), rounding);
            },
            unformat: function (string) {
                return numeral._.stringToNumber(string.replace('km/h', ''));
            }
        });

        expect(numeral(1234.5).format('0,0.0 km/h')).to.equal('1,234.5 km/h');
        expect(numeral('1,234.5 km/h').value()).to.equal(1234.5);

        // a custom format can take over a pattern a built-in one would claim
        numeral.register('format', 'permille', {
            regexps: { format: /%%/ },
            format: function (value, pattern, rounding) {
                return numeral._.numberToFormat(
                    numeral._.scale(value, 3),
                    pattern.replace('%%', numeral._.literal('‰')),
                    rounding
                );
            }
        });
        expect(numeral(0.0255).format('0.0%%')).to.equal('25.5‰');
        expect(numeral(0.0255).format('0.00%')).to.equal('2.55%');

        // and can be registered again
        numeral.register('format', 'speed', { regexps: { format: /mph/ }, format: () => 'fast' });
        expect(numeral(1).format('0 mph')).to.equal('fast');

        delete numeral.formats.speed;
        delete numeral.formats.permille;
    });

    it('formats a phone number with a custom format (#170)', function () {
        numeral.register('format', 'phone', {
            regexps: { format: /^\(000\) 000-0000$/ },
            format: function (value) {
                const digits = String(value).padStart(10, '0');

                return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
            }
        });
        expect(numeral(5551234567).format('(000) 000-0000')).to.equal('(555) 123-4567');
        delete numeral.formats.phone;
    });
});

describe('API', function () {
    it('has a version', async function () {
        const pkg = (await import('../package.json', { with: { type: 'json' } })).default;

        expect(numeral.version).to.equal(pkg.version);
    });

    it('clones independently and recognizes instances', function () {
        const a = numeral(1000);
        const b = a.clone().add(1);

        expect(a.value()).to.equal(1000);
        expect(b.value()).to.equal(1001);
        expect(numeral.isNumeral(a)).to.equal(true);
        expect(numeral.isNumeral(1000)).to.equal(false);
        expect(numeral.isNumeral(null)).to.equal(false);
        expect(numeral(a).value()).to.equal(1000);
        expect(a.set(5).value()).to.equal(5);
        expect(a.input()).to.equal(1000);
    });

    it('handles empty values', function () {
        expect(numeral().value()).to.equal(0);
        expect(numeral(undefined).value()).to.equal(0);
        expect(numeral(null).value()).to.equal(null);
        expect(numeral(NaN).value()).to.equal(null);
        expect(numeral(null).format('0,0')).to.equal('0');
        expect(numeral(null).format('$0.00')).to.equal('$0.00');
        expect(numeral(true).value()).to.equal(1);
        expect(numeral([]).value()).to.equal(null);
    });

    it('throws for a registration that makes no sense', function () {
        expect(function () {
            numeral.register('locale', 'broken');
        }).to.throw(TypeError);
        expect(function () {
            numeral.register('thing', 'x', {});
        }).to.throw(TypeError);
    });
});
