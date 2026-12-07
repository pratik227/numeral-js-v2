// numeral-v2 locale : Hungarian (hu)
// author : Peter Bakondy : https://github.com/pbakondy

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'E',  // ezer
        million: 'M',   // millió
        billion: 'Mrd', // milliárd
        trillion: 'T'   // trillió
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: ' Ft'
    }
};

numeral.register('locale', 'hu', locale);

export default locale;
