---
title: Rounding & Precision
description: How numeral-v2 rounds, with every rounding mode (halfExpand, halfEven, floor, ceil, trunc and more), custom rounding functions, exact decimals, very large and very small numbers, and BigInt support.
---

# Rounding & Precision

## Decimals, not floats

JavaScript stores `1.005` as `1.00499999999999989…`, which is why `(1.005).toFixed(2)` is `'1.00'`. numeral-v2 works on the decimal digits of the number as you wrote it:

```js
(1.005).toFixed(2) // '1.00'
numeral(1.005).format('0.00') // '1.01'
numeral(0.615).format('0.00') // '0.62'
numeral(8.345).format('0.00') // '8.35'
numeral(1.45).format('0.0') // '1.5'
```

The same holds for percentages, which are scaled by moving the decimal point rather than multiplying:

```js
0.07 * 100 // 7.000000000000001
numeral(0.07).format('0%') // '7%'
numeral(0.3363).format('0.00%') // '33.63%'
numeral(0.3363).format('0.00%', Math.floor) // '33.63%'
```

## Rounding modes

The default is `halfExpand`: ties round away from zero, which is what most people call rounding. Pass another mode as the second argument of `format()`. The names are those of [`Intl.NumberFormat`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#roundingmode).

| Mode | Rule | 2.5 | -2.5 | 2.1 | -2.1 | 2.9 |
| --- | --- | --- | --- | --- | --- | --- |
| `halfExpand` (default) | ties away from zero | 3 | -3 | 2 | -2 | 3 |
| `halfEven` | ties to the even digit (banker's rounding) | 2 | -2 | 2 | -2 | 3 |
| `halfTrunc` | ties toward zero | 2 | -2 | 2 | -2 | 3 |
| `halfCeil` | ties toward +∞ | 3 | -2 | 2 | -2 | 3 |
| `halfFloor` | ties toward -∞ | 2 | -3 | 2 | -2 | 3 |
| `ceil` | always toward +∞ | 3 | -2 | 3 | -2 | 3 |
| `floor` | always toward -∞ | 2 | -3 | 2 | -3 | 2 |
| `expand` | always away from zero | 3 | -3 | 3 | -3 | 3 |
| `trunc` | always toward zero | 2 | -2 | 2 | -2 | 2 |

```js
numeral(2.5).format('0', 'halfEven') // '2'
numeral(3.5).format('0', 'halfEven') // '4'
numeral(-2.5).format('0', 'halfCeil') // '-2'
numeral(2.999).format('0.00', 'trunc') // '2.99'
numeral(2.001).format('0.00', 'ceil') // '2.01'
```

### Rounding functions

As in Numeral.js, you can pass a function. `Math.floor`, `Math.ceil`, `Math.round` and `Math.trunc` are recognized and run on the exact digits:

```js
numeral(1.15).format('0.0', Math.floor) // '1.1'
numeral(4.35).format('0.0', Math.ceil) // '4.4'
numeral(-0.433).format('0.0', Math.floor) // '-0.5'
numeral(-0.433).format('0.0', Math.ceil) // '-0.4'
```

`Math.round` rounds ties toward +∞ (`halfCeil`), so `-2.5` becomes `-2`. Use the default or `'halfExpand'` for symmetric rounding.

Your own function receives the number scaled so that the digit to round to is the last integer digit, and returns an integer:

```js
// round the last digit to a multiple of 5
const toFive = (value) => Math.round(value / 5) * 5

numeral(1.23).format('0.00', toFive) // '1.25'
numeral(1.28).format('0.00', toFive) // '1.30'
```

### A default for everything

```js
numeral.options.rounding = 'halfEven'
numeral(0.125).format('0.00') // '0.12'

// or for one number
numeral.reset()
numeral(0.125, { rounding: 'halfEven' }).format('0.00') // '0.12'
```

An unknown mode name throws a `RangeError`.

## Very small and very large numbers

Numbers that JavaScript prints in exponent notation are formatted digit for digit:

```js
String(1e-7) // '1e-7'
numeral(1e-7).format('0.0000000') // '0.0000001'
numeral(1e-7).format('0.00') // '0.00'
numeral(1e21).format('0,0') // '1,000,000,000,000,000,000,000'
numeral(1.5e25).format('0,0.0a') // '15,000,000,000,000.0t'
numeral(Number.MAX_SAFE_INTEGER).format('0,0') // '9,007,199,254,740,991'
```

## More digits than a number can hold

A JavaScript number has about 17 significant digits. To format more, pass a string or a BigInt:

```js
numeral(9007199254740993).format('0,0') // '9,007,199,254,740,992'
numeral('9007199254740993').format('0,0') // '9,007,199,254,740,993'
numeral(9007199254740993n).format('0,0') // '9,007,199,254,740,993'
numeral('123456789012345678901234567890.123456789').format('0,0.000000000') // '123,456,789,012,345,678,901,234,567,890.123456789'
```

The first line shows the limit of the number literal itself: the digits are lost before numeral sees them.

`value()` always returns a JavaScript number, so it is rounded to what a number can hold. Formatting and [arithmetic](/guide/arithmetic) use the exact digits.

## Rounding and abbreviations

Rounding happens after the number is scaled to its unit, and the unit is checked again afterwards:

```js
numeral(999999).format('0a') // '1m'
numeral(999499).format('0a') // '999k'
numeral(999950).format('0.0a') // '1.0m'
numeral(999949).format('0.0a') // '999.9k'
```

## toFixed

`numeral._.toFixed(value, decimals, rounding?)` is a `toFixed` that rounds decimals as written:

```js
numeral._.toFixed(1.005, 2) // '1.01'
numeral._.toFixed(1.005, 2, 'floor') // '1.00'
```
