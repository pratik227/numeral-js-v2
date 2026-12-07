// numeral-v2 locale : czech (cs)
// author : Anatoli Papirovski : https://github.com/apapirovski

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'tis.',
        million: 'mil.',
        billion: 'b',
        trillion: 't'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'Kč'
    }
};

numeral.register('locale', 'cs', locale);

export default locale;
