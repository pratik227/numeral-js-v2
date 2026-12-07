---
title: numeral()
description: API reference for the numeral-v2 factory function and its static methods, including numeral(), locale, localeData, register, validate, reset, zeroFormat, nullFormat, defaultFormat, isNumeral and version.
---

# numeral()

```ts
import numeral from 'numeral-v2'

numeral(input?, options?): Numeral
```

Creates a [numeral](/api/instance).

| Parameter | Type | Description |
| --- | --- | --- |
| `input` | `number \| bigint \| string \| Numeral \| null` | The value. A string is [parsed](/guide/parsing). Omitted or `undefined` is `0`. `null` and `NaN` give a numeral whose value is `null`. |
| `options` | [`InstanceOptions`](/api/options) | Options for this numeral only, such as `{ locale: 'de' }`. |

```js
numeral(1234.5).value() // 1234.5
numeral('1.5k').value() // 1500
numeral(10n).value() // 10
numeral().value() // 0
numeral(null).value() // null
numeral(1234.5, { locale: 'de' }).format('0,0.00') // '1.234,50'
```

Passing a numeral copies it, including its options.

## Static methods

### numeral.locale()

```ts
numeral.locale(): string
numeral.locale(key: string | string[]): string
```

Gets or sets the global locale. Setting resolves [fallbacks](/locales/#fallbacks) and ignores unregistered locales. Always returns the locale in effect.

```js
numeral.locale() // 'en'
numeral.locale('de-AT') // 'de'
numeral.locale('unknown') // 'de'
```

### numeral.localeData()

```ts
numeral.localeData(key?: string | string[]): NumeralJSLocale
```

Returns the definition of a locale, or of the current one. The returned object is live: changing it changes the locale. Throws when the locale is not registered.

```js
numeral.localeData().delimiters // {"thousands":",","decimal":"."}
numeral.localeData('fr').currency.symbol // '€'
```

### numeral.register()

```ts
numeral.register(type: 'locale', name: string, definition: LocaleDefinition): NumeralJSLocale
numeral.register(type: 'format', name: string, definition: NumeralJsFormat): NumeralJsFormat
```

Registers a [locale](/locales/custom) or a [format](/guide/custom-formats). Registering an existing name replaces it. Throws a `TypeError` for another type or a missing definition.

### numeral.validate()

```ts
numeral.validate(value: string | number, culture?: string): boolean
```

Whether a string is a number as the given locale (by default the current one) writes it. See [Parsing](/guide/parsing#validate-without-parsing).

```js
numeral.validate('1,234.50') // true
numeral.validate('1.234,50') // false
numeral.validate('1.234,50', 'de') // true
numeral.validate('12abc') // false
```

### numeral.localeFromIntl()

```ts
numeral.localeFromIntl(tag: string | string[], settings?: {
  currency?: string
  currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code' | 'name'
  compactDisplay?: 'short' | 'long'
}): LocaleDefinition
```

Builds a locale definition from the `Intl` data of the runtime, to pass to `numeral.register()`. Throws a `RangeError` for a tag `Intl` does not accept. See [Locales from Intl](/locales/intl).

```js
numeral.register('locale', 'is', numeral.localeFromIntl('is-IS', { currency: 'ISK' }))

numeral(1234567.891, { locale: 'is' }).format('$0,0.00') // 'kr.1.234.567,89'
```

### numeral.extend()

```ts
numeral.extend(plugin: (numeral, options?) => void, options?): typeof numeral
```

Installs a plugin: a function that adds formats, locales or methods. A plugin is installed once, however often it is passed. See [Plugins](/guide/bundle-size#plugins).

### numeral.reset()

```ts
numeral.reset(): void
```

Restores all [options](/api/options) to their defaults, including the locale. Registered locales and formats stay.

### numeral.zeroFormat()

```ts
numeral.zeroFormat(format?: string | null): void
```

Sets the text printed for `0`. Pass `null` (or nothing) to remove it.

### numeral.nullFormat()

```ts
numeral.nullFormat(format?: string | null): void
```

Sets the text printed for `null`. Pass `null` (or nothing) to remove it.

### numeral.defaultFormat()

```ts
numeral.defaultFormat(format: string): void
```

Sets the pattern used by `format()` without an argument. The initial default is `'0,0'`.

### numeral.isNumeral()

```ts
numeral.isNumeral(value: unknown): value is Numeral
```

```js
numeral.isNumeral(numeral(5)) // true
numeral.isNumeral(5) // false
```

It also recognizes numerals created by another copy of the library, for example when an ES module and a CommonJS build are both loaded.

## Static properties

| Property | Type | Description |
| --- | --- | --- |
| `numeral.version` | `string` | The library version. |
| `numeral.options` | [`NumeralJSOptions`](/api/options) | The global options. |
| `numeral.locales` | `Record<string, NumeralJSLocale>` | Every registered locale, by key. |
| `numeral.formats` | `Record<string, NumeralJsFormat>` | Every registered format, by name. |
| `numeral.fn` | `Numeral` | The prototype of numerals. Add a method here to make it available on every numeral. |
| `numeral._` | [`Helpers`](/api/helpers) | Helper functions for formats. |

```js
Object.keys(numeral.formats) // ["bps","bytes","currency","exponential","fraction","ordinal","percentage","roman","si","time","words"]
```

### Extending numerals

```js
numeral.fn.toCents = function () {
  return this.clone().multiply(100).value()
}

numeral(19.99).toCents() // 1999
```
