---
title: Custom Formats
description: Register your own formats in numeral-v2 with numeral.register('format'), covering matching patterns, formatting with numberToFormat and literal, parsing with unformat, and examples for units, per mille, phone numbers and Roman numerals.
---

# Custom Formats

A format is a plugin that takes over when a pattern (or a string to parse) matches its regular expression. The built-in currency, percentage, bytes and time formats are written the same way.

```js
numeral.register('format', name, {
  regexps: {
    format: /…/,   // patterns this format handles
    unformat: /…/, // strings this format can read (optional)
  },
  format(value, pattern, rounding, context) {
    return '…'
  },
  unformat(string) {
    return 0
  },
})
```

Formats you register are tried **before** the built-in ones, so you can also refine or replace a built-in format. Registering a name again replaces it.

## A unit

Most formats change the value or the pattern a little and hand over to `numeral._.numberToFormat`, which does the number formatting:

```js
numeral.register('format', 'speed', {
  regexps: { format: /km\/h/, unformat: /km\/h/ },
  format(value, pattern, rounding) {
    // literal() makes sure "km/h" is printed as text, wherever it stands
    return numeral._.numberToFormat(value, pattern.replace('km/h', numeral._.literal('km/h')), rounding)
  },
  unformat(string) {
    return numeral._.stringToNumber(string.replace('km/h', ''))
  },
})

numeral(1234.56).format('0,0.0 km/h') // '1,234.6 km/h'
numeral(-88).format('0 km/h') // '-88 km/h'
numeral('1,234.5 km/h').value() // 1234.5
```

For a fixed unit like this, a quoted pattern (`'0,0.0 "km/h"'`) does the same without a format. A format is worth it when the pattern should stay short, when the value has to be scaled, or when you want to parse the result.

## A unit with a scale

Per mille multiplies by 1000. `numeral._.scale` moves the decimal point exactly, without float errors:

```js
numeral.register('format', 'permille', {
  regexps: { format: /‰/, unformat: /‰/ },
  format(value, pattern, rounding, context) {
    return numeral._.numberToFormat(numeral._.scale(context.exact ?? value, 3), pattern, rounding)
  },
  unformat(string) {
    const number = numeral._.stringToNumber(string.replace('‰', ''))
    return number === null ? null : Number(numeral._.scale(number, -3))
  },
})

numeral(0.0255).format('0.0‰') // '25.5‰'
numeral(0.0255).format('0.0 ‰') // '25.5 ‰'
numeral('25.5‰').value() // 0.0255
```

`‰` is not a pattern character, so it is printed where it stands and needs no `literal()`.

## The arguments

| Argument | What it is |
| --- | --- |
| `value` | The numeral's value: a number, or `null`. |
| `pattern` | The pattern, with quoted text already set aside. |
| `rounding` | The rounding function in effect. Pass it on to `numberToFormat`. |
| `context.exact` | The value as a decimal string when a number cannot hold all its digits (a big string or BigInt input), otherwise `undefined`. `numberToFormat` and `scale` accept it in place of the number. |

`format` must return a string. `unformat` returns a number, or `null` when the string is not one.

Inside a format, `numeral.localeData()` and `numeral.options` reflect the numeral being formatted, including its per-number options.

## Helpers

| Helper | Use |
| --- | --- |
| `numeral._.numberToFormat(value, pattern, rounding)` | Format with a plain number pattern (thousands, decimals, signs, abbreviations, text). |
| `numeral._.stringToNumber(string)` | Read a number in the current locale. |
| `numeral._.literal(text)` | Wrap text so that the pattern prints it untouched. The minus sign is placed in front of it, as with a currency symbol. |
| `numeral._.scale(value, places)` | `value × 10^places` as an exact decimal string. |
| `numeral._.toFixed(value, decimals, rounding)` | Round to a fixed number of decimals, as written. |

See [Helpers](/api/helpers).

## A format that does not print a number

`format` can return anything. A phone number mask:

```js
numeral.register('format', 'phone', {
  regexps: { format: /^\(000\) 000-0000$/ },
  format(value) {
    const digits = String(value).padStart(10, '0')
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  },
})

numeral(5551234567).format('(000) 000-0000') // '(555) 123-4567'
```

Roman numerals:

```js
numeral.register('format', 'roman', {
  regexps: { format: /^roman$/ },
  format(value) {
    const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
    let rest = Math.round(Math.abs(value))
    let out = ''
    for (const [size, letters] of table) {
      while (rest >= size) {
        out += letters
        rest -= size
      }
    }
    return out
  },
})

numeral(2026).format('roman') // 'MMXXVI'
```

## Replacing a built-in format

Because your formats are asked first, a format whose expression matches a built-in pattern takes it over. This one prints percentages with a narrow space before the sign:

```js
numeral.register('format', 'spaced-percent', {
  regexps: { format: /%/ },
  format(value, pattern, rounding, context) {
    const scaled = numeral._.scale(context.exact ?? value, 2)
    return numeral._.numberToFormat(scaled, pattern.replace('%', numeral._.literal('\u202f%')), rounding)
  },
})

numeral(0.256).format('0.0%') // '25.6\u202f%'
```

To remove a format, delete it: `delete numeral.formats['spaced-percent']`.

## Order

Among your own formats, the one registered first is asked first. Make each expression specific enough not to claim patterns meant for another.
