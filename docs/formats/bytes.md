---
title: Bytes
description: Byte patterns in numeral-v2 with decimal (KB, MB, GB) and binary (KiB, MiB, GiB) units, a fixed unit or a list of units, whole bytes, negative and fractional sizes, and parsing byte strings.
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

## Choosing the units

A list after `b` or `ib` names the units that may be used. With one unit, every value is printed in it, so sizes line up:

| Value | Pattern | Result |
| --- | --- | --- |
| `863052881920` | `'0.0 b[TB]'` | `0.9 TB` |
| `1739829796864` | `'0.0 b[TB]'` | `1.7 TB` |
| `863052881920` | `'0,0.0 b[GB]'` | `863.1 GB` |
| `5368709120` | `'0 ib[MiB]'` | `5120 MiB` |

With several, the largest one the value reaches is used, and the smallest for anything below:

| Value | Pattern | Result |
| --- | --- | --- |
| `500` | `'0.0 b[KB,MB]'` | `0.5 KB` |
| `1500000` | `'0.0 b[KB,MB]'` | `1.5 MB` |
| `2500000000` | `'0,0.0 b[KB,MB]'` | `2,500.0 MB` |

The units are printed the way the list writes them:

| Value | Pattern | Result |
| --- | --- | --- |
| `1500000` | `'0.0 b[kb,mb,gb]'` | `1.5 mb` |

## Whole bytes

Nobody has half a byte. With the [`wholeBytes` option](/guide/options#wholebytes), a plain count of bytes is printed without decimals while larger units keep them:

```js
numeral(512, { wholeBytes: true }).format('0.0 b') // '512 B'
numeral(1536, { wholeBytes: true }).format('0.0 b') // '1.5 KB'
numeral(512).format('0.0 b') // '512.0 B'
```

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
