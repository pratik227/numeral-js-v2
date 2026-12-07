/**
 * A locale definition from the data the runtime already has.
 *
 * Browsers and Node ship the number formats of several hundred locales in `Intl`. This reads
 * the delimiters, digit grouping, digits, compact units and a currency symbol out of
 * `Intl.NumberFormat`, so a locale needs no file of its own. What `Intl` has no notion of
 * (ordinal suffixes, number words) stays at its default.
 */

const STANDARD = { 3: 'thousand', 6: 'million', 9: 'billion', 12: 'trillion' };

function partOf(parts, type) {
    const found = parts.find(function (part) {
        return part.type === type;
    });

    return found ? found.value : undefined;
}

function length(text) {
    return Array.from(text).length;
}

/** Group sizes from the right, as `locale.grouping` wants them; undefined for the usual 3. */
function readGrouping(parts) {
    const sizes = parts
        .filter(function (part) {
            return part.type === 'integer';
        })
        .map(function (part) {
            return length(part.value);
        })
        .reverse();

    // the middle groups are always complete; the leftmost one may be short
    if (sizes.length < 3 || (sizes[0] === 3 && sizes[1] === 3)) {
        return undefined;
    }

    return sizes[0] === sizes[1] ? sizes[0] : [sizes[0], sizes[1]];
}

/** The ten digits of the locale's numbering system, or undefined when they are 0-9. */
function readDigits(tag) {
    const format = new Intl.NumberFormat(tag, { useGrouping: false });
    const digits = [];

    for (let digit = 0; digit < 10; digit++) {
        digits.push(format.format(digit));
    }

    if (digits.join('') === '0123456789') {
        return undefined;
    }

    // a string where every digit is one UTF-16 unit, which is what parsing indexes into
    return digits.every(function (digit) {
        return digit.length === 1;
    })
        ? digits.join('')
        : digits;
}

/** The compact units ("K", "M", "万", "Cr") and the power of ten each one starts at. */
function readUnits(tag, display, digits) {
    let format;

    try {
        format = new Intl.NumberFormat(tag, { notation: 'compact', compactDisplay: display });
    } catch {
        // an engine without compact notation
        return null;
    }

    if (format.resolvedOptions().notation !== 'compact') {
        return null;
    }

    const abbreviations = {};
    const scale = {};
    let found = false;

    for (let exponent = 3; exponent <= 15; exponent++) {
        const parts = format.formatToParts(Math.pow(10, exponent));
        const symbol = partOf(parts, 'compact');
        const shown = parts
            .filter(function (part) {
                return part.type === 'integer' || part.type === 'fraction';
            })
            .map(function (part) {
                return part.value;
            })
            .join('');
        const one = digits ? digits[1] : '1';

        // a unit starts where the number in front of it is back at one: 1K, 10K, 100K, 1M
        if (symbol && shown === one) {
            const key = STANDARD[exponent] || 'e' + exponent;

            abbreviations[key] = symbol;
            scale[key] = exponent;
            found = true;
        }
    }

    return found ? { abbreviations: abbreviations, scale: scale } : null;
}

/**
 * @param {string|string[]} tag a BCP 47 language tag such as 'sv-SE' or 'ar-EG-u-nu-latn'
 * @param {object} [settings] `currency`: an ISO 4217 code whose symbol the locale gets;
 *   `currencyDisplay`: 'symbol' (default), 'narrowSymbol', 'code' or 'name';
 *   `compactDisplay`: 'short' (default) or 'long' for "thousand" instead of "K"
 */
export function localeFromIntl(tag, settings) {
    if (typeof Intl !== 'object' || !Intl.NumberFormat || !Intl.NumberFormat.prototype.formatToParts) {
        throw new Error('[numeral] localeFromIntl() needs Intl.NumberFormat with formatToParts().');
    }

    settings = settings || {};

    // an unknown tag makes Intl throw a RangeError, which is the right error for the caller too
    const parts = new Intl.NumberFormat(tag, { maximumFractionDigits: 3 }).formatToParts(123456789.5);
    const thousands = partOf(parts, 'group');
    const locale = {
        delimiters: {
            thousands: thousands === undefined ? '' : thousands,
            decimal: partOf(parts, 'decimal') || '.'
        }
    };
    const grouping = readGrouping(parts);
    const digits = readDigits(tag);
    const units = readUnits(tag, settings.compactDisplay === 'long' ? 'long' : 'short', digits);

    if (grouping !== undefined) {
        locale.grouping = grouping;
    }

    if (digits !== undefined) {
        locale.digits = digits;
    }

    if (units) {
        locale.abbreviations = units.abbreviations;
        locale.scale = units.scale;
    }

    if (settings.currency) {
        const symbol = partOf(
            new Intl.NumberFormat(tag, {
                style: 'currency',
                currency: settings.currency,
                currencyDisplay: settings.currencyDisplay || 'symbol'
            }).formatToParts(1),
            'currency'
        );

        if (symbol) {
            locale.currency = { symbol: symbol };
        }
    }

    return locale;
}
