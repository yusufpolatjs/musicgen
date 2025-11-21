import Purchases from 'react-native-purchases';
import {Alert, Platform} from 'react-native';
import appConfig from '../config/appConfig';
import store from '../store/store';
import {toJS} from 'mobx';
import {AppEventsLogger} from 'react-native-fbsdk-next';
import HandleRequest from '../services/requestHandlers';

const Purchase = {
  check: async () => {
    try {
      const {entitlements} = await Purchases.getCustomerInfo();
      const isPremium = typeof entitlements.active['pro'] !== 'undefined';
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
          ? 'goog_baSCmGZyRzeHRzXBSJssoOlwUab'
          : 'appl_PZgEhPgZFZwLyVKNdSXYsXogQQf';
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
      const {current} = await Purchases.getOfferings();
      const {availablePackages} = current;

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
        if (item.packageType === 'CUSTOM') {
          store.update('selectedDiscountPackage', item);
          store.update('selectedDiscountButton', 'CUSTOM');
          store.update('availablePackagesDiscount', [item]);
        }
      });
      store.update('availablePackages', availablePackages);
      return availablePackages;
    } catch (error) {
      console.log('error', error);
    }
  },
  update: async premiumValue => {
    store.update('isPremium', premiumValue);
    await HandleRequest.handleCheckPremium();
  },

  makePurchase: async product => {
    try {
      const {customerInfo} = await Purchases.purchasePackage(toJS(product));
      const {entitlements} = customerInfo;
      const isPremium = typeof entitlements.active['pro'] !== 'undefined';

      if (isPremium) {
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

        return customerInfo;
      } else {
        Purchase.update(false);
        return false;
      }
    } catch (error) {
      Alert.alert(appConfig.applicationName, error.message);
      return false;
    }
  },
};

export default Purchase;
