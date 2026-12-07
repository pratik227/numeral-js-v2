// numeral-v2 locale : Chinese, traditional (zh-tw)
// author : sufuf3 : https://github.com/sufuf3

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    // counted in myriads: 萬 is 10^4, 億 is 10^8 and 兆 is 10^12
    scale: {
        million: 4,
        billion: 8,
        trillion: 12
    },
    abbreviations: {
        thousand: '千',
        million: '萬',
        billion: '億',
        trillion: '兆'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: 'NT$'
    }
};

numeral.register('locale', 'zh-tw', locale);

export default locale;
