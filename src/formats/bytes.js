// numeral-v2 format : bytes
// '0b' counts in thousands (KB, MB, GB), '0ib' in 1024s (KiB, MiB, GiB).

import numeral from '../core/numeral.js';
import { divide, fromBigInt, toDecimal, toString } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

const decimal = {
    base: 1000,
    suffixes: ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
};
const binary = {
    base: 1024,
    suffixes: ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB']
};

// `b` or `ib` right after the number, and not the start of a word
const TOKEN = /([0\]\s])(i?b)(?![A-Za-z])/;

// a byte suffix closing the string: "5 MB" and "(7.3GiB)", but not "USD 100" or "GBP 5"
const SUFFIX = /(\d\s*)([KkMGTPEZY]i?)?B(\s*\)?\s*)$/;

function scaleTo(dec, bytes, power) {
    if (!power) {
        return dec;
    }

    return divide(dec, fromBigInt(BigInt(bytes.base) ** BigInt(power))).dec;
}

numeral.register('format', 'bytes', {
    regexps: {
        format: TOKEN,
        unformat: SUFFIX
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const bytes = TOKEN.exec(format)[2] === 'ib' ? binary : decimal;
        const last = bytes.suffixes.length - 1;

        if (source === Infinity || source === -Infinity) {
            return numeral._.numberToFormat(
                source,
                format.replace(TOKEN, '$1' + numeral._.literal(bytes.suffixes[last])),
                roundingFunction
            );
        }

        const dec = toDecimal(source);
        const magnitude = Math.abs(Number(toString(dec)));
        let power = 0;

        // the sign plays no part in choosing the unit: -2048 bytes are -2 KiB
        while (power < last && magnitude >= Math.pow(bytes.base, power + 1)) {
            power++;
        }

        let scaled = scaleTo(dec, bytes, power);

        // 999,999 bytes as '0.0b' would round to "1000.0 KB": that is 1.0 MB
        while (power < last) {
            const rounded = roundForPattern(scaled, format, roundingFunction);

            if (Number(rounded.int) < bytes.base) {
                break;
            }

            power++;
            scaled = scaleTo(dec, bytes, power);
        }

        return numeral._.numberToFormat(
            toString(scaled),
            format.replace(TOKEN, '$1' + numeral._.literal(bytes.suffixes[power])),
            roundingFunction
        );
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
