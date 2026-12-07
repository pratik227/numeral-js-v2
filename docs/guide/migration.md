---
title: Migration
description: Upgrade to numeral-v2 1.0 from Numeral.js 2.0.6 or from numeral-v2 0.0.x, with new imports, behaviour changes, locale data changes and removed files.
---

# Migration

numeral-v2 1.0 keeps the Numeral.js API. Most projects only change the import. This page lists everything that behaves differently, so you can check what affects you.

## From Numeral.js (`numeral` 2.0.6)

### 1. Replace the package

```bash
npm uninstall numeral @types/numeral
npm install numeral-v2
```

```js
// before
import numeral from 'numeral'
import 'numeral/locales/de'

// after
import numeral from 'numeral-v2'
import 'numeral-v2/locales/de'
```

Types are included, so `@types/numeral` can go. The type names are the same.

| Before | After |
| --- | --- |
| `numeral/numeral.js` | `numeral-v2` |
| `numeral/locales.js`, `numeral/locales` | `numeral-v2/locales` |
| `numeral/locales/de` | `numeral-v2/locales/de` |
| `numeral/min/numeral.min.js` | `numeral-v2/dist/numeral.min.js` |
| `numeral/min/locales.min.js` | `numeral-v2/dist/locales.min.js` |
| `numeral/min/locales/de.min.js` | `numeral-v2/dist/locales/de.min.js` |

The old `min/…` paths are still mapped for bundlers and Node.js. Bower and Component are no longer supported.

### 2. Check the requirements

numeral-v2 needs `BigInt` (ES2020): Node.js 12 or later and browsers released since 2020. Internet Explorer is not supported.

### 3. Review the behaviour changes

Almost all of these are bug fixes. They are listed because a test that pinned the old output will notice.

**Formatting**

| What | Numeral.js 2.0.6 | numeral-v2 |
| --- | --- | --- |
| Ties of negative numbers, `numeral(-2.5).format('0')` | `-2` | `-3` (pass `Math.round` or `'halfCeil'` for the old result) |
| Very small numbers, `numeral(1e-7).format('0.00')` | `NaN` | `0.00` |
| Very large numbers, `numeral(1e21).format('0,0')` | `NaN` | `1,000,000,000,000,000,000,000` |
| Rounding into the next unit, `numeral(999.5).format('0a')` | `1000` | `1k` |
| Small negative amounts, `numeral(-0.001).format('$0.00')` | `0$.00` | `$0.00` |
| Explicit plus with currency, `numeral(-5).format('+$0,0')` | `-5$` | `-$5` |
| Float noise, `numeral(0.3363).format('0.00%', Math.floor)` | `33.62%` | `33.63%` |
| Float noise, `numeral(0.145).format('0%')` | `14%` | `15%` |
| Exponent carry, `numeral(999999).format('0.00e+0')` | `10.00e+5` | `1.00e+6` |
| Negative bytes, `numeral(-1024).format('0 ib')` | `-1024 ` (no unit) | `-1 KiB` |
| Time, `numeral(59.6).format('00:00:00')` | `0:00:60` | `0:01:00` |
| Negative time, `numeral(-5).format('00:00:00')` | `-1:59:55` | `-0:00:05` |
| Ordinal of a decimal, `numeral(1.6).format('0o')` | `2th` | `2nd` |
| Forced unit on a small number, `numeral(5).format('0ab')` | `NaNb` | `0b` |
| Unused abbreviation, `numeral(5).format('0 a')` | `5 ` (trailing space) | `5` |
| `Infinity` | `NaN` | `∞` |
| `a` inside a word, `numeral(1500).format('0 apples')` | `2 k` (the text is lost) | `1500 apples` |

**Parsing**

