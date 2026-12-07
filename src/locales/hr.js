// numeral-v2 locale : Croatian (hr)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' tis.',
        million: ' mil.',
        billion: ' mlr.',
        trillion: ' bil.'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'hr', locale);

export default locale;
