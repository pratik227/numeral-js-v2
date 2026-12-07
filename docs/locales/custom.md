---
title: Writing a Locale
description: Register your own locale in numeral-v2 with delimiters, digit grouping, abbreviation units and their scale, ordinals, currency symbol and native digits. Extend or override a bundled locale.
---

# Writing a Locale

Register a locale with `numeral.register('locale', key, definition)`:

```js
numeral.register('locale', 'de-li', {
  delimiters: { thousands: '’', decimal: '.' },
  abbreviations: { thousand: ' Tsd.', million: ' Mio.', billion: ' Mrd.', trillion: ' Bio.' },
  ordinal: () => '.',
  currency: { symbol: 'CHF' },
})

numeral(1234567.891, { locale: 'de-li' }).format('$ 0,0.00') // 'CHF 1’234’567.89'
numeral(1234567.891, { locale: 'de-li' }).format('0.0a') // '1.2 Mio.'
numeral(3, { locale: 'de-li' }).format('0o') // '3.'
```

Keys are case-insensitive, and `_` is the same as `-`. Registering a key again replaces the definition.

## Fields

| Field | Type | Default | Purpose |
| --- | --- | --- | --- |
| `delimiters.thousands` | `string` | `','` | Printed between digit groups. |
| `delimiters.decimal` | `string` | `'.'` | Printed before the decimals. |
| `grouping` | `number \| number[]` | `3` | Group sizes, from the right. |
| `abbreviations` | `object` | k, m, b, t | The symbols for the `a` token. |
| `scale` | `object` | 3, 6, 9, 12 | The power of ten of each abbreviation. |
| `ordinal` | `(number) => string` | `() => ''` | The suffix for the `o` token. |
| `currency.symbol` | `string` | `'$'` | Replaces `$` in patterns. |
| `currency.name` | `[string, string]` | none | Singular and plural, for [amounts in words](#words). |
| `currency.subunit` | `[string, string]` | none | Singular and plural of the hundredth. |
| `negative` | `string` | `'-n'` | How [negative numbers](#negative-numbers) are written. |
| `words` | `object \| function` | English | How the [`words` pattern](#words) spells numbers. |
| `digits` | `string` | none | Ten characters to print instead of 0-9. |

Everything is optional. What you leave out is taken from English, so a definition with only delimiters is valid:

```js
numeral.register('locale', 'space', { delimiters: { thousands: ' ', decimal: ',' } })
numeral(1234567.891, { locale: 'space' }).format('$0,0.00') // '$1 234 567,89'
```

## Grouping

`grouping` is the size of the digit groups counted from the right. The last size repeats.

```js
numeral.register('locale', 'g4', { grouping: 4 })
numeral.register('locale', 'g32', { grouping: [3, 2] })

numeral(123456789).format('0,0') // '123,456,789'
numeral(123456789, { locale: 'g4' }).format('0,0') // '1,2345,6789'
numeral(123456789, { locale: 'g32' }).format('0,0') // '12,34,56,789'
```

## Abbreviations and scale

Each key of `abbreviations` is a unit. `thousand`, `million`, `billion` and `trillion` stand for 10³, 10⁶, 10⁹ and 10¹². Give other sizes, or units with your own names, in `scale`:

```js
numeral.register('locale', 'myriad', {
  abbreviations: { thousand: '千', man: '万', oku: '億', cho: '兆' },
  scale: { man: 4, oku: 8, cho: 12 },
})

numeral(12345, { locale: 'myriad' }).format('0.0a') // '1.2万'
numeral(123456789, { locale: 'myriad' }).format('0.0a') // '1.2億'
```

To leave a unit out, omit it or set it to an empty string. The number then stays in the unit below:

```js
numeral.register('locale', 'no-billions', {
  abbreviations: { thousand: 'K', million: 'M', billion: '', trillion: '' },
})

numeral(2500000000, { locale: 'no-billions' }).format('0,0a') // '2,500M'
```

Symbols may start with a space (`' mln'`) when the locale always separates them from the number.

With custom unit names, `ak`, `am`, `ab` and `at` address the units from smallest to largest.

## Ordinals

`ordinal` receives the (rounded, positive) number and returns its suffix:

```js
numeral.register('locale', 'en-sup', {
  ordinal: (n) => (n % 10 === 1 && n % 100 !== 11 ? 'ˢᵗ' : n % 10 === 2 && n % 100 !== 12 ? 'ⁿᵈ' : n % 10 === 3 && n % 100 !== 13 ? 'ʳᵈ' : 'ᵗʰ'),
})

numeral(21, { locale: 'en-sup' }).format('0o') // '21ˢᵗ'
```

## Negative numbers

`negative` is what a negative number looks like when the pattern has no sign of its own, as a template around the letter `n`:

```js
numeral.register('locale', 'ledger', { negative: '(n)' })

numeral(-1234.5, { locale: 'ledger' }).format('$0,0.00') // '($1,234.50)'
numeral(1234.5, { locale: 'ledger' }).format('$0,0.00') // '$1,234.50'
numeral(-1234.5, { locale: 'ledger' }).format('0,0.00-') // '1,234.50-'
```

## Words

The [`words` pattern](/formats/words) spells numbers in English unless the locale says how. For a language that builds its numbers like English, give the data:

| Field | Default | Purpose |
| --- | --- | --- |
| `numbers` | English | The words for 0 to 99, as an array of 100 strings. |
| `hundred` | `'hundred'` | The word for a hundred. |
| `units` | thousand, million, … | `[power of ten, name]` pairs, smallest first. The last one also counts everything above it. |
| `and` | `'and'` | Joins an amount and its hundredths. |
| `hundredAnd` | `false` | `true` writes "one hundred and one". |
| `minus`, `point` | `'minus'`, `'point'` | The words for the sign and the decimal point. |

```js
numeral.register('locale', 'en-long', {
  words: {
    hundredAnd: true,
    units: [[3, 'thousand'], [6, 'million'], [9, 'milliard'], [12, 'billion']],
  },
  currency: { symbol: '£', name: ['pound', 'pounds'], subunit: ['penny', 'pence'] },
})

numeral(2000000101, { locale: 'en-long' }).format('words') // 'two milliard one hundred and one'
numeral(1.01, { locale: 'en-long' }).format('$words') // 'one pound and one penny'
```

For any other language, `words` can be a function that receives the whole number as a string of digits and returns its text:

```js
const ones = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun']
numeral.register('locale', 'de-digits', {
  delimiters: { thousands: '.', decimal: ',' },
  words: (digits) => digits.split('').map((d) => ones[d]).join('-'),
})

numeral(42, { locale: 'de-digits' }).format('words') // 'vier-zwei'
```

## Digits

`digits` replaces 0-9 in the output. Numbers written with those digits are read back too.

```js
numeral.register('locale', 'ar-eg', {
  delimiters: { thousands: '٬', decimal: '٫' },
  digits: '٠١٢٣٤٥٦٧٨٩',
  currency: { symbol: 'ج.م' },
})

numeral(1234567.891, { locale: 'ar-eg' }).format('0,0.00') // '١٬٢٣٤٬٥٦٧٫٨٩'
numeral('١٬٢٣٤٫٥', { locale: 'ar-eg' }).value() // 1234.5
```

## Extend a bundled locale

Locale files export their definition, so you can copy and change one:

```js
import numeral from 'numeral-v2'
import de from 'numeral-v2/locales/de'

numeral.register('locale', 'de-at', {
  ...de,
  delimiters: { thousands: ' ', decimal: ',' },
})

numeral(1234567.891, { locale: 'de-at' }).format('0,0.00 $') // '1 234 567,89 €'
```

Or change the registered one in place:

```js
numeral.localeData('hi').digits = '०१२३४५६७८९'
numeral(1234567.891, { locale: 'hi' }).format('0,0.00') // '१२,३४,५६७.८९'
```

## Contribute a locale

Locale files live in [`src/locales`](https://github.com/pratik227/Numeral-js-v2/tree/develop/src/locales). Name the file after its key (an [ISO 639-1](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes) language code, plus an [ISO 3166-1](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) country code where needed), follow an existing file, add tests under `tests/locales`, and open a pull request.
