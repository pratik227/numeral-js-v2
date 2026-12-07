---
title: Smaller Bundles
description: Import the numeral-v2 core without the built-in formats and add only the formats you use, with sizes for each entry point, and write plugins with numeral.extend.
---

# Smaller Bundles

`numeral-v2` is one import with every format in it. Where size matters, import the core and add only the formats you use.

| Import | Contains | Minified and gzipped |
| --- | --- | --- |
| `numeral-v2` | the core and all eleven formats | about 14 kB |
| `numeral-v2/core` | the core | about 10 kB |
| `numeral-v2/formats/<name>` | one format | 0.3 to 1.5 kB |
| `numeral-v2/locales/<key>` | one locale | a few hundred bytes |

## The core and the formats you use

```js
import numeral from 'numeral-v2/core'
import 'numeral-v2/formats/currency'
import 'numeral-v2/formats/percentage'

numeral(1234.5).format('$0,0.00') // '$1,234.50'
numeral(0.256).format('0.0%') // '25.6%'
```

With CommonJS:

```js
const numeral = require('numeral-v2/core')
require('numeral-v2/formats/currency')
```

The core does everything that is about the number itself: thousands and decimals, [significant digits](/formats/numbers#significant-digits), signs and negative styles, abbreviations, quoted text, locales, [parsing](/guide/parsing), validation, rounding modes and [arithmetic](/guide/arithmetic).

Each format is one import:

| Format | In a pattern | Import |
| --- | --- | --- |
| [Currency](/formats/currency) | `$` | `numeral-v2/formats/currency` |
| [Percentage](/formats/percentages) | `%` | `numeral-v2/formats/percentage` |
| [Basis points](/formats/percentages#basis-points) | `BPS` | `numeral-v2/formats/bps` |
| [Bytes](/formats/bytes) | `b`, `ib` | `numeral-v2/formats/bytes` |
| [Time](/formats/time) | `00:00:00`, `hh:mm` | `numeral-v2/formats/time` |
| [Exponential](/formats/exponential-ordinal) | `e+0` | `numeral-v2/formats/exponential` |
| [Ordinal](/formats/exponential-ordinal#ordinals) | `o` | `numeral-v2/formats/ordinal` |
| [Fractions](/formats/fractions) | `0/0` | `numeral-v2/formats/fraction` |
| [SI prefixes](/formats/si) | `si` | `numeral-v2/formats/si` |
| [Words](/formats/words) | `words` | `numeral-v2/formats/words` |
| [Roman numerals](/formats/words#roman-numerals) | `ROMAN` | `numeral-v2/formats/roman` |

A format you did not import is not an error. Its token is text: with the core alone, `numeral(0.25).format('0%')` prints `0%`, because nothing multiplies by a hundred.

## One numeral

Every entry point gives you the same numeral. If one file imports `numeral-v2/core` and another imports `numeral-v2`, they share formats, locales and options, so mixing them is safe, though the second import brings every format along.

The script-tag build (`dist/numeral.min.js`) always contains everything.

## Plugins

`numeral.extend()` installs a plugin: a function that receives numeral and the options you pass. Use it to package formats, locales or methods of your own.

```js
const percentOf = (numeral, options) => {
  numeral.fn.percentOf = function (total) {
    return this.dividedBy(total).format(options.pattern)
  }
}

numeral.extend(percentOf, { pattern: '0.0%' })

numeral(45).percentOf(180) // '25.0%'
```

A plugin is installed once, however often it is passed to `extend()`, so every module that needs it can ask for it.
