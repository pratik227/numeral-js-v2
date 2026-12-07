// numeral-v2 locale : Indonesian (id)
// author : Reza Ilham : https://github.com/erzailham

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' rb',
        million: ' jt',
        billion: ' M',
        trillion: ' T'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'Rp'
    }
};

numeral.register('locale', 'id', locale);

export default locale;
