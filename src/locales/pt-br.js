// numeral-v2 locale : portuguese brazil (pt-br)
// author : Ramiro Varandas Jr : https://github.com/ramirovjr

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: 'mil',
        million: 'milhões',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function () {
        return 'º';
    },
    currency: {
        symbol: 'R$'
    }
};

numeral.register('locale', 'pt-br', locale);

export default locale;
