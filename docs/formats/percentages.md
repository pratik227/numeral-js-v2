---
title: Percentages & Basis Points
description: Percentage and basis point patterns in numeral-v2, exact scaling by 100, the scalePercentBy100 option, and parsing percent strings.
---

# Percentages & Basis Points

## Percentages

A `%` in the pattern multiplies the value by 100 and prints the sign where you put it.

<llm-exclude>

<ClientOnly><TryIt value="0.2567" format="0.0%" /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `1` | `'0%'` | `100%` |
| `0.2567` | `'0%'` | `26%` |
| `0.2567` | `'0.00%'` | `25.67%` |
| `0.2567` | `'0.0 %'` | `25.7 %` |
| `0.5` | `'0.[00]%'` | `50%` |
| `-0.43` | `'0%'` | `-43%` |
| `-0.43` | `'(0%)'` | `(43%)` |
| `0.43` | `'+0%'` | `+43%` |
| `12.5` | `'0,0%'` | `1,250%` |
| `0.07` | `'0%'` | `7%` |

The value is scaled by moving its decimal point, so there are no float errors: `0.07` is `7%`, not `7.000000000000001%`.

### Values that are already percentages

If your data holds `25` for 25%, turn the scaling off:

```js
numeral(25, { scalePercentBy100: false }).format('0%') // '25%'

// or for everything
numeral.options.scalePercentBy100 = false
numeral(25).format('0.0%') // '25.0%'
numeral('25%').value() // 25
```

### Reading percentages

```js
numeral('25%').value() // 0.25
numeral('7%').value() // 0.07
numeral('33.63 %').value() // 0.3363
numeral('-76%').value() // -0.76
```

## Basis points

A basis point is a hundredth of a percent. `BPS` in the pattern multiplies the value by 10,000:

| Value | Pattern | Result |
| --- | --- | --- |
| `0.0025` | `'0BPS'` | `25BPS` |
| `0.0025` | `'0 BPS'` | `25 BPS` |
| `0.000125` | `'0.00 BPS'` | `1.25 BPS` |
| `0.15` | `'0,0 BPS'` | `1,500 BPS` |
| `-0.0005` | `'0 BPS'` | `-5 BPS` |

```js
numeral('25 BPS').value() // 0.0025
numeral('1,500BPS').value() // 0.15
```

## Per mille and other scales

Anything else is a short [custom format](/guide/custom-formats#a-unit-with-a-scale).
