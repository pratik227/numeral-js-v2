---
title: Bytes
description: Byte patterns in numeral-v2 with decimal (KB, MB, GB) and binary (KiB, MiB, GiB) units, negative and fractional sizes, and parsing byte strings.
---

# Bytes

`b` formats a number of bytes with decimal units (1 KB = 1000 B). `ib` uses binary units (1 KiB = 1024 B).

<llm-exclude>

<ClientOnly><TryIt value="5368709120" format="0.0 ib" /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `100` | `'0b'` | `100B` |
| `2048` | `'0 b'` | `2 KB` |
| `2048` | `'0 ib'` | `2 KiB` |
| `7884486213` | `'0.0b'` | `7.9GB` |
| `7884486213` | `'0.0 ib'` | `7.3 GiB` |
| `3467479682787` | `'0.000 b'` | `3.467 TB` |
| `3467479682787` | `'0.000 ib'` | `3.154 TiB` |
| `5368709120` | `'0,0.00 ib'` | `5.00 GiB` |
| `0` | `'0.0 b'` | `0.0 B` |
| `-1048576` | `'0 ib'` | `-1 MiB` |
| `0.5` | `'0.0 b'` | `0.5 B` |

The units go up to yottabytes: B, KB, MB, GB, TB, PB, EB, ZB, YB and B, KiB, MiB, GiB, TiB, PiB, EiB, ZiB, YiB.

Rounding moves on to the next unit when it gets there:

| Value | Pattern | Result |
| --- | --- | --- |
| `999999` | `'0.0 b'` | `1.0 MB` |
| `1048575` | `'0 ib'` | `1 MiB` |

## Reading bytes

A byte unit directly after the number is read back:

```js
numeral('100B').value() // 100
numeral('2 KB').value() // 2000
numeral('2 KiB').value() // 2048
numeral('7.3 GiB').value() // 7838315315.2
numeral('1.5 TB').value() // 1500000000000
```

Currency codes that merely contain a `B` are not bytes:

```js
numeral('100 GBP').value() // 100
numeral('BRL 100').value() // 100
```

## Bits and transfer rates

Write the unit as text and scale the value yourself:

```js
const bytesPerSecond = 1536000
numeral(bytesPerSecond).format('0.0 b') + '/s' // '1.5 MB/s'
numeral(bytesPerSecond * 8).format('0.0a') + 'bit/s' // '12.3mbit/s'
```
