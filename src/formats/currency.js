// numeral-v2 format : currency
// Every $ in the pattern becomes the currency symbol of the locale, or
// `numeral.options.currencySymbol` when that is set.

import numeral from '../core/numeral.js';

numeral.register('format', 'currency', {
    regexps: {
        format: /\$/
    },
    format: function (value, format, roundingFunction, context) {
        const custom = numeral.options.currencySymbol;
        const symbol = typeof custom === 'string' ? custom : numeral.localeData().currency.symbol;

        return numeral._.numberToFormat(
            context && context.exact !== undefined ? context.exact : value,
            format.split('$').join(numeral._.literal(symbol)),
            roundingFunction
        );
    }
});
