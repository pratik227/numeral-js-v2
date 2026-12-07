// Features added in 1.1.0. The numbers in the titles are the requests on the Numeral.js
// tracker (https://github.com/adamwdraper/Numeral-js/issues) they answer.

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

function formatIn(locale) {
    return function (value, pattern) {
        return numeral(value, { locale: locale }).format(pattern);
    };
}

afterEach(function () {
    numeral.reset();
});

describe('Significant digits (#194)', function () {
    it('rounds to the number of @ in the pattern', function () {
        each(
            [
                [1234.5678, '@@@', '1230'],
                [1234567.891, '@,@@', '1,230,000'],
                [123456789n, '@@,@', '123,000,000'],
                [0.0012345, '@@@', '0.00123'],
                [1.005, '@@@', '1.01'],
                [1.5, '@@@', '1.50'],
                [0, '@@@', '0.00'],
                [-0.0004, '@@', '-0.00040'],
                [5, '@', '5'],
                [15, '@', '20']
            ],
            format
        );
    });

    it('keeps the digit count when rounding adds a digit', function () {
        each(
            [
                [9.996, '@@@', '10.0'],
                [0.09996, '@@@', '0.100'],
                [999.9, '@@@', '1000'],
                [0.9999, '@@', '1.0']
            ],
            format
        );
    });

    it('takes optional digits in brackets', function () {
        each(
            [
                [1.5, '@@[@@]', '1.5'],
                [1.23456, '@@[@@]', '1.235'],
                [1, '@@[@@]', '1.0'],
                [1234567, '@[@@]', '1230000'],
                [0.5, '[@@@]', '0.5']
            ],
            format
        );
    });

    it('works with abbreviations, currency, percentages and bytes', function () {
        each(
            [
                [12600, '$@@@a', '$12.6k'],
                [342622, '$@@@a', '$343k'],
                [1242050, '$@@@a', '$1.24m'],
                [999999, '@@@a', '1.00m'],
                [0.12345, '@@@%', '12.3%'],
                [1500, '@@@ b', '1.50 KB'],
                [-1242050, '($@@@a)', '($1.24m)']
            ],
            format
        );
    });

    it('follows the rounding mode', function () {
        expect(numeral(1239).format('@@@', 'trunc')).to.equal('1230');
        expect(numeral(1231).format('@@@', Math.ceil)).to.equal('1240');
        expect(numeral(1245).format('@@@', 'halfEven')).to.equal('1240');
    });
});

describe('As many decimals as the number has (#560 #577)', function () {
    it('prints every decimal with [*]', function () {
        each(
            [
                [10454.25623, '0,0.[*]', '10,454.25623'],
                [123.674, '0,0.[*]', '123.674'],
                [1660454.25, '0,0.[*]', '1,660,454.25'],
                [123, '0,0.[*]', '123'],
                ['1.0000000000000000000001', '0.[*]', '1.0000000000000000000001'],
                [1234567, '0.[*]a', '1.234567m'],
                [0.25, '0.[*]%', '25%']
            ],
            format
        );
    });

    it('keeps a minimum number of decimals', function () {
        each(
            [
                [123, '0.0[*]', '123.0'],
                [123.456, '0.0[*]', '123.456'],
                [123.4567, '0.0[*]', '123.4567'],
                [0.5, '0.00[*]', '0.50'],
                [-0.125, '$0.00[*]', '-$0.125']
            ],
            format
        );
    });
});

