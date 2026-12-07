// numeral-v2 locale : danish denmark (dk)
// author : Michael Storgaard : https://github.com/mstorgaard

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'mio',
        billion: 'mia',
        trillion: 'b'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'DKK'
    }
};

numeral.register('locale', 'da-dk', locale);

export default locale;
