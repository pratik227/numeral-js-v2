/**
 * String -> number.
 */

import { locales, options } from './state.js';
import { currentLocale, getUnits, parseExponent, resolveLocale } from './locale.js';
import { fromNumber, make, shift, toNumber } from './decimal.js';

/* ------------------------------------------------------------------
 * Normalization: one kind of space, one kind of minus, ASCII digits
 * ---------------------------------------------------------------- */

const NON_ASCII = /[\u0080-\uffff]/;
const SPACES = /[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g;
const MINUSES = /[\u2010-\u2015\u2212\ufe63\uff0d]/g;

// The zero of every decimal digit block people type numbers in: Arabic-Indic, Persian,
// N'Ko, Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam,
// Thai, Lao, Tibetan, Myanmar and fullwidth.
const DIGIT_ZEROS = [
    0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0e50, 0x0ed0,
    0x0f20, 0x1040, 0xff10
];

const OTHER_DIGITS = new RegExp(
    '[' +
        DIGIT_ZEROS.map(function (zero) {
            return String.fromCharCode(zero) + '-' + String.fromCharCode(zero + 9);
        }).join('') +
        ']',
    'g'
);

function toAsciiDigit(char) {
    const code = char.charCodeAt(0);

    for (let i = 0; i < DIGIT_ZEROS.length; i++) {
        if (code >= DIGIT_ZEROS[i] && code <= DIGIT_ZEROS[i] + 9) {
            return String(code - DIGIT_ZEROS[i]);
        }
    }

    return char;
}

function normalizeSpaces(text) {
    return NON_ASCII.test(text) ? text.replace(SPACES, ' ') : text;
}

/** Make a string easy to read: plain spaces, plain minus signs and the digits 0-9. */
export function normalizeInput(string, locale) {
    if (!NON_ASCII.test(string)) {
        return string;
    }

    let out = string.replace(SPACES, ' ').replace(MINUSES, '-').replace(OTHER_DIGITS, toAsciiDigit);
    const digits = locale && locale.digits;

    if (digits && digits.length === 10) {
        out = out
            .split('')
            .map(function (char) {
                const index = digits.indexOf(char);

                return index === -1 ? char : String(index);
            })
            .join('');
    }

    return out;
}

/* ------------------------------------------------------------------
 * Reading the number itself
 * ---------------------------------------------------------------- */

// Separators accepted between digits in every locale: spaces, apostrophes and underscores.
const LENIENT_SEPARATORS = /[ '\u2019_]/g;
const EXOTIC_DECIMAL = '\ue010';

function count(text, char) {
    let total = 0;
    let index = -1;

    while ((index = text.indexOf(char, index + 1)) !== -1) {
        total++;
    }

    return total;
}

/** "1.234" reads as a grouped thousand; "243.7", "0.500" and "1234.567" do not. */
function looksGrouped(body, mark) {
    const at = body.indexOf(mark);
    const head = body.slice(0, at);

    return body.length - at - 1 === 3 && head.length >= 1 && head.length <= 3 && head[0] !== '0';
}

function wellGrouped(body, mark) {
    const groups = body.split(mark);

    return (
        groups[0].length >= 1 &&
        groups[0].length <= 3 &&
        groups.slice(1).every(function (group) {
            return group.length === 3;
        })
    );
}

/**
 * Split the digits-and-separators part of a string into integer and fraction digits.
 * Returns null when it is not a number, e.g. "123what456" or "1.2.3".
 */
function readBody(body, locale) {
    const decimal = normalizeSpaces(locale.delimiters.decimal);
    const thousands = normalizeSpaces(locale.delimiters.thousands);
    let mark = null;

    body = body.replace(LENIENT_SEPARATORS, '');

    if (thousands && thousands !== '.' && thousands !== ',') {
        body = body.split(thousands).join('');
    }

    if (decimal && decimal !== '.' && decimal !== ',' && body.indexOf(decimal) !== -1) {
        body = body.split(decimal).join(EXOTIC_DECIMAL);
        mark = EXOTIC_DECIMAL;
    }

    if (!/^[\d.,\ue010]*$/.test(body)) {
        return null;
    }

    if (mark === null) {
        const dots = count(body, '.');
        const commas = count(body, ',');

        if (dots && commas) {
            // both present: whichever comes last is the decimal mark, in any locale
            mark = body.lastIndexOf('.') > body.lastIndexOf(',') ? '.' : ',';
        } else if (dots || commas) {
            const char = dots ? '.' : ',';
            const total = dots || commas;

            if (char === decimal) {
                if (total > 1) {
                    return null;
                }
                mark = char;
            } else if (decimal === '.') {
                // commas always group here: "1,000", "10,0,0" and the Indian "1,00,000"
            } else if (char === thousands) {
                // "1.234" is a thousand, "243.7" can only be a decimal
                if (total === 1 && !looksGrouped(body, char)) {
                    mark = char;
                }
            } else if (total === 1) {
                // not a delimiter of this locale at all: "1 234.5" in French
                mark = char;
            } else if (!wellGrouped(body, char)) {
                return null;
            }
        }
    }

    let int = body;
    let frac = '';

    if (mark !== null) {
        const at = body.lastIndexOf(mark);

        if (body.indexOf(mark) !== at) {
            return null;
        }

        int = body.slice(0, at);
        frac = body.slice(at + 1);

        if (!/^\d*$/.test(frac)) {
            return null;
        }
    }

    int = int.replace(/[.,\ue010]/g, '');

    return int === '' && frac === '' ? null : { int: int, frac: frac };
}

function currencySymbol(locale) {
    return typeof options.currencySymbol === 'string' ? options.currencySymbol : locale.currency.symbol;
}

/** The abbreviation unit written after a number ("1.2 m", "(€1,23m)"), if any. */
function findUnit(suffix, locale) {
    let text = suffix.replace(/[\s()+-]/g, '');

    if (!text) {
        return null;
    }

    const symbol = currencySymbol(locale).replace(/\s/g, '');

    if (symbol && text.length > symbol.length && text.slice(-symbol.length) === symbol) {
        text = text.slice(0, -symbol.length);
    }

    const units = getUnits(locale);
    const lower = text.toLowerCase();

    function bare(unit) {
        return unit.symbol.replace(/\s/g, '');
    }

    return (
        units.find(function (unit) {
            return bare(unit) === text;
        }) ||
        units.find(function (unit) {
            return bare(unit).toLowerCase() === lower;
        }) ||
        null
    );
}

/**
 * Read a formatted number as an exact decimal, or null when the string is not a number.
 * Expects a normalized string (see normalizeInput).
 */
export function parseDecimal(string, locale) {
    const first = string.search(/\d/);

    if (first === -1) {
        return null;
    }

    let last = string.length - 1;

    while (string.charCodeAt(last) < 48 || string.charCodeAt(last) > 57) {
        last--;
    }

    // ".5": a decimal mark right in front of the first digit is part of the number
    const decimal = normalizeSpaces(locale.delimiters.decimal);
    let start = first;

    if (decimal && start >= decimal.length && string.slice(start - decimal.length, start) === decimal) {
        start -= decimal.length;
    } else if (string[start - 1] === '.') {
        start -= 1;
    }

    const prefix = string.slice(0, start);
    const suffix = string.slice(last + 1);
    const digits = readBody(string.slice(start, last + 1), locale);

    if (!digits) {
        return null;
    }

    // Signs count in front of and behind the number only, so "100(a)" is not negative.
    // Each minus and each pair of parentheses flips the sign: "(-5)" is 5.
    const flips = count(prefix, '-') + count(suffix, '-') + Math.min(count(prefix, '('), count(suffix, ')'));
    const dec = make(flips % 2 === 1, digits.int, digits.frac);
    const unit = findUnit(suffix, locale);

    if (!unit) {
        return dec;
    }

    const exponent = parseExponent(locale, unit);

    return exponent === null ? fromNumber(toNumber(dec) * unit.value) : shift(dec, exponent);
}

/** The locale-aware reverse of numberToFormat. Returns a number, or null. */
export function stringToNumber(string) {
    string = String(string);

    if (options.zeroFormat && string === options.zeroFormat) {
        return 0;
    }

    if (options.nullFormat && string === options.nullFormat) {
        return null;
    }

    const locale = currentLocale();
    const dec = parseDecimal(normalizeInput(string, locale), locale);

    return dec ? toNumber(dec) : null;
}

/* ------------------------------------------------------------------
 * Validation
 * ---------------------------------------------------------------- */

function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
}

function stripSpaceStart(text) {
    return text[0] === ' ' ? text.slice(1) : text;
}

function stripSpaceEnd(text) {
    return text.slice(-1) === ' ' ? text.slice(0, -1) : text;
}

/**
 * Is this string a number as the locale writes it?
 *
 * Accepts what numeral itself produces: thousands and decimal delimiters, a sign or
 * accounting parentheses, the currency symbol in front or behind, an abbreviation,
 * a percent sign and ordinals. Unlike numeral(), it does not guess.
 */
export function validate(value, culture) {
    const key = culture ? resolveLocale(culture) : null;
    const locale = (key && locales[key]) || currentLocale();
    let string = normalizeInput(typeof value === 'string' ? value : String(value), locale).trim();
    let signed = false;

    if (string === '') {
        return false;
    }

    if (/^\d+$/.test(string)) {
        return true;
    }

    function leadingSign() {
        if (!signed && /^[+-]/.test(string)) {
            string = string.slice(1);
            signed = true;
        }
    }

    if (string[0] === '(' && string.slice(-1) === ')') {
        string = string.slice(1, -1).trim();
        signed = true;
    }

    leadingSign();

    if (!signed && /[+-]$/.test(string)) {
        string = stripSpaceEnd(string.slice(0, -1));
        signed = true;
    }

    const symbol = normalizeSpaces(currencySymbol(locale)).trim();

    if (symbol && string.slice(0, symbol.length) === symbol) {
        string = stripSpaceStart(string.slice(symbol.length));
        leadingSign();
    } else if (symbol && string.length > symbol.length && string.slice(-symbol.length) === symbol) {
        string = stripSpaceEnd(string.slice(0, -symbol.length));
    }

    if (string.slice(-1) === '%') {
        string = stripSpaceEnd(string.slice(0, -1));
    }

    const thousands = normalizeSpaces(locale.delimiters.thousands);
    const decimal = normalizeSpaces(locale.delimiters.decimal);
    const integer = thousands ? '\\d+(?:' + escapeRegExp(thousands) + '\\d+)*' : '\\d+';
    const whole = new RegExp('^' + integer + '$');
    const number = new RegExp('^(?:' + integer + ')?(?:' + escapeRegExp(decimal) + '\\d+)?$');

    // an abbreviation, longest first so "mm" is not read as "m"
    const symbols = getUnits(locale)
        .map(function (unit) {
            return unit.symbol.trim();
        })
        .sort(function (a, b) {
            return b.length - a.length;
        });

    let abbreviated = false;

    for (let i = 0; i < symbols.length && !abbreviated; i++) {
        const unit = symbols[i];
        const rest = string.slice(0, -unit.length);

        if (unit && string.slice(-unit.length) === unit && /\d ?$/.test(rest)) {
            string = stripSpaceEnd(rest);
            abbreviated = true;
        }
    }

    // an ordinal: "1st" in English, "1." in German
    if (!abbreviated) {
        const ordinal = /^(.*\d) ?([^\d\s]+)$/.exec(string);

        if (ordinal && whole.test(ordinal[1])) {
            const digits = ordinal[1].split(thousands || '\u0000').join('');

            if (locale.ordinal(Number(digits)) === ordinal[2]) {
                string = ordinal[1];
            }
        }
    }

    return /\d/.test(string) && number.test(string);
}
