import {OneSignal} from 'react-native-onesignal';
import store from '../store/store';

const OneSignalInit = async () => {
  OneSignal.initialize('e665ee9b-e85c-45c0-af84-b6814727d6d6');
};

const OneSignalPrompt = async () => {
  const isOptedIn = await OneSignal.User.pushSubscription.getOptedInAsync();
  OneSignal.Notifications.requestPermission(true).then(granted => {
    if (granted) {
      OneSignalExternalId();
      store.update('notificationPermission', true);
      if (isOptedIn) {
        OneSignal.User.pushSubscription.optIn();
        store.update('isNotificationOn', true);
      } else {
        OneSignal.User.pushSubscription.optOut();
        store.update('isNotificationOn', false);
      }
    } else {
      store.update('notificationPermission', false);
    }
  });
};

const OneSignalExternalId = async () => {
  OneSignal.login(store.deviceId);
  setTimeout(async () => {
    await OneSignal.User.getExternalId();
  }, 1000);
};

const OneSignalUserId = async () => {
  try {
    return OneSignal.User.getOnesignalId().then(id => {
      return id;
    });
  } catch (error) {
    console.log('error', error);
    return null;
  }
};

const CheckNotification = async () => {
  const notification = await OneSignal.Notifications.getPermissionAsync();
  if (notification) {
    OneSignal.User.pushSubscription.optIn(); // Bildirimleri aç
    store.update('isNotificationOn', true);
  }
  store.update('notificationPermission', notification);
};

export {
  OneSignalInit,
  OneSignalPrompt,
  OneSignalUserId,
  OneSignalExternalId,
  CheckNotification,
};
