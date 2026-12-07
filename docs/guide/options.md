---
title: Options
description: Global and per-number options in numeral-v2, including locale, default, zero and null formats, percentage scaling, rounding, currency symbol, non-breaking spaces, the negative style and whole bytes. How to reset them.
---

# Options

Options can be set for everything through `numeral.options` (or the functions below), or for one number as the second argument of `numeral()`.

```js
// for everything
numeral.options.rounding = 'halfEven'
numeral.locale('de')

// for one number
numeral(1234.5, { locale: 'fr', currencySymbol: 'CHF' }).format('0,0.00 $') // '1 234,50 CHF'
```

| Option | Default | Per number | Global setter |
| --- | --- | --- | --- |
| [`locale`](#locale) | `'en'` | `{ locale }` or `.locale(key)` | `numeral.locale(key)` |
| [`defaultFormat`](#defaultformat) | `'0,0'` | `{ defaultFormat }` | `numeral.defaultFormat(pattern)` |
| [`zeroFormat`](#zeroformat-and-nullformat) | `null` | `{ zeroFormat }` | `numeral.zeroFormat(text)` |
| [`nullFormat`](#zeroformat-and-nullformat) | `null` | `{ nullFormat }` | `numeral.nullFormat(text)` |
| [`scalePercentBy100`](#scalepercentby100) | `true` | `{ scalePercentBy100 }` | `numeral.options.scalePercentBy100` |
| [`rounding`](#rounding) | `null` (`halfExpand`) | `{ rounding }` or `format(pattern, rounding)` | `numeral.options.rounding` |
| [`currencySymbol`](#currencysymbol) | `null` (the locale's) | `{ currencySymbol }` | `numeral.options.currencySymbol` |
| [`nonBreakingSpace`](#nonbreakingspace) | `false` | `{ nonBreakingSpace }` | `numeral.options.nonBreakingSpace` |
| [`negative`](#negative) | `null` (the locale's, `'-n'`) | `{ negative }` | `numeral.options.negative` |
| [`wholeBytes`](#wholebytes) | `false` | `{ wholeBytes }` | `numeral.options.wholeBytes` |

Options given to a numeral stay with it and with its clones, and apply to parsing its input as well as to formatting.

## locale

The locale to format and parse with. See [Using Locales](/locales/).

```js
numeral(1234.5, { locale: 'de' }).format('0,0.00') // '1.234,50'
numeral('1.234,5', { locale: 'de' }).value() // 1234.5
numeral(1234.5).locale('fr').format('0,0.00') // '1 234,50'
```

In `numeral.options` the option is called `currentLocale`. Set it with `numeral.locale(key)`, which resolves fallbacks.

## defaultFormat

The pattern used by `format()` without an argument.

```js
numeral(1234.56).format() // '1,235'
numeral.defaultFormat('0.0a')
numeral(1234.56).format() // '1.2k'
```

## zeroFormat and nullFormat

Text to print instead of formatting `0` or `null`. Reading that text back gives `0` or `null`.

```js
numeral.zeroFormat('free')
numeral.nullFormat('n/a')

numeral(0).format('$0.00') // 'free'
numeral(null).format('$0.00') // 'n/a'
numeral('free').value() // 0

// back to normal
numeral.zeroFormat(null)
numeral(0).format('$0.00') // '$0.00'
```

## scalePercentBy100

Whether `%` multiplies by 100. Turn it off when your values are already percentages.

```js
numeral(0.25).format('0%') // '25%'
numeral(25, { scalePercentBy100: false }).format('0%') // '25%'
```

## rounding

The default rounding: a [mode name](/guide/precision#rounding-modes) or a function. The second argument of `format()` wins over it.

```js
numeral(2.5).format('0') // '3'
numeral(2.5, { rounding: 'halfEven' }).format('0') // '2'
numeral(2.5, { rounding: 'halfEven' }).format('0', 'ceil') // '3'
```

## currencySymbol

Replaces the locale's currency symbol wherever a pattern has `$`.

```js
numeral(1234.5, { currencySymbol: '£' }).format('$0,0.00') // '£1,234.50'
numeral(1234.5, { locale: 'de', currencySymbol: 'US$' }).format('0,0.00 $') // '1.234,50 US$'
```

## nonBreakingSpace

Prints every space in the result as a non-breaking space (U+00A0), so that a browser never wraps a number between its digit groups or before its unit.

```js
const text = numeral(1234567.5, { locale: 'fr', nonBreakingSpace: true }).format('0,0.00 $')

text // '1\u00a0234\u00a0567,50\u00a0€'
text.includes('\u00a0') // true
```

Strings with non-breaking or narrow spaces are always [parsed](/guide/parsing) correctly, whatever this option says.

## negative

How a negative number is written when the pattern has no sign of its own: a template around the letter `n`. `'-n'` is the default, `'(n)'` is the accounting style and `'n-'` puts the minus behind.

```js
numeral(-1234.5, { negative: '(n)' }).format('$0,0.00') // '($1,234.50)'
numeral(-1234.5, { negative: 'n-' }).format('0,0.00') // '1,234.50-'
numeral(-1234.5, { negative: '(n)' }).format('+0,0.00') // '-1,234.50'
```

The last pattern has a sign of its own, which wins. A [locale](/locales/custom#negative-numbers) can set the style as well; the option overrides it.

## wholeBytes

Prints a plain count of [bytes](/formats/bytes#whole-bytes) without decimals, while KB and larger keep the decimals of the pattern.

```js
numeral(512, { wholeBytes: true }).format('0.0 b') // '512 B'
numeral(1536, { wholeBytes: true }).format('0.0 b') // '1.5 KB'
```

## Reset

`numeral.reset()` restores every option, including the locale, to its default:

```js
numeral.locale('fr')
numeral.zeroFormat('zero')
numeral.reset()

numeral.locale() // 'en'
numeral(0).format('0.0') // '0.0'
```

It does not unregister locales or formats.

## Server-side rendering

Global options are shared by every request in a server process. On a server, prefer per-number options (`numeral(value, { locale })`) over `numeral.locale()`, so that one request cannot change the locale of another.
