// numeral-v2 locale : Korean (ko)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    // counted in myriads: 만 is 10^4, 억 is 10^8 and 조 is 10^12
    scale: {
        million: 4,
        billion: 8,
        trillion: 12
    },
    abbreviations: {
        thousand: '천',
        million: '만',
        billion: '억',
        trillion: '조'
    },
    ordinal: function () {
        return '번째';
    },
    currency: {
        symbol: '₩'
    }
};

numeral.register('locale', 'ko', locale);

export default locale;
