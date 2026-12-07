/**
 * Rounding.
 *
 * `format(pattern, rounding)` accepts either a rounding mode name (the same names as
 * `Intl.NumberFormat`'s `roundingMode`) or a function such as `Math.floor`. Functions are
 * what numeral has always taken, so every mode is also available as a function and both
 * forms end up on the same digit-based code path.
 */

/** Discarded digits compared with half a unit of the last kept digit. */
const NONE = 0;
const BELOW_HALF = 1;
const HALF = 2;
const ABOVE_HALF = 3;

/** Does this mode push the magnitude up? */
function roundsUp(mode, neg, rest, odd) {
    switch (mode) {
        case 'ceil':
            return !neg && rest !== NONE;
        case 'floor':
            return neg && rest !== NONE;
        case 'expand':
            return rest !== NONE;
        case 'trunc':
            return false;
        case 'halfCeil':
            return rest === ABOVE_HALF || (rest === HALF && !neg);
        case 'halfFloor':
            return rest === ABOVE_HALF || (rest === HALF && neg);
        case 'halfTrunc':
            return rest === ABOVE_HALF;
        case 'halfEven':
            return rest === ABOVE_HALF || (rest === HALF && odd);
        default:
            // halfExpand: ties away from zero, what people mean by "rounding"
            return rest >= HALF;
    }
}

export const ROUNDING_MODES = [
    'halfExpand',
    'halfEven',
    'halfTrunc',
    'halfCeil',
    'halfFloor',
    'ceil',
    'floor',
    'expand',
    'trunc'
];

/** A plain number -> number function for a mode, for code that calls the function itself. */
function numeric(mode) {
    return function (value) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return number;
        }

        const neg = number < 0;
        const magnitude = Math.abs(number);
        const whole = Math.floor(magnitude);
        const diff = magnitude - whole;
        const rest = diff === 0 ? NONE : diff < 0.5 ? BELOW_HALF : diff === 0.5 ? HALF : ABOVE_HALF;
        const result = whole + (roundsUp(mode, neg, rest, whole % 2 === 1) ? 1 : 0);

        return neg ? -result : result;
    };
}

const functions = Object.create(null);
const modes = new Map();

ROUNDING_MODES.forEach(function (mode) {
    const fn = numeric(mode);

    functions[mode] = fn;
    modes.set(fn, mode);
});

// The natives people actually pass. Math.round rounds ties towards +Infinity.
modes.set(Math.round, 'halfCeil');
modes.set(Math.floor, 'floor');
modes.set(Math.ceil, 'ceil');
modes.set(Math.trunc, 'trunc');

/** Is this a function of the caller's own, rather than a mode or one of the Math natives? */
export function isCustomRounding(fn) {
    return typeof fn === 'function' && !modes.has(fn);
}

/** Turn a mode name, a function or nothing into a rounding function. */
export function resolveRounding(rounding) {
    if (typeof rounding === 'function') {
        return rounding;
    }

    if (rounding === undefined || rounding === null) {
        return functions.halfExpand;
    }

    if (functions[rounding]) {
        return functions[rounding];
    }

    throw new RangeError(
        '[numeral] Unknown rounding mode "' + rounding + '". Use a function or one of: ' + ROUNDING_MODES.join(', ') + '.'
    );
}

function classify(rest) {
    const first = rest.charCodeAt(0) - 48;

    if (first > 5) {
        return ABOVE_HALF;
    }

    if (first < 5) {
        return /[1-9]/.test(rest) ? BELOW_HALF : NONE;
    }

    return /[1-9]/.test(rest.slice(1)) ? ABOVE_HALF : HALF;
}

function increment(digits) {
    let index = digits.length - 1;

    while (index >= 0 && digits.charCodeAt(index) === 57) {
        index--;
    }

    if (index < 0) {
        return '1' + '0'.repeat(digits.length);
    }

    return (
        digits.slice(0, index) +
        String.fromCharCode(digits.charCodeAt(index) + 1) +
        '0'.repeat(digits.length - 1 - index)
    );
}

/**
 * Ask a custom rounding function what it does with this number.
 *
 * It is shown the last (up to 15) kept digits plus the discarded fraction, which is exactly
 * representable, so it answers correctly even for numbers far beyond double precision.
 */
function probe(fn, neg, kept, rest, restClass) {
    const base = Number(kept.length > 15 ? kept.slice(-15) : kept);
    let value = base + (restClass === NONE ? 0 : restClass === HALF ? 0.5 : Number('0.' + rest));
    const seen = value - base;

    // float addition must not move the fraction across the tie
    if (restClass === BELOW_HALF && !(seen > 0 && seen < 0.5)) {
        value = base + 0.25;
    } else if (restClass === ABOVE_HALF && !(seen > 0.5 && seen < 1)) {
        value = base + 0.75;
    }

    const result = Math.abs(Number(fn(neg ? -value : value)));

    if (!Number.isFinite(result)) {
        return kept;
    }

    const delta = Math.round(result) - base;

    if (delta === 0) {
        return kept;
    }

    if (delta === 1) {
        return increment(kept);
    }

    // an unusual function (round to the nearest 5, say): apply whatever it did
    const next = BigInt(kept) + BigInt(delta);

    return next < 0n ? '0'.repeat(kept.length) : next.toString().padStart(kept.length, '0');
}

/**
 * Round the kept digits given the digits that are being cut off.
 * Matches the `decide` callback of decimal.round().
 */
export function roundDigits(fn, neg, kept, rest) {
    const restClass = rest === '' ? NONE : classify(rest);
    const mode = modes.get(fn);

    if (mode === undefined) {
        // a custom function is always asked: it may round to the nearest 5, say
        return probe(fn, neg, kept, rest, restClass);
    }

    if (restClass === NONE) {
        return kept;
    }

    const odd = (kept.charCodeAt(kept.length - 1) - 48) % 2 === 1;

    return roundsUp(mode, neg, restClass, odd) ? increment(kept) : kept;
}
