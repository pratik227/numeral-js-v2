// numeral-v2 format : ordinal
// '0o' is "1st", "2nd", "3rd" in English. 'o' on its own gives just the suffix.

import numeral from '../core/numeral.js';

// an `o` right after the number, so words containing an o are left alone
const TOKEN = /([0\]]\s?)o(?![A-Za-z])/;
const ALONE = /^\s*o\s*$/;

numeral.register('format', 'ordinal', {
    regexps: {
        format: /^\s*o\s*$|[0\]]\s?o(?![A-Za-z])/
    },
    format: function (value, format, roundingFunction, context) {
        const pattern = format.replace(TOKEN, '$1');
        // the suffix belongs to the number that is printed: 1.6 as '0o' is "2nd"
        const printed = Math.abs(Number(numeral._.toFixed(value, 0, roundingFunction)));
        const suffix = numeral.localeData().ordinal(printed);

        if (ALONE.test(format)) {
            return suffix;
        }

        return numeral._.numberToFormat(
            context && context.exact !== undefined ? context.exact : value,
            pattern === format
                ? format
                : format.replace(TOKEN, function (match, lead) {
                      return lead + numeral._.literal(suffix);
                  }),
            roundingFunction
        );
    }
});
