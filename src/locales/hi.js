// numeral-v2 locale : Hindi (hi)
// author : Pratik Patel : https://github.com/pratik227

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    grouping: [3, 2],
    scale: {
        lakh: 5,
        crore: 7,
        arab: 9
    },
    abbreviations: {
        thousand: ' हज़ार',
        lakh: ' लाख',
        crore: ' करोड़',
        arab: ' अरब'
    },
    ordinal: function () {
        return 'वाँ';
    },
    currency: {
        symbol: '₹'
    }
};

numeral.register('locale', 'hi', locale);

export default locale;
