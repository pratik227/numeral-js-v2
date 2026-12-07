// numeral-v2 locale : polish (pl)
// author : Dominik Bulaj : https://github.com/dominikbulaj

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'tys.',
        million: 'mln',
        billion: 'mld',
        trillion: 'bln'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'PLN'
    }
};

numeral.register('locale', 'pl', locale);

export default locale;
