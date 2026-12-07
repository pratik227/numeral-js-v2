---
title: Fractions
description: Fraction patterns in numeral-v2 with mixed and improper fractions, the size of the denominator, fixed denominators such as eighths, and reading fractions back into numbers.
---

# Fractions

A slash between zeros prints the number as a fraction. `'0 0/0'` writes the whole part and then the fraction. `'0/0'` puts everything over the denominator.

<llm-exclude>

<ClientOnly><TryIt value="2.375" format='0 0/0' /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `1.5` | `'0 0/0'` | `1 1/2` |
| `0.75` | `'0 0/0'` | `3/4` |
| `2` | `'0 0/0'` | `2` |
| `-2.25` | `'0 0/0'` | `-2 1/4` |
| `1234.5` | `'0,0 0/0'` | `1,234 1/2` |
| `1.5` | `'0/0'` | `3/2` |
| `3` | `'0/0'` | `3` |

A whole number is printed without a fraction, and a number below one without a whole part.

## How precise

The zeros after the slash are the digits the denominator may have. numeral-v2 finds the closest fraction that fits:

| Value | Pattern | Result |
| --- | --- | --- |
| `3.14159265` | `'0 0/0'` | `3 1/7` |
| `3.14159265` | `'0 00/00'` | `3 14/99` |
| `3.14159265` | `'0 000/000'` | `3 16/113` |
| `0.333333` | `'0 0/0'` | `1/3` |
| `0.1` | `'0 0/0'` | `1/9` |
| `0.1` | `'0 00/00'` | `1/10` |
| `0.99` | `'0 0/0'` | `1` |

## A fixed denominator

A number after the slash fixes the denominator: `'0 0/8'` counts in eighths. The fraction is rounded to it and, as in a spreadsheet, not reduced:

| Value | Pattern | Result |
| --- | --- | --- |
| `2.375` | `'0 0/8'` | `2 3/8` |
| `2.5` | `'0 0/8'` | `2 4/8` |
| `2.97` | `'0 0/8'` | `3` |
| `0.3` | `'0/16'` | `5/16` |
| `5.26` | `'0 0/4'` | `5 1/4` |

## Text

| Value | Pattern | Result |
| --- | --- | --- |
| `5.25` | `'0 0/0"″"'` | `5 1/4″` |
| `0.5` | `'0 0/0 "cup"'` | `1/2 cup` |

## Reading fractions

```js
numeral('1/4').value() // 0.25
numeral('1 1/2').value() // 1.5
numeral('-2 1/4').value() // -2.25
numeral('1/3').value() // 0.3333333333333333
numeral('1/0').value() // null
```

The whole string has to be a fraction. A date is not one:

```js
numeral('12/25/2020').value() // null
```
