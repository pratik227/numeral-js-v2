// numeral-v2 format : time
// Seconds as hours:minutes:seconds. 63846 as '00:00:00' is "17:44:06".
// '00:00:00.000' adds fractions of a second and '0,0:00:00' groups the hours.
//
// A pattern of letters picks the units itself: d days, h hours, m minutes, s seconds and
// S fractions of a second. 'hh:mm' is "17:44", 'mm:ss' is "1064:06" and
// 'd "days" h "hours"' is "0 days 18 hours". The largest unit in the pattern takes
// everything above it, and the value is rounded to the smallest one.

import numeral from '../core/numeral.js';
import { divide, fromBigInt, toDecimal } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

const TOKEN = /[0,]*0:0+(?::0+)?(?:\.(0+))?/;

// letters standing on their own in a pattern that has no number: 'h:mm', 'd "d" hh "h"'
const LETTERS = /^(?=[^0@]*$)(?:[^]*[^A-Za-z])?(?:d+|h+|m+|s+)(?![A-Za-z])/;
const UNIT = /(d+|h+|m+|s+)(?:\.(S+))?/g;
const SECONDS = { d: 86400n, h: 3600n, m: 60n, s: 1n };
const ORDER = ['d', 'h', 'm', 's'];

function isLetter(char) {
    return char !== undefined && /[A-Za-z]/.test(char);
}

/** The unit tokens of a letter pattern: `{ unit, width, decimals, start, end }`. */
function readUnits(format) {
    const found = [];
    let match;

    UNIT.lastIndex = 0;

    while ((match = UNIT.exec(format))) {
        const end = match.index + match[0].length;

        if (!isLetter(format[match.index - 1]) && !isLetter(format[end])) {
            found.push({
                unit: match[1][0],
                width: match[1].length,
                decimals: match[2] ? match[2].length : 0,
                start: match.index,
                end: end
            });
        }
    }

    return found;
}

function formatUnits(source, format, roundingFunction) {
    const tokens = readUnits(format);
    const present = ORDER.filter(function (unit) {
        return tokens.some(function (token) {
            return token.unit === unit;
        });
    });
    const smallest = present[present.length - 1];
    const decimals = tokens.reduce(function (most, token) {
        return token.unit === 's' ? Math.max(most, token.decimals) : most;
    }, 0);
    const amounts = {};
    let negative = false;
    let fraction = '';
    let infinite = false;

    if (source === Infinity || source === -Infinity) {
        infinite = true;
        negative = source < 0;
    } else {
        // count in the smallest unit of the pattern, rounded once: 3599 s as 'h:mm' is 1:00
        const dec = toDecimal(source);
        const inUnit = smallest === 's' ? dec : divide(dec, fromBigInt(SECONDS[smallest])).dec;
        const rounded = roundForPattern(inUnit, '0.' + '0'.repeat(decimals), roundingFunction);
        let rest = BigInt(rounded.int);

        negative = rounded.neg && (rest > 0n || /[1-9]/.test(rounded.frac));
        fraction = rounded.frac;

        present.forEach(function (unit) {
            const size = SECONDS[unit] / SECONDS[smallest];

            amounts[unit] = rest / size;
            rest %= size;
        });
    }

    const locale = numeral.localeData();
    let output = '';
    let at = 0;

    tokens.forEach(function (token, index) {
        let text;

        if (infinite) {
            text = index === 0 ? '∞' : '';
        } else {
            text = String(amounts[token.unit]).padStart(token.width, '0');

            if (token.decimals) {
                text += locale.delimiters.decimal + fraction.slice(0, token.decimals);
            }
        }

        output += format.slice(at, token.start) + (index === 0 && negative ? '-' : '') + numeral._.literal(text);
        at = token.end;
    });

    return output + format.slice(at);
}
const WRITTEN = /^\s*\(?\s*-?\s*\d[\d,\s]*(?::\d{1,2}){1,2}(?:\.\d+)?\s*\)?\s*$/;

function two(big) {
    return big < 10n ? '0' + big : String(big);
}

numeral.register('format', 'time', {
    regexps: {
        format: new RegExp('0:0|' + LETTERS.source),
        unformat: WRITTEN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;

        if (!/0:0/.test(format)) {
            return formatUnits(source, format, roundingFunction);
        }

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
