---
title: Numbers
description: Number patterns in numeral-v2 covering thousands delimiters, fixed and optional decimals, leading zeros, signs, parentheses and abbreviations (k, m, b, t) with forced units.
---

# Numbers

## Thousands

A comma in the pattern turns on digit grouping with the locale's delimiter and [group size](/locales/custom#grouping).

| Value | Pattern | Result |
| --- | --- | --- |
| `1234567` | `'0,0'` | `1,234,567` |
| `1234567` | `'0'` | `1234567` |
| `123` | `'0,0'` | `123` |
| `1234567` | `'0,0'` | `1.234.567` |
| `1234567` | `'0,0'` | `1 234 567` |
| `1234567` | `'0,0'` | `12,34,567` |

The third and following rows use the `de`, `fr` and `en-in` locales.

## Decimals

Zeros after the point are the number of decimals. Brackets make them optional.

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.5678` | `'0.00'` | `1234.57` |
| `1234` | `'0.00'` | `1234.00` |
| `1234.5` | `'0.[00]'` | `1234.5` |
| `1234` | `'0.[00]'` | `1234` |
| `1234.5678` | `'0.0[00]'` | `1234.568` |
| `1234.5` | `'0.0[00]'` | `1234.5` |
| `1234` | `'0[.]00'` | `1234` |
| `1234.5` | `'0[.]00'` | `1234.50` |
| `0.75` | `'.00'` | `.75` |
| `1234.5678` | `'0'` | `1235` |

- `0.[00]`: up to two decimals, no trailing zeros.
- `0.0[00]`: at least one decimal, up to three.
- `0[.]00`: two decimals, or none at all for whole numbers.

## Leading zeros

Zeros before the point (or before the first comma) are the minimum number of integer digits.

| Value | Pattern | Result |
| --- | --- | --- |
| `5` | `'000'` | `005` |
| `1234` | `'000'` | `1234` |
| `5` | `'000.00'` | `005.00` |
| `1000` | `'0000000,0'` | `0,001,000` |
| `-5` | `'000'` | `-005` |

## Signs

| Value | Pattern | Result |
| --- | --- | --- |
| `-1234` | `'0,0'` | `-1,234` |
| `-1234` | `'(0,0)'` | `(1,234)` |
| `1234` | `'(0,0)'` | `1,234` |
| `1234` | `'+0,0'` | `+1,234` |
| `-1234` | `'+0,0'` | `-1,234` |
| `-1234` | `'0,0-'` | `1,234-` |
| `-0.004` | `'0.00'` | `0.00` |
| `-0.004` | `'(0.00)'` | `0.00` |

A number that rounds to zero is not negative: you never get `-0.00` or `(0.00)`.

## Abbreviations

`a` scales the number to the largest unit it reaches and appends the unit's symbol. In English the units are `k` (thousand), `m` (million), `b` (billion) and `t` (trillion).

| Value | Pattern | Result |
| --- | --- | --- |
| `950` | `'0a'` | `950` |
| `1460` | `'0a'` | `1k` |
| `1460` | `'0.0a'` | `1.5k` |
| `1230974` | `'0.0a'` | `1.2m` |
| `1230974` | `'0.00 a'` | `1.23 m` |
| `1500000000` | `'0.0a'` | `1.5b` |
| `2500000000000` | `'0a'` | `3t` |
| `-104000` | `'0a'` | `-104k` |

When rounding reaches the next unit, the next unit is used:

| Value | Pattern | Result |
| --- | --- | --- |
| `999499` | `'0a'` | `999k` |
| `999500` | `'0a'` | `1m` |
| `999999` | `'0.0a'` | `1.0m` |
| `999999999` | `'0.00a'` | `1.00b` |

### Forcing a unit

`ak`, `am`, `ab` and `at` always use thousands, millions, billions or trillions:

| Value | Pattern | Result |
| --- | --- | --- |
| `1230974` | `'0.0ak'` | `1231.0k` |
| `1230974` | `'0,0 ak'` | `1,231 k` |
| `150` | `'0.0 ak'` | `0.2 k` |
| `1230974` | `'0.000 am'` | `1.231 m` |
| `1500000000` | `'0 am'` | `1500 m` |

### Other locales

The symbols and the size of the units come from the locale:

| Value | Pattern | Result |
| --- | --- | --- |
| `1230974` | `'0.0a'` | `1,2m` |
| `1230974` | `'0.0a'` | `1,2m` |
| `1230974` | `'0.0a'` | `1,2млн.` |
| `1230974` | `'0.0a'` | `12.3L` |
| `123456789` | `'0.0a'` | `12.3Cr` |
| `123456789` | `'0.0a'` | `1.2億` |
| `123456789` | `'0.0a'` | `1.2亿` |

The rows use `de`, `fr`, `ru`, `en-in` (twice), `ja` and `zh-cn`. Indian locales count in [lakh and crore](/locales/indian), and Chinese, Japanese and Korean in myriads (10⁴, 10⁸, 10¹²).

### a and text

`a` abbreviates only where it stands on its own after the number. Inside a word it is text:

| Value | Pattern | Result |
| --- | --- | --- |
| `1500` | `'0a'` | `2k` |
| `1500` | `'0 apples'` | `1500 apples` |
| `1500` | `'0a "a day"'` | `2k a day` |

Quote text to be safe: see [Text in Patterns](/formats/text).
