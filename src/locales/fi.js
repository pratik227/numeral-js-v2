// numeral-v2 locale : Finnish
// author : Sami Saada : https://github.com/samitheberber

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ' ',
        decimal: ','
    },
    abbreviations: {
        thousand: 'k',
        million: 'M',
        billion: 'G',
        trillion: 'T'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'fi', locale);

export default locale;
