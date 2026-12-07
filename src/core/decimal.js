/**
 * Exact decimal helpers.
 *
 * Binary floats cannot represent most decimal fractions, which is where results such as
 * `0.1 + 0.2 = 0.30000000000000004`, `(1.005).toFixed(2) = "1.00"` and `1e-7 + 'e+2' = NaN`
 * come from. Everything numeral formats, rounds or calculates goes through this module
 * instead, on plain digit strings.
 *
 * A decimal is `{ neg, int, frac }`: `int` holds the integer digits without leading zeros
 * (at least "0") and `frac` the fraction digits without trailing zeros. Zero is never negative.
 */

export const ZERO = Object.freeze({ neg: false, int: '0', frac: '' });

const NUMERIC = /^([+-])?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i;

// Exponents past this are not expanded into digits: no double is that large or that small,
// and it keeps a hostile "1e999999999" from allocating gigabytes of zeros.
const MAX_EXPONENT = 2000;

/** Build a normalized decimal from raw digit strings. */
export function make(neg, int, frac) {
    let start = 0;
    while (start < int.length - 1 && int.charCodeAt(start) === 48) {
        start++;
    }
    if (start) {
        int = int.slice(start);
    }
    if (int === '') {
        int = '0';
    }

    let end = frac.length;
    while (end > 0 && frac.charCodeAt(end - 1) === 48) {
        end--;
    }
    if (end !== frac.length) {
        frac = frac.slice(0, end);
    }

    return { neg: neg && !(int === '0' && frac === ''), int, frac };
}

export function isZero(dec) {
    return dec.int === '0' && dec.frac === '';
}

/** Multiply by 10^places by moving the decimal point. Always exact. */
export function shift(dec, places) {
    if (!places || isZero(dec)) {
        return dec;
    }

    let { int, frac } = dec;

    if (places > 0) {
        if (frac.length < places) {
            frac = frac.padEnd(places, '0');
        }
        int += frac.slice(0, places);
        frac = frac.slice(places);
    } else {
        const count = -places;
        if (int.length < count) {
            int = int.padStart(count, '0');
        }
        frac = int.slice(int.length - count) + frac;
        int = int.slice(0, int.length - count);
    }

    return make(dec.neg, int, frac);
}

/**
 * Parse a plain numeric string: optional sign, digits, optional fraction, optional exponent.
 * Returns null for anything else (use the locale-aware parser for formatted input).
 */
export function fromString(string) {
    const match = NUMERIC.exec(string);

    if (!match || (match[2] === '' && !match[3])) {
        return null;
    }

    const dec = make(match[1] === '-', match[2], match[3] || '');

    if (match[4] === undefined) {
        return dec;
    }

    const exponent = parseInt(match[4], 10);

    return Math.abs(exponent) > MAX_EXPONENT ? null : shift(dec, exponent);
}

/**
 * The shortest decimal that round-trips to this double, which is also what the user typed:
 * 1.005 becomes "1.005" rather than 1.00499999999999989...
 */
export function fromNumber(number) {
    if (number === 0) {
        return ZERO;
    }

    if (Number.isSafeInteger(number)) {
        return { neg: number < 0, int: String(Math.abs(number)), frac: '' };
    }

    return fromString(String(number)) || ZERO;
}

export function fromBigInt(big) {
    const neg = big < 0n;

    return make(neg, (neg ? -big : big).toString(), '');
}

/**
 * Coerce anything numeral accepts as a raw value into a decimal.
 * null, undefined, NaN and unparseable strings become zero, as they always have.
 */
export function toDecimal(value) {
    switch (typeof value) {
        case 'number':
            return Number.isFinite(value) ? fromNumber(value) : ZERO;
        case 'bigint':
            return fromBigInt(value);
        case 'string': {
            const dec = fromString(value.trim());

            if (dec) {
                return dec;
            }

            const number = Number(value);

            return Number.isFinite(number) ? fromNumber(number) : ZERO;
        }
        case 'object':
            if (value === null) {
                return ZERO;
            }

            // an already-built decimal
            if (typeof value.int === 'string' && typeof value.frac === 'string') {
                return value;
            }

            return toDecimal(Number(value));
        default:
            return value === undefined ? ZERO : toDecimal(Number(value));
    }
}

export function toString(dec) {
    return (dec.neg ? '-' : '') + dec.int + (dec.frac ? '.' + dec.frac : '');
}

