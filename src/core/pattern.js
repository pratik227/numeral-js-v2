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
const HIGH = 0xe100;
const LOW = 0xe200;

const ENCODED = /[\ue000\ue001]([\ue100-\ue2ff]*)\ue002/g;
const QUOTED = /"([^"]*)"|'([^']*)'/g;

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

/** Replace "quoted" and 'quoted' text in a pattern with its encoded form. */
export function maskQuotes(format) {
    if (format.indexOf('"') === -1 && format.indexOf("'") === -1) {
        return format;
    }

    return format.replace(QUOTED, function (match, double, single) {
        return encode(OPEN_TEXT, double !== undefined ? double : single);
    });
}

/** Turn any encoded text left in a string back into plain text. */
export function unmask(text) {
    if (text.indexOf(CLOSE) === -1) {
        return text;
    }

    return text.replace(ENCODED, function (match, body) {
        return decodeBody(body);
    });
}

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

function tokenize(format) {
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

        if (char === '"' || char === "'") {
            const close = format.indexOf(char, index + 1);

            if (close !== -1) {
                pushText(tokens, format.slice(index + 1, close), true);
                index = close + 1;
                continue;
            }
        }

        if (char === '0' || char === ',' || char === '.' || char === '[' || char === ']') {
            // one number per pattern: later digits and separators extend its description
            if (!sawNumber) {
                sawNumber = true;
                tokens.push({ type: NUMBER });
            }
            spec += char;
            index++;
            continue;
        }

        if (char === '(' || char === ')' || char === '+' || char === '-') {
            tokens.push({ type: SIGN, char: char });
            index++;
            continue;
        }

        // `a` abbreviates, optionally forced to a unit: ak, am, ab, at.
        // It has to stand on its own after the number, so "0 apples" stays text.
        if (char === 'a' && !abbreviation && sawNumber && !isLetter(format[index - 1])) {
            const forced = /[kmbt]/.test(format[index + 1] || '') ? format[index + 1] : '';
            const after = format[index + 1 + forced.length];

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

                abbreviation = { type: ABBREVIATION, forced: forced, spaced: spaced };
                tokens.push(abbreviation);
                index += 1 + forced.length;
                continue;
            }
        }

        pushText(tokens, char, false);
        index++;
    }

    return { tokens: tokens, spec: spec, sawNumber: sawNumber, abbreviation: abbreviation };
}

function describeNumber(spec) {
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
        maxDecimals: required + optional,
        optionalPoint: optionalPoint,
        // ".00" prints no integer part at all
        omitInteger: dot === 0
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

    pattern = Object.assign(describeNumber(parsed.spec), {
        tokens: tokens,
        parens: parens,
        // where the sign is printed: an explicit + wins over an explicit -
        signIndex: parens ? -1 : plus !== -1 ? plus : minus,
        alwaysSigned: !parens && plus !== -1,
        implicitSign: implicitSign,
        abbreviation: parsed.abbreviation
    });

    if (cache.size >= CACHE_LIMIT) {
        cache.clear();
    }
    cache.set(format, pattern);

    return pattern;
}
