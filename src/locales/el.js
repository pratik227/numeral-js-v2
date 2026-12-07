// numeral-v2 locale : Greek (el)
// author : Vagelis Antoniadis : https://github.com/vanton1

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' χιλ.',
        million: ' εκ.',
        billion: ' δισ.',
        trillion: ' τρισ.'
    },
    ordinal: function () {
        return 'ος';
    },
    currency: {
        symbol: '€'
    }
};

numeral.register('locale', 'el', locale);

export default locale;
