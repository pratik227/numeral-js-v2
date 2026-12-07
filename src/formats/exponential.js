// numeral-v2 format : exponential
// 1234 as '0.00e+0' is "1.23e+3".

import numeral from '../core/numeral.js';
import { isZero, shift, toDecimal, toString } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

const TOKEN = /e[+-]0/;
const WRITTEN = /(\d\s?)e([+-]?\d+)/i;

// beyond this a double is Infinity or 0 anyway
const MAX_EXPONENT = 400;

numeral.register('format', 'exponential', {
    regexps: {
        format: TOKEN,
        unformat: WRITTEN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;

        if (source === Infinity || source === -Infinity) {
            return numeral._.numberToFormat(source, format.replace(TOKEN, ''), roundingFunction);
        }

        const dec = toDecimal(source);
        let exponent = 0;

        if (!isZero(dec)) {
            // where the first significant digit is
            exponent = dec.int !== '0' ? dec.int.length - 1 : -(dec.frac.search(/[1-9]/) + 1);
        }

        let mantissa = shift(dec, -exponent);

        // 9.99 as '0.0e+0' rounds to 10.0: that is 1.0e+1
        if (roundForPattern(mantissa, format.replace(TOKEN, ''), roundingFunction).int.length > 1) {
            exponent++;
            mantissa = shift(dec, -exponent);
        }

        return numeral._.numberToFormat(
            toString(mantissa),
            format.replace(TOKEN, numeral._.literal('e' + (exponent < 0 ? '-' : '+') + Math.abs(exponent))),
            roundingFunction
        );
    },
    unformat: function (string) {
        const match = WRITTEN.exec(string);
        const power = parseInt(match[2], 10);
        const mantissa = numeral._.stringToNumber(
            string.slice(0, match.index) + match[1] + string.slice(match.index + match[0].length)
        );

        if (mantissa === null || mantissa === 0) {
            return mantissa;
        }

        if (Math.abs(power) > MAX_EXPONENT) {
            return power < 0 ? 0 : mantissa < 0 ? -Infinity : Infinity;
        }

        // moving the decimal point is exact where multiplying by Math.pow(10, power) is not
        return Number(numeral._.scale(mantissa, power));
    }
});
