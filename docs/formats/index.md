---
title: Pattern Syntax
description: Complete reference of the numeral-v2 pattern language with every character, how patterns are matched to formats, and a cheat sheet of common patterns with their output.
---

# Pattern Syntax

A pattern is a picture of the formatted number. numeral-v2 reads it once, caches it, and prints every part where you wrote it.

<llm-exclude>

<ClientOnly><TryIt value="-1234567.891" format="($ 0,0.00 a)" /></ClientOnly>

</llm-exclude>

## Characters

| Character | Meaning |
| --- | --- |
| `0` | A digit. `000` pads the integer part to three digits. |
| `@` | A significant digit, in place of `0`. → [Significant digits](/formats/numbers#significant-digits) |
| `,` | Use the thousands delimiter. One comma anywhere in the number is enough. |
| `.` | Decimal point. The zeros after it set the number of decimals. A leading `.` (`'.00'`) drops the integer part. |
| `[` `]` | Optional: `0.[00]` drops trailing zeros, `0[.]00` drops the decimals when all are zero. |
| `[*]` | As many decimals as the number has: `0.[*]`. |
| `(` `)` | Wrap negative numbers in parentheses instead of a minus sign. |
| `-` | Where the minus sign goes. Without it, the minus is printed first. |
| `+` | Always print a sign: `+` for positive numbers, `-` for negative ones. |
| `a` | Abbreviate with the largest fitting unit. `ak`, `am`, `ab`, `at` force a unit, `a[K,M,B,T]` gives the symbols. |
| `$` | The currency symbol. → [Currency](/formats/currency) |
| `%` | Percentage. → [Percentages](/formats/percentages) |
| `BPS` | Basis points. → [Percentages](/formats/percentages#basis-points) |
| `b`, `ib` | Bytes. `b[GB]` fixes the unit. → [Bytes](/formats/bytes) |
| `si` | Metric prefix. → [SI Prefixes](/formats/si) |
| `o` | Ordinal suffix. → [Ordinals](/formats/exponential-ordinal#ordinals) |
| `e+0` | Exponent. → [Exponential](/formats/exponential-ordinal) |
| `0:00:00` | Duration. → [Time](/formats/time) |
| `d` `h` `m` `s` | Duration in the units you choose: `hh:mm`. → [Time](/formats/time#choosing-the-units) |
| `0/0` | Fraction. → [Fractions](/formats/fractions) |
| `words` | The number in words. → [Words](/formats/words) |
| `ROMAN` | Roman numerals. → [Roman numerals](/formats/words#roman-numerals) |
| `"…"`, `'…'` | Literal text. → [Text in Patterns](/formats/text) |
| anything else | Printed as it is: spaces, letters, symbols. |

The delimiters in a pattern are always `,` and `.`. What is printed comes from the [locale](/locales/): `'0,0.00'` gives `1.234,50` in German.

## Cheat sheet

| Value | Pattern | Result |
| --- | --- | --- |
| `1234567.891` | `'0,0'` | `1,234,568` |
| `1234567.891` | `'0,0.00'` | `1,234,567.89` |
| `1234567.891` | `'0.0a'` | `1.2m` |
| `1234567.891` | `'0.00 a'` | `1.23 m` |
| `1234567.891` | `'$0,0.00'` | `$1,234,567.89` |
| `1234567.891` | `'$ 0,0[.]00'` | `$ 1,234,567.89` |
| `-1234567.891` | `'($0,0)'` | `($1,234,568)` |
| `1234567.891` | `'0,0.00 $'` | `1,234,567.89 $` |
| `0.2567` | `'0%'` | `26%` |
| `0.2567` | `'0.00%'` | `25.67%` |
| `0.2567` | `'0BPS'` | `2567BPS` |
| `1234567` | `'0.0 b'` | `1.2 MB` |
| `1234567` | `'0.00 ib'` | `1.18 MiB` |
| `21` | `'0o'` | `21st` |
| `3725` | `'00:00:00'` | `1:02:05` |
| `1234567.891` | `'0.00e+0'` | `1.23e+6` |
| `1234567.891` | `'0,0 "units"'` | `1,234,568 units` |
| `5` | `'00000'` | `00005` |
| `0.5` | `'0.[000]'` | `0.5` |
| `1234.5` | `'+0,0.0'` | `+1,234.5` |
| `1242050` | `'$@@@a'` | `$1.24m` |
| `1234.5678` | `'0.[*]'` | `1234.5678` |
| `1234567` | `'0.0a[K,M,B,T]'` | `1.2M` |
| `863052881920` | `'0.0 b[TB]'` | `0.9 TB` |
| `0.0000022` | `'0.0 si"F"'` | `2.2 µF` |
| `34200` | `'hh:mm'` | `09:30` |
| `177000` | `'d"d" h"h"'` | `2d 1h` |
| `2.375` | `'0 0/0'` | `2 3/8` |
| `1234` | `'words'` | `one thousand two hundred thirty-four` |
| `1234.5` | `'$words'` | `one thousand two hundred thirty-four dollars and fifty cents` |
| `1987` | `'ROMAN'` | `MCMLXXXVII` |

## How a pattern is matched

1. Quoted text is set aside so that nothing inside it is interpreted.
2. [Formats you registered](/guide/custom-formats) are asked first, then the built-in ones: words, Roman numerals, fractions, SI prefixes, basis points, bytes, currency, exponential, ordinal, percentage and time. The first whose rule matches formats the number.
3. Otherwise the pattern is a plain number pattern.

A pattern holds one number. Formats can be combined where it makes sense, for example `'$0.0a'` (currency and abbreviation) or `'(0.0%)'`.

## Spaces

Spaces are printed where you put them: `'$ 0,0'`, `'0,0 $'`, `'0 a'`, `'0 %'`, `'0 b'`. When a sign or an abbreviation prints nothing, the space next to it is dropped as well, so `'0 a'` gives `999` and not `999 `.

Set the [`nonBreakingSpace` option](/guide/options#nonbreakingspace) to print non-breaking spaces.
