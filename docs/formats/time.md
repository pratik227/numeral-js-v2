---
title: Time
description: Duration patterns in numeral-v2 that format seconds as hours, minutes and seconds, or in the units you choose (days, hours and minutes, minutes and seconds), with fractions of a second, grouped hours, negative durations, and parsing.
---

# Time

A pattern with `0:0` formats a number of **seconds** as hours, minutes and seconds.

<llm-exclude>

<ClientOnly><TryIt value="63846" format="00:00:00" /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `0` | `'00:00:00'` | `0:00:00` |
| `25` | `'00:00:00'` | `0:00:25` |
| `238` | `'00:00:00'` | `0:03:58` |
| `63846` | `'00:00:00'` | `17:44:06` |
| `359999` | `'00:00:00'` | `99:59:59` |
| `59.6` | `'00:00:00'` | `0:01:00` |
| `3599.5` | `'00:00:00'` | `1:00:00` |
| `-90` | `'00:00:00'` | `-0:01:30` |

The seconds are rounded before they are split up, so you get `0:01:00` and never `0:00:60`. Hours are not limited to 24 and are not padded.

## Fractions of a second

Add decimals to the pattern:

| Value | Pattern | Result |
| --- | --- | --- |
| `90.5` | `'00:00:00.0'` | `0:01:30.5` |
| `90.5` | `'00:00:00.000'` | `0:01:30.500` |
| `3.14159` | `'00:00:00.00'` | `0:00:03.14` |

## Long durations

A comma groups the hours:

| Value | Pattern | Result |
| --- | --- | --- |
| `4000000` | `'00:00:00'` | `1111:06:40` |
| `4000000` | `'0,0:00:00'` | `1,111:06:40` |

## Text

Other text in the pattern is kept:

| Value | Pattern | Result |
| --- | --- | --- |
| `3725` | `'00:00:00 "elapsed"'` | `1:02:05 elapsed` |
| `3725` | `'"T+"00:00:00'` | `T+1:02:05` |

## Reading time

```js
numeral('0:00:25').value() // 25
numeral('17:44:06').value() // 63846
numeral('2:30').value() // 150
numeral('-0:01:30').value() // -90
numeral('0:01:30.5').value() // 90.5
```

Three parts are hours, minutes and seconds. Two parts are minutes and seconds.

## Choosing the units

A pattern of letters picks the units itself: `d` days, `h` hours, `m` minutes, `s` seconds. One letter prints the number as it is, two letters pad it to two digits.

| Value | Pattern | Result |
| --- | --- | --- |
| `34200` | `'hh:mm'` | `09:30` |
| `34200` | `'h:mm'` | `9:30` |
| `3725` | `'mm:ss'` | `62:05` |
| `3725` | `'h:mm:ss'` | `1:02:05` |
| `177000` | `'d:hh:mm:ss'` | `2:01:10:00` |
| `177000` | `'d "days" h "hours" m "min"'` | `2 days 1 hours 10 min` |
| `129600` | `'d"d" hh"h"'` | `1d 12h` |
| `45` | `'s "seconds"'` | `45 seconds` |

Two rules decide what is printed:

- The **largest** unit in the pattern takes everything above it. Without `d`, the hours go past 24; without `h`, the minutes go past 60.
- The value is rounded to the **smallest** unit in the pattern. `'hh:mm'` rounds to minutes.

| Value | Pattern | Result |
| --- | --- | --- |
| `90000` | `'h:mm'` | `25:00` |
| `3725` | `'m "min"'` | `62 min` |
| `34229` | `'hh:mm'` | `09:30` |
| `34230` | `'hh:mm'` | `09:31` |
| `-3725` | `'h:mm'` | `-1:02` |

Rounding follows the [rounding mode](/guide/precision), so pass `'floor'` for a clock that only moves on when the minute is over:

```js
numeral(34259).format('hh:mm') // '09:31'
numeral(34259).format('hh:mm', 'floor') // '09:30'
```

`S` after the seconds adds fractions of a second:

| Value | Pattern | Result |
| --- | --- | --- |
| `1.2345` | `'s.SSS "s"'` | `1.235 s` |
| `3725.5` | `'mm:ss.S'` | `62:05.5` |

Letters are units only in a pattern without a `0`. After a number they are text, as they always were:

| Value | Pattern | Result |
| --- | --- | --- |
| `5` | `'0 m'` | `5 m` |
| `2.5` | `'0.0 h'` | `2.5 h` |

::: tip
`'00:00'` is the same as `'00:00:00'` and prints hours, minutes and seconds. For two parts, say which ones you mean: `'hh:mm'` or `'mm:ss'`.
:::
