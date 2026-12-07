/**
 * Format patterns.
 *
 * A pattern such as `'($ 0,0.00 a)'` is compiled once into a list of tokens and the
 * description of its number part, then cached. Rendering walks the tokens in order, so
 * every sign, symbol, space and piece of text comes out exactly where it was written.
 */

/* ------------------------------------------------------------------
 * Literal text
 *
 * Text that must come out untouched is carried through the pattern encoded in private-use
 * characters. That way no format's regular expression and no pattern character can match
 * inside it, whatever the text contains.
 * ---------------------------------------------------------------- */

const OPEN_TEXT = '\ue000';
const OPEN_SYMBOL = '\ue001';
const CLOSE = '\ue002';
const OPEN_LIST = '\ue003';
const HIGH = 0xe100;
const LOW = 0xe200;

const ENCODED = /([\ue000\ue001\ue003])([\ue100-\ue2ff]*)\ue002/g;
const QUOTED = /"([^"]*)"|'([^']*)'/g;

// A list of units in brackets right after `a`, `b` or `ib`: 'a[K,M,B,T]', 'b[GB]'.
// It cannot hold a `0` or a `.`, which is what tells it apart from optional decimals.
const LIST_BODY = '[^\\][0.@*]+';
const LISTS = new RegExp('(a|b)\\[(' + LIST_BODY + ')\\]', 'g');
const RAW_LIST = new RegExp('^\\[(' + LIST_BODY + ')\\]');

function encode(open, text) {
    let out = open;

    for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);

        out += String.fromCharCode(HIGH + (code >> 8), LOW + (code & 0xff));
    }

    return out + CLOSE;
}

function decodeBody(body) {
    let out = '';

    for (let i = 0; i + 1 < body.length; i += 2) {
        out += String.fromCharCode(((body.charCodeAt(i) - HIGH) << 8) | (body.charCodeAt(i + 1) - LOW));
    }

    return out;
}

/**
 * Wrap text so a pattern prints it as is. Formats use this to place a symbol they
 * computed (a currency sign, a unit) in the pattern: the minus sign goes in front of it.
 */
export function literal(text) {
    return encode(OPEN_SYMBOL, String(text));
}

/**
 * Replace "quoted" and 'quoted' text in a pattern with its encoded form, and the unit
 * lists of `a[...]` and `b[...]` too, so that no format mistakes their text for a token.
 */
export function maskQuotes(format) {
    if (format.indexOf('"') !== -1 || format.indexOf("'") !== -1) {
        format = format.replace(QUOTED, function (match, double, single) {
            return encode(OPEN_TEXT, double !== undefined ? double : single);
        });
    }

    if (format.indexOf('[') !== -1) {
        format = format.replace(LISTS, function (match, lead, body) {
            return lead + encode(OPEN_LIST, body);
        });
    }

    return format;
}

/** Turn any encoded text left in a string back into plain text. */
export function unmask(text) {
    if (text.indexOf(CLOSE) === -1) {
        return text;
    }

    return text.replace(ENCODED, function (match, open, body) {
        return open === OPEN_LIST ? '[' + decodeBody(body) + ']' : decodeBody(body);
    });
}

function splitList(body) {
    return body.split(',').map(function (item) {
        return item.trim();
    });
}

/**
 * Read a unit list that starts at `index`, written as `[K,M]` or already encoded.
 * Returns `{ items, end }`, or null when there is none.
 */
export function readList(format, index) {
    if (format[index] === OPEN_LIST) {
        const close = format.indexOf(CLOSE, index);

        if (close !== -1) {
            return { items: splitList(decodeBody(format.slice(index + 1, close))), end: close + 1 };
        }
    } else if (format[index] === '[') {
        const match = RAW_LIST.exec(format.slice(index));

        if (match) {
            return { items: splitList(match[1]), end: index + match[0].length };
        }
    }

    return null;
}

/** Matches an encoded unit list, for formats that take one after their own token. */
export const ENCODED_LIST = '\ue003[\ue100-\ue2ff]*\ue002';

/* ------------------------------------------------------------------
 * Compiler
 * ---------------------------------------------------------------- */

export const TEXT = 0;
export const NUMBER = 1;
export const SIGN = 2;
export const ABBREVIATION = 3;

