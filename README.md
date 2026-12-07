# numeral-v2

Format, parse and calculate with numbers in JavaScript. A maintained, dependency-free rewrite of [Numeral.js](https://github.com/adamwdraper/Numeral-js) with the same API.

[![npm](https://img.shields.io/npm/v/numeral-v2.svg?label=numeral-v2)](https://www.npmjs.com/package/numeral-v2)
[![downloads](https://img.shields.io/npm/dt/numeral-v2.svg)](https://www.npmjs.com/package/numeral-v2)
[![CI](https://github.com/pratik227/Numeral-js-v2/actions/workflows/ci.yml/badge.svg)](https://github.com/pratik227/Numeral-js-v2/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/numeral-v2.svg)](./LICENSE)

**[Documentation](https://numeraljs.netlify.app)** · [Playground](https://numeraljs.netlify.app/playground) · [Migration from Numeral.js](https://numeraljs.netlify.app/guide/migration) · [Changelog](./CHANGELOG.md)

```js
import numeral from 'numeral-v2'

numeral(1234567.891).format('0,0.00')   // '1,234,567.89'
numeral(1234567.891).format('$0.0a')    // '$1.2m'
numeral(0.256).format('0.0%')           // '25.6%'
numeral(5368709120).format('0.0 ib')    // '5.0 GiB'
numeral('$1.5k').value()                // 1500
numeral(0.1).add(0.2).value()           // 0.3
```

## Why

- **Patterns you can read**: `'$0,0.00'`, `'0.0a'`, `'0%'`, `'0 b'`, `'00:00:00'`, with any text around the number.
- **Exact decimals**: `1.005` rounds to `1.01`, `0.1 + 0.2` is `0.3`, `1e-7` and `1e21` format correctly, BigInts and long strings keep every digit.
- **48 locales** with fallbacks (`de-AT` uses `de`), per number or global.
- **Indian numbering**: `12,34,567` grouping with lakh and crore.
- **Parses what it prints**: `'$1,234.50'`, `'1.5k'`, `'25%'`, `'(1.234,5 €)'`, `'1 1/2'`.
- **More than digits**: significant digits, fractions, SI prefixes, durations, numbers in words, Roman numerals.
- **Modern packaging**: ES modules, CommonJS and a script-tag build, tree-shakeable locales and formats, TypeScript types included.
- **Over 100 issues** reported against Numeral.js fixed.

## Install

```bash
npm install numeral-v2
```

```js
import numeral from 'numeral-v2'            // ES modules
const numeral = require('numeral-v2')       // CommonJS
```

```html
<script src="https://unpkg.com/numeral-v2/dist/numeral.min.js"></script>
```

## Formats

| Value | Pattern | Result |
| --- | --- | --- |
| `1234567.891` | `'0,0'` | `1,234,568` |
| `1234567.891` | `'0,0.00'` | `1,234,567.89` |
| `1234.5` | `'0.[00]'` | `1234.5` |
| `1234567.891` | `'0.0a'` | `1.2m` |
| `1234567.891` | `'$0,0.00'` | `$1,234,567.89` |
| `-1234567.891` | `'($0,0)'` | `($1,234,568)` |
| `0.2567` | `'0.00%'` | `25.67%` |
| `1234567` | `'0.0 b'` | `1.2 MB` |
| `1234567` | `'0.00 ib'` | `1.18 MiB` |
| `21` | `'0o'` | `21st` |
| `3725` | `'00:00:00'` | `1:02:05` |
| `1234567.891` | `'0.00e+0'` | `1.23e+6` |
| `1234567.891` | `'0,0 "units"'` | `1,234,568 units` |
| `1242050` | `'$@@@a'` | `$1.24m` |
| `1234567` | `'0.0a[K,M,B,T]'` | `1.2M` |
| `863052881920` | `'0.0 b[TB]'` | `0.9 TB` |
| `0.0000022` | `'0.0 si"F"'` | `2.2 µF` |
| `34200` | `'hh:mm'` | `09:30` |
| `2.375` | `'0 0/0'` | `2 3/8` |
| `1234` | `'words'` | `one thousand two hundred thirty-four` |
| `1987` | `'ROMAN'` | `MCMLXXXVII` |

The full [pattern syntax](https://numeraljs.netlify.app/formats/) is in the docs.

## Locales

English is built in. Import the others as you need them, or all at once from `numeral-v2/locales`.

```js
import numeral from 'numeral-v2'
import 'numeral-v2/locales/de'
import 'numeral-v2/locales/en-in'

// for one number
numeral(1234567.891, { locale: 'de' }).format('0,0.00 $')     // '1.234.567,89 €'
numeral(1234567.891, { locale: 'en-in' }).format('$0,0.00')   // '₹12,34,567.89'
numeral(25000000, { locale: 'en-in' }).format('0.0a')         // '2.5Cr'

// or globally
numeral.locale('de')
numeral(1234567.891).format('0,0.00')                         // '1.234.567,89'
```

Numbers in words follow the locale, with lakh and crore in India:

```js
numeral(1234.5).format('$words')                              // 'one thousand two hundred thirty-four dollars and fifty cents'
numeral(123456.5, { locale: 'en-in' }).format('$Words')       // 'One Lakh Twenty-Three Thousand Four Hundred and Fifty-Six Rupees and Fifty Paise'
```

A locale that is not bundled can come from the `Intl` data of the browser or Node:

```js
numeral.register('locale', 'is', numeral.localeFromIntl('is-IS', { currency: 'ISK' }))
numeral(1234567.891, { locale: 'is' }).format('0,0.00 $')     // '1.234.567,89 kr.'
```

Bundled: `bg` `bs` `chs` `cs` `da-dk` `de` `de-ch` `el` `en` `en-au` `en-gb` `en-ie` `en-in` `en-za` `es` `es-es` `et` `fa` `fi` `fr` `fr-ca` `fr-ch` `hi` `hr` `hu` `id` `it` `ja` `ko` `lv` `nl-be` `nl-nl` `no` `pl` `pt-br` `pt-pt` `ro` `ru` `ru-ua` `sk` `sl` `sr` `sv-se` `th` `tr` `uk-ua` `vi` `zh-cn` `zh-tw`. [Write your own](https://numeraljs.netlify.app/locales/custom) in a few lines.

## Rounding and arithmetic

```js
numeral(1.005).format('0.00')              // '1.01'
numeral(2.5).format('0', 'halfEven')       // '2'
numeral(1.999).format('0.00', 'trunc')     // '1.99'
numeral(1.15).format('0.0', Math.floor)    // '1.1'

numeral(19.99).multiply(3).format('$0,0.00')            // '$59.97'
numeral('9007199254740993').add(1).format('0,0')        // '9,007,199,254,740,994'
```

`add`, `subtract`, `multiply` and `divide` change the numeral, as in Numeral.js. `plus`, `minus`, `times` and `dividedBy` return a new one:

```js
const price = numeral(100)

price.times(1.2).value()    // 120
price.value()               // 100
```

## Smaller bundles

The full library is about 14 kB minified and gzipped. The core alone is about 10 kB, and each format is its own import:

```js
import numeral from 'numeral-v2/core'
import 'numeral-v2/formats/currency'

numeral(1234.5).format('$0,0.00')   // '$1,234.50'
```

If the built-in `Intl.NumberFormat` does all you need, use that: see [numeral-v2 or Intl?](https://numeraljs.netlify.app/guide/intl)

## Coming from Numeral.js

Replace `numeral` with `numeral-v2` in your imports and remove `@types/numeral`. The API is the same. The [migration guide](https://numeraljs.netlify.app/guide/migration) lists the bug fixes that change output, such as `numeral(-2.5).format('0')` now giving `-3`.

Locales written for numeral-v2 0.0.x, including the `in` key and the `million` / `billion` / `trillion` / `regex` fields, keep working.

## AI assistants and agents

The docs are available as [`llms.txt`](https://numeraljs.netlify.app/llms.txt), [`llms-full.txt`](https://numeraljs.netlify.app/llms-full.txt) and as Markdown by appending `.md` to any page URL. The package ships an `llms.txt` too. See [Use with AI](https://numeraljs.netlify.app/ai/).

## Development

```bash
npm install
npm test            # unit tests (Vitest)
npm run check       # lint, tests, build, built-file and type checks
npm run docs:dev    # docs site (run npm install in docs/ first)
```

Pull requests are welcome. Please add tests for what you change. See [AGENTS.md](./AGENTS.md) for the repository layout.

## License and credits

[MIT](./LICENSE). numeral-v2 is based on [Numeral.js](https://github.com/adamwdraper/Numeral-js) by Adam Draper and its contributors, including the authors of the locale files, who are credited in each file.