describe('Abbreviation symbols of your own (#652 #507 #136)', function () {
    it('prints the symbols of the list, smallest unit first', function () {
        each(
            [
                [10000, '0a[K,M,B,T]', '10K'],
                [1234567, '0.0a[K,M,B,T]', '1.2M'],
                [45495404.22, '0 a[k,M,G,T]', '45 M'],
                [1500000, '0.0 a[thousand, million, billion]', '1.5 million'],
                [999999, '0.0a[K,M]', '1.0M'],
                [1234567, '0.0 a[k, m, b] "sold"', '1.2 m sold']
            ],
            format
        );
    });

    it('stops at the last unit of the list', function () {
        each(
            [
                [1500, '0.0 a[k,m]', '1.5 k'],
                [1500000, '0.0 a[k,m]', '1.5 m'],
                [1000000000, '0,0 a[k,m]', '1,000 m'],
                [2500000000000, '0,0.0 a[k,m]', '2,500,000.0 m'],
                [500, '0 a[k,m]', '500']
            ],
            format
        );
    });

    it('skips a unit left empty', function () {
        each(
            [
                [1500, '0,0a[,m,b]', '1,500'],
                [1500000, '0.0a[,m,b]', '1.5m']
            ],
            format
        );
    });

    it('names the units of the locale in use', function () {
        each(
            [
                [25000000, '0.0a[K,L,Cr]', '2.5Cr'],
                [250000, '0.0 a[thousand,lakh,crore]', '2.5 lakh']
            ],
            formatIn('en-in')
        );
    });

    it('leaves optional decimals and text alone', function () {
        each(
            [
                [1234567, '0.[00]a', '1.23m'],
                [1500, '0a[.]0', '1.5k'],
                [5, '0 apples', '5 apples']
            ],
            format
        );
    });
});

describe('How negative numbers are written (#504)', function () {
    it('takes a style from the options', function () {
        each(
            [
                ['(n)', -1234.5, '0,0.00', '(1,234.50)'],
                ['(n)', -1234.5, '$0,0.00', '($1,234.50)'],
                ['(n)', -0.05, '0%', '(5%)'],
                ['n-', -1234.5, '0,0.00', '1,234.50-'],
                ['n-', -1234.5, '"Total: "0,0.00" net"', 'Total: 1,234.50- net'],
                ['- n', -5, '0', '- 5'],
                ['\u2212n', -5, '0', '\u22125'],
                ['(n)', 1234.5, '0,0.00', '1,234.50'],
                ['(n)', -0.001, '0.00', '0.00']
            ],
            function (style, value, pattern) {
                return numeral(value, { negative: style }).format(pattern);
            }
        );
    });

    it('takes a style from the locale', function () {
        numeral.register('locale', 'accounting', { negative: '(n)' });

        expect(numeral(-1234.5, { locale: 'accounting' }).format('0,0.00')).to.equal('(1,234.50)');
        expect(numeral(-1234.5, { locale: 'accounting', negative: '-n' }).format('0,0.00')).to.equal('-1,234.50');

        delete numeral.locales.accounting;
    });

    it('lets a sign written in the pattern win', function () {
        numeral.options.negative = '(n)';

        expect(numeral(-5).format('0-')).to.equal('5-');
        expect(numeral(-5).format('+0')).to.equal('-5');
        expect(numeral(5).format('+0')).to.equal('+5');
        expect(numeral(-5).format('(0)')).to.equal('(5)');
    });

    it('reads its own output back', function () {
        expect(numeral('(1,234.50)').value()).to.equal(-1234.5);
        expect(numeral('1,234.50-').value()).to.equal(-1234.5);
    });
});

describe('Bytes in units you choose (#520)', function () {
    it('keeps to the units of the list', function () {
        each(
            [
                [863052881920, '0.0 b[TB]', '0.9 TB'],
                [1739829796864, '0.0 b[TB]', '1.7 TB'],
                [863052881920, '0.0 b[GB]', '863.1 GB'],
                [1739829796864, '0,0.0 b[GB]', '1,739.8 GB'],
                [500, '0.0 b[KB,MB]', '0.5 KB'],
                [2500000000, '0,0.0 b[KB,MB]', '2,500.0 MB'],
                [999999, '0.0 b[KB,MB]', '1.0 MB'],
                [5368709120, '0.0 ib[MiB,GiB]', '5.0 GiB'],
                [5368709120, '0 ib[MiB]', '5120 MiB']
            ],
            format
        );
    });

    it('prints the units the way the list writes them', function () {
        expect(format(1500000, '0.0 b[kb,mb,gb]')).to.equal('1.5 mb');
    });

    it('ignores names that are no unit', function () {
        expect(format(1500000, '0.0b[xx]')).to.equal('1.5MB');
    });
});

describe('Whole bytes (#460)', function () {
    it('prints plain bytes without decimals when wholeBytes is on', function () {
        each(
            [
                [1, '0.0 b', '1 B'],
                [999, '0.00 b', '999 B'],
                [512, '0.[00] ib', '512 B'],
                [1500, '0.0 b', '1.5 KB'],
                [2048, '0.0 ib', '2.0 KiB'],
                [0, '0.0b', '0B']
            ],
            function (value, pattern) {
                return numeral(value, { wholeBytes: true }).format(pattern);
            }
        );
    });

    it('is off by default', function () {
        expect(format(1, '0.0 b')).to.equal('1.0 B');
    });
});

