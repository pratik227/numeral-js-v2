---
title: numeral-v2 or Intl?
description: An honest comparison of numeral-v2 and the built-in Intl.NumberFormat, with what each one can and cannot do, when Intl alone is enough, and how to use both together.
---

# numeral-v2 or Intl?

JavaScript formats numbers on its own. `Intl.NumberFormat` is in every browser and in Node, costs nothing to load and knows several hundred locales. Before you add a library, check whether it already does what you need.

```js
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(1234.5) // '$1,234.50'
new Intl.NumberFormat('de-DE').format(1234567.891) // '1.234.567,891'
new Intl.NumberFormat('en', { notation: 'compact' }).format(1234567) // '1.2M'
new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 }).format(0.256) // '25.6%'
```

## What each one does

| You need | `Intl.NumberFormat` | numeral-v2 |
| --- | --- | --- |
| Numbers, currency, percent and compact notation in the user's locale | yes | yes |
| Every locale, without loading data | yes | 48 bundled, others [from Intl](/locales/intl) |
| A format that is a string: from a config file, a database, a spreadsheet, a user | no, it takes an options object | yes: `'$0,0.00'` |
| Reading formatted text back into a number | no | [yes](/guide/parsing) |
| Arithmetic without float errors | no | [yes](/guide/arithmetic) |
| Byte sizes that pick their unit, durations, fractions, ordinals, words, Roman numerals | no | [yes](/formats/) |
| Text and signs exactly where you put them | partly, through `formatToParts` | yes |
| The same output on every browser, server and test machine | no, it follows the runtime's data | yes |
| No bytes added to the bundle | yes | 10 to 14 kB |

Two of these in code:

```js
0.1 + 0.2 // 0.30000000000000004
numeral(0.1).plus(0.2).value() // 0.3

numeral('$1,234.50').value() // 1234.5
```

## Intl is enough when

- you show numbers, money or percentages in the locale of the user, and
- the format is decided in your code, not stored as text, and
- you never have to read a formatted number back.

That covers a lot of applications. Use `Intl` there, and you have nothing to keep up to date.

## Use numeral-v2 when

- formats are data: a column setting, a report template, a CMS field, a pattern a user types,
- you parse what people type or paste: `'$1,234.50'`, `'1.5k'`, `'25%'`, `'1 1/2'`,
- results have to be exact and repeatable: prices, invoices, snapshot tests, server and client rendering the same text,
- you need what `Intl` does not have: bytes, durations, fractions, Indian words for a cheque, a number with 30 digits,
- you are replacing Numeral.js and want to keep your patterns.

## Both together

The two work well together. Let `Intl` supply the locale and numeral-v2 the pattern, the parsing and the arithmetic:

```js
numeral.register('locale', 'pt-ao', numeral.localeFromIntl('pt-AO', { currency: 'AOA' }))

numeral(1234567.891, { locale: 'pt-ao' }).format('0,0.00 $') // '1\u00a0234\u00a0567,89 Kz'
numeral('1 234,5', { locale: 'pt-ao' }).value() // 1234.5
```

See [Locales from Intl](/locales/intl).