export function toNumber(dec) {
    return Number(toString(dec));
}

export function negate(dec) {
    return isZero(dec) ? dec : { neg: !dec.neg, int: dec.int, frac: dec.frac };
}

export function equals(a, b) {
    return a.neg === b.neg && a.int === b.int && a.frac === b.frac;
}

/** True when |dec| >= 10^exponent (exponent >= 0). */
export function reachesPowerOfTen(dec, exponent) {
    return dec.int.length > exponent && dec.int !== '0';
}

/**
 * value * 10^places as a decimal string, exactly: scale(0.07, 2) === "7".
 * Infinity has no digits to move and is returned as is.
 */
export function scale(value, places) {
    if (value === Infinity || value === -Infinity) {
        return value;
    }

    return toString(shift(toDecimal(value), places));
}

/**
 * Round to a fixed number of decimals.
 *
 * `decide(neg, kept, rest)` receives the digits that are kept and the digits that are cut
 * off, and returns the kept digits after rounding (see rounding.js). It is only called when
 * digits are cut off, unless `decide.always` is set. The result is *not*
 * normalized: `frac` has exactly `decimals` digits so it can be printed as is.
 */
export function round(dec, decimals, decide) {
    const { int, frac } = dec;

    if (frac.length <= decimals && !decide.always) {
        return { neg: dec.neg, int, frac: frac.padEnd(decimals, '0') };
    }

    let kept = decide(dec.neg, int + frac.slice(0, decimals).padEnd(decimals, '0'), frac.slice(decimals));

    if (kept.length <= decimals) {
        kept = kept.padStart(decimals + 1, '0');
    }

    const cut = kept.length - decimals;

    return { neg: dec.neg, int: kept.slice(0, cut), frac: kept.slice(cut) };
}

/** True when every digit of a (possibly padded) rounded decimal is zero. */
export function isRoundedZero(rounded) {
    return !/[1-9]/.test(rounded.int) && !/[1-9]/.test(rounded.frac);
}

/* ------------------------------------------------------------------
 * Arithmetic, on BigInt coefficients: value = coefficient / 10^scale
 * ---------------------------------------------------------------- */

function toBig(dec) {
    const coefficient = BigInt(dec.int + dec.frac);

    return [dec.neg ? -coefficient : coefficient, dec.frac.length];
}

function fromBig(coefficient, scaleDigits) {
    const neg = coefficient < 0n;
    let digits = (neg ? -coefficient : coefficient).toString();

    if (digits.length <= scaleDigits) {
        digits = digits.padStart(scaleDigits + 1, '0');
    }

    const cut = digits.length - scaleDigits;

    return make(neg, digits.slice(0, cut), digits.slice(cut));
}

function pow10(exponent) {
    return 10n ** BigInt(exponent);
}

export function add(a, b) {
    const [ca, sa] = toBig(a);
    const [cb, sb] = toBig(b);
    const s = Math.max(sa, sb);

    return fromBig(ca * pow10(s - sa) + cb * pow10(s - sb), s);
}

export function subtract(a, b) {
    return add(a, negate(b));
}

export function multiply(a, b) {
    const [ca, sa] = toBig(a);
    const [cb, sb] = toBig(b);

    return fromBig(ca * cb, sa + sb);
}

// Significant digits kept when a quotient does not terminate; a double only holds 17.
const DIVISION_DIGITS = 40;

/**
 * Returns `{ dec, exact }`, or null when dividing by zero.
 * `exact` says whether the quotient terminated within DIVISION_DIGITS.
 */
export function divide(a, b) {
    const [signedA, sa] = toBig(a);
    const [signedB, sb] = toBig(b);

    if (signedB === 0n) {
        return null;
    }

    const neg = signedA < 0n !== signedB < 0n;
    const ca = signedA < 0n ? -signedA : signedA;
    const cb = signedB < 0n ? -signedB : signedB;

    // a / b = (ca / cb) * 10^(sb - sa); widen the numerator so integer division keeps enough digits
    const extra = Math.max(0, DIVISION_DIGITS - (ca.toString().length - cb.toString().length));
    const numerator = ca * pow10(extra);
    const quotient = numerator / cb;
    const dec = shift(fromBig(neg ? -quotient : quotient, extra), sb - sa);

    return { dec, exact: numerator % cb === 0n };
}
