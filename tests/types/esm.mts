// Compiled by `npm run test:types` against the built declarations. Never run.

import numeral, { type Numeral, type NumeralJSLocale, type NumeralJsFormat, type RoundingMode } from 'numeral-v2';
import withLocales from 'numeral-v2/locales';
import de from 'numeral-v2/locales/de';
import enIn from 'numeral-v2/locales/en-in.js';

const n: Numeral = numeral(1234.5);
const text: string = n.format('$0,0.00');
const floored: string = n.format('0.0', Math.floor);
const mode: RoundingMode = 'halfEven';
const even: string = n.format('0.0', mode);
const value: number | null = n.value();
const chained: Numeral = n.add(1).subtract('1').multiply(2n).divide(numeral(2)).locale('de');
const current: string = n.locale();
const difference: number = n.difference(10);

numeral(10n);
numeral('1,000');
numeral(null);
numeral(1, { locale: 'de', rounding: 'floor', currencySymbol: '£', zeroFormat: '-', nonBreakingSpace: true });

const locale: NumeralJSLocale = numeral.localeData('de');
const thousands: string = locale.delimiters.thousands;
const imported: NumeralJSLocale = de;
const indian: number | readonly number[] | undefined = enIn.grouping;
const key: string = numeral.locale(['de-AT', 'de']);

numeral.register('locale', 'x', { delimiters: { thousands: ' ' }, grouping: [3, 2], scale: { lakh: 5 } });

const format: NumeralJsFormat = {
    regexps: { format: /km/, unformat: /km/ },
    format: (v, pattern, rounding, context) => numeral._.numberToFormat(context.exact ?? v, pattern, rounding),
    unformat: (s) => numeral._.stringToNumber(s)
};

numeral.register('format', 'km', format);
numeral.options.rounding = 'halfEven';
numeral.options.currencySymbol = null;
numeral.zeroFormat('N/A');
numeral.reset();

const valid: boolean = numeral.validate('1,000', 'en');
const version: string = numeral.version;
const same: typeof numeral = withLocales;
const isIt: boolean = numeral.isNumeral(n);
const namespaced: numeral.Locale = locale;

// @ts-expect-error unknown rounding mode
n.format('0', 'sideways');
// @ts-expect-error format returns a string
const wrong: number = n.format();

export { text, floored, even, value, chained, current, difference, thousands, imported, indian, key, valid, version, same, isIt, namespaced, wrong };