describe('Time in the units you choose (#261 #319)', function () {
    it('formats hours and minutes without seconds', function () {
        each(
            [
                [34200, 'hh:mm', '09:30'],
                [34200, 'h:mm', '9:30'],
                [34229, 'hh:mm', '09:30'],
                [34230, 'hh:mm', '09:31'],
                [3599, 'h:mm', '1:00'],
                [90000, 'h:mm', '25:00'],
                [-3725, 'h:mm', '-1:02'],
                [-20, 'h:mm', '0:00']
            ],
            format
        );
    });

    it('formats minutes and seconds', function () {
        each(
            [
                [3725, 'mm:ss', '62:05'],
                [65, 'm:ss', '1:05'],
                [5, 'mm:ss', '00:05'],
                [3725.5, 'mm:ss.S', '62:05.5'],
                [1.2345, 's.SSS "s"', '1.235 s'],
                [59.6, 'm:ss', '1:00']
            ],
            format
        );
    });

    it('formats days', function () {
        each(
            [
                [177000, 'd "days" h "hours" m "mins" ss "sec"', '2 days 1 hours 10 mins 00 sec'],
                [177000, 'd:hh:mm:ss', '2:01:10:00'],
                [177000, 'd"d" h"h"', '2d 1h'],
                [86400, 'd "day"', '1 day'],
                [129600, 'd "d" hh "h"', '1 d 12 h']
            ],
            format
        );
    });

    it('follows the rounding mode', function () {
        expect(numeral(34259).format('hh:mm', 'floor')).to.equal('09:30');
        expect(numeral(90).format('m "min"')).to.equal('2 min');
        expect(numeral(90).format('m "min"', 'trunc')).to.equal('1 min');
    });

    it('keeps what the colon patterns print', function () {
        each(
            [
                [63846, '00:00:00', '17:44:06'],
                [63846, '00:00', '17:44:06'],
                [3725, 'h:mm:ss', '1:02:05']
            ],
            format
        );
    });

    it('leaves letters after a number alone', function () {
        each(
            [
                [5, '0 m', '5 m'],
                [2.5, '0.0 h', '2.5 h'],
                [30, '0 s', '30 s'],
                [7, '0 d', '7 d']
            ],
            format
        );
    });
});

describe('Fractions (#214)', function () {
    it('formats mixed fractions', function () {
        each(
            [
                [1.5, '0 0/0', '1 1/2'],
                [0.75, '0 0/0', '3/4'],
                [2, '0 0/0', '2'],
                [0, '0 0/0', '0'],
                [-0.5, '0 0/0', '-1/2'],
                [-2.25, '0 0/0', '-2 1/4'],
                [0.99, '0 0/0', '1'],
                [0.333333333, '0 0/0', '1/3'],
                [1234.5, '0,0 0/0', '1,234 1/2'],
                [5.25, '0 0/0"″"', '5 1/4″'],
                [0.000001, '0 0/0', '0']
            ],
            format
        );
    });

    it('allows as many denominator digits as the pattern has', function () {
        each(
            [
                [3.14159265, '0 0/0', '3 1/7'],
                [3.14159265, '0 00/00', '3 14/99'],
                [3.14159265, '0 000/000', '3 16/113'],
                [0.1, '0 0/0', '1/9'],
                [0.1, '0 00/00', '1/10']
            ],
            format
        );
    });

    it('formats improper fractions', function () {
        each(
            [
                [1.5, '0/0', '3/2'],
                [3, '0/0', '3'],
                [0.25, '0/0', '1/4'],
                [-1.75, '0/0', '-7/4']
            ],
            format
        );
    });

    it('counts in a fixed denominator', function () {
        each(
            [
                [2.375, '0 0/8', '2 3/8'],
                [2.5, '0 0/8', '2 4/8'],
                [2.97, '0 0/8', '3'],
                [0.3, '0/16', '5/16'],
                [1.5, '0/4', '6/4']
            ],
            format
        );
    });

    it('uses the locale and the negative style', function () {
        expect(numeral(2.5, { locale: 'fa' }).format('0 0/0')).to.equal('۲ ۱/۲');
        expect(numeral(-2.5, { negative: '(n)' }).format('0 0/0')).to.equal('(2 1/2)');
    });

    it('reads fractions back', function () {
        each(
            [
                ['1/4', 0.25],
                ['1/3', 1 / 3],
                ['1 1/2', 1.5],
                ['-2 1/4', -2.25],
                ['(3/4)', -0.75],
                ['1,234 1/2', 1234.5],
                [' 3 / 4 ', 0.75],
                ['1/0', null]
            ],
            function (string) {
                return numeral(string).value();
            }
        );
    });

    it('does not read dates as fractions', function () {
        expect(numeral('12/25/2020').value()).to.equal(null);
    });
});

