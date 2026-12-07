// numeral-v2 format : roman numerals
// 1987 as 'ROMAN' is "MCMLXXXVII" and as 'roman' it is "mcmlxxxvii".
// Thousands from 4,000 on carry a bar (V̅ is 5,000), which reaches 3,999,999. Zero is "N".

import numeral from '../core/numeral.js';
import { asNegative } from '../core/format.js';

const KEYWORD = /(^|[^A-Za-z])(roman|Roman|ROMAN)(?![A-Za-z])/;

// only patterns without a number of their own
const PATTERN = /^(?:[^0@]*[^A-Za-z0@])?(?:roman|Roman|ROMAN)(?![A-Za-z])[^0@]*$/;

const NUMERALS = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I']
];
const BAR = '\u0305';
const MAX = 3999999;

function belowFourThousand(n) {
    let out = '';

    for (let i = 0; i < NUMERALS.length; i++) {
        while (n >= NUMERALS[i][0]) {
            out += NUMERALS[i][1];
            n -= NUMERALS[i][0];
        }
    }

    return out;
}

function toRoman(n) {
    if (n === 0) {
        return 'N';
    }

    if (n < 4000) {
        return belowFourThousand(n);
    }

    // a bar over a numeral multiplies it by a thousand
    const thousands = belowFourThousand(Math.floor(n / 1000))
        .split('')
        .map(function (letter) {
            return letter + BAR;
        })
        .join('');

    return thousands + belowFourThousand(n % 1000);
}

numeral.register('format', 'roman', {
    regexps: {
        format: PATTERN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const keyword = KEYWORD.exec(format)[2];
        let text;

        if (source === Infinity || source === -Infinity) {
            text = source < 0 ? asNegative('∞') : '∞';
        } else {
            // Roman numerals have no fractions
            const whole = numeral._.toFixed(source, 0, roundingFunction);
            const digits = whole.replace('-', '');

            // too large for the notation: print the number itself
            text = digits.length > 7 || Number(digits) > MAX ? digits : toRoman(Number(digits));

            if (keyword === 'roman') {
                text = text.toLowerCase();
            }

            if (whole[0] === '-') {
                text = asNegative(text);
            }
        }

        return format.replace(KEYWORD, function (match, lead) {
            return lead + numeral._.literal(text);
        });
    }
});
