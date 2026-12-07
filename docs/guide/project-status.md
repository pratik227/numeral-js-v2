---
title: Project Status
description: The status of numeral-v2, what is stable, how releases are checked for unchanged output, what is in and out of scope, and the lessons taken from Moment.js and Day.js.
---

# Project Status

numeral-v2 is under active development. It continues [Numeral.js](https://github.com/adamwdraper/Numeral-js), which has had no release since 2017, with the same API.

## What you can rely on

- **The Numeral.js 2 API stays.** Methods and patterns are added, not removed.
- **A pattern keeps its output.** A minor or patch release does not change what an existing pattern prints, except for bug fixes, and each of those is listed in the [changelog](https://github.com/pratik227/Numeral-js-v2/blob/develop/CHANGELOG.md). Before 1.1.0 was released, its output was compared with 1.0.0 over 59,400 combinations of values, patterns and locales. All of them were identical.
- **Locale data changes only on purpose.** A changed separator or symbol changes what your users see, so it is treated like a change to the API and announced in the changelog.
- **No dependencies**, and the same result on every runtime: nothing is taken from the machine it runs on unless you [ask for it](/locales/intl).

## Scope

numeral-v2 formats, parses and calculates with **numbers**. Durations are in, as a number of seconds. Dates, calendars and time zones are out: use [`Intl.DateTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat), Temporal or a date library.

If the built-in [`Intl.NumberFormat`](/guide/intl) does all you need, use that instead.

## What we learned from Moment.js

Numeral.js was modelled on Moment.js, and shares its strengths and its problems. In 2020 the Moment team [explained](https://momentjs.com/docs/#/-project-status/) why they consider the library finished. Each of their reasons applied here, so each one has an answer:

| Moment's problem | In numeral-v2 |
| --- | --- |
| Objects are mutable, which "is a common source of complaints", and changing it would break every user. | `add()` and friends still change the numeral, for compatibility. [`plus()`, `minus()`, `times()` and `dividedBy()`](/guide/arithmetic#without-changing-the-numeral) return a new one. |
| It does not work with tree shaking, so bundles carry everything. | [`numeral-v2/core`](/guide/bundle-size) has no formats; each format and each locale is its own import. |
| Browsers have `Intl`, so a library no longer needs to ship locale data. | [`numeral.localeFromIntl()`](/locales/intl) builds a locale from the runtime's data. |
| A forgiving parser gives surprising results. | [`numeral.validate()`](/guide/parsing#validate-without-parsing) checks a string strictly before you parse it, and an unreadable string is `null`, never a guess of zero. |
| Locale data was changed back and forth by requests. | The bundled locales are [compared with Unicode's data](https://github.com/pratik227/Numeral-js-v2/blob/develop/scripts/audit-locales.mjs), and changed only with a changelog entry. |

From [Day.js](https://github.com/iamkun/dayjs) come the plugin model ([`numeral.extend()`](/guide/bundle-size#plugins)) and one warning: its most requested fix is packaging that does not work as an ES module in Node. The numeral-v2 package is tested on every build as an ES module, as CommonJS and as a script tag, with and without `.js` in the import path.

## Getting help

- Questions and bugs: [GitHub issues](https://github.com/pratik227/Numeral-js-v2/issues).
- Coming from Numeral.js: the [migration guide](/guide/migration).
