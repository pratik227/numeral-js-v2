// numeral-v2 format : bytes
// '0b' counts in thousands (KB, MB, GB), '0ib' in 1024s (KiB, MiB, GiB).
// A list picks the units that may be used, written the way they are printed:
// '0.0 b[GB]' is always in gigabytes and '0 b[KB,MB]' never goes past megabytes.

import numeral from '../core/numeral.js';
import { divide, fromBigInt, toDecimal, toString } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';
import { ENCODED_LIST, readList } from '../core/pattern.js';

const decimal = {
    base: 1000,
    suffixes: ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
};
const binary = {
    base: 1024,
    suffixes: ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB']
};

// `b` or `ib` right after the number, and not the start of a word; then maybe a list of units
const TOKEN = new RegExp('([0@\\]\\s])(i?b)(' + ENCODED_LIST + ')?(?![A-Za-z])');

// the decimals of a number pattern: '.00', '.[00]', '[.]0'
const DECIMALS = /(\[\.\]|\.)(?=[0[])[0[\]*]*/;

// a byte suffix closing the string: "5 MB" and "(7.3GiB)", but not "USD 100" or "GBP 5"
const SUFFIX = /(\d\s*)([KkMGTPEZY]i?)?B(\s*\)?\s*)$/;

function scaleTo(dec, bytes, power) {
    if (!power) {
        return dec;
    }

    return divide(dec, fromBigInt(BigInt(bytes.base) ** BigInt(power))).dec;
}

/** The units of a list as `{ power, label }`, smallest first. Names that are no unit are skipped. */
function listedUnits(list, bytes) {
    const names = bytes.suffixes.map(function (suffix) {
        return suffix.toLowerCase();
    });
    const units = [];

    readList(list, 0).items.forEach(function (label) {
        const power = names.indexOf(label.toLowerCase());

        if (power !== -1) {
            units.push({ power: power, label: label });
        }
    });

    return units.sort(function (a, b) {
        return a.power - b.power;
    });
}

function withSuffix(format, suffix) {
    return format.replace(TOKEN, function (match, lead) {
        return lead + numeral._.literal(suffix);
    });
}

numeral.register('format', 'bytes', {
    regexps: {
        format: TOKEN,
        unformat: SUFFIX
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const token = TOKEN.exec(format);
        const bytes = token[2] === 'ib' ? binary : decimal;
        let units = token[3] ? listedUnits(token[3], bytes) : [];

        if (!units.length) {
            units = bytes.suffixes.map(function (suffix, power) {
                return { power: power, label: suffix };
            });
        }

        const last = units.length - 1;

        if (source === Infinity || source === -Infinity) {
            return numeral._.numberToFormat(source, withSuffix(format, units[last].label), roundingFunction);
        }

        const dec = toDecimal(source);
        const magnitude = Math.abs(Number(toString(dec)));
        let index = 0;

        // the sign plays no part in choosing the unit: -2048 bytes are -2 KiB
        while (index < last && magnitude >= Math.pow(bytes.base, units[index + 1].power)) {
            index++;
        }

        let scaled = scaleTo(dec, bytes, units[index].power);

        // 999,999 bytes as '0.0b' would round to "1000.0 KB": that is 1.0 MB
        while (index < last) {
            const rounded = roundForPattern(scaled, format, roundingFunction);

            if (Number(rounded.int) < Math.pow(bytes.base, units[index + 1].power - units[index].power)) {
                break;
            }

            index++;
            scaled = scaleTo(dec, bytes, units[index].power);
        }

        // nobody has half a byte: with `wholeBytes`, plain bytes are printed without decimals
        if (numeral.options.wholeBytes && units[index].power === 0) {
            format = format.replace(DECIMALS, '');
        }

        return numeral._.numberToFormat(toString(scaled), withSuffix(format, units[index].label), roundingFunction);
    },
    unformat: function (string) {
        const match = SUFFIX.exec(string);
        const prefix = match[2] || '';
        // without the suffix, so its B is not read as the abbreviation for a billion
        const value = numeral._.stringToNumber(string.slice(0, match.index) + match[1] + match[3]);

        if (!value || !prefix) {
            return value;
        }

        const bytes = prefix.length === 2 ? binary : decimal;
        const power = 'KMGTPEZY'.indexOf(prefix[0].toUpperCase()) + 1;

        return value * Math.pow(bytes.base, power);
    }
});
