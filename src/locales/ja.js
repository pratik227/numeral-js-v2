// numeral-v2 locale : japanese
// author : teppeis : https://github.com/teppeis

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    abbreviations: {
        thousand: '千',
        million: '万',
        billion: '億',
        trillion: '兆'
    },
    // counted in myriads: 万 is 10^4, 億 is 10^8 and 兆 is 10^12
    scale: {
        million: 4,
        billion: 8,
        trillion: 12
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '¥'
    }
};

numeral.register('locale', 'ja', locale);

export default locale;
