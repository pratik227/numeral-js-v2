import { afterEach, describe, expect, it } from 'vitest';
import numeral from '../../src/locales.js';

afterEach(function () {
    numeral.reset();
});

function check(locale, tests) {
    numeral.locale(locale);
    tests.forEach(function (test) {
        expect(numeral(test[0]).format(test[1]), locale + ' | ' + test.join(' | ')).to.equal(test[2]);
    });
}

function read(locale, tests) {
    numeral.locale(locale);
    tests.forEach(function (test) {
        expect(numeral(test[0]).value(), locale + ' | ' + test.join(' | ')).to.equal(test[1]);
    });
}

describe('Locale: en-in', function () {
    const tests = [
        [1234567.891, '0,0.00', '12,34,567.89'],
        [123, '0,0', '123'],
        [1234, '0,0', '1,234'],
        [100000, '0,0', '1,00,000'],
        [-10000000, '(0,0)', '(1,00,00,000)'],
        [1234567890123, '0,0', '12,34,56,78,90,123'],
        [1500, '0.0a', '1.5k'],
        [150000, '0.0a', '1.5L'],
        [99999, '0a', '1L'],
        [25000000, '0.0a', '2.5Cr'],
        [1234567890, '0.00 a', '123.46 Cr'],
        [9999999, '0a', '1Cr'],
        [250000, '0 am', '3 L'],
        [250000, '0 ak', '250 k'],
        [250000, '0.000 ab', '0.025 Cr'],
        [1234567.891, '$0,0.00', '₹12,34,567.89'],
        [-1234567.891, '$0,0.00', '-₹12,34,567.89'],
        [7500000, '$0.0a', '₹75.0L'],
        [22, '0o', '22nd'],
        [0.256, '0.0%', '25.6%']
    ];

    it('groups digits the Indian way and abbreviates in lakh and crore', function () {
        check('en-in', tests);
    });

    it("is also registered as 'in', the key numeral-v2 0.0.x used", function () {
        check('in', tests);
        expect(numeral.localeData('in')).to.equal(numeral.localeData('en-in'));
    });

    it('reads Indian numbers back', function () {
        read('en-in', [
            ['12,34,567.89', 1234567.89],
            ['₹1,00,000', 100000],
            ['1.5L', 150000],
            ['2.5 Cr', 25000000],
            ['2.5cr', 25000000],
            ['(₹75.0L)', -7500000],
            ['3k', 3000]
        ]);
        expect(numeral.validate('12,34,567.89', 'en-in')).to.equal(true);
    });
});

describe('Locale: hi', function () {
    it('formats and reads Hindi numbers', function () {
        check('hi', [
            [1234567.891, '0,0.00', '12,34,567.89'],
            [150000, '0.0a', '1.5 लाख'],
            [25000000, '0 a', '3 करोड़'],
            [4500000000, '0.0a', '4.5 अरब'],
            [1500, '0a', '2 हज़ार'],
            [1234.5, '$0,0.00', '₹1,234.50']
        ]);
        read('hi', [
            ['1.5 लाख', 150000],
            ['₹12,34,567', 1234567],
            ['१२,३४५', 12345]
        ]);
    });
});

describe('Locale: legacy definitions of numeral-v2 0.0.x', function () {
    it('honours million / billion / trillion thresholds, regex and abbreviations_detail', function () {
        numeral.register('locale', 'test-legacy-in', {
            delimiters: { thousands: ',', decimal: '.' },
            trillion: 10000000,
            billion: 999999999999999,
            million: 100000,
            regex: /(\d)(?=(\d\d)+\d$)/g,
            abbreviations: { thousand: 'k', million: 'L', billion: 'a', trillion: 'Cr' },
            abbreviations_detail: { thousand: 3, million: 5, billion: 25, trillion: 7 },
            ordinal: function () {
                return '';
            },
            currency: { symbol: '₹' }
        });

        check('test-legacy-in', [
            [1234567.891, '0,0.00', '12,34,567.89'],
            [150000, '0.0a', '1.5L'],
            [25000000, '0.0a', '2.5Cr'],
            [1500, '0.0a', '1.5k'],
            [7500000, '$0.0a', '₹75.0L']
        ]);
        read('test-legacy-in', [
            ['1.5L', 150000],
            ['2.5Cr', 25000000]
        ]);
        delete numeral.locales['test-legacy-in'];
    });
});

