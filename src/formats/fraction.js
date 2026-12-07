// numeral-v2 format : fractions
// 1.5 as '0 0/0' is "1 1/2" and as '0/0' it is "3/2".
// The zeros after the slash are the digits the denominator may have: '0 00/00' allows up
// to 99. A number there fixes it: '0 0/8' counts in eighths.
// "1 1/2" and "3/4" are read back as 1.5 and 0.75.

import numeral from '../core/numeral.js';
import { fromBigInt, isZero, multiply, toDecimal } from '../core/decimal.js';
import { asNegative, roundForPattern } from '../core/format.js';

const TOKEN = /(?:([0,]*0)(\s+))?([0,]*0)\/(0+|[1-9]\d*)/;
const WRITTEN = /^\s*([-(]\s*)?(?:(\d[\d,.\s]*?)\s+)?(\d+)\s*\/\s*(\d+)\s*\)?\s*$/;

// a denominator of more digits than this is no longer a fraction anyone reads
const MAX_DIGITS = 9;

/**
 * The fraction closest to n/d whose denominator is at most `limit`, by continued fractions.
 * All arguments are BigInts, n >= 0 and d > 0.
 */
function closest(n, d, limit) {
    const lowest = reduce(n, d);

    n = lowest[0];
    d = lowest[1];

    if (d <= limit) {
        return lowest;
    }

    let p0 = 0n;
    let q0 = 1n;
    let p1 = 1n;
    let q1 = 0n;
    let a = n;
    let b = d;

    for (;;) {
        const quotient = a / b;
        const q2 = q0 + quotient * q1;

        if (q2 > limit) {
            break;
        }

        const p2 = p0 + quotient * p1;

        p0 = p1;
        q0 = q1;
        p1 = p2;
        q1 = q2;

        const rest = a - quotient * b;

        a = b;
        b = rest;
    }

    const k = (limit - q0) / q1;
    const lower = [p0 + k * p1, q0 + k * q1];
    const upper = [p1, q1];

    // |upper - n/d| <= |lower - n/d|, compared without dividing
    const upperError = abs(upper[0] * d - n * upper[1]) * lower[1];
    const lowerError = abs(lower[0] * d - n * lower[1]) * upper[1];

    return upperError <= lowerError ? upper : lower;
}

function abs(big) {
    return big < 0n ? -big : big;
}

function gcd(a, b) {
    while (b) {
        const rest = a % b;

        a = b;
        b = rest;
    }

    return a;
}

function reduce(n, d) {
    const divisor = gcd(n, d) || 1n;

    return [n / divisor, d / divisor];
}

function digits(big, spec) {
    return numeral._.numberToFormat(big.toString(), spec || '0');
}

numeral.register('format', 'fraction', {
    regexps: {
        format: /0\/[0-9]/,
        unformat: WRITTEN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const match = TOKEN.exec(format);
        const mixed = match[1] !== undefined;
        let body;

        if (source === Infinity || source === -Infinity) {
            body = source < 0 ? asNegative('∞') : '∞';
        } else {
            const dec = toDecimal(source);
            const fixed = match[4][0] !== '0';
            let whole = mixed ? BigInt(dec.int) : 0n;
            let numerator;
            let denominator;

            if (fixed) {
                // in eighths, say: the numerator is the rounded number of eighths
                denominator = BigInt(match[4]);

                const part = mixed ? { neg: false, int: '0', frac: dec.frac } : { neg: false, int: dec.int, frac: dec.frac };

                numerator = BigInt(roundForPattern(multiply(part, fromBigInt(denominator)), '0', roundingFunction).int);
            } else {
                const scale = 10n ** BigInt(dec.frac.length);
                const limit = 10n ** BigInt(Math.min(match[4].length, MAX_DIGITS)) - 1n;
                const found = closest(BigInt((mixed ? '' : dec.int) + dec.frac || '0'), scale, limit);

                numerator = found[0];
                denominator = found[1];
            }

            // 0.99 is closest to 1/1: that is a whole
            if (mixed && numerator >= denominator) {
                whole += numerator / denominator;
                numerator %= denominator;
            }

            const fraction = numerator ? digits(numerator, mixed ? '0' : match[3]) + '/' + digits(denominator) : '';

            if (mixed) {
                body = whole && fraction ? digits(whole, match[1]) + match[2] + fraction : fraction || digits(whole, match[1]);
            } else {
                body = denominator === 1n || !numerator ? digits(numerator, match[3]) : fraction;
            }

            if (dec.neg && !isZero(dec) && (whole || numerator)) {
                body = asNegative(body);
            }
        }

        return format.replace(TOKEN, function () {
            return numeral._.literal(body);
        });
    },
    unformat: function (string) {
        const match = WRITTEN.exec(string);
        const denominator = Number(match[4]);

        if (!denominator) {
            return null;
        }

        const whole = match[2] ? numeral._.stringToNumber(match[2]) : 0;

        if (whole === null) {
            return null;
        }

        const value = Math.abs(whole) + Number(match[3]) / denominator;

        return match[1] && value ? -value : value;
    }
});
