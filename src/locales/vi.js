// numeral-v2 locale : vietnam (vi)
// author : Harry Nguyen : https://github.com/thaihoa311

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '.',
        decimal: ','
    },
    abbreviations: {
        thousand: ' nghìn',
        million: ' triệu',
        billion: ' tỷ',
        trillion: ' nghìn tỷ'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '₫'
    }
};

numeral.register('locale', 'vi', locale);

export default locale;
