---
title: Introduction
description: What numeral-v2 is, how it relates to Numeral.js, what changed in the rewrite and when to use it.
---

# Introduction

**numeral-v2** formats, parses and calculates with numbers in JavaScript. You describe the result with a short pattern, and it takes care of delimiters, rounding, currency symbols, abbreviations and locales.

```js
import numeral from 'numeral-v2'

numeral(1234567.891).format('0,0.00') // '1,234,567.89'
numeral(1234567.891).format('$0.0a') // '$1.2m'
numeral(0.256).format('0.0%') // '25.6%'
numeral(5368709120).format('0.0 ib') // '5.0 GiB'
numeral('$1,234.50').value() // 1234.5
```

It is a maintained rewrite of [Numeral.js](https://github.com/adamwdraper/Numeral-js) by Adam Draper. The API and the pattern language are the same, so existing code keeps working, but the engine underneath is new.

<llm-exclude>

## Explore the docs

<CardGrid />

</llm-exclude>

## What is different from Numeral.js

- **Exact decimals.** Values are handled as decimal digits, not binary floats. `1.005` rounds to `1.01`, `0.1 + 0.2` is `0.3`, `1e-7` and `1e21` format correctly, and strings and BigInts keep every digit. See [Rounding & Precision](/guide/precision).
- **Indian numbering.** `12,34,567` grouping and lakh / crore abbreviations, in the `en-in` and `hi` locales or in [your own](/locales/custom). See [Indian Numbering](/locales/indian).
- **48 locales** with fallbacks: asking for `de-AT` gives `de`, and an unknown locale no longer breaks formatting.
- **Options per number.** `numeral(value, { locale: 'de', rounding: 'halfEven' })` formats one value differently without touching global state.
- **Text in patterns.** `'0,0 "items"'` and `'"Total: "$0,0.00'` print quoted text untouched. See [Text in Patterns](/formats/text).
- **Rounding modes** by name (`halfEven`, `floor`, `trunc`, ...) besides `Math.floor` and friends.
- **More formats.** [Significant digits](/formats/numbers#significant-digits), [fractions](/formats/fractions), [SI prefixes](/formats/si), durations in [the units you choose](/formats/time#choosing-the-units), numbers [in words](/formats/words) and Roman numerals.
- **Arithmetic that does not change the numeral**: [`plus`, `minus`, `times`, `dividedBy`](/guide/arithmetic#without-changing-the-numeral).
- **Pay for what you use.** A [core without formats](/guide/bundle-size), and locales [built from `Intl`](/locales/intl) instead of bundled.
- **Modern packaging.** ES modules, CommonJS and a script-tag build, tree-shakeable locale files and TypeScript types in the package. No dependencies.
- **Over 100 reported issues fixed**: negative currency (`-$5.00`), abbreviation boundaries (`999,999` is `1m`, not `1000k`), percent precision, bytes versus currency codes, parsing in comma-decimal locales and more. The [Migration guide](/guide/migration) lists what changed.

## When to use it

numeral-v2 is a good fit when you want to:

- Print numbers from a short, readable pattern that non-developers can also write (in a CMS, a spreadsheet-like UI, a report template).
- Read numbers that people type or paste, such as `1,234.50`, `1.5k`, `25%` or `(1.234,5 €)`.
- Format the same value for several locales, including Indian lakh and crore.
- Do money maths without float surprises.

If all you need is locale-aware display and you never parse, [`Intl.NumberFormat`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) is built into the platform and may be enough.

## Next steps

- [Getting Started](/guide/getting-started): install and load the library.
- [Formatting](/guide/formatting) and the [Pattern Syntax](/formats/).
- [Playground](/playground): try patterns live.
