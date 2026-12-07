---
title: Currency
description: Currency patterns in numeral-v2 including symbol position, spacing, negative amounts, accounting parentheses, abbreviations, locale symbols, and how to override the symbol or print a currency code.
---

# Currency

A `$` in the pattern is replaced by the currency symbol of the locale. Put it where the symbol should be printed.

<llm-exclude>

<ClientOnly><TryIt value="-1234.567" format="$0,0.00" /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.567` | `'$0,0.00'` | `$1,234.57` |
| `1234.567` | `'$ 0,0.00'` | `$ 1,234.57` |
| `1234.567` | `'0,0.00$'` | `1,234.57$` |
| `1234.567` | `'0,0.00 $'` | `1,234.57 $` |
| `1234.567` | `'$0,0'` | `$1,235` |
| `1234` | `'$0,0[.]00'` | `$1,234` |
| `1234567.891` | `'$0.00a'` | `$1.23m` |
| `1234567.891` | `'$ 0.0 a'` | `$ 1.2 m` |

## Negative amounts

The minus sign goes in front of the symbol, unless the pattern says otherwise:

| Value | Pattern | Result |
| --- | --- | --- |
| `-1234.5` | `'$0,0.00'` | `-$1,234.50` |
| `-1234.5` | `'$ 0,0.00'` | `-$ 1,234.50` |
| `-1234.5` | `'0,0.00 $'` | `-1,234.50 $` |
| `-1234.5` | `'$-0,0.00'` | `$-1,234.50` |
| `-1234.5` | `'($0,0.00)'` | `($1,234.50)` |
| `-1234.5` | `'$(0,0.00)'` | `$(1,234.50)` |
| `-1234.5` | `'($ 0,0.00)'` | `($ 1,234.50)` |
| `1234.5` | `'+$0,0.00'` | `+$1,234.50` |
| `-0.004` | `'$0,0.00'` | `$0.00` |

## Locales

The symbol, like the delimiters, comes from the locale:

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.567` | `'$0,0.00'` | `£1,234.57` |
| `1234.567` | `'0,0.00 $'` | `1.234,57 €` |
| `1234.567` | `'0,0.00 $'` | `1 234,57 €` |
| `1234.567` | `'$0,0.00'` | `₹1,234.57` |
| `1234.567` | `'$0,0.00'` | `¥1,234.57` |
| `1234.567` | `'$0,0.00'` | `R$1.234,57` |
| `1234.567` | `'0,0.00 $'` | `1 234,57 kr` |
| `1234.567` | `'$ 0,0.00'` | `CHF 1'234.57` |

The rows use `en-gb`, `de`, `fr`, `en-in`, `ja`, `pt-br`, `sv-se` and `de-ch`.

::: tip A locale is not a currency
A locale describes how numbers are written, and comes with the usual currency symbol of its region. It does not convert amounts, and it does not decide the pattern: whether the symbol goes in front or behind is up to your pattern.
:::

## Another symbol

To show a different currency with the delimiters of the current locale, set `currencySymbol`:

```js
numeral(1234.5, { currencySymbol: '£' }).format('$0,0.00') // '£1,234.50'
numeral(1234.5, { currencySymbol: '€' }).format('0,0.00 $') // '1,234.50 €'
numeral(1234.5, { locale: 'de', currencySymbol: 'CHF' }).format('0,0.00 $') // '1.234,50 CHF'

// for every number
numeral.options.currencySymbol = '₿'
numeral(0.5).format('$0.0000') // '₿0.5000'
```

Or leave `$` out of the pattern and write the code as text:

```js
numeral(1234.5).format('0,0.00 "USD"') // '1,234.50 USD'
numeral(1234.5).format('"CAD" 0,0.00') // 'CAD 1,234.50'
numeral(1234.5).format('0,0.00 EUR') // '1,234.50 EUR'
```

Uppercase codes work without quotes. Quote them when they contain a pattern character such as `a`, `b` or `o`.

## Reading currency

```js
numeral('$1,234.50').value() // 1234.5
numeral('-$1,234.50').value() // -1234.5
numeral('($1,234.50)').value() // -1234.5
numeral('$1.5m').value() // 1500000
numeral('USD 1,234.50').value() // 1234.5
numeral('1.234,50 €', { locale: 'de' }).value() // 1234.5
```

## Money maths

Use the [arithmetic methods](/guide/arithmetic) to add prices and apply rates without float errors:

```js
numeral(19.99).multiply(3).format('$0,0.00') // '$59.97'
numeral(0.1).add(0.2).format('$0.00') // '$0.30'
numeral(1299).multiply(0.175).format('$0,0.00') // '$227.33'
```
