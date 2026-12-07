// numeral-v2 format : percentage
// 0.25 as '0%' is "25%". Set `numeral.options.scalePercentBy100 = false` to print 25 as "25%".

import numeral from '../core/numeral.js';

numeral.register('format', 'percentage', {
    regexps: {
        format: /%/,
        unformat: /%/
    },
    format: function (value, format, roundingFunction, context) {
        let source = context && context.exact !== undefined ? context.exact : value;

        if (numeral.options.scalePercentBy100) {
            // move the decimal point instead of multiplying: 0.3363 * 100 is 33.629999999999995
            source = numeral._.scale(source, 2);
        }

        // the % sign is not part of the number, so it is printed where the pattern has it
        return numeral._.numberToFormat(source, format, roundingFunction);
    },
    unformat: function (string) {
        const number = numeral._.stringToNumber(string);

        if (number === null || !numeral.options.scalePercentBy100) {
            return number;
        }

        return Number(numeral._.scale(number, -2));
    }
});