describe('SI prefixes (#547 #136)', function () {
    it('scales in steps of a thousand, up and down', function () {
        each(
            [
                [1500, '0.0 si', '1.5 k'],
                [45495404.22, '0 si', '45 M'],
                [1500, '0.0 si"W"', '1.5 kW'],
                [0.0015, '0.0 si"A"', '1.5 mA'],
                [2.2e-6, '0.0 si"F"', '2.2 \u00b5F'],
                [3.3e-9, '0.0 si"F"', '3.3 nF'],
                [5, '0.0 si"W"', '5.0 W'],
                [0, '0 si"m"', '0 m'],
                [2400000000, '0.0 si"Hz"', '2.4 GHz'],
                [-4700, '0.0si"Ω"', '-4.7kΩ'],
                [1234567, '@@@ si"B"', '1.23 MB']
            ],
            format
        );
    });

    it('moves to the next prefix when rounding reaches a thousand', function () {
        expect(format(999960, '0.0 si"Hz"')).to.equal('1.0 MHz');
        expect(format(0.00099996, '0.0 si"g"')).to.equal('1.0 mg');
    });

    it('stops at quetta and quecto', function () {
        expect(format(1e33, '0,0 si"g"')).to.equal('1,000 Qg');
        expect(format('0.000000000000000000000000000000001', '0.000 si"g"')).to.equal('0.001 qg');
    });

    it('leaves words alone', function () {
        expect(format(5, '0 sides')).to.equal('5 sides');
    });
});

describe('Roman numerals (#600)', function () {
    it('formats in upper and lower case', function () {
        each(
            [
                [1987, 'ROMAN', 'MCMLXXXVII'],
                [1987, 'Roman', 'MCMLXXXVII'],
                [1987, 'roman', 'mcmlxxxvii'],
                [4, 'ROMAN', 'IV'],
                [9, 'ROMAN', 'IX'],
                [14, 'ROMAN', 'XIV'],
                [40, 'ROMAN', 'XL'],
                [90, 'ROMAN', 'XC'],
                [400, 'ROMAN', 'CD'],
                [3999, 'ROMAN', 'MMMCMXCIX'],
                [2024, '"Anno "ROMAN', 'Anno MMXXIV']
            ],
            format
        );
    });

    it('handles zero, fractions, negatives and large numbers', function () {
        each(
            [
                [0, 'ROMAN', 'N'],
                [2.6, 'ROMAN', 'III'],
                [-14, 'ROMAN', '-XIV'],
                [4000, 'ROMAN', 'I\u0305V\u0305'],
                [1234567, 'ROMAN', 'M\u0305C\u0305C\u0305X\u0305X\u0305X\u0305I\u0305V\u0305DLXVII'],
                [5000000, 'ROMAN', '5000000']
            ],
            format
        );
    });

    it('leaves a pattern with a number alone', function () {
        expect(format(5, '0 roman')).to.equal('5 roman');
    });
});

