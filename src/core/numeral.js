/**
 * The numeral() factory, the Numeral instance and the static API.
 * This module has no formats registered; `src/numeral.js` adds the built-in ones.
 */

import { defaults, formats, locales, options, withOptions } from './state.js';
import {
    ZERO,
    add,
    divide,
    equals,
    fromBigInt,
    fromNumber,
    fromString,
    multiply,
    scale,
    subtract,
    toDecimal,
    toNumber,
    toString
} from './decimal.js';
import { numberToFormat, toFixed } from './format.js';
import { normalizeInput, parseDecimal, stringToNumber, validate } from './parse.js';
import { literal, maskQuotes, unmask } from './pattern.js';
import { completeLocale, currentLocale, english, normalizeKey, resolveLocale } from './locale.js';
import { resolveRounding } from './rounding.js';
import { localeFromIntl } from './intl.js';

const VERSION = '1.1.0';

const hasOwn = Object.prototype.hasOwnProperty;

// Recognizes instances across copies of the library (a CommonJS and an ES module build
// loaded side by side, for example), where `instanceof` alone would say no.
const BRAND = Symbol.for('numeral.instance');

/* ------------------------------------------------------------------
 * Formats
 * ---------------------------------------------------------------- */

// The order they are tried in. The ones spelled as a word come first: 'words' has an o
// and '$words' a currency sign, which would otherwise be taken for other formats.
const BUILT_IN_FORMATS = [
    'words',
    'roman',
    'fraction',
    'si',
    'bps',
    'bytes',
    'currency',
    'exponential',
    'ordinal',
    'percentage',
    'time'
];

/**
 * The format whose regular expression matches, if any.
 * Formats you register are tried first, so they can refine or replace a built-in one.
 */
function findFormat(kind, string) {
    const names = Object.keys(formats);
    const ordered = names
        .filter(function (name) {
            return BUILT_IN_FORMATS.indexOf(name) === -1;
        })
        .concat(
            BUILT_IN_FORMATS.filter(function (name) {
                return hasOwn.call(formats, name);
            })
        );

    for (let i = 0; i < ordered.length; i++) {
        const definition = formats[ordered[i]];
        let regexp = definition && definition.regexps && definition.regexps[kind];

        if (typeof regexp === 'function') {
            regexp = regexp();
        }

        if (regexp && typeof definition[kind] === 'function' && string.match(regexp)) {
            return definition;
        }
    }

    return null;
}

/* ------------------------------------------------------------------
 * Instance
 * ---------------------------------------------------------------- */

class Numeral {
    constructor(input, value) {
        this._input = input;
        this._value = value;
    }

    clone() {
        return numeral(this);
    }

    /**
     * Format the value.
     *
     * @param {string} [inputString] a pattern such as '0,0.00'; defaults to `numeral.options.defaultFormat`
     * @param {Function|string} [roundingFunction] `Math.floor`, `Math.ceil`, ... or a mode name such as 'halfEven'
     */
    format(inputString, roundingFunction) {
        const instance = this;

        return withOptions(this._options, function () {
            const value = instance._value;

            if (value === 0 && options.zeroFormat !== null) {
                return options.zeroFormat;
            }

            if (value === null && options.nullFormat !== null) {
                return options.nullFormat;
            }

            // quoted text is hidden before any format looks at the pattern
            const format = maskQuotes(String(inputString || options.defaultFormat));
            const rounding = resolveRounding(
                roundingFunction === undefined || roundingFunction === null ? options.rounding : roundingFunction
            );
            const definition = findFormat('format', format);
            const exact = instance._exact;
            let output;

            if (definition) {
                output = definition.format(value, format, rounding, { exact: exact });
            } else {
                output = numeral._.numberToFormat(exact !== undefined ? exact : value, format, rounding);
            }

            output = unmask(String(output));

            return options.nonBreakingSpace ? output.replace(/ /g, '\u00a0') : output;
        });
    }

    value() {
        return this._value;
    }

    input() {
        return this._input;
    }

    set(value) {
        delete this._exact;

        if (typeof value === 'bigint') {
            store(this, fromBigInt(value), true);
        } else {
            this._value = Number(value);
        }

        return this;
    }

    /**
     * With no argument, the locale this instance formats with.
     * With a locale key, use that locale for this instance only and return the instance.
     */
    locale(key) {
        if (key === undefined) {
            return (this._options && this._options.currentLocale) || options.currentLocale;
        }

        const resolved = resolveLocale(key);

        if (resolved) {
            this._options = Object.assign({}, this._options, { currentLocale: resolved });
        }

        return this;
    }

    add(value) {
        return calculate(this, value, add, function (a, b) {
            return a + b;
        });
    }

    subtract(value) {
        return calculate(this, value, subtract, function (a, b) {
            return a - b;
        });
    }

    multiply(value) {
        return calculate(this, value, multiply, function (a, b) {
            return a * b;
        });
    }

