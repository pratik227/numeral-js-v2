// numeral-v2 locale : Chinese, simplified (chs)
// author : badplum : https://github.com/badplum
// The key numeral.js always used for simplified Chinese. Same data as zh-cn.

import numeral from '../numeral.js';
import locale from './zh-cn.js';

numeral.register('locale', 'chs', locale);

export default locale;
