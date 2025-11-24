import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as RNLocalize from 'react-native-localize';

// Cihaz ve uygulama bilgilerini yöneten sınıf
class ConfigurationManager {
  // Cihaz kimliğini alma
  static async fetchDeviceIdentifier() {
    try {
      return await DeviceInfo.getUniqueId();
    } catch (error) {
      return 'unknown-device';
    }
  }

  // Varsayılan dil kodunu alma
  static getSystemLanguage() {
    const locales = RNLocalize.getLocales();
    return locales && locales.length > 0 ? locales[0].languageCode : 'en';
  }

  // Cihazın ülke kodunu alma
  static getSystemCountry() {
    const locales = RNLocalize.getLocales();
    return locales && locales.length > 0 ? locales[0].countryCode : 'US';
  }

  // Dynamic Island'in aktif olup olmadığını kontrol etme
  static isDynamicIslandEnabled() {
    if (Platform.OS === 'ios') {
      const model = DeviceInfo.getModel();
      const hasDynamicIslandModels = [
        'iPhone 14 Pro',
        'iPhone 14 Pro Max',
        'iPhone 15 Pro',
        'iPhone 15 Pro Max',
        'iPhone 16 Pro',
        'iPhone 16 Pro Max',
        'iPhone 17 Pro',
        'iPhone 17 Pro Max',
        'iPhone',
      ];
      return hasDynamicIslandModels.includes(model);
    }
    return false;
  }

  static getApplicationName() {
    return DeviceInfo.getApplicationName();
  }
}

// Sabit değerler
const CONSTANTS = {
  REVENUE_CAT: {
    GOOGLE: 'goog_lzLZhpeKxpJWZtUOVVNNubuPwbr',
    APPLE: 'appl_SiUNZUpuxBujmVoJtVsZzZXaBBT',
  },
  ONESIGNAL: {
    APP_ID: '522b173b-b9bf-496e-b279-14bb75372cb4',
  },
  ENDPOINTS: {
    API: 'https://wastat.apprax.com',
  },
  SUPPORT: {
    EMAIL: 'wrapped@hotmail.com',
  },
  LEGAL: {
    POLICY_DATE: '2025-06-11',
  },
};

const appConfig = {
  uniqueDeviceID: ConfigurationManager.fetchDeviceIdentifier(),
  deviceCountry: ConfigurationManager.getSystemCountry(),
  defaultLanguage: ConfigurationManager.getSystemLanguage(),
  dynamicIsland: ConfigurationManager.isDynamicIslandEnabled(),
  RevenueCat_API_Google: CONSTANTS.REVENUE_CAT.GOOGLE,
  RevenueCat_API_APPLE: CONSTANTS.REVENUE_CAT.APPLE,
  ONESIGNAL_APP_ID: CONSTANTS.ONESIGNAL.APP_ID,
  API_URL: CONSTANTS.ENDPOINTS.API,
  contactMail: CONSTANTS.SUPPORT.EMAIL,
  policyAndTermsDate: CONSTANTS.LEGAL.POLICY_DATE,
  appName: ConfigurationManager.getApplicationName(),
};

export default appConfig;
