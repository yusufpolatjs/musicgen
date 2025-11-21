import appConfig from '../config/appConfig';
import { FONTS, images } from '../constants';
import Lang from '../language';
import store from '../store/store';
import { trigger } from 'react-native-haptic-feedback';
import { hp, RFValue } from './Responsive';
import Purchase from './Purchase';
import { showMessage } from '../components/FlashMessage/FlashMessage';
import { Platform } from 'react-native';

const UTILITY = {
  sleep: async ms => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },
  getDeviceId: async () => {
    try {
      let deviceId = store.deviceId;
      if (deviceId === '' || !deviceId) {
        deviceId = await appConfig.uniqueDeviceID;
        store.update('deviceId', deviceId);
      }
      return deviceId;
    } catch (error) {
      console.log('getDeviceId Error: ', error);
      return null;
    }
  },
  checkLanguage: async check => {
    try {
      if (check?.healthCheck) {
        store.update('appLang', 'en'), Lang.setLanguage('en');
      } else {
        // ⭐⭐ Uygulamada Kullanılacak Dil Ayarlaması Tüm Dilleri Buraya Ekle
        const existLang = ['tr', 'en'];
        if (store.appLang) {
          Lang.setLanguage(store.appLang);
        } else {
          const globalLanguage = existLang.includes(appConfig.defaultLanguage)
            ? appConfig.defaultLanguage
            : 'en';
          store.update('appLang', globalLanguage),
            Lang.setLanguage(globalLanguage);
        }
      }
    } catch (error) {
      console.log('getAppLanguage Error: ', error);
    }
  },
  Vibrate: async (type = 'soft') => {
    // ⭐⭐ Örnek Kullanım: UTILITY.Vibrate('soft')
    // ⭐⭐ type: impactLight, impactMedium, impactHeavy, rigid, notificationSuccess, notificationWarning, notificationError
    const options = {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    };
    trigger(type, options);
  },
  formatNumber: number => {
    const units = {
      en: ['', 'K', 'M', 'B', 'T'],
    };

    let i = 0;
    while (number >= 1000) {
      number /= 1000;
      i++;
    }

    if (i === 0) {
      return number;
    } else {
      const unit = units.en[i];
      return number.toFixed(1) + unit;
    }
  },
  restorePurchase: async () => {
    let restoreMessage;

    if (!store.isPremium) {
      const restore = await Purchase.check();
      restoreMessage = restore ? Lang.Restore_Text_01 : Lang.Restore_Text_02;
    } else {
      restoreMessage = Lang.Restore_Text_03;
    }

    store.update('restoreOfMessage', restoreMessage);
    store.update('RestoreModal', true);
  },
  ToastMessage: async (message, description, error = true) => {
    // ⭐⭐ error: true ise Hata Mesajı, false ise Başarılı Mesaj
    // ⭐⭐ Örnek Kullanımı: UTILITY.ToastMessage(Lang.Error_002, Lang.Error_010,false)
    const Layout = {
      message: message,
      description: description,
      backgroundColor: store.theme.colors.llmCardBackground,
      type: error ? 'danger' : 'success',
      errorImage: images.error,
      successImage: images.success1,
      titleStyle: {
        fontFamily: FONTS.bold,
        fontSize: RFValue(13),
        marginTop: appConfig.dynamicIsland ? hp(2.5) : hp(-1),
        color: store.theme.colors.text,
      },
      textStyle: {
        fontFamily: FONTS.medium,
        fontSize: RFValue(10),
        color: store.isDarkMode ? '#C8C5C5' : '#141414',
        marginBottom: Platform.OS === 'android' ? hp(2) : hp(2.5),
      },
    };
    setTimeout(() => {
      return showMessage(Layout);
    }, 150);
  },
};

export default UTILITY;
