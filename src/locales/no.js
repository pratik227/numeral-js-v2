// numeral-v2 locale : norwegian (bokmål)
// author : Ove Andersen : https://github.com/azzlack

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
        return '.';
    },
    currency: {
        symbol: 'kr'
    }
};

numeral.register('locale', 'no', locale);

export default locale;
