// numeral-v2 locale : italian Italy (it)
// author : Giacomo Trombi : http://cinquepunti.it

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: 'mila',
        million: 'mil',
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

numeral.register('locale', 'it', locale);

export default locale;