const cache = new Map();
const CACHE_LIMIT = 500;

function isLetter(char) {
    return char !== undefined && /[A-Za-z]/.test(char);
}

function countZeros(text) {
    let count = 0;

    for (let i = 0; i < text.length; i++) {
        if (text.charCodeAt(i) === 48) {
            count++;
        }
    }

    return count;
}

function pushText(tokens, text, quoted) {
    const last = tokens[tokens.length - 1];

    // keep runs of plain characters together; quoted text and symbols stay their own tokens
    if (!quoted && last && last.type === TEXT && !last.quoted && !last.symbol) {
        last.text += text;
    } else {
        tokens.push({ type: TEXT, text: text, quoted: quoted, symbol: false });
    }
}

/** A pattern counts in significant digits when it has an @ and no 0: '@@@', but not '0 @ $0.00'. */
function usesSignificant(format) {
    if (format.indexOf('@') === -1) {
        return false;
    }

    const plain = format.replace(QUOTED, '').replace(ENCODED, '');

    return plain.indexOf('@') !== -1 && plain.indexOf('0') === -1;
}

function tokenize(format) {
    const significant = usesSignificant(format);
    const tokens = [];
    let spec = '';
    let sawNumber = false;
    let abbreviation = null;
    let index = 0;

    while (index < format.length) {
        const char = format[index];

        if (char === OPEN_TEXT || char === OPEN_SYMBOL) {
            const close = format.indexOf(CLOSE, index);

            if (close !== -1) {
                // always its own token: text from a user stays apart from a format's symbol
                tokens.push({
                    type: TEXT,
                    text: decodeBody(format.slice(index + 1, close)),
                    quoted: char === OPEN_TEXT,
                    symbol: char === OPEN_SYMBOL
                });
                index = close + 1;
                continue;
            }
        }

        if (char === OPEN_LIST) {
            // a unit list no token claimed is printed as it was written
            const list = readList(format, index);

            if (list) {
                pushText(tokens, '[' + list.items.join(',') + ']', false);
                index = list.end;
                continue;
            }
        }

        if (char === '"' || char === "'") {
            const close = format.indexOf(char, index + 1);

            if (close !== -1) {
                pushText(tokens, format.slice(index + 1, close), true);
                index = close + 1;
                continue;
            }
        }

        // `@` is a significant digit and `[*]` stands for as many decimals as the number has
        const unlimited = char === '[' && format.slice(index, index + 3) === '[*]';

        if (
            char === '0' ||
            (char === '@' && significant) ||
            char === ',' ||
            char === '.' ||
            char === '[' ||
            char === ']'
        ) {
            // one number per pattern: later digits and separators extend its description
            if (!sawNumber) {
                sawNumber = true;
                tokens.push({ type: NUMBER });
            }
            spec += unlimited ? '[*]' : char;
            index += unlimited ? 3 : 1;
            continue;
        }

        if (char === '(' || char === ')' || char === '+' || char === '-') {
            tokens.push({ type: SIGN, char: char });
            index++;
            continue;
        }

        // `a` abbreviates, optionally forced to a unit: ak, am, ab, at.
        // `a[K,M,B,T]` gives the symbols to use, smallest unit first.
        // It has to stand on its own after the number, so "0 apples" stays text.
        if (char === 'a' && !abbreviation && sawNumber && !isLetter(format[index - 1])) {
            const list = readList(format, index + 1);
            const forced = !list && /[kmbt]/.test(format[index + 1] || '') ? format[index + 1] : '';
            const after = list ? format[list.end] : format[index + 1 + forced.length];

            if (!isLetter(after)) {
                const last = tokens[tokens.length - 1];
                let spaced = false;

                // a space written before the `a` belongs to the abbreviation
                if (last && last.type === TEXT && !last.quoted && !last.symbol && last.text.slice(-1) === ' ') {
                    spaced = true;
                    last.text = last.text.slice(0, -1);
                    if (last.text === '') {
                        tokens.pop();
                    }
                }

                abbreviation = {
                    type: ABBREVIATION,
                    forced: forced,
                    spaced: spaced,
                    symbols: list ? list.items : null
                };
                tokens.push(abbreviation);
                index = list ? list.end : index + 1 + forced.length;
                continue;
            }
        }

        pushText(tokens, char, false);
        index++;
    }

    return { tokens: tokens, spec: spec, sawNumber: sawNumber, abbreviation: abbreviation };
}

