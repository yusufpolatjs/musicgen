import { observer } from 'mobx-react-lite';
import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Linking,
  ActivityIndicator,
  Platform,
  Pressable,
} from 'react-native';
import { hp, RFValue, width, wp } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import store from '../../store/store';
import * as Animatable from 'react-native-animatable';
import ViewShot from 'react-native-view-shot';
import Share, { Social } from 'react-native-share';
import UTILITY from '../../helpers/Utility';
import Clipboard from '@react-native-clipboard/clipboard';
import Lang from '../../language';

const SnapShotModal = observer(({ focusedComponent }) => {
  const [loading, setLoading] = useState(false);
  const [selectedShareButton, setSelectedShareButton] = useState(null);
  const viewShotRef = React.useRef();
  const [visible, setVisible] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setVisible(store.isSnapShotModalVisible);
    if (store.isSnapShotModalVisible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [store.isSnapShotModalVisible]);

  useEffect(() => {
    if (store.isDrawerVisible) {
      close();
    }
  }, [store.isDrawerVisible]);

  const close = useCallback(() => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setLoading(false);
      setVisible(false);
      setTimeout(() => {
        store.update('isSnapShotModalVisible', false);
      }, 500);
      setTimeout(() => {
        setVisible(true);
      }, 1000);
    });
  }, [fadeAnim]);

  const Header = () => {
    return (
      <View style={styles.header}>
        <View style={{ flex: 1, alignItems: 'flex-start' }} />

        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text
            style={{
              color: 'white',
              fontSize: RFValue(15),
              fontFamily: FONTS.medium,
              lineHeight: hp(2.5),
              textAlign: 'center',
            }}>
            {Lang.Share_Text_06}
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            alignItems: 'flex-end',
          }}>
          <TouchableOpacity
            style={{
              backgroundColor: !store.isDarkMode
                ? 'rgba(255,255,255,0.6)'
                : 'rgba(0,0,0,0.3)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.3)',
              width: wp(10),
              height: wp(10),
              borderRadius: wp(100),
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => {
              UTILITY.Vibrate('soft');
              close();
            }}>
            <Image
              source={images.closeIcon}
              style={{
                width: wp(3.5),
                height: wp(3.5),
                tintColor: store.theme?.colors?.text,
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const SnapShotContainer = useCallback(() => {
    return (
      <View
        style={{
          width: wp(50),
          height: hp(45),
          alignSelf: 'center',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: wp(5),
          overflow: 'hidden',
          shadowColor: store.theme?.colors?.text,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.05)',
        }}>
        <View
          style={{
            width: wp(100),
            height: hp(100),
            alignSelf: 'center',
            justifyContent: 'center',
            alignItems: 'center',
            transform: [{ scale: 0.5 }],
            backgroundColor: 'transparent',
          }}>
          <ViewShot
            ref={viewShotRef}
            options={{
              format: 'png',
              quality: 1,
            }}>
            <View
              style={{
                flex: 1,
                overflow: 'hidden',
                borderRadius: hp(1),
                borderRadius: wp(4),
                justifyContent: 'center',
                backgroundColor: 'transparent',
                marginTop: hp(-10),
              }}>
              {focusedComponent}
            </View>
          </ViewShot>
        </View>
      </View>
    );
  }, []);

  if (!store.isSnapShotModalVisible) {
    return null;
  }

  const captureAndShareScreenshot = async ({ type, shareButton }) => {
    if (viewShotRef.current) {
      try {
        setLoading(true);
        setSelectedShareButton(shareButton);
        await UTILITY.sleep(450);

        const uri = await viewShotRef.current.capture();

        const shareOptions =
          Platform.OS === 'ios'
            ? {
              title: 'ChatMelody',
              message: Lang.Share_Text_11,
              url: uri,
              type: 'image/png',
            }
            : {
              title: 'ChatMelody',
              url: uri,
              type: 'image/png',
            };

        switch (type) {
          case 'instagram':
            if (Platform.OS === 'ios') {
              const canOpen = await Linking.canOpenURL('instagram://');
              if (canOpen) {
                await Share.shareSingle({
                  backgroundImage: uri,
                  social: Share.Social.INSTAGRAM_STORIES,
                  appId: '6748644257',
                  backgroundBottomColor: 'transparent',
                  backgroundTopColor: 'transparent',
                });
              } else {
                console.log('instagram yok');
              }
            } else {
              const { isInstalled } = await Share.isPackageInstalled(
                'com.instagram.android',
              );
              if (!isInstalled) {
                console.log('instagram yok');
              }

              await Share.shareSingle({
                backgroundImage: uri,
                social: Share.Social.INSTAGRAM_STORIES,
                type: 'image/png',
                backgroundBottomColor: 'transparent',
                backgroundTopColor: 'transparent',
                appId: 'com.ChatMelody.app',
              });
            }
            break;
          /* case 'whatsapp':
            if (Platform.OS === 'ios') {
              const canOpen = await Linking.canOpenURL('whatsapp://');
              if (canOpen) {
                console.log('whatsapp var');

                try {
                  await Share.shareSingle({
                    url: uri,
                    social: Share.Social.WHATSAPP,
                    type: 'image/png',
                    backgroundImage: uri,
                    backgroundBottomColor: 'transparent',
                    backgroundTopColor: 'transparent',
                    appId: '6748644257',
                  });
                } catch (error) {
                  console.log('whatsapp paylaşım hatası:', error);
                }
              } else {
                console.log('WhatsApp uygulaması yüklü değil');
              }
            } else {
              await Share.shareSingle({
                social: Share.Social.WHATSAPP,
                url: uri,
                type: 'image/png',
                backgroundImage: uri,
                backgroundBottomColor: 'transparent',
                backgroundTopColor: 'transparent',
                appId: 'com.ChatMelody.app',
              });
            } break; */

          case 'copy':
            Clipboard.setImage(uri);
            break;
          case 'share':
            try {
              await Share.open(shareOptions);
            } catch (shareError) {
              // Fallback olarak basit share
              try {
                await Share.open({
                  url: uri,
                  type: 'image/png',
                });
              } catch (fallbackError) {
                console.log('iOS Fallback share hatası:', fallbackError);
              }
            }
            break;
          default:
            try {
              await Share.open(shareOptions);
            } catch (defaultError) {
              console.log('iOS Default share hatası:', defaultError);
            }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
        setSelectedShareButton(null);
      }
    } else {
      console.log('viewShotRef.current yok');
    }
  };

  return (
    <Animated.View
      style={[
        styles.modalContainer,
        {
          opacity: fadeAnim,
        },
      ]}>
      <Pressable style={{ flex: 1 }} onPress={close} />

      <Animatable.View
        animation={visible ? 'fadeInUp' : 'fadeOutDown'}
        style={[
          styles.container,
          {
            backgroundColor: store.theme?.colors?.background,
          },
        ]}>
        <Image
          style={{
            width: wp(100),
            height: hp(45),
            position: 'absolute',
            top: 0,
          }}
          resizeMode="cover"
          source={images.premiumBg}
        />
        <Header />
        <View
          style={[
            Platform.OS === 'ios' && {
              shadowColor: store.theme?.colors?.text,
              shadowOffset: { width: 0, height: hp(0.5) },
              shadowOpacity: 0.25,
              shadowRadius: 5,
              elevation: 10,
            },
          ]}>
          <SnapShotContainer />
        </View>

        <View style={styles.shareButtonsContainer}>
          {[
            {
              type: 'instagram',
              icon: images.instagram,
              index: 0,
              text: 'Share_Text_09',
            },
            /* {
              type: 'whatsapp',
              icon: images.whatsapp,
              index: 2,
              text: 'Share_Text_10',
            }, */
            {
              type: 'share',
              icon: images.other,
              index: 3,
              text: 'Share_Text_08',
            },
          ].map(({ type, icon, index, text }) => (
            <View
              key={'shareButton' + index}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
              }}>
              <TouchableOpacity
                key={type}
                onPress={() =>
                  captureAndShareScreenshot({ type, shareButton: index })
                }
                style={[
                  styles.buttonContainer,
                  {
                    backgroundColor: store.theme?.colors?.backgroundGray,
                  },
                ]}
                disabled={loading}>
                {loading && selectedShareButton === index ? (
                  <ActivityIndicator
                    style={styles.loader}
                    size="small"
                    color={store.theme?.colors?.text}
                  />
                ) : (
                  <View style={styles.buttonContent}>
                    <Image
                      style={[
                        styles.shareIcon,
                        {
                          tintColor: store.theme?.colors?.text,
                        },
                      ]}
                      source={icon}
                      resizeMode="contain"
                    />
                  </View>
                )}
              </TouchableOpacity>
              <Text
                numberOfLines={1}
                style={{
                  color: store.theme?.colors?.text,
                  fontSize: RFValue(11),
                  fontFamily: FONTS.regular,
                  marginTop: hp(1),
                  textAlign: 'center',
                }}>
                {Lang[text]}
              </Text>
            </View>
          ))}
        </View>
      </Animatable.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(100),
    height: hp(85),
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'absolute',
    bottom: hp(-2),
    overflow: 'hidden',
    borderTopRightRadius: wp(6),
    borderTopLeftRadius: wp(6),
    paddingTop: hp(2),
    backgroundColor: 'white',
  },
  button: {
    width: wp(30),
    height: hp(6),
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  line: {
    width: wp(100),
    height: hp(0.1),
    backgroundColor: '#fff1',
    marginTop: hp(1),
  },
  header: {
    width: wp(90),
    height: hp(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backContainer: {
    padding: wp(3),
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: wp(100),
    borderWidth: 1,
    borderColor: '#fff1',
  },
  bg: {
    width: wp(100),
    height: hp(110),
    position: 'absolute',
    borderTopRightRadius: wp(6),
    borderTopLeftRadius: wp(6),
  },
  recordContainer: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(5),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    marginVertical: hp(1),
  },
  soundName: {
    color: '#fff',
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
    marginLeft: wp(4),
  },
  title: {
    color: '#8788A3',
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
  },
  desc: {
    color: '#fff',
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
  },

  playContainer: {
    backgroundColor: 'rgba(2, 2, 3, 0.2)',
    padding: wp(5),
    borderRadius: wp(100),
    borderWidth: wp(0.2),
    borderColor: 'rgba(135, 108, 255, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContainer: {
    width: wp(15),
    height: wp(15),
    borderRadius: wp(100),
    borderWidth: 1,
    borderColor: 'rgba(20, 20, 20, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: RFValue(11),
    fontFamily: FONTS.semibold,
  },
  addContainer: {
    paddingHorizontal: wp(5),
    height: hp(5.5),
    backgroundColor: 'rgba(2, 2, 3, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(135, 108, 255, 0.7)',
    borderRadius: wp(100),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  clearContainer: {
    paddingHorizontal: wp(5),
    height: hp(5.5),
    backgroundColor: 'rgba(2, 2, 3, 0.2)',
    borderWidth: 1,
    borderColor: '#fff2',
    borderRadius: wp(100),
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    width: wp(100),
    height: Platform.OS === 'ios' ? hp(100) : hp(106),
    position: 'absolute',
    top: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  errorContainer: {
    position: 'absolute',
    top: hp(2),
    left: wp(5),
    right: wp(5),
    backgroundColor: 'rgba(255, 0, 0, 0.8)',
    padding: wp(3),
    borderRadius: wp(2),
    zIndex: 1001,
  },
  errorText: {
    color: '#fff',
    textAlign: 'center',
    fontFamily: FONTS.medium,
  },
  backgroundImage: {
    width: wp(100),
    height: hp(20),
    position: 'absolute',
    borderTopRightRadius: wp(10),
    borderTopLeftRadius: wp(10),
  },

  shareContainer: {
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: wp(4),
  },
  shareButtonsContainer: {
    width: wp(55),
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: hp(5),
  },
  loader: {
    alignSelf: 'center',
    flex: 1,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareIcon: {
    width: wp(6),
    height: wp(6),
  },
});

export default SnapShotModal;
