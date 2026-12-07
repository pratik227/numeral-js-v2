---
title: FAQ
description: Answers to common numeral-v2 questions about currency codes, significant digits, truncating, NaN and null, locales, bundle size, server-side rendering, frameworks, and how it compares to Intl.NumberFormat and Numeral.js.
---

# FAQ

## Is this the same as Numeral.js?

It is a maintained rewrite of [Numeral.js](https://github.com/adamwdraper/Numeral-js) with the same API. The original has not had a release since 2017. numeral-v2 fixes the bugs reported there, adds features people asked for, and is published as `numeral-v2`. See [Migration](/guide/migration).

## How is it different from `Intl.NumberFormat`?

`Intl.NumberFormat` is built into JavaScript and knows every locale. Choose numeral-v2 when you need what it does not do:

- **Patterns** as plain strings (`'$0,0.00'`), which can be stored in a database or typed by a user.
- **Parsing** formatted text back into numbers.
- **Exact rounding and arithmetic** on decimals.
- The **same output everywhere**, independent of the ICU data of the runtime.

## How do I show a currency code instead of a symbol?

Write it as text, or set the symbol:

```js
numeral(1234.5).format('0,0.00 "USD"') // '1,234.50 USD'
numeral(1234.5, { currencySymbol: 'USD ' }).format('$0,0.00') // 'USD 1,234.50'
```

## How do I format in a locale without switching globally?

```js
numeral(1234.5, { locale: 'de' }).format('0,0.00 $') // '1.234,50 €'
```

## Why is the value `null`?

`numeral(x).value()` is `null` when `x` is `null`, `NaN`, or a string that is not a number. `null` is formatted like `0` unless you set a [null format](/guide/options#zeroformat-and-nullformat):

```js
numeral('abc').value() // null
numeral('abc').format('0,0') // '0'
numeral('abc', { nullFormat: '—' }).format('0,0') // '—'
```

## How do I truncate instead of rounding?

```js
numeral(1.999).format('0.00', 'trunc') // '1.99'
numeral(1.999).format('0.00', Math.floor) // '1.99'
```

`'trunc'` cuts toward zero. `Math.floor` rounds down, which differs for negative numbers.

## Can I format to significant digits?

Yes. Write the number with `@` instead of `0`: each `@` is one [significant digit](/formats/numbers#significant-digits).

```js
numeral(123456).format('@,@') // '120,000'
numeral(0.0012345).format('@@') // '0.0012'
numeral(1242050).format('$@@@a') // '$1.24m'
```

## How do I always show the sign?

```js
numeral(5).format('+0,0') // '+5'
numeral(-5).format('+0,0') // '-5'
numeral(0.12).format('+0.0%') // '+12.0%'
```

## How do I round to the nearest 5, 10 or 0.25?

Pass your own [rounding function](/guide/precision#rounding-functions), or round before formatting:

```js
numeral(1234).format('0,0', (v) => Math.round(v / 10) * 10) // '1,230'
numeral(Math.round(3.37 * 4) / 4).format('0.00') // '3.25'
```

## Does it handle numbers larger than `Number.MAX_SAFE_INTEGER`?

Yes, when you pass them as a string or a BigInt. See [Rounding & Precision](/guide/precision#more-digits-than-a-number-can-hold).

## Can numbers be written out in words?

Yes, with the [`words` pattern](/formats/words), in English, Indian English and Hindi. Other languages can be [added to a locale](/locales/custom#words).

```js
numeral(1234).format('words') // 'one thousand two hundred thirty-four'
numeral(1234.5).format('$words') // 'one thousand two hundred thirty-four dollars and fifty cents'
numeral(123456, { locale: 'en-in' }).format('Words') // 'One Lakh Twenty-Three Thousand Four Hundred and Fifty-Six'
```

## How big is it?

About 14 kB minified and gzipped with every format, without dependencies. The [core alone](/guide/bundle-size) is about 10 kB, and each format you add is between 0.3 and 1.5 kB. Each locale adds a few hundred bytes, and you only bundle the ones you import.

## Do I need it, or is `Intl.NumberFormat` enough?

Often `Intl` is enough. See [numeral-v2 or Intl?](/guide/intl) for an honest comparison.

## Do `add()` and `multiply()` change the numeral?

Yes, as in Numeral.js. `plus()`, `minus()`, `times()` and `dividedBy()` do the same calculation and [return a new numeral](/guide/arithmetic#without-changing-the-numeral).

## Does it work with React, Vue, Svelte, Angular…?

Yes. It is a plain function with no DOM access, so call it wherever you render text:

```js
// React
<td>{numeral(price).format('$0,0.00')}</td>

// Vue
<td>{{ numeral(price).format('$0,0.00') }}</td>
```

## Is it safe for server-side rendering?

Yes. One thing to know: `numeral.locale()` and `numeral.options` are global to the process. On a server that renders for users in different locales, pass the locale per number (`numeral(value, { locale })`) rather than switching globally.

## How do I know a locale was not found?

`numeral.locale(key)` returns the locale now in effect:

```js
numeral.locale('xx-unknown') // 'en'
numeral.locale('xx-unknown') === 'xx-unknown' // false
```

## Why does `'0 b'` print bytes when I wanted the letter b?

`b` right after the number is the bytes token. Quote your text: `'0 "b"'`. The same goes for `a` (abbreviation) and `o` (ordinal). See [Text in Patterns](/formats/text).

## Where do I report a bug or ask for a locale?

Open an issue at [github.com/pratik227/Numeral-js-v2](https://github.com/pratik227/Numeral-js-v2/issues). Pull requests with tests are welcome.

<llm-exclude>

<SponsorCard />

</llm-exclude>
