// numeral-v2 locale : Bosnian (bs)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' hilj.',
        million: ' mil.',
        billion: ' mlr.',
        trillion: ' bil.'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'KM'
    }
};

numeral.register('locale', 'bs', locale);

export default locale;
