// numeral-v2 format : SI prefixes
// 1500 as '0.0 si' is "1.5 k" and 0.0015 is "1.5 m". Write the unit in quotes behind it:
// '0.0 si"W"' gives "1.5 kW". From quecto (10^-30) to quetta (10^30) in steps of a thousand.

import numeral from '../core/numeral.js';
import { isZero, shift, toDecimal, toString } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

// `si` right after the number, and not the start of a word
const TOKEN = /([0@\]\s])si(?![A-Za-z])/;

const PREFIXES = {
    30: 'Q',
    27: 'R',
    24: 'Y',
    21: 'Z',
    18: 'E',
    15: 'P',
    12: 'T',
    9: 'G',
    6: 'M',
    3: 'k',
    0: '',
    '-3': 'm',
    '-6': '\u00b5',
    '-9': 'n',
    '-12': 'p',
    '-15': 'f',
    '-18': 'a',
    '-21': 'z',
    '-24': 'y',
    '-27': 'r',
    '-30': 'q'
};
const LIMIT = 30;

function withPrefix(format, prefix) {
    return format.replace(TOKEN, function (match, lead) {
        return lead + numeral._.literal(prefix);
    });
}

numeral.register('format', 'si', {
    regexps: {
        format: TOKEN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;

        if (source === Infinity || source === -Infinity) {
            return numeral._.numberToFormat(source, withPrefix(format, ''), roundingFunction);
        }

        const dec = toDecimal(source);
        let exponent = 0;

        if (!isZero(dec)) {
            // where the first significant digit is, rounded down to a multiple of three
            const first = dec.int !== '0' ? dec.int.length - 1 : -(dec.frac.search(/[1-9]/) + 1);

            exponent = Math.max(-LIMIT, Math.min(LIMIT, Math.floor(first / 3) * 3));
        }

        let scaled = shift(dec, -exponent);

        // 999.96 as '0.0 si' rounds to 1000.0: that is 1.0 k
        if (exponent < LIMIT && roundForPattern(scaled, format.replace(TOKEN, '$1'), roundingFunction).int.length > 3) {
            exponent += 3;
            scaled = shift(dec, -exponent);
        }

        return numeral._.numberToFormat(toString(scaled), withPrefix(format, PREFIXES[exponent]), roundingFunction);
    }
});