/** '@@@' is three significant digits; '@@[@@]' is two to four. */
function describeSignificant(spec) {
    let min = 0;
    let max = 0;
    let depth = 0;

    for (let i = 0; i < spec.length; i++) {
        const char = spec[i];

        if (char === '[') {
            depth++;
        } else if (char === ']') {
            depth--;
        } else if (char === '@') {
            max++;
            if (depth <= 0) {
                min++;
            }
        }
    }

    return {
        thousands: spec.indexOf(',') !== -1,
        leading: 0,
        minDecimals: 0,
        maxDecimals: 0,
        optionalPoint: false,
        omitInteger: false,
        significant: { min: Math.max(min, 1), max: max }
    };
}

function describeNumber(spec) {
    if (spec.indexOf('@') !== -1) {
        return describeSignificant(spec);
    }

    let optionalPoint = false;

    // [.] drops the decimals altogether when they are all zero
    if (spec.indexOf('[.]') !== -1) {
        optionalPoint = true;
        spec = spec.replace('[.]', '.');
    }

    const dot = spec.indexOf('.');
    const integer = dot === -1 ? spec : spec.slice(0, dot);
    let precision = dot === -1 ? '' : spec.slice(dot + 1);
    const nextDot = precision.indexOf('.');

    if (nextDot !== -1) {
        precision = precision.slice(0, nextDot);
    }

    const bracket = precision.indexOf('[');
    const required = countZeros(bracket === -1 ? precision : precision.slice(0, bracket));
    const optional = bracket === -1 ? 0 : countZeros(precision.slice(bracket));

    return {
        // a comma anywhere asks for the thousands delimiter
        thousands: spec.indexOf(',') !== -1,
        // zeros before the first comma are the minimum number of integer digits
        leading: countZeros(integer.split(',')[0]),
        minDecimals: required,
        // '0.0[*]': at least one decimal and every further one the number has
        maxDecimals: precision.indexOf('*') !== -1 ? Infinity : required + optional,
        optionalPoint: optionalPoint,
        // ".00" prints no integer part at all
        omitInteger: dot === 0,
        significant: null
    };
}

/** Compile a pattern. The result is shared and must not be modified. */
export function compile(format) {
    let pattern = cache.get(format);

    if (pattern) {
        return pattern;
    }

    const parsed = tokenize(format);
    const tokens = parsed.tokens;

    // a pattern without digits still prints the number, in front
    if (!parsed.sawNumber) {
        tokens.unshift({ type: NUMBER });
    }

    let parens = false;
    let plus = -1;
    let minus = -1;

    tokens.forEach(function (token, index) {
        if (token.type !== SIGN) {
            return;
        }
        if (token.char === '(' || token.char === ')') {
            parens = true;
        } else if (token.char === '+' && plus === -1) {
            plus = index;
        } else if (token.char === '-' && minus === -1) {
            minus = index;
        }
    });

    // With no sign in the pattern a minus goes in front of everything except quoted text:
    // -$1,000.00 but "Total: "-5
    let implicitSign = 0;

    while (implicitSign < tokens.length && tokens[implicitSign].type === TEXT && tokens[implicitSign].quoted) {
        implicitSign++;
    }

    // ... and what a locale writes behind a negative number goes in front of quoted text at the end
    let implicitSignEnd = tokens.length;

    while (
        implicitSignEnd > implicitSign + 1 &&
        tokens[implicitSignEnd - 1].type === TEXT &&
        tokens[implicitSignEnd - 1].quoted
    ) {
        implicitSignEnd--;
    }

    pattern = Object.assign(describeNumber(parsed.spec), {
        tokens: tokens,
        parens: parens,
        // where the sign is printed: an explicit + wins over an explicit -
        signIndex: parens ? -1 : plus !== -1 ? plus : minus,
        alwaysSigned: !parens && plus !== -1,
        implicitSign: implicitSign,
        implicitSignEnd: implicitSignEnd,
        abbreviation: parsed.abbreviation
    });

    if (cache.size >= CACHE_LIMIT) {
        cache.clear();
    }
    cache.set(format, pattern);

    return pattern;
}
