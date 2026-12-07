// numeral-v2 locale : Persian (fa)
// author : Hamid Malek Mohammadi : https://github.com/hmmftg

import numeral from '../numeral.js';

const locale = {
    delimiters: {
        thousands: '٬',
        decimal: '٫'
    },
    digits: '۰۱۲۳۴۵۶۷۸۹',
    abbreviations: {
        thousand: ' هزار',
        million: ' میلیون',
        billion: ' میلیارد',
        trillion: ' هزار میلیارد'
    },
    ordinal: function () {
        return '';
    },
    currency: {
        symbol: '﷼'
    }
};

numeral.register('locale', 'fa', locale);

export default locale;
