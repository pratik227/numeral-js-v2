---
title: Time
description: Duration patterns in numeral-v2 that format seconds as hours, minutes and seconds, with fractions of a second, grouped hours, negative durations, and parsing.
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

## Days, or hours and minutes only

The time format always prints hours, minutes and seconds. For another layout, compute the parts and format them as numbers, or register a [custom format](/guide/custom-formats):

```js
const seconds = 200000
const days = Math.floor(seconds / 86400)

days + 'd ' + numeral(seconds % 86400).format('00:00:00') // '2d 7:33:20'
```
