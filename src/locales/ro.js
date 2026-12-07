// numeral-v2 locale : Romanian (ro)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' mii',
        million: ' mil.',
        billion: ' mld.',
        trillion: ' tril.'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'lei'
    }
};

numeral.register('locale', 'ro', locale);

export default locale;
