---
title: Locales from Intl
description: Build a numeral-v2 locale from the Intl data of the browser or Node with numeral.localeFromIntl, so that any of several hundred locales works without a locale file.
---

# Locales from Intl

Browsers and Node already know how several hundred locales write numbers. `numeral.localeFromIntl()` reads that out of `Intl.NumberFormat` and returns a locale definition, so a locale needs no file in your bundle.

```js
numeral.register('locale', 'is', numeral.localeFromIntl('is-IS', { currency: 'ISK' }))

numeral(1234567.891, { locale: 'is' }).format('$0,0.00') // 'kr.1.234.567,89'
numeral(1234567.891, { locale: 'is' }).format('0.0 a') // '1,2 m.'
numeral('1.234,5', { locale: 'is' }).value() // 1234.5
```

The first argument is a [BCP 47 language tag](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#locales_argument). Register the result under any key you like.

## What it reads

```js
numeral.localeFromIntl('de-AT', { currency: 'EUR' }) // {"delimiters":{"thousands":" ","decimal":","},"abbreviations":{"million":"Mio.","billion":"Mrd.","trillion":"Bio."},"scale":{"million":6,"billion":9,"trillion":12},"currency":{"symbol":"€"}}
numeral.localeFromIntl('en-IN', { currency: 'INR' }) // {"delimiters":{"thousands":",","decimal":"."},"grouping":[3,2],"abbreviations":{"thousand":"K","e5":"L","e7":"Cr","e10":"KCr","trillion":"LCr"},"scale":{"thousand":3,"e5":5,"e7":7,"e10":10,"trillion":12},"currency":{"symbol":"₹"}}
numeral.localeFromIntl('ja') // {"delimiters":{"thousands":",","decimal":"."},"abbreviations":{"e4":"万","e8":"億","trillion":"兆"},"scale":{"e4":4,"e8":8,"trillion":12}}
```

| Field | Where it comes from |
| --- | --- |
| `delimiters` | The group and decimal separators of the locale. |
| `grouping` | The group sizes, where they are not threes (India). |
| `digits` | The digits of the locale's numbering system, where they are not 0-9. |
| `abbreviations`, `scale` | The units of compact notation and the power of ten each starts at. |
| `currency.symbol` | The symbol of the `currency` you pass. |

`Intl` has no ordinal suffixes and no number words, so [`ordinal`](/locales/custom#ordinals) and [`words`](/locales/custom#words) stay at their defaults. Add them to the definition if you need them:

```js
numeral.register('locale', 'is', {
  ...numeral.localeFromIntl('is-IS', { currency: 'ISK' }),
  ordinal: () => '.',
})

numeral(3, { locale: 'is' }).format('0o') // '3.'
```

## Settings

| Setting | Values | Effect |
| --- | --- | --- |
| `currency` | an ISO 4217 code: `'EUR'`, `'INR'` | The locale gets this currency's symbol. Without it the symbol is `$`. |
| `currencyDisplay` | `'symbol'` (default), `'narrowSymbol'`, `'code'`, `'name'` | How the currency is written. |
| `compactDisplay` | `'short'` (default), `'long'` | `'long'` takes words for the units. |

```js
numeral.register('locale', 'en-words', numeral.localeFromIntl('en', { compactDisplay: 'long' }))
numeral.register('locale', 'en-cad', numeral.localeFromIntl('en-CA', { currency: 'CAD', currencyDisplay: 'code' }))

numeral(1234567, { locale: 'en-words' }).format('0.0 a') // '1.2 million'
numeral(1234.5, { locale: 'en-cad' }).format('$ 0,0.00') // 'CAD 1,234.50'
```

Other digits come with the locale. Ask for Latin digits with the `nu` extension of the tag:

```js
numeral.register('locale', 'ar-eg', numeral.localeFromIntl('ar-EG'))
numeral.register('locale', 'ar-latn', numeral.localeFromIntl('ar-EG-u-nu-latn'))

numeral(1234.5, { locale: 'ar-eg' }).format('0,0.0') // '١٬٢٣٤٫٥'
numeral(1234.5, { locale: 'ar-latn' }).format('0,0.0') // '1,234.5'
```

## Bundled or from Intl

| | Bundled locale | From Intl |
| --- | --- | --- |
| Size | a few hundred bytes each | nothing |
| Locales | 48 | whatever the runtime has, usually several hundred |
| Same result everywhere | yes | follows the runtime's version of the Unicode data (CLDR) |
| Ordinals, number words | where the locale defines them | no |
| Abbreviations | short letters (`k`, `m`) in most locales | the locale's own (`Mio.`, `mil`, `万`) |

Because the data belongs to the runtime, a new browser version can change a separator or a symbol. Where output must match exactly between a server and a browser, or between test runs on different machines, use a bundled locale or [write the definition down](/locales/custom).

It needs `Intl.NumberFormat` with `formatToParts` and compact notation, which every browser released since 2020 and Node.js 12 and later have.
