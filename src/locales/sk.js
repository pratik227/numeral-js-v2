// numeral-v2 locale : slovak (sk)
// author : Ahmed Al Hafoudh : http://www.freevision.sk

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'tis.',
        million: 'mil.',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'sk', locale);

export default locale;
