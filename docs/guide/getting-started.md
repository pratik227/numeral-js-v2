---
title: Getting Started
description: Install numeral-v2 and load it as an ES module, with CommonJS or from a script tag, then format and parse your first numbers.
---

# Getting Started

## Install

::: code-group

```bash [npm]
npm install numeral-v2
```

```bash [pnpm]
pnpm add numeral-v2
```

```bash [yarn]
yarn add numeral-v2
```

```bash [bun]
bun add numeral-v2
```

:::

The package has no dependencies and ships its own TypeScript types.

## Load it

::: code-group

```js [ES modules]
import numeral from 'numeral-v2'

numeral(1234.5).format('0,0.00') // '1,234.50'
```

```js [CommonJS]
const numeral = require('numeral-v2')

numeral(1234.5).format('0,0.00') // '1,234.50'
```

```html [Script tag]
<script src="https://unpkg.com/numeral-v2/dist/numeral.min.js"></script>
<script>
  numeral(1234.5).format('0,0.00') // '1,234.50'
</script>
```

:::

`numeral` is the default export. There are no named exports.

## Format a number

Create a numeral and call `format()` with a pattern:

```js
numeral(1234567.891).format('0,0') // '1,234,568'
numeral(1234567.891).format('0,0.00') // '1,234,567.89'
numeral(1234567.891).format('$0,0.00') // '$1,234,567.89'
numeral(1234567.891).format('0.0a') // '1.2m'
numeral(0.256).format('0%') // '26%'
numeral(-1234.5).format('(0,0.00)') // '(1,234.50)'
```

<llm-exclude>

Try it:

<ClientOnly><TryIt value="1234567.891" format="$0,0.00" /></ClientOnly>

</llm-exclude>

The [Pattern Syntax](/formats/) page lists every character a pattern understands.

## Parse a string

Pass a formatted string and read the number with `value()`:

```js
numeral('1,234.50').value() // 1234.5
numeral('$1.5k').value() // 1500
numeral('25%').value() // 0.25
numeral('(1,000)').value() // -1000
numeral('not a number').value() // null
```

See [Parsing](/guide/parsing) for the rules.

## Add a locale

English is built in. Other locales are separate files, so you only ship the ones you use:

```js
import numeral from 'numeral-v2'
import 'numeral-v2/locales/de'
import 'numeral-v2/locales/en-in'

// for one number
numeral(1234567.891, { locale: 'de' }).format('0,0.00 $') // '1.234.567,89 €'
numeral(1234567.891, { locale: 'en-in' }).format('$0,0.00') // '₹12,34,567.89'

// or for everything
numeral.locale('de')
numeral(1234567.891).format('0,0.00') // '1.234.567,89'
```

To load all 48 locales at once, import `numeral-v2/locales` instead. It exports the same `numeral`:

```js
import numeral from 'numeral-v2/locales'
```

With script tags, load the locale files after the library:

```html
<script src="https://unpkg.com/numeral-v2/dist/numeral.min.js"></script>
<script src="https://unpkg.com/numeral-v2/dist/locales/de.min.js"></script>
<!-- or every locale: -->
<script src="https://unpkg.com/numeral-v2/dist/locales.min.js"></script>
```

More in [Using Locales](/locales/).

## Requirements

- **Runtime:** any environment with `BigInt` (ES2020): Node.js 12+, and every browser released since 2020.
- **Tooling:** the package uses the `exports` field of `package.json`. Node.js, Vite, webpack 5, Rollup, esbuild, Bun and Deno resolve it out of the box. With TypeScript, set `moduleResolution` to `node16`, `nodenext` or `bundler` to resolve the locale subpaths.

## What the package contains

| Import | File | Use |
| --- | --- | --- |
| `numeral-v2` | `dist/numeral.mjs` / `dist/numeral.cjs` | The library with the English locale |
| `numeral-v2/locales` | `dist/locales.mjs` / `dist/locales.cjs` | The library with every locale registered |
| `numeral-v2/locales/<key>` | `dist/locales/<key>.mjs` / `.cjs` | One locale |
| script tag | `dist/numeral.min.js` | Browser build, defines the global `numeral` |
| script tag | `dist/locales.min.js`, `dist/locales/<key>.min.js` | Browser builds of the locales |

## Next steps

- [Formatting](/guide/formatting)
- [Parsing](/guide/parsing)
- [Migrating from Numeral.js or numeral-v2 0.0.x](/guide/migration)
