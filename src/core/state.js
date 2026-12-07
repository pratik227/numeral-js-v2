/**
 * Shared state: the options, and the locale and format registries.
 * These are the very objects exposed as `numeral.options`, `numeral.locales` and
 * `numeral.formats`, so they are only ever mutated, never replaced.
 */

export const defaults = {
    currentLocale: 'en',
    zeroFormat: null,
    nullFormat: null,
    defaultFormat: '0,0',
    scalePercentBy100: true,
    // null means "round half away from zero"; otherwise a mode name or a function
    rounding: null,
    // null means "use the locale's symbol"
    currencySymbol: null,
    nonBreakingSpace: false,
    // how a negative number is written when the pattern has no sign of its own:
    // '-n', '(n)', 'n-'. null means "use the locale's", which is '-n' unless it says otherwise
    negative: null,
    // true: a plain count of bytes has no decimals, so '0.0 b' gives "512 B" but "1.5 KB"
    wholeBytes: false
};

export const options = Object.assign({}, defaults);

export const locales = {};

export const formats = {};

/** Run `fn` with some options temporarily overridden (per-instance options). */
export function withOptions(overrides, fn) {
    if (!overrides) {
        return fn();
    }

    const saved = {};
    let key;

    for (key in overrides) {
        saved[key] = options[key];
        options[key] = overrides[key];
    }

    try {
        return fn();
    } finally {
        for (key in saved) {
            options[key] = saved[key];
        }
    }
}
