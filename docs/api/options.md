---
title: Options
description: API reference for numeral.options and the per-number options of numeral-v2, with types and defaults.
---

# Options

## numeral.options

The global options object. Change a property to change the default for every numeral. `numeral.reset()` restores them.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `currentLocale` | `string` | `'en'` | The global locale. Set it with `numeral.locale(key)`. |
| `defaultFormat` | `string` | `'0,0'` | The pattern used by `format()` without an argument. |
| `zeroFormat` | `string \| null` | `null` | Printed instead of formatting `0`. |
| `nullFormat` | `string \| null` | `null` | Printed instead of formatting `null`. |
| `scalePercentBy100` | `boolean` | `true` | Whether `%` multiplies the value by 100. |
| `rounding` | `RoundingMode \| RoundingFunction \| null` | `null` | The default rounding. `null` is `'halfExpand'`. |
| `currencySymbol` | `string \| null` | `null` | Replaces the locale's currency symbol. |
| `nonBreakingSpace` | `boolean` | `false` | Print spaces as non-breaking spaces. |
| `negative` | `string \| null` | `null` | How a negative number is written when the pattern has no sign: `'-n'`, `'(n)'`, `'n-'`. `null` uses the locale's. |
| `wholeBytes` | `boolean` | `false` | Print a plain count of bytes without decimals. |

```js
numeral.options // {"currentLocale":"en","zeroFormat":null,"nullFormat":null,"defaultFormat":"0,0","scalePercentBy100":true,"rounding":null,"currencySymbol":null,"nonBreakingSpace":false,"negative":null,"wholeBytes":false}
```

## Per-number options

The second argument of `numeral()` takes the same options for one numeral, with `locale` in place of `currentLocale`:

```ts
interface InstanceOptions {
  locale?: string | string[]
  defaultFormat?: string
  zeroFormat?: string | null
  nullFormat?: string | null
  scalePercentBy100?: boolean
  rounding?: RoundingMode | RoundingFunction | null
  currencySymbol?: string | null
  nonBreakingSpace?: boolean
  negative?: string | null
  wholeBytes?: boolean
}
```

```js
numeral(0, { zeroFormat: '-' }).format('0.00') // '-'
numeral(2.5, { rounding: 'halfEven' }).format('0') // '2'
numeral(1234.5, { locale: 'fr', currencySymbol: 'CHF', nonBreakingSpace: true }).format('0,0.00 $') === '1\u00a0234,50\u00a0CHF' // true
```

The options apply when the numeral's input is parsed and whenever it is formatted, and they are copied by `clone()`.

## Rounding modes

```ts
type RoundingMode =
  | 'halfExpand' | 'halfEven' | 'halfTrunc' | 'halfCeil' | 'halfFloor'
  | 'ceil' | 'floor' | 'expand' | 'trunc'

type RoundingFunction = (value: number) => number
```

See [Rounding & Precision](/guide/precision#rounding-modes) for what each does.

The guide to each option, with examples, is in [Options](/guide/options).
