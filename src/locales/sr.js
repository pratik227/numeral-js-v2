// numeral-v2 locale : Serbian (sr)

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' хиљ.',
        million: ' мил.',
        billion: ' млрд.',
        trillion: ' бил.'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'RSD'
    }
};

numeral.register('locale', 'sr', locale);

export default locale;
