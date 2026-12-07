// numeral-v2 format : words
// 1234 as 'words' is "one thousand two hundred thirty-four".
// 'Words' capitalizes each word and 'WORDS' all letters; '$words' adds the currency:
// "one thousand two hundred thirty-four dollars and fifty cents".
//
// A locale spells numbers its own way with `words`: a function from a string of digits to
// text, or the data for the built-in speller (see ENGLISH below). Locales without it are
// spelled in English.

import numeral from '../core/numeral.js';
import { isRoundedZero, isZero, toDecimal } from '../core/decimal.js';
import { roundForPattern } from '../core/format.js';

const KEYWORD = /(^|[^A-Za-z])(words|Words|WORDS)(?![A-Za-z])/;

// only patterns without a number of their own: '0,0 words' keeps printing "1,234 words"
const PATTERN = /^(?:[^0@]*[^A-Za-z0@])?(?:words|Words|WORDS)(?![A-Za-z])[^0@]*$/;

const SMALL = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen'
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const ENGLISH = {
    // the words for 0 to 99
    numbers: Array.from({ length: 100 }, function (unused, n) {
        return n < 20 ? SMALL[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + SMALL[n % 10] : '');
    }),
    hundred: 'hundred',
    // [power of ten, name], smallest first; the last one also counts everything above it
    units: [
        [3, 'thousand'],
        [6, 'million'],
        [9, 'billion'],
        [12, 'trillion'],
        [15, 'quadrillion'],
        [18, 'quintillion'],
        [21, 'sextillion'],
        [24, 'septillion'],
        [27, 'octillion'],
        [30, 'nonillion'],
        [33, 'decillion']
    ],
    and: 'and',
    // true: "one hundred and one", as written outside the United States
    hundredAnd: false,
    minus: 'minus',
    point: 'point'
};

function settings(locale) {
    const words = locale.words;

    if (typeof words === 'function') {
        return Object.assign({}, ENGLISH, { integer: words });
    }

    return words && typeof words === 'object' ? Object.assign({}, ENGLISH, words) : ENGLISH;
}

function belowThousand(n, config) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const parts = [];

    if (hundreds) {
        parts.push(config.numbers[hundreds] + ' ' + config.hundred);
    }

    if (rest) {
        if (hundreds && config.hundredAnd) {
            parts.push(config.and);
        }
        parts.push(config.numbers[rest]);
    }

    return parts.join(' ');
}

/** The digits between two powers of ten, as a string without leading zeros ('' for none). */
function digitsBetween(digits, low, high) {
    const end = Math.max(0, digits.length - low);
    const start = high === Infinity ? 0 : Math.max(0, digits.length - high);

    return digits.slice(start, end).replace(/^0+/, '');
}

/** Spell a non-negative integer given as a string of digits of any length. */
function spell(digits, config) {
    digits = digits.replace(/^0+(?=\d)/, '');

    if (typeof config.integer === 'function') {
        return String(config.integer(digits));
    }

    if (digits === '0') {
        return config.numbers[0];
    }

    const units = config.units;
    const parts = [];

    for (let i = units.length - 1; i >= 0; i--) {
        const count = digitsBetween(digits, units[i][0], i === units.length - 1 ? Infinity : units[i + 1][0]);

        if (count) {
            // only the largest unit can be counted in more than hundreds: "two thousand decillion"
            parts.push((count.length > 3 ? spell(count, config) : belowThousand(Number(count), config)) + ' ' + units[i][1]);
        }
    }

    const rest = Number(digitsBetween(digits, 0, units.length ? units[0][0] : Infinity));

    if (rest) {
        // "one thousand and one"
        parts.push((parts.length && rest < 100 && config.hundredAnd ? config.and + ' ' : '') + belowThousand(rest, config));
    }

    return parts.join(' ');
}

function spellDigit(digit, config) {
    return typeof config.integer === 'function' ? String(config.integer(digit)) : config.numbers[Number(digit)];
}

function capitalize(text, config) {
    return text
        .split(' ')
        .map(function (word) {
            if (word === config.and || word === config.point) {
                return word;
            }

            return word
                .split('-')
                .map(function (part) {
                    return part.charAt(0).toUpperCase() + part.slice(1);
                })
                .join('-');
        })
        .join(' ');
}

function plural(names, digits) {
    return digits === '1' ? names[0] : names[names.length - 1];
}

/** "twelve dollars and fifty cents": the amount rounded to hundredths, with the currency's names. */
function spellCurrency(dec, currency, config, roundingFunction) {
    const subunit = Array.isArray(currency.subunit) ? currency.subunit : null;
    const rounded = roundForPattern(dec, subunit ? '0.00' : '0', roundingFunction);
    const cents = subunit ? rounded.frac.replace(/^0+/, '') : '';
    const parts = [];

    if (rounded.int !== '0' || !cents) {
        parts.push(spell(rounded.int, config) + ' ' + plural(currency.name, rounded.int));
    }

    if (cents) {
        parts.push(spell(cents, config) + ' ' + plural(subunit, cents));
    }

    return (rounded.neg && !isRoundedZero(rounded) ? config.minus + ' ' : '') + parts.join(' ' + config.and + ' ');
}

function spellNumber(dec, config) {
    let text = spell(dec.int, config);

    if (dec.frac) {
        text +=
            ' ' +
            config.point +
            ' ' +
            dec.frac
                .split('')
                .map(function (digit) {
                    return spellDigit(digit, config);
                })
                .join(' ');
    }

    return (dec.neg && !isZero(dec) ? config.minus + ' ' : '') + text;
}

numeral.register('format', 'words', {
    regexps: {
        format: PATTERN
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;
        const locale = numeral.localeData();
        const config = settings(locale);
        const keyword = KEYWORD.exec(format)[2];
        const custom = numeral.options.currencySymbol;
        let text;

        if (source === Infinity || source === -Infinity) {
            text = (source < 0 ? config.minus + ' ' : '') + '∞';
        } else if (format.indexOf('$') !== -1 && typeof custom !== 'string' && Array.isArray(locale.currency.name)) {
            text = spellCurrency(toDecimal(source), locale.currency, config, roundingFunction);
            // the names take the place of the symbol
            format = format.replace(format.indexOf('$') < format.search(KEYWORD) ? /\$\s*/ : /\s*\$/, '');
        } else {
            text = spellNumber(toDecimal(source), config);
            // no names for this currency: its symbol stays where the pattern has it
            format = format
                .split('$')
                .join(numeral._.literal(typeof custom === 'string' ? custom : locale.currency.symbol));
        }

        if (keyword === 'WORDS') {
            text = text.toUpperCase();
        } else if (keyword === 'Words') {
            text = capitalize(text, config);
        }

        return format.replace(KEYWORD, function (match, lead) {
            return lead + numeral._.literal(text);
        });
    }
});
