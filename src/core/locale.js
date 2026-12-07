/**
 * Locales: registration, lookup with fallbacks, digit grouping and abbreviation units.
 */

import { locales, options } from './state.js';

const hasOwn = Object.prototype.hasOwnProperty;

function englishOrdinal(number) {
    const b = number % 10;

    return ~~((number % 100) / 10) === 1 ? 'th' : b === 1 ? 'st' : b === 2 ? 'nd' : b === 3 ? 'rd' : 'th';
}

export const english = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    abbreviations: {
        thousand: 'k',
        million: 'm',
        billion: 'b',
        trillion: 't'
    },
    ordinal: englishOrdinal,
    currency: {
        symbol: '$',
        // singular and plural, for amounts written in words
        name: ['dollar', 'dollars'],
        subunit: ['cent', 'cents']
    }
};

/** Codes people pass that are not the key a locale is registered under. */
const ALIASES = {
    nb: 'no',
    nn: 'no',
    zh: 'zh-cn',
    'zh-hans': 'zh-cn',
    'zh-sg': 'zh-cn',
    'zh-hant': 'zh-tw',
    'zh-hk': 'zh-tw',
    'zh-mo': 'zh-tw'
};

/** "pt_BR" and " PT-br " are the same locale as "pt-br". */
export function normalizeKey(key) {
    return String(key).trim().toLowerCase().replace(/_/g, '-');
}

/**
 * Fill in whatever a locale definition leaves out, so that a partial definition
 * (only delimiters, say) can never crash a format call later.
 */
export function completeLocale(locale) {
    if (!locale.delimiters) {
        locale.delimiters = {};
    }
    if (typeof locale.delimiters.thousands !== 'string') {
        locale.delimiters.thousands = english.delimiters.thousands;
    }
    if (typeof locale.delimiters.decimal !== 'string') {
        locale.delimiters.decimal = english.delimiters.decimal;
    }

    if (!locale.abbreviations) {
        locale.abbreviations = Object.assign({}, english.abbreviations);
    }

    if (typeof locale.ordinal !== 'function') {
        locale.ordinal = function () {
            return '';
        };
    }

    if (!locale.currency) {
        locale.currency = {};
    }
    if (typeof locale.currency.symbol !== 'string') {
        locale.currency.symbol = english.currency.symbol;
    }

    return locale;
}

/**
 * Find the registered locale that best matches a requested code.
 *
 * Tries the code itself, then shorter and shorter prefixes ("de-AT" -> "de"), known
 * aliases ("nb" -> "no"), and finally another region of the same language
 * ("nl" -> "nl-nl"). Accepts an array of candidates, tried in order.
 * Returns the registered key, or null when nothing matches.
 */
export function resolveLocale(request) {
    const candidates = Array.isArray(request) ? request : [request];

    for (let i = 0; i < candidates.length; i++) {
        if (candidates[i] === undefined || candidates[i] === null || candidates[i] === '') {
            continue;
        }

        const key = normalizeKey(candidates[i]);
        let probe = key;

        while (probe) {
            if (hasOwn.call(locales, probe)) {
                return probe;
            }
            if (hasOwn.call(ALIASES, probe) && hasOwn.call(locales, ALIASES[probe])) {
                return ALIASES[probe];
            }

            const cut = probe.lastIndexOf('-');

            probe = cut > 0 ? probe.slice(0, cut) : '';
        }

        const language = key.split('-')[0];
        const home = language + '-' + language;

        if (hasOwn.call(locales, home)) {
            return home;
        }

        const sibling = Object.keys(locales)
            .sort()
            .find(function (name) {
                return name.split('-')[0] === language;
            });

        if (sibling) {
            return sibling;
        }
    }

    return null;
}

/** The locale in effect. Never undefined, even if `options.currentLocale` was set by hand. */
export function currentLocale() {
    return locales[options.currentLocale] || locales.en || english;
}

/* ------------------------------------------------------------------
 * Digit grouping
 * ---------------------------------------------------------------- */

/**
 * Insert the thousands delimiter into a string of integer digits.
 *
 * `locale.grouping` lists group sizes from the right; the last size repeats.
 * 3 (the default) gives 1,234,567 - [3, 2] gives the Indian 12,34,567 - 4 gives 123,4567.
 */
