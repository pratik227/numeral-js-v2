---
title: SI Prefixes
description: SI prefix patterns in numeral-v2 that scale a number by thousands and print k, M, G, m, µ, n and the other metric prefixes, with a unit such as W, Hz or F.
---

# SI Prefixes

`si` after the number scales it in steps of a thousand and prints the metric prefix: k, M, G upwards and m, µ, n downwards. Write the unit in quotes behind it.

<llm-exclude>

<ClientOnly><TryIt value="0.0000022" format='0.0 si"F"' /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `1500` | `'0.0 si"W"'` | `1.5 kW` |
| `2400000000` | `'0.0 si"Hz"'` | `2.4 GHz` |
| `0.0015` | `'0.0 si"A"'` | `1.5 mA` |
| `0.0000022` | `'0.0 si"F"'` | `2.2 µF` |
| `5` | `'0.0 si"W"'` | `5.0 W` |
| `0` | `'0 si"m"'` | `0 m` |
| `-4700` | `'0.0 si"Ω"'` | `-4.7 kΩ` |
| `45495404.22` | `'0 si'` | `45 M` |

With [significant digits](/formats/numbers#significant-digits) the result has the same length for any size:

| Value | Pattern | Result |
| --- | --- | --- |
| `1234` | `'@@@ si"g"'` | `1.23 kg` |
| `12345678` | `'@@@ si"g"'` | `12.3 Mg` |
| `0.00012345` | `'@@@ si"g"'` | `123 µg` |

## The prefixes

| Prefix | Factor | Prefix | Factor |
| --- | --- | --- | --- |
| `k` kilo | 10³ | `m` milli | 10⁻³ |
| `M` mega | 10⁶ | `µ` micro | 10⁻⁶ |
| `G` giga | 10⁹ | `n` nano | 10⁻⁹ |
| `T` tera | 10¹² | `p` pico | 10⁻¹² |
| `P` peta | 10¹⁵ | `f` femto | 10⁻¹⁵ |
| `E` exa | 10¹⁸ | `a` atto | 10⁻¹⁸ |
| `Z` zetta | 10²¹ | `z` zepto | 10⁻²¹ |
| `Y` yotta | 10²⁴ | `y` yocto | 10⁻²⁴ |
| `R` ronna | 10²⁷ | `r` ronto | 10⁻²⁷ |
| `Q` quetta | 10³⁰ | `q` quecto | 10⁻³⁰ |

Rounding moves on to the next prefix when it gets there:

| Value | Pattern | Result |
| --- | --- | --- |
| `999960` | `'0.0 si"Hz"'` | `1.0 MHz` |
| `0.00099996` | `'0.0 si"g"'` | `1.0 mg` |

## si or a

`a` abbreviates the way people write money and counts: `k`, `m`, `b`, `t`, in the words of the locale, and never below a thousand. `si` is the metric system: one set of letters everywhere, in both directions.

| Value | Pattern | Result |
| --- | --- | --- |
| `45495404.22` | `'0 a'` | `45 m` |
| `45495404.22` | `'0 si'` | `45 M` |
| `0.0025` | `'0.0 a'` | `0.0` |
| `0.0025` | `'0.0 si'` | `2.5 m` |

Strings with SI prefixes are not read back: `m` would be milli here and a million there.
