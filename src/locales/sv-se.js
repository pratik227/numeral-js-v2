// numeral-v2 locale : Swedish (sv-se)
// author : Simon Bohlin : https://github.com/sesam

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: ' tn',
        million: ' mn',
        billion: ' md',
        trillion: ' bn'
    },
    ordinal: function (number) {
        const b = number % 10;

        // 1:a, 2:a, 3:e ... but 11:e and 12:e
        return (b === 1 || b === 2) && ~~((number % 100) / 10) !== 1 ? ':a' : ':e';
    },
    currency: {
        symbol: 'kr'
    }
};

numeral.register('locale', 'sv-se', locale);

export default locale;
