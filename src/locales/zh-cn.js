// numeral-v2 locale : Chinese, simplified (zh-cn)
// author : badplum : https://github.com/badplum

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: ',',
        decimal: '.'
    },
    // counted in myriads: 万 is 10^4, 亿 is 10^8 and 兆 is 10^12
    scale: {
        million: 4,
        billion: 8,
        trillion: 12
    },
    abbreviations: {
        thousand: '千',
        million: '万',
        billion: '亿',
        trillion: '兆'
    },
    ordinal: function () {
        return '.';
    },
    currency: {
        symbol: '¥'
    }
};

numeral.register('locale', 'zh-cn', locale);

export default locale;
