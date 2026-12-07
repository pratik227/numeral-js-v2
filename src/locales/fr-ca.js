// numeral-v2 locale : french (Canada) (fr-ca)
// author : Léo Renaud-Allaire : https://github.com/renaudleo

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'M',
        billion: 'G',
        trillion: 'T'
    },
    ordinal: function (number) {
        return number === 1 ? 'er' : 'e';
    },
    currency: {
        symbol: '$'
    }
};

numeral.register('locale', 'fr-ca', locale);

export default locale;
