// numeral-v2 format : basis points
// author : Jack Altiere : https://github.com/jaltiere
// http://www.investopedia.com/terms/b/basispoint.asp

import numeral from '../core/numeral.js';

numeral.register('format', 'bps', {
    regexps: {
        format: /BPS/,
        unformat: /\d\s*BPS\s*\)?\s*$/
    },
    format: function (value, format, roundingFunction, context) {
        const source = context && context.exact !== undefined ? context.exact : value;

        // one basis point is a hundredth of a percent
        return numeral._.numberToFormat(numeral._.scale(source, 4), format, roundingFunction);
    },
    unformat: function (string) {
        const number = numeral._.stringToNumber(string);

        return number === null ? null : Number(numeral._.scale(number, -4));
    }
});
