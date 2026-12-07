---
title: Using Locales
description: Load and switch locales in numeral-v2, both globally and per number, with fallback rules, the list of all 48 bundled locales and what a locale changes.
---

# Using Locales

A locale tells numeral how a region writes numbers: the thousands and decimal delimiters, how digits are grouped, the abbreviations, the ordinal suffix and the usual currency symbol.

English (`en`) is built in. The others are separate files.

## Load locales

::: code-group

```js [One by one]
import numeral from 'numeral-v2'
import 'numeral-v2/locales/de'
import 'numeral-v2/locales/fr'
```

```js [All of them]
import numeral from 'numeral-v2/locales'
```

```js [CommonJS]
const numeral = require('numeral-v2')
require('numeral-v2/locales/de')
```

```html [Script tags]
<script src="https://unpkg.com/numeral-v2/dist/numeral.min.js"></script>
<script src="https://unpkg.com/numeral-v2/dist/locales/de.min.js"></script>
```

:::

Importing a locale registers it. It does not switch to it. Each locale file also exports its definition as the default export.

## Switch the locale

For everything:

```js
numeral.locale() // 'en'
numeral.locale('fr')
numeral(1234567.891).format('0,0.00 $') // '1 234 567,89 €'
numeral.locale() // 'fr'
```

For one number, without touching the global setting:

```js
numeral(1234567.891, { locale: 'de' }).format('0,0.00 $') // '1.234.567,89 €'
numeral(1234567.891).locale('ja').format('$0,0') // '¥1,234,568'
numeral(1234567.891).format('$0,0.00') // '$1,234,567.89'
```

Per-number locales also apply to parsing: `numeral('1.234,5', { locale: 'de' }).value()` is `1234.5`.

## Fallbacks

`numeral.locale()` accepts the codes browsers and servers give you and finds the closest registered locale:

```js
numeral.locale('de-AT') // 'de'
numeral.locale('pt_BR') // 'pt-br'
numeral.locale('nl') // 'nl-nl'
numeral.locale('nb-NO') // 'no'
numeral.locale('zh-Hans-CN') // 'zh-cn'
numeral.locale(['xx', 'fr-BE']) // 'fr'
```

The order is: the code itself, then shorter prefixes (`de-AT` → `de`), known aliases (`nb` → `no`, `zh-Hans` → `zh-cn`, `zh-Hant` → `zh-tw`), then another region of the same language (`nl` → `nl-nl`). An array is tried in order, which makes `numeral.locale(navigator.languages)` work.

A locale that is not registered is ignored. `numeral.locale()` returns the locale in effect, so compare it with what you asked for to detect that:

```js
numeral.locale('xx-unknown') // 'en'
numeral(1234.5).format('0,0.0') // '1,234.5'
```

## Bundled locales

<llm-exclude>

Change the sample value to see every locale format it.

<ClientOnly><LocaleTable /></ClientOnly>

</llm-exclude>

<llm-only>

The sample value is `1234567.891`, and `2` for the ordinal.

