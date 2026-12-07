---
title: Helpers
description: API reference for numeral._ in numeral-v2, the helper functions for writing formats (numberToFormat, stringToNumber, literal, scale, toFixed) and the legacy helpers kept for compatibility.
---

# Helpers

`numeral._` holds the functions that [custom formats](/guide/custom-formats) build on.

## numberToFormat()

```ts
numeral._.numberToFormat(value: number | bigint | string | null, pattern: string, rounding?: Rounding | null): string
```

Formats a value with a plain number pattern: thousands, decimals, signs, parentheses, abbreviations and text. It does not dispatch to formats, so `$`, `%` and the like are printed as text. `value` may be an exact decimal string such as `'1234.5'`.

```js
numeral._.numberToFormat(1234.567, '0,0.00') // '1,234.57'
numeral._.numberToFormat('12345678901234567890.5', '0,0.0') // '12,345,678,901,234,567,890.5'
numeral._.numberToFormat(-1500, '(0.0a)') // '(1.5k)'
numeral._.numberToFormat(1234.567, '0.0', 'floor') // '1234.5'
```

## stringToNumber()

```ts
numeral._.stringToNumber(string: string): number | null
```

Reads a formatted number in the current locale: delimiters, signs, parentheses, the currency symbol and abbreviations. It does not dispatch to formats, so it does not scale percentages or bytes.

```js
numeral._.stringToNumber('1,234.5') // 1234.5
numeral._.stringToNumber('($1.5k)') // -1500
numeral._.stringToNumber('abc') // null
```

## literal()

```ts
numeral._.literal(text: string): string
```

Wraps text so that a pattern prints it untouched, whatever characters it contains. A format uses it to put a computed symbol or unit into the pattern. An implicit minus sign is printed in front of it.

```js
numeral._.numberToFormat(-5, '0.00 ' + numeral._.literal('m/s')) // '-5.00 m/s'
numeral._.numberToFormat(-5, numeral._.literal('CHF ') + '0.00') // '-CHF 5.00'
```

## scale()

```ts
numeral._.scale(value: number | bigint | string, places: number): string
```

Multiplies by a power of ten by moving the decimal point, and returns an exact decimal string.

```js
0.07 * 100 // 7.000000000000001
numeral._.scale(0.07, 2) // '7'
numeral._.scale(1234.5, -3) // '1.2345'
Number(numeral._.scale(0.0255, 3)) // 25.5
```

## toFixed()

```ts
numeral._.toFixed(value: number | bigint | string, maxDecimals: number, rounding?: Rounding | null, optionals?: number): string
```

Rounds to a fixed number of decimals, on the decimal digits as written. `optionals` is how many of the decimals may be dropped when they are zero.

```js
(1.005).toFixed(2) // '1.00'
numeral._.toFixed(1.005, 2) // '1.01'
numeral._.toFixed(1.5, 3) // '1.500'
numeral._.toFixed(1.5, 3, null, 2) // '1.5'
numeral._.toFixed(2.5, 0, 'halfEven') // '2'
```

## Legacy helpers

These exist for code written against Numeral.js 2. New code does not need them.

| Helper | Description |
| --- | --- |
| `isNaN(value)` | `true` only for the number `NaN`. |
| `includes(string, search)` | `string.indexOf(search) !== -1` |
| `insert(string, subString, start)` | Inserts `subString` at `start`. |
| `reduce(array, callback, initialValue?)` | `Array.prototype.reduce` |
| `multiplier(x)` | The power of ten that makes `x` an integer: `100` for `1.25`. |
| `correctionFactor(...values)` | The largest `multiplier` among the arguments. |