export function groupDigits(int, locale) {
    const delimiter = locale.delimiters.thousands;

    // numeral-v2 0.0.x locales described grouping with a regular expression
    if (locale.regex instanceof RegExp) {
        locale.regex.lastIndex = 0;

        return int.replace(locale.regex, function (match, digit) {
            return digit + delimiter;
        });
    }

    const sizes = Array.isArray(locale.grouping) ? locale.grouping : [locale.grouping || 3];

    if (!(sizes[0] > 0) || int.length <= sizes[0]) {
        return int;
    }

    const groups = [];
    let end = int.length;
    let index = 0;

    while (end > 0) {
        const size = sizes[Math.min(index, sizes.length - 1)];

        if (!(size > 0)) {
            groups.unshift(int.slice(0, end));
            break;
        }

        const start = Math.max(0, end - size);

        groups.unshift(int.slice(start, end));
        end = start;
        index++;
    }

    return groups.join(delimiter);
}

/* ------------------------------------------------------------------
 * Abbreviation units (k, m, b, t - or lakh and crore, or 万 and 億)
 * ---------------------------------------------------------------- */

const STANDARD_UNITS = ['trillion', 'billion', 'million', 'thousand'];
const STANDARD_EXPONENTS = { thousand: 3, million: 6, billion: 9, trillion: 12 };
const FORCED = { k: 'thousand', m: 'million', b: 'billion', t: 'trillion' };
const FORCED_ORDER = ['k', 'm', 'b', 't'];

function exponentOf(value) {
    const exponent = Math.round(Math.log10(value));

    return Math.pow(10, exponent) === value ? exponent : null;
}

/**
 * The units a locale abbreviates with, in the order they are tried.
 *
 * Every key of `locale.abbreviations` with a non-empty symbol is a unit. Its size is a power
 * of ten: `locale.scale[key]` if given, otherwise 3/6/9/12 for thousand/million/billion/trillion.
 * Each unit is `{ key, symbol, value, exponent }`; `exponent` is null only for a legacy
 * threshold that is not a power of ten.
 */
export function getUnits(locale) {
    const abbreviations = locale.abbreviations || {};
    const scale = locale.scale || {};
    const units = [];
    let legacy = false;

    Object.keys(abbreviations).forEach(function (key) {
        const symbol = abbreviations[key];
        let exponent;
        let value;

        if (typeof symbol !== 'string' || symbol === '') {
            return;
        }

        if (typeof scale[key] === 'number') {
            exponent = scale[key];
            value = Math.pow(10, exponent);
        } else if (key !== 'thousand' && hasOwn.call(STANDARD_EXPONENTS, key) && typeof locale[key] === 'number') {
            // numeral-v2 0.0.x: `million: 100000` directly on the locale
            legacy = true;
            value = locale[key];
            exponent = exponentOf(value);
        } else if (hasOwn.call(STANDARD_EXPONENTS, key)) {
            exponent = STANDARD_EXPONENTS[key];
            value = Math.pow(10, exponent);
        } else {
            return;
        }

        if (value > 1) {
            units.push({ key: key, symbol: symbol, value: value, exponent: exponent });
        }
    });

    if (legacy) {
        // keep the original test order, which those locales were written against
        units.sort(function (a, b) {
            return STANDARD_UNITS.indexOf(a.key) - STANDARD_UNITS.indexOf(b.key);
        });

        // a unit hidden behind an earlier, smaller one can never be selected
        return units.filter(function (unit, index) {
            return units.slice(0, index).every(function (earlier) {
                return earlier.value > unit.value;
            });
        });
    }

    return units.sort(function (a, b) {
        return b.value - a.value;
    });
}

/** The unit a forced abbreviation (`ak`, `am`, `ab`, `at`) refers to. */
export function forcedUnit(units, letter) {
    const named = units.find(function (unit) {
        return unit.key === FORCED[letter];
    });

    if (named || !units.length) {
        return named || null;
    }

    // locales with their own unit names: k, m, b, t address the units from smallest to largest
    const ascending = units.slice().sort(function (a, b) {
        return a.value - b.value;
    });

    return ascending[Math.min(FORCED_ORDER.indexOf(letter), ascending.length - 1)];
}

/** The power of ten an abbreviation stands for when reading a string back. */
export function parseExponent(locale, unit) {
    const legacy = locale.abbreviations_detail;

    if (legacy && typeof legacy[unit.key] === 'number') {
        return legacy[unit.key];
    }

    return unit.exponent;
}

/* ------------------------------------------------------------------
 * Digits of other scripts
 * ---------------------------------------------------------------- */

/** Replace 0-9 with the locale's own digits, when it defines `digits`. */
export function localizeDigits(text, locale) {
    const digits = locale.digits;

    if (!digits || digits.length !== 10) {
        return text;
    }

    return text.replace(/\d/g, function (digit) {
        return digits[digit];
    });
}
