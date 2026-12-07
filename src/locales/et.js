// numeral-v2 locale : Estonian
// author : Illimar Tambek : https://github.com/ragulka
// Note: in Estonian, abbreviations are always separated from numbers with a space

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: ' tuh',
        million: ' mln',
        billion: ' mld',
        trillion: ' trl'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'et', locale);

export default locale;