| What | Numeral.js 2.0.6 | numeral-v2 |
| --- | --- | --- |
| Text between digits, `numeral('123what456')` | `123456` | `null` |
| Dates and the like, `numeral('2020-01-01')` | `20200101` | `null` |
| Currency codes, `numeral('100 GBP')` | `100000000000` (read as gigabytes) | `100` |
| Decimal point in a comma locale, `'243.7'` in `de` | `2437` | `243.7` |
| The other locale's delimiters, `numeral('1.234,56')` in `en` | `1.23456` | `1234.56` |
| Percent precision, `numeral('33.63%').value()` | `0.33630000000000004` | `0.3363` |
| Exponents, `numeral('1E3')` and `numeral('1e3')` | `13` | `1000` |
| Abbreviation case, `numeral('2M')` | `2` | `2000000` |

**Locales**

- `numeral.locale('xx')` with an unregistered key is now ignored. Before, it was stored and every later `format()` threw. Regional codes fall back: `de-AT` uses `de`.
- Registering a locale or format twice replaces it. Before, it threw.
- A locale definition may be partial.
- Locale data was corrected: `de` uses `.` for thousands, `de-ch` uses `'` and a decimal point, `nl-be` uses `.` for thousands, and `bg` uses `€`.
- `ja` and `chs` now abbreviate in myriads (万, 億 / 亿, 兆): `1230974` is `123.1万`, not `1.2百万`. `chs` is also available as `zh-cn`.

**Other**

- `numeral.validate()` no longer logs a warning for an unknown culture. It now accepts negative numbers, parentheses, a trailing currency symbol, percentages and ordinals, which it used to reject.
- `numeral(null).add(5)` is `5`. Before, arithmetic with `null` threw a `TypeError`.
- Arithmetic accepts formatted strings: `numeral(1000).add('1,000').value()` is `2000`, not `NaN`.
- Custom formats are tried before the built-in ones.

### 4. Enjoy what is new

Per-number options, rounding modes, quoted text, BigInt, Indian numbering and 14 new locales. See the [Introduction](/guide/introduction#what-is-different-from-numeral-js).

## From numeral-v2 0.0.x

1.0 is a rewrite, and stays compatible with locales written for 0.0.x.

- **Indian locale.** The `in` key still works. The same locale is now also registered as `en-in`, the conventional code. Import it from `numeral-v2/locales/en-in`.
- **Legacy locale fields.** `million`, `billion`, `trillion` (unit sizes), `regex` (grouping) and `abbreviations_detail` (exponents for parsing) are still honoured. New locales should use [`scale` and `grouping`](/locales/custom) instead:

  ```js
  // 0.0.x
  numeral.register('locale', 'in', {
    million: 100000,
    trillion: 10000000,
    regex: /(\d)(?=(\d\d)+\d$)/g,
    abbreviations: { thousand: 'k', million: 'L', billion: 'a', trillion: 'Cr' },
    abbreviations_detail: { thousand: 3, million: 5, billion: 25, trillion: 7 },
    // …
  })

  // 1.0
  numeral.register('locale', 'en-in', {
    grouping: [3, 2],
    abbreviations: { thousand: 'k', lakh: 'L', crore: 'Cr' },
    scale: { lakh: 5, crore: 7 },
    // …
  })
  ```

- **Locale data.** `hr` now uses `€`, `ro` uses `lei`, `sr` uses `RSD` and `bs` uses `KM`, and their abbreviations follow CLDR with a space before the unit.
- **Files.** The package now ships `dist/` (ES module, CommonJS and browser builds) instead of root-level `numeral.js`, `locales.js` and `min/`. Imports by package name keep working. See the table above for direct file paths.
- **Repository.** The project lives at [github.com/pratik227/Numeral-js-v2](https://github.com/pratik227/Numeral-js-v2).
- Everything in the section above applies too, since 0.0.x shared the Numeral.js 2.0.6 engine.

## Keeping old output

If you depend on an old result, these restore it:

```js
// Math.round semantics for negative ties
numeral(-2.5).format('0', Math.round) // '-2'

// the previous German thousands delimiter
numeral.localeData('de').delimiters.thousands = ' '
numeral(1234567.5, { locale: 'de' }).format('0,0.00') // '1 234 567,50'
```
