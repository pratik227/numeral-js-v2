---
title: Text in Patterns
description: How to put literal text, units, labels and currency codes into numeral-v2 patterns with quotes, and how unquoted text is handled.
---

# Text in Patterns

Text in double or single quotes is printed exactly as written. Nothing inside the quotes is treated as a pattern character.

<llm-exclude>

<ClientOnly><TryIt value="1234.5" format='0,0.0 "items"' /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.5` | `'0,0 "items"'` | `1,235 items` |
| `1234.5` | `'"Total: "0,0.00'` | `Total: 1,234.50` |
| `1234.5` | `'0.0 "km/h"'` | `1234.5 km/h` |
| `0.25` | `'0% "off"'` | `25% off` |
| `5` | `'0 "boxes of $5"'` | `5 boxes of $5` |
| `12` | `'0 "o'clock"'` | `12 o'clock` |
| `1234.5` | `''USD' 0,0.00'` | `USD 1,234.50` |
| `3` | `'"No. "0'` | `No. 3` |
| `1500000` | `'0.0a "users"'` | `1.5m users` |

To print a double quote, use single quotes around it, and the other way round.

## Signs and text

A minus sign is printed after quoted text at the start, right in front of the number or the currency symbol:

| Value | Pattern | Result |
| --- | --- | --- |
| `-1234.5` | `'"Total: "0,0.00'` | `Total: -1,234.50` |
| `-1234.5` | `'"Total: "$0,0.00'` | `Total: -$1,234.50` |
| `-1234.5` | `'"Balance "(0,0.00)'` | `Balance (1,234.50)` |
| `-5` | `'0 "°C"'` | `-5 °C` |

## Text without quotes

Characters that mean nothing in a pattern are printed as they are, so simple cases work without quotes:

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.5` | `'0,0.00 USD'` | `1,234.50 USD` |
| `1234.5` | `'CAD 0,0'` | `CAD 1,235` |
| `5` | `'# 0'` | `# 5` |
| `72` | `'0 kg'` | `72 kg` |

The characters to watch are the ones patterns use: `0 , . [ ] ( ) + - $ %` and the letters `a`, `b`, `o`, `e` in certain positions (`0a`, `0 b`, `0o`, `e+0`), plus `BPS` and `:`. When your text contains one of them, quote it:

| Value | Pattern | Result |
| --- | --- | --- |
| `5` | `'0 "bananas"'` | `5 bananas` |
| `1500` | `'0,0 "a month"'` | `1,500 a month` |
| `0.5` | `'0.0 "(approx.)"'` | `0.5 (approx.)` |
| `100` | `'0 "%"'` | `100 %` |

## In code

In JavaScript, write the pattern in the other kind of quotes or a template literal:

```js
numeral(42).format('0 "items"') // '42 items'
numeral(42).format("0 'items'") // '42 items'
numeral(42).format(`0 "${'things'}"`) // '42 things'
```

## From a format

A [custom format](/guide/custom-formats) inserts computed text with `numeral._.literal(text)`, which protects it the same way quotes do.
