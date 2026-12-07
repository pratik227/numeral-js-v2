---
title: Words & Roman Numerals
description: Spell numbers in words with numeral-v2 (English, Indian English with lakh and crore, Hindi, or your own language), write amounts of money in words, and format Roman numerals.
---

# Words & Roman Numerals

## Words

The pattern `words` spells the number out. The case of the keyword is the case of the result.

<llm-exclude>

<ClientOnly><TryIt value="1234" format='Words' /></ClientOnly>

</llm-exclude>

| Value | Pattern | Result |
| --- | --- | --- |
| `42` | `'words'` | `forty-two` |
| `1234` | `'words'` | `one thousand two hundred thirty-four` |
| `1234` | `'Words'` | `One Thousand Two Hundred Thirty-Four` |
| `1234` | `'WORDS'` | `ONE THOUSAND TWO HUNDRED THIRTY-FOUR` |
| `1234567.89` | `'words'` | `one million two hundred thirty-four thousand five hundred sixty-seven point eight nine` |
| `-12.05` | `'words'` | `minus twelve point zero five` |
| `0` | `'words'` | `zero` |

Decimals are read digit by digit. Text around the keyword is kept:

| Value | Pattern | Result |
| --- | --- | --- |
| `5` | `'"Total: "words'` | `Total: five` |
| `3` | `'Words" of them"'` | `Three of them` |

### Money

`$words` rounds to hundredths and names the currency of the locale:

| Value | Pattern | Result |
| --- | --- | --- |
| `1234.5` | `'$words'` | `one thousand two hundred thirty-four dollars and fifty cents` |
| `1` | `'$words'` | `one dollar` |
| `0.45` | `'$words'` | `forty-five cents` |
| `1234.56` | `'$words'` | `one thousand two hundred and thirty-four pounds and fifty-six pence` |
| `123456.5` | `'$Words" only"'` | `One Lakh Twenty-Three Thousand Four Hundred and Fifty-Six Rupees and Fifty Paise only` |
| `1234567.25` | `'$words'` | `बारह लाख चौंतीस हज़ार पाँच सौ सड़सठ रुपये और पच्चीस पैसे` |

The last three rows use the `en-gb`, `en-in` and `hi` locales.

### Languages

| Locale | Spelling |
| --- | --- |
| `en` | American English: "one hundred one" |
| `en-gb`, `en-au`, `en-ie`, `en-za` | with "and": "one hundred and one" |
| `en-in` | with "and", in lakh and crore |
| `hi` | Hindi, in लाख and करोड़ |
| every other locale | English, until the locale [defines its words](/locales/custom#words) |

| Value | Pattern | Result |
| --- | --- | --- |
| `1001` | `'words'` | `one thousand one` |
| `1001` | `'words'` | `one thousand and one` |
| `123456789` | `'words'` | `twelve crore thirty-four lakh fifty-six thousand seven hundred and eighty-nine` |
| `123456` | `'words'` | `एक लाख तेईस हज़ार चार सौ छप्पन` |

### Large numbers

Pass a string or a BigInt and every digit is spelled:

```js
numeral('9007199254740993').format('words') // 'nine quadrillion seven trillion one hundred ninety-nine billion two hundred fifty-four million seven hundred forty thousand nine hundred ninety-three'
numeral(10n ** 33n).format('words') // 'one decillion'
```

### words and numbers

The keyword stands for the whole number, so its pattern has no `0`. Next to a number, `words` is text, as it always was:

| Value | Pattern | Result |
| --- | --- | --- |
| `1234` | `'0,0 words'` | `1,234 words` |

## Roman numerals

| Value | Pattern | Result |
| --- | --- | --- |
| `1987` | `'ROMAN'` | `MCMLXXXVII` |
| `1987` | `'roman'` | `mcmlxxxvii` |
| `2024` | `'"Anno "ROMAN'` | `Anno MMXXIV` |
| `14` | `'ROMAN'` | `XIV` |
| `2.6` | `'ROMAN'` | `III` |
| `0` | `'ROMAN'` | `N` |

The number is rounded to a whole first, and zero is `N` (*nulla*). From 4,000 on, a bar over a numeral multiplies it by a thousand, which reaches 3,999,999. Larger numbers are printed in digits.

| Value | Pattern | Result |
| --- | --- | --- |
| `4000` | `'ROMAN'` | `I̅V̅` |
| `1234567` | `'ROMAN'` | `M̅C̅C̅X̅X̅X̅I̅V̅DLXVII` |
| `5000000` | `'ROMAN'` | `5000000` |

Roman numerals are not read back: `numeral('XL')` would turn every shirt size into a number.
