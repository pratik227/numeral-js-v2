---
title: Arithmetic
description: Add, subtract, multiply and divide with numeral-v2 without floating point errors, including chaining, cloning, BigInt and null handling.
---

# Arithmetic

A numeral can calculate. The methods change the numeral and return it, so they chain:

```js
numeral(1000).add(10).value() // 1010
numeral(1000).subtract(10).value() // 990
numeral(1000).multiply(10).value() // 10000
numeral(1000).divide(10).value() // 100
numeral(1000).add(500).multiply(2).format('$0,0.00') // '$3,000.00'
```

## No float surprises

Calculations run on decimal digits, so you get the result you would get on paper:

```js
0.1 + 0.2 // 0.30000000000000004
numeral(0.1).add(0.2).value() // 0.3

1.1 * 1.1 // 1.2100000000000002
numeral(1.1).multiply(1.1).value() // 1.21

35 - 34.99 // 0.00999999999999801
numeral(35).subtract(34.99).value() // 0.01

4.35 * 100 // 434.99999999999994
numeral(4.35).multiply(100).value() // 435
```

Addition, subtraction and multiplication are exact. Division is exact when the result terminates and otherwise keeps 40 significant digits, far more than a JavaScript number shows:

```js
numeral(1).divide(3).value() // 0.3333333333333333
numeral(1).divide(3).format('0.00000000000000000000') // '0.33333333333333333333'
numeral(0.3).divide(0.1).value() // 3
```

## What you can calculate with

Numbers, BigInts, formatted strings and other numerals:

```js
numeral(1000).add('1,000').value() // 2000
numeral(1000).add(numeral(50)).value() // 1050
numeral(10n).multiply(5).value() // 50
numeral('9007199254740993').add(1).format('0,0') // '9,007,199,254,740,994'
numeral(2n ** 64n).multiply(2n ** 64n).format('0,0') // '340,282,366,920,938,463,463,374,607,431,768,211,456'
```

`null` and `undefined` count as zero, on either side:

```js
numeral(null).add(5).value() // 5
numeral(5).add(null).value() // 5
```

Dividing by zero gives `Infinity`, as in JavaScript:

```js
numeral(5).divide(0).value() // Infinity
numeral(5).divide(0).format('0,0') // '∞'
```

## Without changing the numeral

`add`, `subtract`, `multiply` and `divide` change the numeral they are called on. That is how Numeral.js always worked, and it is easy to trip over when a numeral is shared:

```js
const price = numeral(100)
const withTax = price.multiply(1.2)

price.value() // 120
```

`plus`, `minus`, `times` and `dividedBy` do the same calculations and return a **new** numeral. The one you call them on stays as it is:

```js
const price = numeral(100)
const withTax = price.times(1.2)

price.value() // 100
withTax.value() // 120
price.plus(5).minus(1).times(2).dividedBy(4).value() // 52
numeral(0.1).plus(0.2).value() // 0.3
```

| Changes the numeral | Returns a new numeral |
| --- | --- |
| `add(value)` | `plus(value)` |
| `subtract(value)` | `minus(value)` |
| `multiply(value)` | `times(value)` |
| `divide(value)` | `dividedBy(value)` |

The new numeral keeps the options of the old one, such as its locale. Prefer these four in new code.

## Difference

`difference()` returns the absolute difference as a number and leaves the numeral alone:

```js
numeral(1000).difference(900.5) // 99.5
numeral(0.3).difference(0.1) // 0.2
```

## Clone before you calculate

The arithmetic methods mutate. Use `clone()` to keep the original:

```js
const subtotal = numeral(100)
const total = subtotal.clone().multiply(1.2)

subtotal.value() // 100
total.value() // 120
```

## set() and value()

```js
const n = numeral(5)
n.set(10).value() // 10
n.add(2.5).value() // 12.5
n.input() // 5
```

`input()` returns what the numeral was created from.
