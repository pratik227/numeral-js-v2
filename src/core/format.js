/**
 * Number -> string.
 */

import { ABBREVIATION, NUMBER, SIGN, TEXT, compile } from './pattern.js';
import { fromNumber, isRoundedZero, reachesPowerOfTen, round, shift, toDecimal, toNumber } from './decimal.js';
import { isCustomRounding, resolveRounding, roundDigits } from './rounding.js';
import { currentLocale, forcedUnit, getUnits, groupDigits, localizeDigits } from './locale.js';
import { options } from './state.js';

function scaleDown(dec, unit) {
    return unit.exponent !== null ? shift(dec, -unit.exponent) : fromNumber(toNumber(dec) / unit.value);
}

function atLeast(dec, unit) {
    return unit.exponent !== null ? reachesPowerOfTen(dec, unit.exponent) : Math.abs(toNumber(dec)) >= unit.value;
}

/** The next bigger unit, or null at the top. */
function nextUnit(units, unit) {
    const floor = unit ? unit.value : 1;
    let next = null;

    for (let i = 0; i < units.length; i++) {
        if (units[i].value > floor && (!next || units[i].value < next.value)) {
            next = units[i];
        }
    }

    return next;
}

/** Did rounding push the scaled number into the next unit? 999.95k -> "1000.0k" -> 1.0m */
function spillsOver(rounded, unit, next) {
    const exponent = unit ? unit.exponent : 0;

    if (exponent !== null && next.exponent !== null) {
        return reachesPowerOfTen(rounded, next.exponent - exponent);
    }

    return Number(rounded.int + '.' + rounded.frac) * (unit ? unit.value : 1) >= next.value;
}

function trimOptional(frac, min) {
    let end = frac.length;

    while (end > min && frac.charCodeAt(end - 1) === 48) {
        end--;
    }

    return end === frac.length ? frac : frac.slice(0, end);
}

function decider(roundingFunction) {
    const rounding = resolveRounding(
        roundingFunction === undefined || roundingFunction === null ? options.rounding : roundingFunction
    );

    function decide(neg, kept, rest) {
        return roundDigits(rounding, neg, kept, rest);
    }

    // the caller's own function also sees numbers that need no rounding
    decide.always = isCustomRounding(rounding);

    return decide;
}

/**
 * Format a value with a number pattern: thousands, decimals, signs, abbreviations.
 * Everything in the pattern that is not part of the number is printed where it stands.
 *
 * `value` may be a number, a bigint, a plain decimal string ("1234.5") or null.
 */
export function numberToFormat(value, format, roundingFunction) {
    const pattern = compile(format === undefined || format === null ? '' : String(format));
    const locale = currentLocale();
    let number;
    let negative;
    let symbol = '';

    if (value === Infinity || value === -Infinity) {
        number = '∞';
        negative = value < 0;
    } else {
        const decide = decider(roundingFunction);
        const dec = toDecimal(value);
        let rounded;

        if (pattern.abbreviation) {
            const units = getUnits(locale);
            let unit;

            if (pattern.abbreviation.forced) {
                unit = forcedUnit(units, pattern.abbreviation.forced);
                rounded = round(unit ? scaleDown(dec, unit) : dec, pattern.maxDecimals, decide);
            } else {
                unit =
                    units.find(function (candidate) {
                        return atLeast(dec, candidate);
                    }) || null;

                // round, then check the unit again: rounding can carry into the next one
                for (;;) {
                    rounded = round(unit ? scaleDown(dec, unit) : dec, pattern.maxDecimals, decide);

                    const next = nextUnit(units, unit);

                    if (!next || !spillsOver(rounded, unit, next)) {
                        break;
                    }

                    unit = next;
                }
            }

            if (unit) {
                symbol = unit.symbol;
            }
        } else {
            rounded = round(dec, pattern.maxDecimals, decide);
        }

        // a value that rounds to zero is not negative: -0.001 as 0.00, never -0.00
        negative = rounded.neg && !isRoundedZero(rounded);

        let int = rounded.int;
        let frac = trimOptional(rounded.frac, pattern.minDecimals);

        if (pattern.optionalPoint && !/[1-9]/.test(frac)) {
            frac = '';
        }

        if (int.length < pattern.leading) {
            int = int.padStart(pattern.leading, '0');
        }

        if (pattern.thousands) {
            int = groupDigits(int, locale);
        }

        if (pattern.omitInteger) {
            int = '';
        }

        number = localizeDigits(int + (frac ? locale.delimiters.decimal + frac : ''), locale);
    }

    const tokens = pattern.tokens;
    const pieces = new Array(tokens.length);

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];

        switch (token.type) {
            case NUMBER:
                pieces[i] = number;
                break;
            case ABBREVIATION:
                // some locales write the space into the symbol itself (' tuh', ' mln')
                pieces[i] = symbol ? (token.spaced && symbol[0] !== ' ' ? ' ' : '') + symbol : '';
                break;
            case SIGN:
                if (token.char === '(' || token.char === ')') {
                    pieces[i] = negative ? token.char : '';
                } else if (i === pattern.signIndex) {
                    pieces[i] = negative ? '-' : pattern.alwaysSigned ? '+' : '';
                } else {
                    pieces[i] = '';
                }
                break;
            default:
                pieces[i] = token.text;
        }
    }

    // A sign or abbreviation that printed nothing must not leave its spacing behind:
    // "(0 a)" gives "5", not " 5 ".
    let start = 0;
    let end = tokens.length;

    function isPlainText(index) {
        return tokens[index].type === TEXT && !tokens[index].quoted && !tokens[index].symbol;
    }

    function isBlank(index) {
        return pieces[index] === '' || (isPlainText(index) && pieces[index].trim() === '');
    }

    while (start < end && isBlank(start)) {
        start++;
    }
    while (end > start && isBlank(end - 1)) {
        end--;
    }

    if (start < end) {
        if (isPlainText(start)) {
            pieces[start] = pieces[start].replace(/^\s+/, '');
        }
        if (isPlainText(end - 1)) {
            pieces[end - 1] = pieces[end - 1].replace(/\s+$/, '');
        }
    }

    const implicit = negative && !pattern.parens && pattern.signIndex === -1;
    const signAt = Math.max(start, Math.min(pattern.implicitSign, end));
    let output = '';

    for (let i = start; i < end; i++) {
        if (implicit && i === signAt) {
            output += '-';
        }
        output += pieces[i];
    }

    return implicit && signAt >= end ? '-' + output : output;
}

/**
 * toFixed() that treats floats like the decimals they were written as:
 * toFixed(1.005, 2) is "1.01", where (1.005).toFixed(2) is "1.00".
 *
 * `optionals` is how many of the `maxDecimals` may be dropped when they are zero.
 */
export function toFixed(value, maxDecimals, roundingFunction, optionals) {
    const rounded = round(toDecimal(value), maxDecimals, decider(roundingFunction));
    const frac = trimOptional(rounded.frac, maxDecimals - (optionals || 0));

    return (rounded.neg && !isRoundedZero(rounded) ? '-' : '') + rounded.int + (frac ? '.' + frac : '');
}

/** Round a decimal the way a pattern would, without printing it. Used by the built-in formats. */
export function roundForPattern(dec, format, roundingFunction) {
    return round(dec, compile(format).maxDecimals, decider(roundingFunction));
}