    divide(value) {
        return calculate(this, value, divide, function (a, b) {
            return a / b;
        });
    }

    difference(value) {
        return Math.abs(this.clone().subtract(value).value());
    }

    /* The same arithmetic without changing this numeral: each returns a new one. */

    plus(value) {
        return this.clone().add(value);
    }

    minus(value) {
        return this.clone().subtract(value);
    }

    times(value) {
        return this.clone().multiply(value);
    }

    dividedBy(value) {
        return this.clone().divide(value);
    }
}

Numeral.prototype[BRAND] = true;

function isNumeral(value) {
    return value instanceof Numeral || (value !== null && typeof value === 'object' && value[BRAND] === true);
}

/** Set an instance to a decimal, remembering the digits a double cannot hold. */
function store(instance, dec, exact) {
    const value = toNumber(dec);

    instance._value = value;

    if (exact && (!Number.isFinite(value) || !equals(fromNumber(value), dec))) {
        instance._exact = toString(dec);
    } else if (instance._exact !== undefined) {
        delete instance._exact;
    }
}

/** An operand as an exact decimal, or null when it has none (NaN, Infinity). */
function operandDecimal(value) {
    if (isNumeral(value)) {
        if (value._exact !== undefined) {
            return fromString(value._exact);
        }
        value = value._value;
    }

    switch (typeof value) {
        case 'number':
            return Number.isFinite(value) ? fromNumber(value) : null;
        case 'bigint':
            return fromBigInt(value);
        case 'string':
            return operandDecimal(numeral(value));
        default:
            // null and undefined count as zero
            return value === null || value === undefined ? ZERO : operandDecimal(Number(value));
    }
}

function operandNumber(value) {
    if (isNumeral(value)) {
        value = value._value;
    } else if (typeof value === 'string') {
        value = numeral(value)._value;
    }

    return value === null || value === undefined ? 0 : Number(value);
}

/**
 * Arithmetic on decimals, so 0.1 + 0.2 is 0.3 and big integers keep every digit.
 * Falls back to plain float maths for NaN, Infinity and division by zero.
 */
function calculate(instance, other, exactOperation, floatOperation) {
    const a = operandDecimal(instance);
    const b = operandDecimal(other);
    const result = a && b ? exactOperation(a, b) : null;

    if (result === null) {
        delete instance._exact;
        instance._value = floatOperation(operandNumber(instance), operandNumber(other));

        return instance;
    }

    // divide() returns { dec }: a quotient that does not terminate keeps 40 significant digits
    store(instance, result.dec || result, true);

    return instance;
}

/* ------------------------------------------------------------------
 * Factory
 * ---------------------------------------------------------------- */

const INSTANCE_OPTIONS = [
    'zeroFormat',
    'nullFormat',
    'defaultFormat',
    'scalePercentBy100',
    'rounding',
    'currencySymbol',
    'nonBreakingSpace',
    'negative',
    'wholeBytes'
];

/** Turn `numeral(value, { locale: 'de', ... })` options into overrides of the global ones. */
function readOptions(input) {
    if (!input || typeof input !== 'object') {
        return undefined;
    }

    let overrides;
    const locale = input.locale !== undefined ? input.locale : input.currentLocale;

    if (locale !== undefined) {
        const resolved = resolveLocale(locale);

        if (resolved) {
            overrides = { currentLocale: resolved };
        }
    }

    INSTANCE_OPTIONS.forEach(function (name) {
        if (input[name] !== undefined) {
            overrides = overrides || {};
            overrides[name] = input[name];
        }
    });

    return overrides;
}

function readString(input) {
    if (options.zeroFormat && input === options.zeroFormat) {
        return { value: 0 };
    }

    const locale = currentLocale();
    const string = normalizeInput(input, locale);

    if ((options.nullFormat && input === options.nullFormat) || !/\d/.test(string)) {
        return { value: null };
    }

    const definition = findFormat('unformat', string);

    if (definition) {
        const value = definition.unformat(string);

        return { value: typeof value === 'number' && !Number.isNaN(value) ? value : null };
    }

    const dec = parseDecimal(string, locale);

    return dec ? { dec: dec } : { value: null };
}

/**
 * Create a numeral.
 *
 * @param {*} [input] a number, a bigint, a formatted string, another numeral, or nothing (0)
 * @param {object} [instanceOptions] options for this instance only, e.g. `{ locale: 'de' }`
 */
