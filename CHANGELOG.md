# Changelog

## 1.1.0

New formats and API. Nothing an existing pattern prints has changed: the output was compared with 1.0.0 over 59,400 combinations of values, patterns and locales.

### Added

Issue numbers refer to [adamwdraper/Numeral-js](https://github.com/adamwdraper/Numeral-js/issues).

- Significant digits: `'@@@'` rounds to three digits that count, `'@@[@@]'` to two to four. Works with abbreviations, currency, percentages and bytes: `'$@@@a'` gives `$12.6k`, `$343k`, `$1.24m` (#194).
- `[*]` prints as many decimals as the number has: `'0,0.[*]'`, and `'0.0[*]'` with a minimum (#560, #577).
- Abbreviation symbols of your own, smallest unit first: `'0.0a[K,M,B,T]'`, `'0 a[k,M,G,T]'`, `'0.0 a[thousand,million]'`. The list also limits the units: `'0,0 a[k,m]'` never goes past millions (#652, #507, #136).
- Byte units you choose: `'0.0 b[TB]'` always prints terabytes, `'0.0 b[KB,MB]'` stays within the list (#520).
- Option `wholeBytes`: a plain count of bytes is printed without decimals (#460).
- Time in the units you choose, with the letters `d`, `h`, `m`, `s` and `S`: `'hh:mm'`, `'mm:ss'`, `'d "days" h "hours"'` (#261, #319).
- Fractions: `'0 0/0'` (`1 1/2`), `'0/0'` (`3/2`), more denominator digits with `'0 00/00'`, fixed denominators with `'0 0/8'`. `numeral('1 1/2')` and `numeral('3/4')` are read as fractions (#214).
- SI prefixes from quecto to quetta: `'0.0 si"W"'` gives `1.5 kW`, `1.5 mA`, `2.2 µF` (#547).
- Numbers in words: `'words'`, `'Words'`, `'WORDS'`, and `'$words'` for amounts of money. English, English with "and" (`en-gb`, `en-au`, `en-ie`, `en-za`), Indian English in lakh and crore (`en-in`) and Hindi (`hi`). Locale fields `words`, `currency.name` and `currency.subunit` add other languages (#325, #262).
- Roman numerals: `'ROMAN'` and `'roman'` (#600).
- Option and locale field `negative`: how a negative number is written when the pattern has no sign, as a template such as `'(n)'` or `'n-'` (#504).
- Arithmetic that does not change the numeral: `plus()`, `minus()`, `times()` and `dividedBy()` return a new one.
- `numeral-v2/core`: the library without the built-in formats, and `numeral-v2/formats/<name>` for each format, for smaller bundles.
- `numeral.localeFromIntl(tag, settings)`: a locale definition built from the runtime's `Intl` data, for locales that are not bundled.
- `numeral.extend(plugin, options)` installs a plugin once.
- `npm run audit:locales` compares the bundled locales with `Intl`.

### Changed

- The ES module and CommonJS builds are split into files that share one engine (`dist/shared/`). Imports by package name are unchanged.
- The documentation moved to https://numeraljs.netlify.app.

### Notes

- These patterns had no meaning before and are now interpreted: a pattern of `@` without a `0`; `[*]`; a list in brackets after `a`, `b` or `ib`; `si` after a number; `0/0`; and, in patterns without a `0`, the words `words` and `roman` and the letters `d`, `h`, `m`, `s` standing alone. Text next to a number, as in `'0,0 words'` or `'0 h'`, is printed as before.
- A string that is a fraction, such as `'1/2'` or `'50/50'`, is now read as a number. It was `null` before.

## 1.0.0

A rewrite of the library on a new engine. The API of Numeral.js 2.0.6 and of numeral-v2 0.0.x is kept. See the [migration guide](https://numeraljs.netlify.app/guide/migration) for every behaviour change.

### Added

- Exact decimal engine: rounding, scaling and arithmetic work on decimal digits instead of binary floats.
- BigInt and long numeric strings keep every digit when formatted and calculated with.
- Per-number options: `numeral(value, { locale, rounding, currencySymbol, zeroFormat, nullFormat, defaultFormat, scalePercentBy100, nonBreakingSpace })` and a chainable `.locale(key)`.
- Rounding modes by name (`halfExpand`, `halfEven`, `halfTrunc`, `halfCeil`, `halfFloor`, `ceil`, `floor`, `expand`, `trunc`), as the second argument of `format()` or as the `rounding` option.
- Literal text in patterns with quotes: `'0,0 "items"'`, `'"Total: "$0,0.00'`.
- New options `currencySymbol` and `nonBreakingSpace`.
- Locale fields `grouping` (digit group sizes, `[3, 2]` for India), `scale` (size of each abbreviation unit, with custom unit names such as `lakh` and `crore`) and `digits` (native digits).
- Locale fallbacks: `de-AT` resolves to `de`, `nb` to `no`, `zh-Hans` to `zh-cn`; `numeral.locale()` accepts a list of candidates.
- New locales: `en-in` (also registered as `in`), `hi`, `en-ie`, `fa`, `zh-cn`, `zh-tw`, `ko`, `sv-se`, `id`, `el`. Together with `bs`, `hr`, `ro` and `sr` from 0.0.x there are 48.
- Time format: fractions of a second (`'00:00:00.000'`), grouped hours (`'0,0:00:00'`), negative durations.
- Ordinal suffix on its own with the pattern `'o'`.
- Helpers for custom formats: `numeral._.literal()` and `numeral._.scale()`; formats receive `{ exact }` as a fourth argument.
- ES module, CommonJS and browser builds with an `exports` map, per-locale files, and bundled TypeScript types.
- Documentation site with a playground, `llms.txt` and `llms-full.txt`.

### Fixed

Issue numbers refer to [adamwdraper/Numeral-js](https://github.com/adamwdraper/Numeral-js/issues).

- `NaN` for very small numbers and numbers in exponent notation (#796, #784, #698, #682, #596, #563, #543, #512, #492, #597).
- Very large numbers losing digits or printing `NaN` (#724, #545, #666, #633, #718, #611, #791, #495).
- Broken output for small negative currency amounts such as `0$.00`, and sign placement (#777, #691, #640, #615, #595, #467, #549, #508, #442).
- Rounding at abbreviation boundaries (#788, #711, #684, #546, #521) and of negative numbers (#714, #676, #645, #558).
- Float errors with rounding functions and percentages (#679, #616, #648, #723, #593).
- Exponential notation not carrying into the exponent (#643); `Infinity` printing `NaN` (#469).
- Time rounding to `0:00:60` (#468); bytes for zero, negative and fractional values (#222, #568).
- Currency codes such as `GBP` parsed as bytes (#725, #445, #584); capital `E` exponents (#574, #470).
- Parentheses, dashes and stray text when parsing (#721, #471, #449, #440).
- Decimal points in comma-decimal locales (#710, #475, #525).
- `validate()` rejecting valid input and warning about cultures (#531, #459, #213, #590).
- Arithmetic with `null` (#685, #681) and with formatted strings.
- An unknown locale breaking every later call, and locale fallbacks (#766, #548, #517, #497, #660, #115, #55, #227, #130, #776).
- Registering a locale or format twice throwing (#503, #658); custom formats shadowed by built-in ones (#599, #571).
- Missing ES module build and types (#693, #570, #436, #794).

### Changed

- Ties now round away from zero for negative numbers too: `numeral(-2.5).format('0')` is `-3`. Pass `Math.round` or `'halfCeil'` for the previous result.
- `a` abbreviates only where it stands on its own after the number, so `'0 apples'` is text.
- Custom formats are tried before the built-in ones.
- Locale data: `de` uses `.` for thousands (#533, #139, #662); `de-ch` uses `'` and a decimal point (#669); `nl-be` uses `.` for thousands; `bg` uses `€`; `ja` and `chs` abbreviate in myriads (#354, #248); `hr` uses `€`, `ro` uses `lei`, `sr` uses `RSD`, `bs` uses `KM`.
- The package ships `dist/` instead of root-level `numeral.js`, `locales.js`, `locales/` and `min/`. Imports by package name are unchanged, and the `min/` paths are mapped.
- Requires an ES2020 runtime (`BigInt`).
- The repository moved to https://github.com/pratik227/Numeral-js-v2.

### Removed

- Grunt, Karma and Travis configuration, Bower and Component manifests.

## 0.0.x

Fork of Numeral.js 2.0.6 with configurable abbreviation thresholds (`million`, `billion`, `trillion`), a grouping `regex`, `abbreviations_detail`, the Indian `in` locale and the `bs`, `hr`, `ro` and `sr` locales.
