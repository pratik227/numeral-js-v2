---
title: Instance Methods
description: API reference for numeral instances in numeral-v2, covering format, value, input, set, locale, add, subtract, multiply, divide, plus, minus, times, dividedBy, difference and clone.
---

# Instance Methods

A numeral is what `numeral()` returns.

| Method | Returns | Description |
| --- | --- | --- |
| [`format(pattern?, rounding?)`](#format) | `string` | Format the value. |
| [`value()`](#value) | `number \| null` | The numeric value. |
| [`input()`](#input) | `any` | What the numeral was created from. |
| [`set(value)`](#set) | `this` | Replace the value. |
| [`locale(key?)`](#locale) | `string` or `this` | Get or set the locale of this numeral. |
| [`add(value)`](#arithmetic) | `this` | Add. |
| [`subtract(value)`](#arithmetic) | `this` | Subtract. |
| [`multiply(value)`](#arithmetic) | `this` | Multiply. |
| [`divide(value)`](#arithmetic) | `this` | Divide. |
| [`plus(value)`](#plus-minus-times-dividedby) | `Numeral` | Add, into a new numeral. |
| [`minus(value)`](#plus-minus-times-dividedby) | `Numeral` | Subtract, into a new numeral. |
| [`times(value)`](#plus-minus-times-dividedby) | `Numeral` | Multiply, into a new numeral. |
| [`dividedBy(value)`](#plus-minus-times-dividedby) | `Numeral` | Divide, into a new numeral. |
| [`difference(value)`](#difference) | `number` | The absolute difference. |
| [`clone()`](#clone) | `Numeral` | An independent copy. |

## format()

```ts
format(pattern?: string, rounding?: RoundingMode | RoundingFunction | null): string
```

Formats the value with a [pattern](/formats/). Without a pattern, `numeral.options.defaultFormat` is used. `rounding` is a [mode name](/guide/precision#rounding-modes) or a function such as `Math.floor`.

```js
numeral(1234.567).format('0,0.00') // '1,234.57'
numeral(1234.567).format() // '1,235'
numeral(1234.567).format('0.0', 'floor') // '1234.5'
numeral(1234.567).format('0.0', Math.ceil) // '1234.6'
```

Throws a `RangeError` for an unknown rounding mode. Does not change the numeral.

## value()

```ts
value(): number | null
```

```js
numeral('1,234.5').value() // 1234.5
numeral('abc').value() // null
```

## input()

```ts
input(): any
```

```js
numeral('1,234.5').input() // '1,234.5'
```

## set()

```ts
set(value: number | bigint | string): this
```

Replaces the value. A string is converted with `Number()`, not parsed as formatted text. To parse, create a new numeral.

```js
numeral(5).set(10).value() // 10
```

## locale()

```ts
locale(): string
locale(key: string | string[]): this
```

Without an argument, returns the locale this numeral formats with. With a key, sets it for this numeral only, resolving [fallbacks](/locales/#fallbacks). An unregistered locale is ignored.

```js
numeral(1234.5).locale() // 'en'
numeral(1234.5).locale('de').locale() // 'de'
numeral(1234.5).locale('de').format('0,0.00') // '1.234,50'
```

## Arithmetic

```ts
add(value: Operand): this
subtract(value: Operand): this
multiply(value: Operand): this
divide(value: Operand): this
```

`Operand` is a number, a BigInt, a formatted string, a numeral, `null` or `undefined` (the last two count as zero). The methods change the numeral and return it. Calculations are [exact decimals](/guide/arithmetic).

```js
numeral(0.1).add(0.2).value() // 0.3
numeral(10).subtract('2.5').multiply(4).divide(numeral(3)).value() // 10
```

## plus(), minus(), times(), dividedBy()

```ts
plus(value: Operand): Numeral
minus(value: Operand): Numeral
times(value: Operand): Numeral
dividedBy(value: Operand): Numeral
```

The same exact arithmetic as `add`, `subtract`, `multiply` and `divide`, returning a new numeral instead of changing this one. See [Arithmetic](/guide/arithmetic#without-changing-the-numeral).

```js
const n = numeral(10)

n.plus(5).value() // 15
n.times(3).value() // 30
n.value() // 10
```

## difference()

```ts
difference(value: Operand): number
```

```js
numeral(10).difference(12.5) // 2.5
```

## clone()

```ts
clone(): Numeral
```

Copies the value, its exact digits and its options.

```js
const a = numeral(10, { locale: 'de' })
const b = a.clone().add(0.5)

a.value() // 10
b.format('0.0') // '10,5'
```