| Key | Locale | `0,0.00` | `$0,0.00` | `0.0a` | `0o` |
| --- | --- | --- | --- | --- | --- |
| `en` | English | `1,234,567.89` | `$1,234,567.89` | `1.2m` | `2nd` |
| `bg` | Bulgarian | `1 234 567,89` | `€1 234 567,89` | `1,2млн` | `2` |
| `bs` | Bosnian | `1.234.567,89` | `KM1.234.567,89` | `1,2 mil.` | `2.` |
| `chs` | Chinese, simplified (legacy key) | `1,234,567.89` | `¥1,234,567.89` | `123.5万` | `2.` |
| `cs` | Czech | `1 234 567,89` | `Kč1 234 567,89` | `1,2mil.` | `2.` |
| `da-dk` | Danish | `1.234.567,89` | `DKK1.234.567,89` | `1,2mio` | `2.` |
| `de` | German | `1.234.567,89` | `€1.234.567,89` | `1,2m` | `2.` |
| `de-ch` | German (Switzerland) | `1'234'567.89` | `CHF1'234'567.89` | `1.2m` | `2.` |
| `el` | Greek | `1.234.567,89` | `€1.234.567,89` | `1,2 εκ.` | `2ος` |
| `en-au` | English (Australia) | `1,234,567.89` | `$1,234,567.89` | `1.2m` | `2nd` |
| `en-gb` | English (United Kingdom) | `1,234,567.89` | `£1,234,567.89` | `1.2m` | `2nd` |
| `en-ie` | English (Ireland) | `1,234,567.89` | `€1,234,567.89` | `1.2m` | `2nd` |
| `en-in` | English (India) | `12,34,567.89` | `₹12,34,567.89` | `12.3L` | `2nd` |
| `en-za` | English (South Africa) | `1 234 567,89` | `R1 234 567,89` | `1,2m` | `2nd` |
| `es` | Spanish | `1.234.567,89` | `$1.234.567,89` | `1,2mm` | `2do` |
| `es-es` | Spanish (Spain) | `1.234.567,89` | `€1.234.567,89` | `1,2mm` | `2do` |
| `et` | Estonian | `1 234 567,89` | `€1 234 567,89` | `1,2 mln` | `2.` |
| `fa` | Persian | `۱٬۲۳۴٬۵۶۷٫۸۹` | `﷼۱٬۲۳۴٬۵۶۷٫۸۹` | `۱٫۲ میلیون` | `۲` |
| `fi` | Finnish | `1 234 567,89` | `€1 234 567,89` | `1,2M` | `2.` |
| `fr` | French | `1 234 567,89` | `€1 234 567,89` | `1,2m` | `2e` |
| `fr-ca` | French (Canada) | `1 234 567,89` | `$1 234 567,89` | `1,2M` | `2e` |
| `fr-ch` | French (Switzerland) | `1'234'567.89` | `CHF1'234'567.89` | `1.2m` | `2e` |
| `hi` | Hindi | `12,34,567.89` | `₹12,34,567.89` | `12.3 लाख` | `2वाँ` |
| `hr` | Croatian | `1.234.567,89` | `€1.234.567,89` | `1,2 mil.` | `2.` |
| `hu` | Hungarian | `1 234 567,89` | ` Ft1 234 567,89` | `1,2M` | `2.` |
| `id` | Indonesian | `1.234.567,89` | `Rp1.234.567,89` | `1,2 jt` | `2.` |
| `in` | English (India), 0.0.x key | `12,34,567.89` | `₹12,34,567.89` | `12.3L` | `2nd` |
| `it` | Italian | `1.234.567,89` | `€1.234.567,89` | `1,2mil` | `2º` |
| `ja` | Japanese | `1,234,567.89` | `¥1,234,567.89` | `123.5万` | `2.` |
| `ko` | Korean | `1,234,567.89` | `₩1,234,567.89` | `123.5만` | `2번째` |
| `lv` | Latvian | `1 234 567,89` | `€1 234 567,89` | `1,2 milj.` | `2.` |
| `nl-be` | Dutch (Belgium) | `1.234.567,89` | `€ 1.234.567,89` | `1,2 mln` | `2de` |
| `nl-nl` | Dutch (Netherlands) | `1.234.567,89` | `€ 1.234.567,89` | `1,2mln` | `2de` |
| `no` | Norwegian | `1 234 567,89` | `kr1 234 567,89` | `1,2m` | `2.` |
| `pl` | Polish | `1 234 567,89` | `PLN1 234 567,89` | `1,2mln` | `2.` |
| `pt-br` | Portuguese (Brazil) | `1.234.567,89` | `R$1.234.567,89` | `1,2milhões` | `2º` |
| `pt-pt` | Portuguese (Portugal) | `1 234 567,89` | `€1 234 567,89` | `1,2m` | `2º` |
| `ro` | Romanian | `1.234.567,89` | `lei1.234.567,89` | `1,2 mil.` | `2.` |
| `ru` | Russian | `1 234 567,89` | `руб.1 234 567,89` | `1,2млн.` | `2.` |
| `ru-ua` | Russian (Ukraine) | `1 234 567,89` | `₴1 234 567,89` | `1,2млн` | `2.` |
| `sk` | Slovak | `1 234 567,89` | `€1 234 567,89` | `1,2mil.` | `2.` |
| `sl` | Slovenian | `1.234.567,89` | `€1.234.567,89` | `1,2mio` | `2.` |
| `sr` | Serbian | `1.234.567,89` | `RSD1.234.567,89` | `1,2 мил.` | `2.` |
| `sv-se` | Swedish | `1 234 567,89` | `kr1 234 567,89` | `1,2 mn` | `2:a` |
| `th` | Thai | `1,234,567.89` | `฿1,234,567.89` | `1.2ล้าน` | `2.` |
| `tr` | Turkish | `1.234.567,89` | `₺1.234.567,89` | `1,2milyon` | `2'nci` |
| `uk-ua` | Ukrainian | `1 234 567,89` | `₴1 234 567,89` | `1,2млн` | `2` |
| `vi` | Vietnamese | `1.234.567,89` | `₫1.234.567,89` | `1,2 triệu` | `2.` |
| `zh-cn` | Chinese, simplified | `1,234,567.89` | `¥1,234,567.89` | `123.5万` | `2.` |
| `zh-tw` | Chinese, traditional | `1,234,567.89` | `NT$1,234,567.89` | `123.5萬` | `2.` |

</llm-only>

Where the currency symbol goes is decided by your pattern, not by the locale: use `'0,0.00 $'` for `1.234,50 €`.

## A locale that is not bundled

Two ways: [write it](/locales/custom) in a few lines, or let the runtime's `Intl` data [build it](/locales/intl):

```js
numeral.register('locale', 'is', numeral.localeFromIntl('is-IS', { currency: 'ISK' }))

numeral(1234567.891, { locale: 'is' }).format('$0,0.00') // 'kr.1.234.567,89'
```

## Read a locale's definition

```js
numeral.localeData('de').delimiters // {"thousands":".","decimal":","}
numeral.localeData('de').currency.symbol // '€'
numeral.localeData().abbreviations // {"thousand":"k","million":"m","billion":"b","trillion":"t"}
```

`numeral.localeData(key)` throws for a locale that is not registered, and resolves fallbacks like `numeral.locale()` does. You can change a definition in place:

```js
numeral.localeData('de').currency.symbol = 'CHF'
numeral(5, { locale: 'de' }).format('0.00 $') // '5,00 CHF'
```

## Next

- [Indian Numbering](/locales/indian): lakh, crore and 12,34,567.
- [Writing a Locale](/locales/custom): every field of a definition.
