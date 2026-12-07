// numeral-v2 locale : portuguese (pt-pt)
// author : Diogo Resende : https://github.com/dresende

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'm',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function () {
        return 'º';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'pt-pt', locale);

export default locale;
