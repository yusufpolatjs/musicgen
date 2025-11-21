import appConfig from '../config/appConfig';
import moment from 'moment';
import 'moment/locale/tr';
import store from '../store/store';
/* ⭐⭐ Çoklu Dil Desteği İçin Kullanılabilir ⭐⭐
import 'moment/locale/de';
import 'moment/locale/es';
import 'moment/locale/it';
import 'moment/locale/fr';
import 'moment/locale/pt-br'; */

const MOMENT = {
  // ⭐⭐ Timestamp örnek olarak 1724193794 şeklinde en az 10 haneli olmalı timestampt boş gönderilirse şuanki zamanı alır
  formatTime: (format, timestamp) => {
    // ⭐⭐ Format Yerine aşağıdaki formatları kullanabilirsiniz
    // Örnek Kullanım: <Text>{MOMENT.formatTime('llll', 1724193794000)}</Text>
    // 'LT' 01:54
    // 'LTS' 01:54:00
    // 'L' 21.08.2024
    // 'l' 21.8.2024
    // 'LL' 21 Ağustos 2024
    // 'll' 21 Ağu 2024
    // 'LLL' 21 Ağustos 2024 01:54
    // 'lll' 21 Ağu 2024 01:54
    // 'LLLL' Çarşamba, 21 Ağustos 2024 01:54
    // 'llll' Çar, 21 Ağu 2024 01:54
    // 'MMMM Do YYYY, h:mm:ss a' Ağustos 21 2024, 2:06:11 öö
    // 'dddd' Çarşamba
    // 'MMM Do YY' Ağu 21 24
    const formattedTime = moment(timestamp)
      .locale(store.appLang || appConfig.defaultLanguage)
      .format(format);
    return formattedTime;
  },
  relativeTime: (timestamp) => {
    // ⭐⭐ Örnek Kullanım: <Text>{MOMENT.relativeTime(1724193794000)}</Text>
    //  1 saat önce 1 ay önce şeklinde gösterir
    return moment(timestamp).locale(appConfig.defaultLanguage).startOf('hour').fromNow();
  },
  shortDay: (day) => {
    // ⭐⭐ Örnek Kullanım: <Text>{MOMENT.shortDay(7)}</Text>
    //  Çar şeklinde gösterir
    return moment().locale(appConfig.defaultLanguage).day(day).format('ddd');
  },
  fullDay: (day) => {
    // ⭐⭐ Örnek Kullanım: <Text>{MOMENT.fullDay(1)}</Text>
    //  Pazartesi şeklinde gösterir
    return moment().locale(appConfig.defaultLanguage).day(day).format('dddd');
  },
};

export default MOMENT;
