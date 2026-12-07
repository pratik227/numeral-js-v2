// numeral-v2 locale : thai (th)
// author : Sathit Jittanupat : https://github.com/jojosati

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    abbreviations: {
        thousand: 'พัน',
        million: 'ล้าน',
        billion: 'พันล้าน',
        trillion: 'ล้านล้าน'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '฿'
    }
};

numeral.register('locale', 'th', locale);

export default locale;