describe('Numbers in words (#325 #262)', function () {
    it('spells numbers in English', function () {
        each(
            [
                [0, 'words', 'zero'],
                [7, 'words', 'seven'],
                [13, 'words', 'thirteen'],
                [21, 'words', 'twenty-one'],
                [100, 'words', 'one hundred'],
                [101, 'words', 'one hundred one'],
                [1234, 'words', 'one thousand two hundred thirty-four'],
                [1000000, 'words', 'one million'],
                [1000001, 'words', 'one million one'],
                [
                    1234567.89,
                    'words',
                    'one million two hundred thirty-four thousand five hundred sixty-seven point eight nine'
                ],
                [-12.05, 'words', 'minus twelve point zero five'],
                [10n ** 33n, 'words', 'one decillion'],
                [10n ** 36n, 'words', 'one thousand decillion'],
                ['9007199254740993', 'words', 'nine quadrillion seven trillion one hundred ninety-nine billion two hundred fifty-four million seven hundred forty thousand nine hundred ninety-three']
            ],
            format
        );
    });

    it('capitalizes on request', function () {
        each(
            [
                [1234, 'Words', 'One Thousand Two Hundred Thirty-Four'],
                [1234, 'WORDS', 'ONE THOUSAND TWO HUNDRED THIRTY-FOUR'],
                [5, '"Total: "words', 'Total: five']
            ],
            format
        );
    });

    it('spells amounts of money', function () {
        each(
            [
                [1234.5, '$words', 'one thousand two hundred thirty-four dollars and fifty cents'],
                [1, '$words', 'one dollar'],
                [0.01, '$words', 'one cent'],
                [0, '$words', 'zero dollars'],
                [-5.5, '$words', 'minus five dollars and fifty cents'],
                [1.995, '$words', 'two dollars'],
                [0.45, '$Words', 'Forty-Five Cents']
            ],
            format
        );
    });

    it('writes "and" the British way where the locale asks for it', function () {
        each(
            [
                [101, 'words', 'one hundred and one'],
                [1001, 'words', 'one thousand and one'],
                [1100, 'words', 'one thousand one hundred'],
                [1234, 'words', 'one thousand two hundred and thirty-four'],
                [1000001, 'words', 'one million and one'],
                [1234.56, '$words', 'one thousand two hundred and thirty-four pounds and fifty-six pence'],
                [1.01, '$words', 'one pound and one penny']
            ],
            formatIn('en-gb')
        );
    });

    it('counts in lakh and crore in India', function () {
        each(
            [
                [100000, 'words', 'one lakh'],
                [123456789, 'words', 'twelve crore thirty-four lakh fifty-six thousand seven hundred and eighty-nine'],
                [1000000000000n, 'words', 'one lakh crore'],
                [
                    123456.5,
                    '$Words" only"',
                    'One Lakh Twenty-Three Thousand Four Hundred and Fifty-Six Rupees and Fifty Paise only'
                ],
                [1, '$words', 'one rupee']
            ],
            formatIn('en-in')
        );
    });

    it('spells numbers in Hindi', function () {
        each(
            [
                [0, 'words', 'शून्य'],
                [100, 'words', 'एक सौ'],
                [123456, 'words', 'एक लाख तेईस हज़ार चार सौ छप्पन'],
                [-99, 'words', 'ऋण निन्यानवे'],
                [0.5, 'words', 'शून्य दशमलव पाँच'],
                [1234567.25, '$words', 'बारह लाख चौंतीस हज़ार पाँच सौ सड़सठ रुपये और पच्चीस पैसे']
            ],
            formatIn('hi')
        );
    });

    it('keeps the symbol of a currency it has no names for', function () {
        expect(numeral(1234.5, { locale: 'de' }).format('$words')).to.equal(
            '€one thousand two hundred thirty-four point five'
        );
        expect(numeral(12, { currencySymbol: '£' }).format('$ words')).to.equal('£ twelve');
    });

    it('lets a locale spell numbers itself', function () {
        numeral.register('locale', 'digits', {
            words: function (digits) {
                return '<' + digits + '>';
            }
        });

        expect(numeral(1234.5, { locale: 'digits' }).format('words')).to.equal('<1234> point <5>');

        delete numeral.locales.digits;
    });

    it('leaves a pattern with a number alone', function () {
        expect(format(1234, '0,0 words')).to.equal('1,234 words');
    });
});

describe('Text that looked like a pattern before', function () {
    it('still prints as text', function () {
        each(
            [
                [5, '0.0 A', '5.0 A'],
                [3, '0 @ $', '3 @ $'],
                [3, '0 @', '3 @'],
                [5, '0.0 GB', '5.0 GB'],
                [5, '0 km', '5 km'],
                [5, '0 hours', '5 hours'],
                [1234.5, '0,0.00 "per day"', '1,234.50 per day']
            ],
            format
        );
    });
});
