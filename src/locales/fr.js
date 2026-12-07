// numeral-v2 locale : french (fr)
// author : Adam Draper : https://github.com/adamwdraper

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
    ordinal: function (number) {
        return number === 1 ? 'er' : 'e';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'fr', locale);

export default locale;
