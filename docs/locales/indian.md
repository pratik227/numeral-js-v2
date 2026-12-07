---
title: Indian Numbering
description: Format numbers the Indian way with numeral-v2, with 12,34,567 digit grouping, lakh and crore abbreviations, rupee currency, Hindi, and parsing lakh and crore strings.
---

# Indian Numbering

The Indian numbering system groups the last three digits and then pairs (`12,34,56,789`) and counts in **lakh** (10⁵) and **crore** (10⁷). numeral-v2 supports both through the `en-in` and `hi` locales.

```js
import numeral from 'numeral-v2'
import 'numeral-v2/locales/en-in'

numeral.locale('en-in')

numeral(1234567.891).format('0,0.00') // '12,34,567.89'
numeral(1234567.891).format('$0,0.00') // '₹12,34,567.89'
numeral(150000).format('0.0a') // '1.5L'
numeral(25000000).format('0.0a') // '2.5Cr'
numeral(25000000).format('$0.0 a') // '₹2.5 Cr'
```

<llm-exclude>

<ClientOnly><TryIt value="12345678.5" format="$0,0.00" locale="en-in" /></ClientOnly>

</llm-exclude>

## Digit grouping

| Value | Pattern | Result |
| --- | --- | --- |
| `123` | `'0,0'` | `123` |
| `1234` | `'0,0'` | `1,234` |
| `12345` | `'0,0'` | `12,345` |
| `100000` | `'0,0'` | `1,00,000` |
| `1234567` | `'0,0'` | `12,34,567` |
| `10000000` | `'0,0'` | `1,00,00,000` |
| `1234567890123` | `'0,0'` | `12,34,56,78,90,123` |
| `-1234567.891` | `'(0,0.00)'` | `(12,34,567.89)` |
| `1234567.891` | `'$0,0.00'` | `₹12,34,567.89` |

## Lakh and crore

The `a` abbreviation uses `k` (thousand), `L` (lakh) and `Cr` (crore):

| Value | Pattern | Result |
| --- | --- | --- |
| `1500` | `'0.0a'` | `1.5k` |
| `99999` | `'0a'` | `1L` |
| `150000` | `'0.0a'` | `1.5L` |
| `7500000` | `'0.0a'` | `75.0L` |
| `9999999` | `'0a'` | `1Cr` |
| `25000000` | `'0.0a'` | `2.5Cr` |
| `1234567890` | `'0.00 a'` | `123.46 Cr` |
| `123456789012` | `'0,0 a'` | `12,346 Cr` |
| `7500000` | `'$0.0a'` | `₹75.0L` |

Force a unit with `ak` (thousand), `am` (lakh) or `ab` (crore):

| Value | Pattern | Result |
| --- | --- | --- |
| `250000` | `'0 ak'` | `250 k` |
| `250000` | `'0.0 am'` | `2.5 L` |
| `250000` | `'0.000 ab'` | `0.025 Cr` |
| `123456789` | `'0,0.0 am'` | `1,234.6 L` |

## Reading Indian numbers

```js
numeral.locale('en-in')

numeral('12,34,567.89').value() // 1234567.89
numeral('₹1,00,000').value() // 100000
numeral('1.5L').value() // 150000
numeral('2.5 Cr').value() // 25000000
numeral('2.5cr').value() // 25000000
numeral.validate('12,34,567.89') // true
```

## Hindi

The `hi` locale writes the units out in Hindi:

| Value | Pattern | Result |
| --- | --- | --- |
| `1500` | `'0.0a'` | `1.5 हज़ार` |
| `150000` | `'0.0a'` | `1.5 लाख` |
| `25000000` | `'0.0a'` | `2.5 करोड़` |
| `4500000000` | `'0.0a'` | `4.5 अरब` |
| `1234567.891` | `'$0,0.00'` | `₹12,34,567.89` |

To print Devanagari digits, [extend the locale](/locales/custom#digits) with `digits: '०१२३४५६७८९'`.

## In words

The [`words` pattern](/formats/words) counts in lakh and crore too, and `$words` writes an amount the way a cheque needs it:

```js
numeral(123456789, { locale: 'en-in' }).format('words') // 'twelve crore thirty-four lakh fifty-six thousand seven hundred and eighty-nine'
numeral(123456.5, { locale: 'en-in' }).format('$Words" only"') // 'One Lakh Twenty-Three Thousand Four Hundred and Fifty-Six Rupees and Fifty Paise only'
numeral(1000000000000n, { locale: 'en-in' }).format('words') // 'one lakh crore'
numeral(123456, { locale: 'hi' }).format('words') // 'एक लाख तेईस हज़ार चार सौ छप्पन'
numeral(1234567.25, { locale: 'hi' }).format('$words') // 'बारह लाख चौंतीस हज़ार पाँच सौ सड़सठ रुपये और पच्चीस पैसे'
```

## Indian grouping in another locale

Grouping and units are plain locale fields, so you can define your own variant, for example with spelled-out units:

```js
numeral.register('locale', 'en-in-long', {
  delimiters: { thousands: ',', decimal: '.' },
  grouping: [3, 2],
  abbreviations: { thousand: ' thousand', lakh: ' lakh', crore: ' crore' },
  scale: { lakh: 5, crore: 7 },
  currency: { symbol: 'Rs. ' },
})

numeral(25000000, { locale: 'en-in-long' }).format('0.0a') // '2.5 crore'
numeral(1234567.5, { locale: 'en-in-long' }).format('$0,0.00') // 'Rs. 12,34,567.50'
```

## The `in` key

numeral-v2 0.0.x registered this locale as `in`. That key still works and is the same locale:

```js
numeral.locale('in')
numeral(1234567.891).format('$0,0.00') // '₹12,34,567.89'
```

Locales written for 0.0.x with `million`, `billion`, `trillion`, `regex` and `abbreviations_detail` fields keep working as well. See [Migration](/guide/migration#from-numeral-v2-0-0-x).
