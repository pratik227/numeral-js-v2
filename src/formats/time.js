// numeral-v2 format : time
// Seconds as hours:minutes:seconds. 63846 as '00:00:00' is "17:44:06".
// '00:00:00.000' adds fractions of a second and '0,0:00:00' groups the hours.

import numeral from '../core/numeral.js';
import { toDecimal } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

const TOKEN = /[0,]*0:0+(?::0+)?(?:\.(0+))?/;
const WRITTEN = /^\s*\(?\s*-?\s*\d[\d,\s]*(?::\d{1,2}){1,2}(?:\.\d+)?\s*\)?\s*$/;

function two(big) {
    return big < 10n ? '0' + big : String(big);
}

numeral.register('format', 'time', {
    regexps: {
        format: /0:0/,
        unformat: WRITTEN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const match = TOKEN.exec(format);
        const decimals = match[1] ? match[1].length : 0;

        if (source === Infinity || source === -Infinity) {
            return format.replace(TOKEN, (source < 0 ? '-' : '') + '∞');
        }

        // round the seconds before splitting them up, so 59.6 is 0:01:00 and never 0:00:60
        const rounded = roundForPattern(toDecimal(source), '0.' + '0'.repeat(decimals), roundingFunction);
        const total = BigInt(rounded.int);
        const locale = numeral.localeData();
        let hours = String(total / 3600n);

        if (match[0].indexOf(',') !== -1 && hours.length > 3) {
            hours = hours.replace(/\B(?=(\d{3})+(?!\d))/g, locale.delimiters.thousands);
        }

        const time =
            (rounded.neg && (total > 0n || /[1-9]/.test(rounded.frac)) ? '-' : '') +
            hours +
            ':' +
            two((total % 3600n) / 60n) +
            ':' +
            two(total % 60n) +
            (decimals ? locale.delimiters.decimal + rounded.frac : '');

        return format.replace(TOKEN, function () {
            return time;
        });
    },
    unformat: function (string) {
        const negative = string.indexOf('-') !== -1 || string.indexOf('(') !== -1;
        const parts = string.replace(/[^\d:.]/g, '').split(':');
        // two parts are minutes and seconds
        const seconds =
            parts.length === 3
                ? Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2])
                : Number(parts[0]) * 60 + Number(parts[1]);

        return negative && seconds ? -seconds : seconds;
    }
});
