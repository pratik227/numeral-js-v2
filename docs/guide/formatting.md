---
title: Formatting
description: How numeral-v2 turns a number into text, with patterns for thousands, decimals, signs, abbreviations, currency, percentages, bytes and time, plus default, zero and null formats.
---

# Formatting

`numeral(value).format(pattern)` returns a string. The pattern shows how the number should look, using `0` for digits:

```js
numeral(1234.567).format('0,0.00') // '1,234.57'
```

<llm-exclude>

<ClientOnly><TryIt value="1234.567" format="0,0.00" /></ClientOnly>

</llm-exclude>

## What you can pass to numeral()

```js
numeral(1234.5).value() // 1234.5
numeral('1,234.5').value() // 1234.5
numeral(123456789012345678901234567890n).format('0,0') // '123,456,789,012,345,678,901,234,567,890'
numeral('0.1234567890123456789').format('0.0000000000000000000') // '0.1234567890123456789'
numeral(numeral(5)).value() // 5
numeral().value() // 0
numeral(null).value() // null
numeral(NaN).value() // null
```

A string is [parsed](/guide/parsing). Strings and BigInts keep all their digits, even where a JavaScript number could not hold them.

## The building blocks

| In the pattern | Meaning | Example |
| --- | --- | --- |
| `0` | A digit. Zeros before the decimal point set the minimum number of integer digits. | `'000'` → `005` |
| `,` | Group the integer digits with the locale's thousands delimiter. | `'0,0'` → `1,234` |
| `.` | The decimal point. Zeros after it are the number of decimals. | `'0.00'` → `1.50` |
| `[0]` | Optional decimals: printed only when they are not zero. | `'0.[00]'` → `1.5` |
| `[.]` | Optional decimal part: dropped when every decimal is zero. | `'0[.]00'` → `1` |
| `( )` | Negative numbers in parentheses. | `'(0,0)'` → `(1,234)` |
| `+` / `-` | Always show the sign / where to show the minus. | `'+0'` → `+5` |
| `a` | Abbreviate: k, m, b, t (or the locale's units). | `'0.0a'` → `1.2k` |
| `$` | The currency symbol of the locale. | `'$0,0.00'` → `$1,234.50` |
| `%` | A percentage: the value is multiplied by 100. | `'0%'` → `25%` |
| `b` / `ib` | Bytes, decimal (KB) or binary (KiB). | `'0 b'` → `1 KB` |
| `o` | The ordinal suffix. | `'0o'` → `1st` |
| `e+0` | Exponential notation. | `'0.00e+0'` → `1.23e+3` |
| `0:00:00` | Seconds as a duration. | `'00:00:00'` → `0:01:30` |
| `"text"` | Text printed as it is. | `'0 "items"'` → `5 items` |
| `@` | A significant digit. | `'@@@'` → `1230` |
| `0/0` | A fraction. | `'0 0/0'` → `1 1/2` |
| `si` | A metric prefix. | `'0.0 si"W"'` → `1.5 kW` |
| `hh:mm` | A duration in units you choose. | `'hh:mm'` → `09:30` |
| `words` | The number in words. | `'words'` → `forty-two` |
| `ROMAN` | Roman numerals. | `'ROMAN'` → `XIV` |

Each one has its own page under [Formats](/formats/).

## Thousands and decimals

| Value | Pattern | Result |
| --- | --- | --- |
| `10000` | `'0,0.0000'` | `10,000.0000` |
| `10000.23` | `'0,0'` | `10,000` |
| `1230974` | `'0,0.00'` | `1,230,974.00` |
| `1.5` | `'0.[00]'` | `1.5` |
| `1` | `'0.[00]'` | `1` |
| `1` | `'0[.]00'` | `1` |
| `5` | `'000'` | `005` |
| `0.23` | `'.00'` | `.23` |

## Negative numbers

Without a sign in the pattern, a minus is printed in front of everything:

| Value | Pattern | Result |
| --- | --- | --- |
| `-1234.5` | `'0,0.00'` | `-1,234.50` |
| `-1234.5` | `'$0,0.00'` | `-$1,234.50` |
| `-1234.5` | `'(0,0.00)'` | `(1,234.50)` |
| `-1234.5` | `'$-0,0.00'` | `$-1,234.50` |
| `1234.5` | `'+0,0.00'` | `+1,234.50` |
| `-0.001` | `'0.00'` | `0.00` |

A value that rounds to zero is never printed as `-0.00`.

## Abbreviations

| Value | Pattern | Result |
| --- | --- | --- |
| `1230974` | `'0.0a'` | `1.2m` |
| `1460` | `'0 a'` | `1 k` |
| `999999` | `'0a'` | `1m` |
| `1230974` | `'0.0 ak'` | `1231.0 k` |
| `1230974` | `'$0.00a'` | `$1.23m` |
| `1500000000` | `'0.0a'` | `1.5b` |

`ak`, `am`, `ab` and `at` force a unit. See [Numbers](/formats/numbers#abbreviations).

## Rounding

By default numbers are rounded half away from zero, on their decimal digits. Pass a rounding mode or function as the second argument:

```js
numeral(2.345).format('0.00') // '2.35'
numeral(2.345).format('0.00', 'halfEven') // '2.34'
numeral(2.349).format('0.00', Math.floor) // '2.34'
numeral(2.341).format('0.00', Math.ceil) // '2.35'
```

[Rounding & Precision](/guide/precision) explains every mode.

## The default format

`format()` without a pattern uses `numeral.options.defaultFormat`, which is `'0,0'`:

```js
numeral(1234.56).format() // '1,235'

numeral.defaultFormat('$0,0.00')
numeral(1234.56).format() // '$1,234.56'
```

## Zero and null

Print something else for `0` or for `null`:

```js
numeral.zeroFormat('N/A')
numeral.nullFormat('—')

numeral(0).format('0.0') // 'N/A'
numeral(null).format('0.0') // '—'
numeral('N/A').value() // 0
```

Both also work for one value: `numeral(0, { zeroFormat: 'free' })`. Without a null format, `null` is printed like `0`.

## Special values

```js
numeral(Infinity).format('0,0') // '∞'
numeral(-Infinity).format('$0.00') // '-$∞'
numeral(1e21).format('0,0') // '1,000,000,000,000,000,000,000'
numeral(1e-7).format('0.0000000') // '0.0000001'
```

## Formatting is not mutation

`format()` never changes the numeral. `value()` still returns the full number:

```js
const price = numeral(1234.5678)
price.format('0.0') // '1234.6'
price.value() // 1234.5678
```
