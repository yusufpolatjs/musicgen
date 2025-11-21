import analytics, {firebase} from '@react-native-firebase/analytics';
import {observer} from 'mobx-react-lite';
import React, {useCallback, useEffect} from 'react';
import {
  AppState,
  NativeEventEmitter,
  NativeModules,
  Platform,
  Appearance,
  useColorScheme,
} from 'react-native';
import {Settings} from 'react-native-fbsdk-next';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {
  CheckNotification,
  OneSignalInit,
} from './src/helpers/NotificationUtils';
import Purchase from './src/helpers/Purchase';
import UTILITY from './src/helpers/Utility';
import StackNavigation from './src/navigation';
import store from './src/store/store';
import {darkTheme, lightTheme} from './src/constants/theme';
import {OneSignal} from 'react-native-onesignal';
import HandleRequest from './src/services/requestHandlers';
import Lang from './src/language';

const App = observer(() => {
  useEffect(() => {
    if (store.loading) {
      store.update('loading', true);
    } else {
      store.update('loading', false);
    }
  }, []);

  const init = useCallback(async () => {
    await OneSignalInit();
    await Purchase.init();
    await Purchase.getPackages();
    Settings.setAppID('1906932923428677');
    Settings.initializeSDK();
    Settings.setAdvertiserIDCollectionEnabled(true);
    await firebase.initializeApp();
    await analytics().logAppOpen();
  }, []);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      const eventEmitter = new NativeEventEmitter(NativeModules.FileReceiver);
      const subscription = eventEmitter.addListener(
        'onFileShared',
        async event => {
          store.update('newSummaryFilePath', event.filePath);
          await UTILITY.sleep(250);
          store.update('ConversationModal', true);
        },
      );

      return () => {
        subscription.remove();
      };
    } else if (Platform.OS === 'android') {
      const eventEmitter = new NativeEventEmitter(NativeModules.FileReceiver);

      const subscription = eventEmitter.addListener(
        'onFileShared',
        async event => {
          if (event && event.filePath) {
            store.update('newSummaryFilePath', event.filePath);
            await UTILITY.sleep(250);
            store.update('ConversationModal', true);
          } else {
            console.log('Invalid event data received:', event);
          }
        },
      );

      return () => {
        subscription.remove();
      };
    }
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && !store.notificationPermission) {
        CheckNotification();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const updateAnalysisSummaries = useCallback(async analysisId => {
    const currentAnalysisSummary = store.analysis_summaries.filter(
      item => String(item.id) === String(analysisId),
    );
    if (!currentAnalysisSummary[0]?.has_llm_report) {
      const response = await HandleRequest.handleSummaryDetail(analysisId);

      store.update('analysisSummaries', response?.analysisSummaries);
      const updatedAnalysisSummaries = store.analysis_summaries.map(item => {
        if (String(item.id) === String(analysisId)) {
          return {
            ...response?.analysis,
            conversation_type: response?.analysis?.conversation_type,
            date_created: response?.analysis?.date_created,
            first_date: response?.analysis?.first_date,
            has_llm_report: response?.analysis?.has_llm_report,
            id: response?.analysis?.id,
            item_count: response?.analysis?.message_count,
            last_date: response?.analysis?.last_date,
            participants: response?.analysis?.participants,
            source_type: response?.analysis?.source_type,
            status: response?.analysis?.status,
            title: response?.analysis?.title,
            user_participant_id: response?.analysis?.user_participant_id,
          };
        }
        return item;
      });
      store.update('analysis_summaries', updatedAnalysisSummaries);
      store.update('selectedSummaryData', {
        ...response?.analysis,
        has_llm_report: true,
      });
      UTILITY.ToastMessage(Lang.Flash_001, Lang.Flash_002, false);
    } else {
      return;
    }
  }, []);

  useEffect(() => {
    // OneSignal event listener'larını ekle
    const handleNotificationClick = async event => {
      if (
        event?.notification?.additionalData?.type === 'llm_analysis_completed'
      ) {
        const analysisId = event?.notification?.additionalData?.analysis_id;
        await updateAnalysisSummaries(analysisId);
      }
      if (event?.notification?.additionalData?.type === 'music_generated') {
        UTILITY.ToastMessage(Lang.Flash_003, Lang.Flash_004, false);
        store.update('musicStatusNotification', true);
      }
    };

    const handleNotificationDisplay = async event => {
      if (
        event?.notification?.additionalData?.type === 'llm_analysis_completed'
      ) {
        const analysisId = event?.notification?.additionalData?.analysis_id;
        await updateAnalysisSummaries(analysisId);
      }
      if (event?.notification?.additionalData?.type === 'music_generated') {
        UTILITY.ToastMessage(Lang.Flash_003, Lang.Flash_004, false);
        store.update('musicStatusNotification', true);
      }
    };

    // Event listener'ları ekle
    OneSignal.Notifications.addEventListener('click', handleNotificationClick);
    OneSignal.Notifications.addEventListener(
      'foregroundWillDisplay',
      handleNotificationDisplay,
    );

    // Cleanup fonksiyonu
    return () => {
      OneSignal.Notifications.removeEventListener(
        'click',
        handleNotificationClick,
      );
      OneSignal.Notifications.removeEventListener(
        'foregroundWillDisplay',
        handleNotificationDisplay,
      );
    };
  }, []);

  useEffect(() => {
    if (!store.mainTheme) {
      const colorScheme = Appearance.getColorScheme();
      const newTheme = colorScheme === 'dark' ? darkTheme : lightTheme;
      store.update('theme', newTheme);
      store.update('isDarkMode', colorScheme === 'dark');
      store.update('mainTheme', newTheme);
    }
  }, []);

  return (
    <GestureHandlerRootView>
      <StackNavigation />
    </GestureHandlerRootView>
  );
});

export default App;
