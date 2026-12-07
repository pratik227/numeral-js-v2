---
title: Parsing
description: How numeral-v2 reads formatted strings back into numbers, covering delimiters, currency, percentages, abbreviations, bytes, time, signs, locales, and validation with numeral.validate.
---

# Parsing

Pass a string to `numeral()` and it is read as a number. This is the reverse of [formatting](/guide/formatting), and it follows the locale.

```js
numeral('1,234.56').value() // 1234.56
numeral('$1,234.56').value() // 1234.56
numeral('1.5k').value() // 1500
numeral('2.5 m').value() // 2500000
numeral('25%').value() // 0.25
numeral('(1,000)').value() // -1000
numeral('5 MB').value() // 5000000
numeral('1:30:00').value() // 5400
numeral('1.23e+5').value() // 123000
numeral('23rd').value() // 23
```

When a string is not a number, the value is `null`:

```js
numeral('abc').value() // null
numeral('123what456').value() // null
numeral('2020-01-01').value() // null
numeral('').value() // null
```

## Signs

A minus sign or a pair of parentheses makes the number negative. They count in front of and behind the number, not inside it:

```js
numeral('-1,000').value() // -1000
numeral('1,000-').value() // -1000
numeral('($5.50)').value() // -5.5
numeral('$-5.50').value() // -5.5
numeral('−5').value() // -5
```

The last one uses the typographic minus (U+2212). Non-breaking spaces and narrow spaces are also understood.

## Text around the number

Text in front of or behind the number is ignored, so currency codes and units are fine. Text *between* digits makes it not a number.

```js
numeral('USD 100').value() // 100
numeral('100 GBP').value() // 100
numeral('about 5').value() // 5
numeral('12 apples').value() // 12
```

Only a byte suffix directly behind the number (`5 MB`, `7.3GiB`) is read as bytes. `GBP`, `USD` and `BRL` are not.

## Locales

The delimiters of the current locale decide how a string is read:

```js
import 'numeral-v2/locales/de'

numeral('1.234,56', { locale: 'de' }).value() // 1234.56
numeral('1.234', { locale: 'de' }).value() // 1234
numeral('1.234').value() // 1.234
```

A few rules make this forgiving without guessing wrong:

- When a string contains both `.` and `,`, the last one is the decimal mark, in any locale: `'1.234,56'` and `'1,234.56'` are both 1234.56.
- In a locale with a decimal comma, a single `.` that cannot be a thousands delimiter is a decimal point: `'243.7'` is 243.7 in German, while `'1.234'` is 1234.
- In a locale with a decimal point, commas always group: `'1,00,000'` is 100000.
- Spaces, apostrophes and underscores between digits are accepted as grouping everywhere.

```js
numeral('243.7', { locale: 'de' }).value() // 243.7
numeral('1 234,5', { locale: 'fr' }).value() // 1234.5
numeral("1'234.5", { locale: 'de-ch' }).value() // 1234.5
numeral('12,34,567.89', { locale: 'en-in' }).value() // 1234567.89
numeral('2.5Cr', { locale: 'en-in' }).value() // 25000000
```

Digits of other scripts are read too:

```js
numeral('١٢٣٤').value() // 1234
numeral('१,२३४.५').value() // 1234.5
numeral('۱٬۲۳۴٫۵', { locale: 'fa' }).value() // 1234.5
```

## Abbreviations

Abbreviations are matched to the locale's units, first exactly and then ignoring case:

```js
numeral('1.5k').value() // 1500
numeral('1.5K').value() // 1500
numeral('2M').value() // 2000000
numeral('3 b').value() // 3000000000
```

## Percentages

A string with `%` is divided by 100, exactly:

```js
numeral('7%').value() // 0.07
numeral('33.63%').value() // 0.3363
numeral('25%', { scalePercentBy100: false }).value() // 25
```

## Fractions

A string that is a fraction, with or without a whole part, is read as one:

```js
numeral('3/4').value() // 0.75
numeral('1 1/2').value() // 1.5
numeral('-2 1/4').value() // -2.25
numeral('3/4 cup').value() // null
```

## Precision

A parsed string keeps all its digits for formatting and arithmetic, even when `value()` (a JavaScript number) cannot:

```js
const big = numeral('9007199254740993.25')
big.value() // 9007199254740994
big.format('0,0.00') // '9,007,199,254,740,993.25'
big.add(1).format('0,0.00') // '9,007,199,254,740,994.25'
```

## Validate without parsing

`numeral.validate(string, locale?)` answers whether a string is a number as the locale writes it. It is stricter than `numeral()`: it does not ignore surrounding text and does not accept the other locale's delimiters.

```js
numeral.validate('1,234.50') // true
numeral.validate('$1,234.50') // true
numeral.validate('1.5k') // true
numeral.validate('25%') // true
numeral.validate('12 apples') // false
numeral.validate('1.234,50') // false
numeral.validate('1.234,50', 'de') // true
```

Use it for form validation, and `numeral(input).value() === null` when you only need to know whether a number could be read.

## Parsing your own formats

A [custom format](/guide/custom-formats) can define `unformat` to read strings that only it understands.
