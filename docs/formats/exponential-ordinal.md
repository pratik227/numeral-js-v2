---
title: Exponential & Ordinals
description: Exponential (scientific) notation and ordinal suffixes in numeral-v2, with locale-specific ordinals and parsing.
---

# Exponential & Ordinals

## Exponential

`e+0` in the pattern prints the number in scientific notation. The number part of the pattern formats the mantissa.

<llm-exclude>

<ClientOnly><TryIt value="1234567.891" format="0.00e+0" /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `0` | `'0e+0'` | `0e+0` |
| `1234567.891` | `'0e+0'` | `1e+6` |
| `1234567.891` | `'0.00e+0'` | `1.23e+6` |
| `1234567.891` | `'0.0[000]e+0'` | `1.2346e+6` |
| `0.000123` | `'0.00e+0'` | `1.23e-4` |
| `-1000830298` | `'0.0[000]e+0'` | `-1.0008e+9` |
| `999999` | `'0.0e+0'` | `1.0e+6` |
| `1e21` | `'0.00e+0'` | `1.00e+21` |
| `1e-7` | `'0.0e+0'` | `1.0e-7` |

When rounding the mantissa reaches 10, the exponent moves up: `999999` as `'0.0e+0'` is `1.0e+6`, not `10.0e+5`.

### Reading exponents

```js
numeral('1.23e+5').value() // 123000
numeral('1.23e-5').value() // 0.0000123
numeral('1E3').value() // 1000
numeral('-2.5e-3').value() // -0.0025
```

## Ordinals

`o` after the number appends the ordinal suffix of the locale.

| Value | Pattern | Result |
| --- | --- | --- |
| `1` | `'0o'` | `1st` |
| `2` | `'0o'` | `2nd` |
| `3` | `'0o'` | `3rd` |
| `4` | `'0o'` | `4th` |
| `11` | `'0o'` | `11th` |
| `22` | `'0o'` | `22nd` |
| `113` | `'0o'` | `113th` |
| `1000` | `'0,0o'` | `1,000th` |
| `52` | `'0 o'` | `52 nd` |
| `1.6` | `'0o'` | `2nd` |

The suffix belongs to the number that is printed: `1.6` rounds to `2`, so it is `2nd`.

A pattern that is just `o` gives the suffix alone, for example to put it in a `<sup>`:

```js
numeral(1).format('o') // 'st'
numeral(22).format('o') // 'nd'
```

### Other locales

| Value | Pattern | Result |
| --- | --- | --- |
| `1` | `'0o'` | `1er` |
| `2` | `'0o'` | `2e` |
| `2` | `'0o'` | `2.` |
| `2` | `'0o'` | `2do` |
| `1` | `'0o'` | `1ste` |
| `2` | `'0o'` | `2:a` |
| `3` | `'0o'` | `3'üncü` |
| `3` | `'0o'` | `3번째` |

The rows use `fr` (twice), `de`, `es`, `nl-nl`, `sv-se`, `tr` and `ko`.

Each locale defines `ordinal(number)`. Languages whose ordinals depend on grammatical gender or case get the most common form. You can [override it](/locales/custom).

### Reading ordinals

```js
numeral('23rd').value() // 23
numeral('1st').value() // 1
```
