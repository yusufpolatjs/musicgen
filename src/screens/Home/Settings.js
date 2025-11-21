import { observer } from 'mobx-react-lite';
import React, { useEffect, useState } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Pressable,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { images, FONTS, animations } from '../../constants';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import LinearGradient from 'react-native-linear-gradient';
import { SettingsButton, Switch } from '../../components';
import HandleRequest from '../../services/requestHandlers';
import { OneSignal } from 'react-native-onesignal';
import { OneSignalExternalId } from '../../helpers/NotificationUtils';
import appConfig from '../../config/appConfig';

const Settings = observer(
  ({ props, navigation: { goBack, navigate, replace, reset } }) => {
    const [toggleSwitch, setToggleSwitch] = useState(
      store.notificationPermission,
    );

    const backgroundColor = useSharedValue(store.theme.colors.background);
    const contentColor = useSharedValue(store.theme.colors.background);

    useEffect(() => {
      backgroundColor.value = withTiming(store.theme.colors.background, {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      });
      contentColor.value = withTiming(store.theme.colors.text, {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      });
    }, [store.theme]);

    const animatedBackground = useAnimatedStyle(() => ({
      backgroundColor: backgroundColor.value,
    }));

    const animatedContent = useAnimatedStyle(() => ({
      color: contentColor.value,
    }));

    const SETTİNGSBUTTONS = [
      {
        rating: true,
        text: Lang.rate_us,
        icon: images.rate,
        onPress: () => {
          if (store.isRating) {
            Alert.alert(Lang.already_rated, Lang.already_rated_description, [
              {
                text: Lang.already_rated_button,
              },
            ]);
          } else {
            store.update('RateModal', true);
          }
        },
      },
      {
        text: Lang.language,
        icon: images.lang,
        onPress: () => {
          store.update('LanguageModal', true);
        },
      },
      {
        text: Lang.support,
        icon: images.support,
        onPress: () => {
          Linking.openURL(
            `mailto:${appConfig.contactMail}?subject=Support&body=\n\n${store.deviceId}`,
          );
        },
      },
      {
        text: Lang.terms_of_use,
        icon: images.terms,
        onPress: () => {
          navigate('Terms');
        },
      },
      {
        text: Lang.privacy_policy,
        icon: images.privacy,
        onPress: () => {
          navigate('PrivacyPolicy');
        },
      },
    ];

    useEffect(() => {
      async function checkNotification() {
        if (store.notificationPermission) {
          // Kullanıcı uygulama içi bildirimi açmak istiyor
          const isOptedIn =
            await OneSignal.User.pushSubscription.getOptedInAsync();

          if (isOptedIn) {
            store.update('isNotificationOn', true);
          } else {
            store.update('isNotificationOn', false);
          }
        }
      }
      checkNotification();
    }, []);

    const handleNotification = async () => {
      if (store.notificationPermission) {
        // Kullanıcı uygulama içi bildirimi açmak istiyor
        const isOptedIn =
          await OneSignal.User.pushSubscription.getOptedInAsync();
        if (isOptedIn) {
          // Kullanıcı uygulama içi bildirimi kapatmak istiyor
          OneSignal.User.pushSubscription.optOut(); // Bildirimleri kapat
          store.update('isNotificationOn', false);
        } else {
          OneSignal.User.pushSubscription.optIn(); // Bildirimleri aç
          store.update('isNotificationOn', true);
          OneSignalExternalId();
        }
      } else {
        if (Platform.OS === 'android') {
          Linking.openSettings();
        }
      }
    };

    const handleTheme = () => {
      store.toggleTheme();
    };

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <View style={styles.header}>
          <Text style={styles.headerText}>
            {Lang.settings_page_title}
          </Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              UTILITY.Vibrate('soft');
              goBack();
            }}>
            <Image
              resizeMode="contain"
              source={images.closeIcon}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        {/* Premium Banner */}
        {!store.isPremium && (
          <TouchableOpacity
            style={styles.premiumBanner}
            onPress={() => {
              UTILITY.Vibrate('soft');
              navigate('Premium');
            }}>
            <LinearGradient
              colors={['#2F1600', '#673602', '#9F5604', '#D97706']}
              locations={[0, 0.4, 0.7, 1]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.premiumGradient}>
              <View style={styles.premiumContent}>
                <View style={styles.premiumTextContainer}>
                  <Text style={styles.premiumTitle}>{Lang.Settings_Premium_Title}</Text>
                  <Text style={styles.premiumSubtitle}>{Lang.Settings_Premium_Subtitle}</Text>
                </View>
                <Image
                  source={images.trumpet2}
                  style={styles.premiumIcon}
                  resizeMode="contain"
                />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        <View style={styles.settingsContainer}>
          {SETTİNGSBUTTONS.map((item, index) => {
            if (item.rating && store.isRating) {
              return null;
            }
            if (item.visible) {
              return null;
            }
            return (
              <SettingsButton
                Switchh={item.Switchh}
                key={index}
                text={item.text}
                onPress={item.onPress}
                icon={item.icon}
                line={SETTİNGSBUTTONS.length - 1 === index ? false : true}
              />
            );
          })}
        </View>

        <View style={styles.dangerZone}>
          <SettingsButton
            line={false}
            icon={images.delete}
            text={Lang.delete_account}
            onPress={async () => {
              UTILITY.Vibrate('soft');

              store.update('customModalProps', {
                title: Lang.delete_account,
                description: Lang.delete_account_description,
                mainButton: {
                  text: Lang.detail_page_16,
                  color: store.theme?.colors?.text,
                },
                buttons: [
                  {
                    text: Lang.delete_account_button,
                    color: 'red',
                    onPress: async () => {
                      try {
                        await HandleRequest.handleClearSummary();
                        store.update('onboardingCompleted', false);
                        if (Platform.OS === 'ios') {
                          reset({
                            index: 0,
                            routes: [{ name: 'Splash' }],
                          });
                        } else {
                          replace('Splash');
                        }
                      } catch (error) {
                        console.log('error deleting account', error);
                      }
                    },
                  },
                ],
              });
              store.update('CustomModal', true);
              UTILITY.sleep(100);
            }}
          />
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(7),
    marginBottom: hp(3),
    width: '100%',
  },
  closeButton: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#FFFFFF',
  },
  headerText: {
    fontSize: RFValue(18),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
  },
  premiumBanner: {
    width: wp(90),
    marginTop: hp(2),
    marginBottom: hp(1),
    borderRadius: wp(4),
    overflow: 'hidden',
  },
  premiumGradient: {
    width: '100%',
    height: hp(12),
    borderRadius: wp(4),
  },
  premiumContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(0.5),
  },
  premiumSubtitle: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  premiumIcon: {
    width: wp(25),
    height: wp(25),
  },
  settingsContainer: {
    width: wp(90),
    backgroundColor: '#252641',
    borderRadius: wp(4),
    marginTop: hp(1),
    overflow: 'hidden',
  },
  dangerZone: {
    width: wp(90),
    backgroundColor: '#252641',
    borderRadius: wp(4),
    marginTop: hp(3),
    overflow: 'hidden',
  },
});

export default Settings;