function numeral(input, instanceOptions) {
    const overrides = readOptions(instanceOptions);
    let instance;

    if (isNumeral(input)) {
        instance = new Numeral(input, input._value);

        if (input._exact !== undefined) {
            instance._exact = input._exact;
        }

        if (input._options || overrides) {
            instance._options = Object.assign({}, input._options, overrides);
        }

        return instance;
    }

    instance = new Numeral(input, null);

    if (input === 0 || input === undefined) {
        instance._value = 0;
    } else if (input === null || (typeof input === 'number' && Number.isNaN(input))) {
        instance._value = null;
    } else if (typeof input === 'string') {
        const read = withOptions(overrides, function () {
            return readString(input);
        });

        if (read.dec) {
            store(instance, read.dec, true);
        } else {
            instance._value = read.value;
        }
    } else if (typeof input === 'bigint') {
        store(instance, fromBigInt(input), true);
    } else {
        instance._value = Number(input) || null;
    }

    if (overrides) {
        instance._options = overrides;
    }

    return instance;
}

/* ------------------------------------------------------------------
 * Static API
 * ---------------------------------------------------------------- */

numeral.version = VERSION;

numeral.isNumeral = isNumeral;

numeral.fn = Numeral.prototype;

numeral.options = options;

numeral.formats = formats;

numeral.locales = locales;

/**
 * Helpers shared with formats. `numberToFormat`, `stringToNumber`, `literal` and `scale`
 * are what a custom format needs; the rest is kept for code written against numeral 2.
 */
numeral._ = {
    numberToFormat: numberToFormat,
    stringToNumber: stringToNumber,
    toFixed: toFixed,
    literal: literal,
    scale: scale,
    isNaN: function (value) {
        return typeof value === 'number' && isNaN(value);
    },
    includes: function (string, search) {
        return string.indexOf(search) !== -1;
    },
    insert: function (string, subString, start) {
        return string.slice(0, start) + subString + string.slice(start);
    },
    reduce: function (array, callback /*, initialValue */) {
        if (typeof callback !== 'function') {
            throw new TypeError(callback + ' is not a function');
        }

        const list = Array.prototype.slice.call(array);

        return arguments.length >= 3 ? list.reduce(callback, arguments[2]) : list.reduce(callback);
    },
    /** The power of ten that turns x into an integer: 100 for 1.25. */
    multiplier: function (x) {
        const dec = toDecimal(x);

        return dec.frac ? Math.pow(10, dec.frac.length) : 1;
    },
    /** The largest multiplier among the arguments. */
    correctionFactor: function () {
        return Array.prototype.slice.call(arguments).reduce(function (accum, next) {
            const mn = numeral._.multiplier(next);

            return accum > mn ? accum : mn;
        }, 1);
    }
};

/**
 * Get or set the global locale.
 *
 * Setting falls back sensibly ("de-AT" -> "de", "nl" -> "nl-nl") and accepts a list of
 * candidates. A locale that is not registered is ignored rather than breaking every later
 * format call, so compare the return value with what you asked for to detect that.
 */
numeral.locale = function (key) {
    if (key !== undefined && key !== null && key !== '') {
        const resolved = resolveLocale(key);

        if (resolved) {
            options.currentLocale = resolved;
        }
    }

    return options.currentLocale;
};

/** The definition of a locale, or of the current one. Throws for a locale that is not registered. */
numeral.localeData = function (key) {
    if (!key) {
        return currentLocale();
    }

    const resolved = resolveLocale(key);

    if (!resolved) {
        throw new Error('Unknown locale : ' + normalizeKey(key));
    }

    return locales[resolved];
};

numeral.reset = function () {
    for (const property in defaults) {
        options[property] = defaults[property];
    }
};

numeral.zeroFormat = function (format) {
    options.zeroFormat = typeof format === 'string' ? format : null;
};

numeral.nullFormat = function (format) {
    options.nullFormat = typeof format === 'string' ? format : null;
};

numeral.defaultFormat = function (format) {
    options.defaultFormat = typeof format === 'string' ? format : '0.0';
};

/**
 * Register a locale or a format. Registering a name again replaces the previous definition.
 */
numeral.register = function (type, name, definition) {
    if (definition === null || typeof definition !== 'object') {
        throw new TypeError('[numeral] register("' + type + '", "' + name + '") needs a definition object.');
    }

    if (type === 'locale') {
        locales[normalizeKey(name)] = completeLocale(definition);
    } else if (type === 'format') {
        formats[String(name).toLowerCase()] = definition;
    } else {
        throw new TypeError('[numeral] Cannot register a "' + type + '". Register a "locale" or a "format".');
    }

    return definition;
};

numeral.validate = validate;

numeral.localeFromIntl = localeFromIntl;

const installed = [];

/**
 * Install a plugin: a function that receives numeral and the options given here, and adds
 * formats, locales or methods (on `numeral.fn`). A plugin is installed once, however often
 * it is passed.
 */
numeral.extend = function (plugin, pluginOptions) {
    if (typeof plugin !== 'function') {
        throw new TypeError('[numeral] extend() needs a plugin function.');
    }

    if (installed.indexOf(plugin) === -1) {
        installed.push(plugin);
        plugin(numeral, pluginOptions);
    }

    return numeral;
};

numeral.register('locale', 'en', english);

export default numeral;
