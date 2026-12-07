// Compiled by `npm run test:types` against the built declarations. Never run.

import numeral = require('numeral-v2');
import de = require('numeral-v2/locales/de');
import all = require('numeral-v2/locales');

const n: numeral.Numeral = numeral(1234.5, { locale: 'de' });
const text: string = n.format('0,0.00', 'halfEven');
const locale: numeral.NumeralJSLocale = de;
const same: typeof numeral = all;
const options: numeral.NumeralJSOptions = numeral.options;

export = { text, locale, same, options };
