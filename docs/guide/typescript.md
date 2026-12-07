---
title: TypeScript
description: The TypeScript types that ship with numeral-v2, including Numeral, NumeralJSLocale, NumeralJsFormat, rounding modes and options, with examples for typed locales and formats.
---

# TypeScript

The types ship with the package. There is nothing to install, and `@types/numeral` is not needed.

```ts
import numeral, { type Numeral, type NumeralJSLocale, type RoundingMode } from 'numeral-v2'

const price: Numeral = numeral(1234.5)
const text: string = price.format('$0,0.00')
const value: number | null = price.value()

const mode: RoundingMode = 'halfEven'
price.format('0.0', mode)
```

## Module resolution

To resolve the locale subpaths (`numeral-v2/locales/de`), TypeScript must understand the `exports` field of `package.json`. Set one of these in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "moduleResolution": "bundler"
  }
}
```

`node16` and `nodenext` work as well. With the legacy `node` (`node10`) resolution only the main entry `numeral-v2` resolves.

## Exported types

| Type | Describes |
| --- | --- |
| `Numeral` | A numeral instance. |
| `Input` | What `numeral()` accepts. |
| `Operand` | What the arithmetic methods accept. |
| `InstanceOptions` | The second argument of `numeral()`. |
| `NumeralJSOptions` (`Options`) | `numeral.options`. |
| `NumeralJSLocale` (`Locale`) | A complete locale definition. |
| `LocaleDefinition` | What `numeral.register('locale', …)` accepts: everything optional. |
| `NumeralJsFormat` (`Format`) | A format definition. |
| `FormatContext` | The fourth argument of a format's `format()`. |
| `RoundingMode`, `RoundingFunction`, `Rounding` | Rounding modes and functions. |
| `Helpers` | `numeral._`. |

The `NumeralJS…` names are those of `@types/numeral`, so code written against it keeps compiling. All types are also available on the namespace: `numeral.Numeral`, `numeral.NumeralJSLocale`, and so on.

## A typed locale

```ts
import numeral, { type LocaleDefinition } from 'numeral-v2'

const locale: LocaleDefinition = {
  delimiters: { thousands: ' ', decimal: ',' },
  grouping: [3, 2],
  abbreviations: { thousand: 'k', lakh: 'L', crore: 'Cr' },
  scale: { lakh: 5, crore: 7 },
  ordinal: (n) => (n === 1 ? 'er' : 'e'),
  currency: { symbol: '€' },
}

numeral.register('locale', 'my-locale', locale)
```

A locale file's default export is a `NumeralJSLocale`:

```ts
import de from 'numeral-v2/locales/de'

de.delimiters.thousands // string
```

## A typed format

```ts
import numeral, { type NumeralJsFormat } from 'numeral-v2'

const speed: NumeralJsFormat = {
  regexps: { format: /km\/h/, unformat: /km\/h/ },
  format: (value, pattern, rounding, context) =>
    numeral._.numberToFormat(context.exact ?? value, pattern.replace('km/h', numeral._.literal('km/h')), rounding),
  unformat: (string) => numeral._.stringToNumber(string.replace('km/h', '')),
}

numeral.register('format', 'speed', speed)
```

## CommonJS

```ts
import numeral = require('numeral-v2')

const n: numeral.Numeral = numeral(5)
```

## null

`value()` returns `number | null`, because `numeral(null)`, `numeral(NaN)` and unreadable strings have no value. Narrow it before calculating with the plain number:

```ts
const parsed = numeral(userInput).value()

if (parsed === null) {
  // not a number
}
```