describe('Locales added in numeral-v2', function () {
    it('en-ie', function () {
        check('en-ie', [
            [1234.5, '$0,0.00', '€1,234.50'],
            [3, '0o', '3rd']
        ]);
    });

    it('fa', function () {
        check('fa', [
            [1234567.891, '0,0.00', '۱٬۲۳۴٬۵۶۷٫۸۹'],
            [1500000, '0.0a', '۱٫۵ میلیون'],
            [1234, '$0,0', '﷼۱٬۲۳۴']
        ]);
        read('fa', [
            ['۱٬۲۳۴٬۵۶۷٫۸۹', 1234567.89],
            ['1234.5', 1234.5]
        ]);
    });

    it('zh-cn, chs and zh-tw count in myriads (#583 #354 #248)', function () {
        ['zh-cn', 'chs'].forEach(function (key) {
            check(key, [
                [12345, '0.0a', '1.2万'],
                [123456789, '0.00a', '1.23亿'],
                [1234567890123, '0.0a', '1.2兆'],
                [1500, '0.0a', '1.5千'],
                [1234.5, '$0,0.00', '¥1,234.50']
            ]);
        });
        check('zh-tw', [
            [12345, '0.0a', '1.2萬'],
            [123456789, '0.00a', '1.23億'],
            [1234.5, '$0,0.00', 'NT$1,234.50']
        ]);
        read('zh-cn', [
            ['1.2万', 12000],
            ['3亿', 300000000]
        ]);
    });

    it('ja and ko count in myriads', function () {
        check('ja', [
            [12345, '0.0a', '1.2万'],
            [123456789, '0.00a', '1.23億'],
            [1234, '$0,0', '¥1,234']
        ]);
        check('ko', [
            [12345, '0.0a', '1.2만'],
            [123456789, '0.00a', '1.23억'],
            [1234, '$0,0', '₩1,234'],
            [3, '0o', '3번째']
        ]);
    });

    it('sv-se', function () {
        check('sv-se', [
            [1234567.891, '0,0.00', '1 234 567,89'],
            [1, '0o', '1:a'],
            [2, '0o', '2:a'],
            [3, '0o', '3:e'],
            [11, '0o', '11:e'],
            [21, '0o', '21:a'],
            [1500000, '0.0a', '1,5 mn'],
            [1234.5, '0,0.00 $', '1 234,50 kr']
        ]);
    });

    it('id, el, bs, hr, ro and sr', function () {
        check('id', [
            [1234567.891, '$0,0.00', 'Rp1.234.567,89'],
            [1500, '0.0a', '1,5 rb'],
            [2500000, '0.0a', '2,5 jt']
        ]);
        check('el', [
            [1234567.891, '0,0.00 $', '1.234.567,89 €'],
            [1500000, '0.0a', '1,5 εκ.']
        ]);
        check('bs', [
            [1234567.891, '0,0.00 $', '1.234.567,89 KM'],
            [1500, '0.0a', '1,5 hilj.']
        ]);
        check('hr', [
            [1234567.891, '0,0.00 $', '1.234.567,89 €'],
            [1500, '0.0a', '1,5 tis.']
        ]);
        check('ro', [
            [1234567.891, '0,0.00 $', '1.234.567,89 lei'],
            [1500000, '0.0a', '1,5 mil.']
        ]);
        check('sr', [
            [1234567.891, '0,0.00 $', '1.234.567,89 RSD'],
            [1500000, '0.0a', '1,5 мил.']
        ]);
    });
});
