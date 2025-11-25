import Purchases from 'react-native-purchases';
import { Alert, Platform } from 'react-native';
import appConfig from '../config/appConfig';
import store from '../store/store';
import { toJS } from 'mobx';
import { AppEventsLogger } from 'react-native-fbsdk-next';
import HandleRequest from '../services/requestHandlers';

const Purchase = {
  check: async () => {
    try {
      const { entitlements } = await Purchases.getCustomerInfo();
      const isPremium = typeof entitlements.active['ChatMelody Pro'] !== 'undefined';
      Purchase.update(isPremium);
      return isPremium;
    } catch (error) {
      Alert.alert(appConfig.applicationName, error.message);
      return false;
    }
  },
  init: async () => {
    try {
      const deviceId = await appConfig.uniqueDeviceID;
      const apiKey =
        Platform.OS === 'android'
          ? appConfig.RevenueCat_API_Google
          : appConfig.RevenueCat_API_APPLE;
      Purchases.configure({
        apiKey: apiKey,
        appUserID: deviceId,
      });

      // Debug loglarını kapat
      Purchases.setLogLevel('ERROR');
    } catch (error) {
      console.log('init Error:', error);
    }
  },
  getPackages: async () => {
    try {
      const offerings = await Purchases.getOfferings();
      console.log('📦 All Offerings:', JSON.stringify(offerings, null, 2));

      const { current } = offerings;
      console.log('📦 Current Offering:', current?.identifier);

      const { availablePackages } = current;
      console.log('📦 Available Packages Count:', availablePackages?.length);

      availablePackages?.forEach((pkg, index) => {
        console.log(`\n📦 Package ${index + 1}:`, {
          identifier: pkg.identifier,
          packageType: pkg.packageType,
          product: {
            identifier: pkg.product.identifier,
            description: pkg.product.description,
            title: pkg.product.title,
            price: pkg.product.priceString,
            currencyCode: pkg.product.currencyCode,
          }
        });
      });

      availablePackages.map(item => {
        if (item.packageType === 'WEEKLY') {
          store.update('selectedPremiumPackage', item);
          store.update('selectedPremiumButton', 'WEEKLY');
          store.update('availablePackagesWeekly', [item]);
        }
        if (item.packageType === 'ANNUAL') {
          store.update('selectedPremiumPackage', item);
          store.update('selectedPremiumButton', 'ANNUAL');
          store.update('availablePackagesAnnual', [item]);
        }
        if (item.packageType === 'THREE_MONTH') {
          store.update('selectedPremiumPackage', item);
          store.update('selectedPremiumButton', 'THREE_MONTH');
          store.update('availablePackagesThreeMonth', [item]);
        }
        if (item.packageType === 'CUSTOM') {
          store.update('selectedDiscountPackage', item);
          store.update('selectedDiscountButton', 'CUSTOM');
          store.update('availablePackagesDiscount', [item]);
        }
      });
      store.update('availablePackages', availablePackages);
      return availablePackages;
    } catch (error) {
      console.log('❌ getPackages error:', error);
    }
  },
  update: async premiumValue => {
    store.update('isPremium', premiumValue);
    await HandleRequest.handleCheckPremium();
  },

  makePurchase: async product => {
    try {
      console.log('💰 Purchase.makePurchase başladı, product:', product?.identifier);

      const { customerInfo } = await Purchases.purchasePackage(toJS(product));
      console.log('📱 purchasePackage tamamlandı, customerInfo:', customerInfo);

      const { entitlements } = customerInfo;
      console.log('🎫 Entitlements:', entitlements);
      console.log('🎫 Active entitlements:', entitlements.active);
      console.log('🎫 Pro entitlement:', entitlements.active['ChatMelody Pro']);

      const isPremium = typeof entitlements.active['ChatMelody Pro'] !== 'undefined';
      console.log('👑 isPremium:', isPremium);

      if (isPremium) {
        console.log('✅ Premium aktif, güncelleniyor...');
        Purchase.update(true);
        AppEventsLogger.logPurchase(
          product.product.price,
          product.product.currencyCode,
        );
        store.analysis_summaries?.map(async item => {
          if (!item.has_llm_report) {
            const response = await HandleRequest.handleAdvancedAnalysis(
              item.id,
            );
            await HandleRequest.handleAnalyzeMusic(item.id);
          }
        });

        console.log('✅ Purchase.makePurchase başarılı, customerInfo dönüyor');
        return customerInfo;
      } else {
        console.log('❌ Premium aktif değil (entitlements.active["pro"] undefined)');
        Purchase.update(false);
        return false;
      }
    } catch (error) {
      console.error('💥 Purchase.makePurchase hatası:', error);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error userInfo:', error.userInfo);
      Alert.alert(appConfig.applicationName, error.message);
      return false;
    }
  },
};

export default Purchase;
