import * as React from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
  TouchableOpacity,
  Text,
  Image,
  Pressable,
  Platform,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import {
  AverageResponseTime,
  CommonPhrases,
  ConversationInitiators,
  DayPeriods,
  EmotionalExpressions,
  EmptyLayout,
  FavoriteTime,
  HourlyActivity,
  LongestMessage,
  LongestSilence,
  MostActiveDay,
  MostActivePerson,
  MostActiveStreak,
  MostUsedEmojis,
  MostUsedEmojisPerson,
  MostUsedWords,
  MostUsedWordsPerson,
  QuestionAnalysis,
  StoryBeginning,
  StoryBeginningTime,
  SummaryIntro,
  TotalMedia,
  TotalMessage,
} from '../layout';
import { hp, RFValue, wp } from '../helpers/Responsive';
import { FONTS, images, songs } from '../constants';
import { observer } from 'mobx-react-lite';
import SnapShotModal from './Modal/SnapShotModal';
import ViewShot from 'react-native-view-shot';
import RNFS from 'react-native-fs';
import UTILITY from '../helpers/Utility';
import Lang from '../language';
/* import Sound from 'react-native-sound'; */
import store from '../store/store';
import LlmLayout from '../layout/LlmParticipantLayout';
import { useMemo } from 'react';
import { Audio } from 'expo-av';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('screen');

// Helper fonksiyonlar - story data'sını kısaltmak için
const createStoryItem = (id, Component, premiumKey, slideIndex) => ({
  id,
  step: 1,
  is_premium: store.isPremium ? false : store.LayoutPremiumStatus[premiumKey],
  component: (
    <Component
      slideIndex={slideIndex}
      is_premium={
        store.isPremium ? false : store.LayoutPremiumStatus[premiumKey]
      }
    />
  ),
  scaleComponent: (
    <Component
      scale={1}
      slideIndex={slideIndex}
      is_premium={
        store.isPremium ? false : store.LayoutPremiumStatus[premiumKey]
      }
    />
  ),
});

const createLLMStoryItem = (id, Component, premiumKey, slideIndex) => ({
  id,
  step: 2,
  is_premium: store.isPremium ? false : store.LayoutPremiumStatus[premiumKey],
  component: (
    <Component
      slideIndex={slideIndex}
      is_premium={
        store.isPremium ? false : store.LayoutPremiumStatus[premiumKey]
      }
    />
  ),
  scaleComponent: (
    <Component
      scale={1}
      slideIndex={slideIndex}
      is_premium={
        store.isPremium ? false : store.LayoutPremiumStatus[premiumKey]
      }
    />
  ),
});

// Emoji hikayeleri için veri

const StoryProgress = React.forwardRef(function StoryProgress(
  { isLongPressed, done, activeIndex, index, onEnd, active, duration = 2000 },
  ref,
) {
  const progress = React.useRef(new Animated.Value(-width / 3)).current;
  const [progressWidth, setProgressWidth] = React.useState(null);
  const longPressElapsedDuration = React.useRef(0);
  const animationRef = React.useRef(null);

  // Progress'i sıfırlamak için bir fonksiyon
  const resetProgress = React.useCallback(() => {
    if (animationRef.current) {
      animationRef.current.stop();
    }
    progress.setValue(-progressWidth);
  }, [progress, progressWidth]);

  // Ref'e resetProgress fonksiyonunu ekle
  React.useImperativeHandle(ref, () => ({
    resetProgress,
  }));

  const animation = React.useCallback(
    durations =>
      Animated.timing(progress, {
        toValue: 0,
        duration: durations,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    [progress],
  );

  React.useEffect(() => {
    const listener = progress.addListener(({ value }) => {
      longPressElapsedDuration.current = Math.abs(
        (value * duration) / progressWidth,
      );
    });

    return () => {
      progress.removeListener(listener);
      progress.removeAllListeners();
    };
  });

  React.useEffect(() => {
    /* if (isLongPressed || store.isDrawerVisible) {
        SOUND.muteSound();
      } else {
        SOUND.unmuteSound();
      } */
  }, [isLongPressed]);

  React.useEffect(() => {
    // Önceki animasyonu durdur
    if (animationRef.current) {
      animationRef.current.stop();
    }

    if (isLongPressed || store.isDrawerVisible) {
      progress.stopAnimation();
    } else {
      if (active) {
        // start animation with elapsed duration
        animationRef.current = animation(duration);
        animationRef.current.start(status => {
          // in case of previous, we need to cancel the animation
          // or move to next when the animation has finished.
          if (status.finished) {
            onEnd(index + 1);
          }
        });
      }
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
      }
    };
  }, [
    isLongPressed,
    progressWidth,
    active,
    animation,
    index,
    onEnd,
    progress,
    duration,
  ]);

  React.useEffect(() => {
    // Önceki animasyonu durdur
    if (animationRef.current) {
      animationRef.current.stop();
    }

    if (active && !store.isDrawerVisible && !store.isSnapShotModalVisible) {
      progress.setValue(-progressWidth);
      animationRef.current = animation(duration);
      animationRef.current.start(status => {
        // in case of previous, we need to cancel the animation
        // or move to next when the animation has finished.
        if (status.finished) {
          onEnd(index + 1);
        }
      });
    }

    if (done) {
      progress.setValue(0);
      return;
    }

    return () => {
      if (animationRef.current) {
        animationRef.current.stop();
      }
    };
  }, [
    active,
    done,
    animation,
    duration,
    index,
    onEnd,
    progress,
    progressWidth,
  ]);

  React.useEffect(() => {
    if (progressWidth) {
      progress.setValue(-progressWidth);
    }
  }, [progressWidth, progress]);

  return (
    <View
      key={index}
      style={{
        height: 4,
        flex: 1,
        overflow: 'hidden',
        borderRadius: 100,
        marginRight: 4,
        backgroundColor: store.isDarkMode
          ? 'rgba(255,255,255,0.4)'
          : 'rgba(0,0,0,0.4)',
      }}>
      <Animated.View
        onLayout={e => setProgressWidth(e.nativeEvent.layout.width)}
        style={{
          height: 4,
          backgroundColor: store.isDarkMode ? 'white' : 'black',
          transform: [
            {
              translateX: progress,
            },
          ],
        }}
      />
    </View>
  );
});

const Slide = observer(
  ({
    isScrolling,
    item,
    index,
    active,
    onNextSlide,
    onPrevSlide,
    isLastSlide,
    isInitialLoad,
    onSlideChange,
    initialSlideIndex = 0,
    demo,
  }) => {
    const [activeSlide, setActiveSlide] = React.useState(initialSlideIndex);
    const [isLongPressed, setIsLongPressed] = React.useState(false);
    const navigation = useNavigation();
    const progressRefs = React.useRef([]);
    const lastReportedSlide = React.useRef(initialSlideIndex);
    const contentTranslateY = React.useRef(new Animated.Value(0)).current;
    const shareViewShotRef = React.useRef();
    const [loading, setLoading] = React.useState(false);
    const lineAnim = React.useRef(new Animated.Value(0)).current;

    // Ses durumu değiştiğinde çizgi animasyonunu başlat
    React.useEffect(() => {
      Animated.timing(lineAnim, {
        toValue: store.storyMute ? 0 : 1,
        duration: 200,
        useNativeDriver: false,
        easing: Easing.out(Easing.cubic),
      }).start();
    }, [lineAnim]);

    // Drawer açıldığında/kapandığında animasyonu gerçekleştir
    React.useEffect(() => {
      if (store.isDrawerVisible) {
        // İçeriği yukarı hareket ettir, progress bar hariç
        Animated.timing(contentTranslateY, {
          toValue: -hp(10), // Progress barın altında kalan kısmı yukarı kaydır
          duration: 600,
          easing: Easing.elastic(1.1),
          useNativeDriver: true,
        }).start();
      } else {
        // Normal konuma geri dön
        Animated.timing(contentTranslateY, {
          toValue: 0,
          duration: 600,
          easing: Easing.elastic(1.1),
          useNativeDriver: true,
        }).start();
      }
    }, [contentTranslateY, store.isDrawerVisible]);

    React.useEffect(() => {
      setActiveSlide(initialSlideIndex);
      lastReportedSlide.current = initialSlideIndex;
      //share kapama
      if (store.isDrawerVisible) {
        store.update('isDrawerVisible', false);
        // Drawer kapandığında direkt müziği otomatik çalmayı önlemek için
        // bir zamanlayıcı ekliyoruz, böylece mute değerine göre davranacak
      }
    }, [active, index, initialSlideIndex]);

    React.useEffect(() => {
      if (
        active &&
        onSlideChange &&
        item.key &&
        lastReportedSlide.current !== activeSlide
      ) {
        lastReportedSlide.current = activeSlide;
        onSlideChange(item.key, activeSlide);
      }
    }, [active, activeSlide, item.key, onSlideChange]);

    // İlk yüklemede progress bar'ı başlatmak için
    React.useEffect(() => {
      if (active && (index === 0 || isInitialLoad)) {
        // İlk hikaye aktif olduğunda ve ilk indeksteyken
        // Progress bar'ı başlatmak için bir zamanlayıcı ekleyelim
        const timer = setTimeout(() => {
          // Bu boş bir işlem, sadece progress bar'ın yeniden başlamasını tetiklemek için
        }, 100);

        return () => clearTimeout(timer);
      }
    }, [active, index, isInitialLoad]);

    const goPrev = React.useCallback(
      newSlide => {
        if (!store.availableOnpress) {
          return;
        }
        store.update('availableOnpress', false);

        setTimeout(() => {
          store.update('availableOnpress', true);
        }, 200);

        if (newSlide < 0 && index === 0) {
          return;
        }
        if (newSlide < 0) {
          // Önceki hikayeye geçmeden önce sadece mevcut progress'i sıfırla
          if (
            progressRefs.current[activeSlide] &&
            progressRefs.current[activeSlide].resetProgress
          ) {
            progressRefs.current[activeSlide].resetProgress();
          }

          // Eğer ilk hikayeyse ve önceki hikaye yoksa, sadece progress'i başa al
          if (index === 0) {
            return;
          }

          return onPrevSlide();
        }

        // Önceki slide'a geçmeden önce sadece mevcut progress'i sıfırla
        if (
          progressRefs.current[activeSlide] &&
          progressRefs.current[activeSlide].resetProgress
        ) {
          progressRefs.current[activeSlide].resetProgress();
        }

        setActiveSlide(newSlide);
      },
      [onPrevSlide, activeSlide, index],
    );

    const goNext = React.useCallback(
      async (newSlide, refreshRequired) => {
        if (!store.availableOnpress) {
          return;
        }
        store.update('availableOnpress', false);

        setTimeout(() => {
          store.update('availableOnpress', true);
        }, 200);

        // Eğer yeni slayt mevcut hikayenin sınırları içindeyse
        if (newSlide <= item.data.length - 1) {
          setActiveSlide(newSlide);
          return;
        }

        if (refreshRequired) {
          store.update('isPlaying', false);
          store.update('storyMute', true);
          store.update('alreadyPlayed', 0);
          store.update('sound', {});
          if (!store.isRating && store.appConfig?.rate_force) {
            setTimeout(() => {
              store.update('RateModal', true);
            }, 500);
          }

          if (store.selectedSummaryData?.first_installation) {
            store.update('customModalProps', {
              title: Lang.detail_page_29,
              description: Lang.detail_page_30,
              mainButton: {
                text: Lang.detail_page_31,
                color: store.theme?.colors?.text,
                onPress: () => {
                  navigation.navigate('Detail', {
                    id: store.selectedSummaryData?.id,
                  });
                },
              },
            });
            UTILITY.sleep(100);
            store.update('CustomModal', true);
          }
          navigation.navigate('Main');

          return;
        }

        // Eğer son hikayede ve son slayttaysak
        if (
          isLastSlide &&
          activeSlide === item.data.length - 1 &&
          navigation.isFocused()
        ) {
          if (store.storyMusic.sound) {
            try {
              await store.storyMusic.sound.unloadAsync();
            } catch (error) {
              console.log('Müzik temizleme hatası:', error);
            }
            store.updateChild('storyMusic', 'sound', null);
          }
          store.update('isPlaying', false);
          store.update('storyMute', true);
          store.update('alreadyPlayed', 0);
          store.update('sound', {});
          if (!store.isRating && store.appConfig?.rate_force) {
            setTimeout(() => {
              store.update('RateModal', true);
            }, 500);
          }
          navigation.navigate('Main');
          return;
        }

        // Diğer durumlarda bir sonraki hikayeye geç
        onNextSlide();
      },
      [item.data.length, onNextSlide, isLastSlide, navigation, activeSlide],
    );

    const renderDrawer = () => {
      return (
        <>
          <View
            style={[
              {
                paddingTop: hp(10),
                backgroundColor: '#080808',
                position: 'absolute',
                height:
                  Platform.OS === 'ios'
                    ? hp(100)
                    : hp(100) + StatusBar.currentHeight,
                width: wp(100),
              },
            ]}>
            <Image
              source={images.storyBg}
              style={[
                StyleSheet.absoluteFillObject,
                {
                  paddingTop: hp(10),
                  flex: 1,
                  width: wp(100),
                  height: Platform.OS === 'ios' ? hp(100) : hp(106),
                  opacity: 0.2,
                },
              ]}
              resizeMode="contain"
            />

            <View
              style={{
                width: wp(90),
                alignSelf: 'center',
                flexDirection: 'row',
                justifyContent: 'space-between',
                columnGap: hp(2),
                position: 'absolute',
                alignItems: 'center',
                bottom: Platform.OS === 'ios' ? hp(3) : hp(1),
                left: wp(5),
                right: 0,
              }}>
              <Pressable
                disabled={loading}
                onPress={async () => {
                  try {
                    setLoading(true);
                    const uri = await shareViewShotRef.current.capture();
                    const timestamp = new Date().getTime();
                    const fileName = `ChatMelody_${timestamp}.png`;

                    if (Platform.OS === 'ios') {
                      await CameraRoll.save(uri, { type: 'photo' });
                      Alert.alert(Lang.Success_001, Lang.Success_002);
                    } else {
                      const destinationPath = `${RNFS.PicturesDirectoryPath}/${fileName}`;
                      await RNFS.copyFile(uri, destinationPath);
                      await RNFS.scanFile(destinationPath);
                    }
                    Alert.alert(Lang.Success_001, Lang.Success_002);
                  } catch (err) {
                    console.error('Kaydetme hatası:', err);
                  } finally {
                    setTimeout(() => {
                      setLoading(false);
                    }, 1000);
                  }
                }}
                style={{
                  width: wp(12),
                  height: wp(12),
                  borderRadius: wp(100),
                  borderColor: '#fff3',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#fff1',
                  borderWidth: 1,
                }}>
                <View
                  style={{
                    opacity: 0,
                  }}>
                  <ViewShot
                    ref={shareViewShotRef}
                    options={{
                      format: 'png',
                      quality: 1,
                    }}
                    style={{
                      position: 'absolute',
                      left: -wp(100),
                      top: -hp(100),
                      zIndex: -99,
                    }}>
                    {item.data[activeSlide]?.scaleComponent}
                  </ViewShot>
                </View>

                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Image
                    source={images.download}
                    style={{
                      width: wp(5),
                      height: wp(5),
                      tintColor: '#fff',
                    }}
                    resizeMode="contain"
                  />
                )}
              </Pressable>
              <Pressable
                onPress={() => {
                  store.update('isSnapShotModalVisible', true);
                }}
                style={{
                  borderRadius: wp(100),
                  borderWidth: 1,
                  borderColor: '#fff3',
                  height: wp(12),
                  backgroundColor: '#fff1',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  columnGap: wp(2),
                  flex: 1,
                }}>
                <Image
                  source={images.share}
                  style={{ width: wp(6), height: wp(6), tintColor: '#fff' }}
                  resizeMode="contain"
                />
                <Text
                  style={{
                    color: '#fff',
                    fontSize: wp(4),
                    fontFamily: FONTS.regular,
                  }}>
                  {Lang.Share_Text_06}
                </Text>
              </Pressable>
            </View>
          </View>
        </>
      );
    };

    const ShareComponent = React.useCallback(() => {
      return (
        <SnapShotModal
          focusedComponent={item.data[activeSlide]?.scaleComponent}
        />
      );
    }, [activeSlide, item.data]);

    const isDrawVisible = () => {
      store.update('isDrawerVisible', !store.isDrawerVisible);
    };

    return (
      <View
        style={{
          width,
          height,
        }}>
        {item?.data?.length > 0 && renderDrawer()}
        {item?.data?.length > 0 ? (
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              {
                transform: [{ translateY: contentTranslateY }],
              },
            ]}>
            {store.alreadyPlayed > item.data[activeSlide]?.id
              ? item.data[activeSlide]?.scaleComponent
              : item.data[activeSlide]?.component}
          </Animated.View>
        ) : (
          <EmptyLayout />
        )}
        <Animated.View
          style={[
            {
              flexDirection: 'row',
              transform: [{ translateY: contentTranslateY }],
              height: Platform.OS === 'ios' ? hp(85) : hp(87.5),
              width: wp(100),
              overflow: 'hidden',
            },
          ]}>
          <TouchableWithoutFeedback
            delayLongPress={200}
            onPressOut={() => {
              setIsLongPressed(false);
            }}
            onLongPress={() => {
              setIsLongPressed(true);
            }}
            onPress={() => goPrev(activeSlide - 1)}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
          <TouchableWithoutFeedback
            delayLongPress={200}
            onPressOut={() => {
              setIsLongPressed(false);
            }}
            onLongPress={() => {
              setIsLongPressed(true);
            }}
            onPress={() =>
              goNext(activeSlide + 1, item?.data?.length > 0 ? false : true)
            }>
            <View style={{ backgroundColor: 'transparent', flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

        <View
          key={`story-progress-${index}`}
          style={{
            paddingHorizontal: wp(2),
            position: 'absolute',
            top: hp(7.5),
            width: wp(100),
            zIndex: 999, // Progress bar'ı her zaman üstte tut
          }}>
          <View
            style={{
              flexDirection: 'row',
              marginBottom: 10,
            }}>
            {item?.data?.length > 0 ? (
              item?.data?.map((_, i) => {
                return (
                  <StoryProgress
                    ref={ref => {
                      if (ref) {
                        progressRefs.current[i] = ref;
                      }
                    }}
                    isLongPressed={isLongPressed || store.isDrawerVisible}
                    activeIndex={activeSlide}
                    index={i}
                    key={`story-progress-${index}-${i}`}
                    done={activeSlide > i}
                    active={activeSlide === i && active}
                    duration={10000}
                    onEnd={goNext}
                  />
                );
              })
            ) : (
              <StoryProgress
                ref={ref => {
                  if (ref) {
                    progressRefs.current[0] = ref;
                  }
                }}
                isLongPressed={isLongPressed || store.isDrawerVisible}
                activeIndex={activeSlide}
                index={0}
                key={`story-progress-${index}-${0}`}
                done={activeSlide > 0}
                active={activeSlide === 0 && active}
                duration={10000}
                onEnd={goNext}
              />
            )}
          </View>
          <LinearGradient
            colors={[
              !item.data[activeSlide]?.is_premium || store.isPremium
                ? store.isDarkMode
                  ? '#080808'
                  : '#FAFAFA'
                : 'transparent',
              !item.data[activeSlide]?.is_premium || store.isPremium
                ? store.isDarkMode
                  ? '#080808'
                  : '#FAFAFA'
                : 'transparent',
            ]}
            style={{
              width: wp(95),
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                width: wp(55),
                marginLeft: wp(2.5),
              }}>
              <Text
                style={{
                  color: store.isDarkMode ? '#fff' : '#000',
                  fontSize: RFValue(12),
                  fontFamily: FONTS.bold,
                  textAlign: 'center',
                  backgroundColor: store.isDarkMode ? '#fff2' : '#0002',
                  borderRadius: wp(100),
                  textAlignVertical: 'center',
                  height: wp(10),
                  width: wp(10),
                  paddingVertical: Platform.OS === 'ios' ? wp(3) : wp(0),
                  marginRight: wp(1),
                }}>
                {item?.data?.length > 0
                  ? item.data[activeSlide]?.step +
                  `${store.isPremium &&
                    store.selectedSummaryData?.status === 'failed'
                    ? '/2 '
                    : '/3 '
                  }`
                  : '3/3'}
              </Text>
              {item?.data?.length > 0 ? (
                <Text
                  style={{
                    color: store.isDarkMode ? '#fff' : '#000',
                    fontSize: RFValue(12),
                    fontFamily: FONTS.semibold,
                    textAlign: 'left',
                    width: wp(48),
                  }}>
                  {(item.data[activeSlide]?.step === 1 &&
                    Lang.stories_title_page_title_1) ||
                    (item.data[activeSlide]?.step &&
                      Lang.stories_title_page_title_2) ||
                    (item.data[activeSlide]?.step &&
                      Lang.stories_title_page_title_3)}
                </Text>
              ) : (
                <Text
                  style={{
                    color: store.isDarkMode ? '#fff' : '#000',
                    fontSize: RFValue(12),
                    fontFamily: FONTS.semibold,
                    textAlign: 'left',
                    width: wp(48),
                  }}>
                  {Lang.stories_title_page_title_3}
                </Text>
              )}
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                flex: 1,
                columnGap: wp(2),
                marginTop: hp(1),
              }}>
              {store.selectedSummaryData?.music_analysis && (
                <TouchableOpacity
                  onPress={async () => {
                    const newMuteState = !store.storyMute;
                    store.update('storyMute', newMuteState);
                    if (store.storyMusic.sound) {
                      if (newMuteState) {
                        // Mute true ise sesi kapat (volume 0)
                        await store.storyMusic.sound.setVolumeAsync(0);
                      } else {
                        // Mute false ise sesi aç (volume 1)
                        await store.storyMusic.sound.setVolumeAsync(1);
                      }
                    }
                  }}
                  style={[
                    styles.button,
                    {
                      borderColor: !store.isDarkMode
                        ? 'rgba(20, 20, 20, 0.1)'
                        : '#fff2',
                      backgroundColor: !store.isDarkMode
                        ? 'rgba(28, 28, 30, 0.05)'
                        : '#fff1',
                      borderWidth: 1,
                    },
                  ]}>
                  <View style={{ position: 'relative' }}>
                    <Animated.Image
                      style={{
                        width: wp(5),
                        height: wp(5),
                        opacity: lineAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 0.8],
                        }),
                      }}
                      tintColor={store.isDarkMode ? '#fff' : '#000'}
                      source={images.volume}
                      resizeMode="contain"
                    />
                    {store.storyMute && (
                      <Animated.View
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          transform: [
                            {
                              rotate: '45deg',
                            },
                          ],
                        }}>
                        <View
                          style={{
                            width: wp(7),
                            height: wp(0.5),
                            backgroundColor: store.isDarkMode ? '#fff' : '#000',
                            transform: [
                              { translateX: -wp(1) },
                              { translateY: wp(2) },
                            ],
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.5,
                            shadowRadius: 2,
                            elevation: 5,
                          }}
                        />
                      </Animated.View>
                    )}
                  </View>
                </TouchableOpacity>
              )}

              {item?.data?.length > 0 &&
                !demo &&
                !item.data[activeSlide]?.is_premium && (
                  <TouchableOpacity
                    onPress={() => {
                      isDrawVisible();
                    }}
                    style={[
                      styles.button,
                      {
                        borderColor: !store.isDarkMode
                          ? 'rgba(20, 20, 20, 0.1)'
                          : '#fff2',
                        backgroundColor: !store.isDarkMode
                          ? 'rgba(28, 28, 30, 0.05)'
                          : '#fff1',
                        borderWidth: 1,
                      },
                    ]}>
                    <Image
                      style={{
                        width: wp(5),
                        height: wp(5),
                        tintColor: store.isDarkMode ? '#fff' : '#000',
                      }}
                      source={images.share}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                )}
              <TouchableOpacity
                onPress={async () => {
                  UTILITY.Vibrate('soft');
                  if (store.storyMusic.sound) {
                    try {
                      await store.storyMusic.sound.unloadAsync();
                    } catch (error) {
                      console.log('Müzik temizleme hatası:', error);
                    }
                    store.updateChild('storyMusic', 'sound', null);
                  }
                  store.update('isPlaying', false);
                  store.update('alreadyPlayed', 0);
                  if (!store.isRating && store.appConfig?.rate_force) {
                    setTimeout(() => {
                      store.update('RateModal', true);
                    }, 500);
                  }

                  if (store.selectedSummaryData?.first_installation) {
                    store.update('customModalProps', {
                      title: Lang.detail_page_29,
                      description: Lang.detail_page_30,
                      mainButton: {
                        text: Lang.detail_page_31,
                        color: store.theme?.colors?.text,
                        onPress: () => {
                          navigation.navigate('Detail', {
                            id: store.selectedSummaryData?.id,
                          });
                        },
                      },
                    });
                    UTILITY.sleep(100);
                    store.update('CustomModal', true);
                  }
                  navigation.navigate('Main');
                }}
                style={[
                  styles.button,
                  {
                    borderColor: !store.isDarkMode
                      ? 'rgba(20, 20, 20, 0.1)'
                      : '#fff2',
                    backgroundColor: !store.isDarkMode
                      ? 'rgba(28, 28, 30, 0.05)'
                      : '#fff1',
                    borderWidth: 1,
                  },
                ]}>
                <Image
                  style={{
                    width: wp(3.5),
                    height: wp(3.5),
                    tintColor: store.isDarkMode ? '#fff' : '#000',
                  }}
                  source={images.closeIcon}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
        <ShareComponent />
      </View>
    );
  },
);

const perspective = width;
const angle = Math.atan(perspective / (width / 2));

const Stories = observer(({ demo, isFocused }) => {
  const scrollX = React.useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isScrolling, setIsScrolling] = React.useState(0);
  const ref = React.useRef();
  const [isInitialLoad, setIsInitialLoad] = React.useState(true);
  const [lastActiveSlides, setLastActiveSlides] = React.useState({});

  const cleanupAudio = async () => {
    if (store.storyMusic.sound) {
      try {
        await store.storyMusic.sound.unloadAsync();
      } catch (error) {
        console.log('cleanupAudio: Müzik temizleme hatası:', error);
      }
      store.updateChild('storyMusic', 'sound', null);
    }
  };

  const loadAndPlayAudio = async () => {
    try {
      // Local müzik dosyasını kullan (varsayılan olarak demoen)
      const musicFile =
        store.selectedSummaryData?.music_analysis?.music_details
          ?.primary_audio_url;

      const { sound: audioSound } = await Audio.Sound.createAsync(
        demo
          ? musicFile
          : {
            uri: musicFile,
          },
        { shouldPlay: true },
        /* status => {
          if (status.isLoaded) {
            console.log('Müzik durumu:', {
              isPlaying: status.isPlaying,
              volume: status.volume,
              isMuted: status.isMuted,
            });
          }
        }, */
      );

      // Müzik yüklendikten sonra ses seviyesini ayarla
      if (store.storyMute) {
        await audioSound.setVolumeAsync(0);
      } else {
        await audioSound.setVolumeAsync(1);
      }

      store.updateChild('storyMusic', 'sound', audioSound);
      store.updateChild('storyMusic', 'cleanupAudio', cleanupAudio);
    } catch (err) {
      console.log('loadAndPlayAudio Error: ', err);
      // Hata yok sayılıyor
    }
  };

  React.useEffect(() => {
    // Sadece müzik yoksa yükle
    if (
      !store.storyMusic.sound &&
      store.selectedSummaryData?.music_analysis?.music_details
        ?.primary_audio_url
    ) {
      loadAndPlayAudio();
    }

    return () => {
      // Component unmount olduğunda temizleme yapma, sadece manuel çıkışta temizle
    };
  }, []);

  const LLM_STORY = React.useCallback(() => {
    // Önce participant_analysis'i işle, sonra diğerlerini
    let currentLLMLayoutIndex = 23;
    const llm_report = store.selectedSummaryData?.llm_report || null;

    // llm_report null ise boş array döndür
    if (!llm_report && store.selectedSummaryData?.refreshRequired) {
      return {
        id: currentLLMLayoutIndex,
        step: 3,
        is_premium: store.isPremium
          ? false
          : store.LayoutPremiumStatus.ParticipantAnalysis,
        component: <EmptyLayout />,
        scaleComponent: <EmptyLayout />,
      };
    } else {
      const allKeys = Object.keys(llm_report);
      const participantAnalysisKey = 'participant_analysis';

      // participant_analysis'i ilk sıraya koy
      const sortedKeys = [
        participantAnalysisKey,
        ...allKeys.filter(key => key !== participantAnalysisKey),
      ];

      return sortedKeys.flatMap(key => {
        if (key === 'participant_analysis') {
          return Object.keys(
            store.selectedSummaryData?.llm_report?.participant_analysis,
          ).flatMap(participantId => {
            const participant =
              store.selectedSummaryData?.llm_report?.participant_analysis[
              participantId
              ];
            const { display_name_for_reference, ...objWithoutName } = participant;

            const keys = Object.keys(objWithoutName || {}).sort((a, b) => {
              const valA = objWithoutName[a];
              const valB = objWithoutName[b];

              // String olanlar önce gelsin
              if (typeof valA === 'string' && typeof valB !== 'string') {
                return -1;
              }
              if (typeof valA !== 'string' && typeof valB === 'string') {
                return 1;
              }
              // Aynı tipteyse alfabetik sırala
              return a.localeCompare(b);
            });

            const groupedKeys = [];

            // strengths veya weaknesses varsa tek olarak push et
            for (let i = 0; i < keys.length; i++) {
              const currentKey = keys[i];

              if (typeof objWithoutName[currentKey] !== 'string') {
                groupedKeys.push([currentKey]);
              } else {
                // Diğer key'ler için çiftli gruplama yap
                if (i + 1 < keys.length) {
                  if (typeof objWithoutName[keys[i + 1]] !== 'string') {
                    groupedKeys.push([currentKey]);
                  } else {
                    const nextKey = keys[i + 1];
                    groupedKeys.push([currentKey, nextKey]);
                    i++; // Bir sonraki key'i atla
                  }
                } else {
                  groupedKeys.push([currentKey]);
                }
              }
            }

            let currentIndex = 0;
            const totalIndex = groupedKeys.flat().length;

            return groupedKeys.map((groupKey, index) => {
              const [firstFieldLang, secondFieldLang] = groupKey;
              const firstField = objWithoutName[firstFieldLang];
              const secondField = objWithoutName[secondFieldLang];
              const firstData = {
                lang: firstFieldLang,
                data: firstField,
                index: currentIndex,
              };
              currentIndex++;
              let secondData = null;
              if (secondFieldLang && secondField) {
                secondData = {
                  lang: secondFieldLang,
                  data: secondField,
                  index: currentIndex,
                };
                currentIndex++;
              }

              if (currentIndex === totalIndex) {
                currentIndex = 0;
              }
              currentLLMLayoutIndex++;
              return {
                id: currentLLMLayoutIndex,
                step: 3,
                is_premium: store.isPremium
                  ? false
                  : store.LayoutPremiumStatus.ParticipantAnalysis,
                component: (
                  <LlmLayout
                    title={key}
                    slideIndex={currentLLMLayoutIndex}
                    firstData={firstData}
                    secondData={secondData || null}
                    display_name_for_reference={display_name_for_reference}
                    is_premium={
                      store.isPremium
                        ? false
                        : store.LayoutPremiumStatus.ParticipantAnalysis
                    }
                  />
                ),
                scaleComponent: (
                  <LlmLayout
                    scale={1}
                    title={key}
                    slideIndex={currentLLMLayoutIndex}
                    firstData={firstData}
                    secondData={secondData || null}
                    display_name_for_reference={display_name_for_reference}
                    is_premium={
                      store.isPremium
                        ? false
                        : store.LayoutPremiumStatus.ParticipantAnalysis
                    }
                  />
                ),
              };
            });
          });
        } else {
          const reports = Object.keys(llm_report[key] || {});

          const formatTitle = key => {
            return key
              .split('_')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join('');
          };

          const filteredReports = reports.filter(
            report =>
              report !== 'detailed_analysis' &&
              report !== 'conflict_patterns' &&
              report !== 'development_stages',
          );

          const keys = filteredReports.sort((a, b) => {
            const valA = llm_report[key][a];
            const valB = llm_report[key][b];

            // String olanlar önce gelsin
            if (typeof valA === 'string' && typeof valB !== 'string') {
              return -1;
            }
            if (typeof valA !== 'string' && typeof valB === 'string') {
              return 1;
            }
            // Aynı tipteyse alfabetik sırala
            return a.localeCompare(b);
          });

          const groupedKeys = [];

          for (let i = 0; i < keys.length; i++) {
            const currentKey = keys[i];

            if (typeof llm_report[key][currentKey] !== 'string') {
              groupedKeys.push([currentKey]);
            } else {
              // Diğer key'ler için çiftli gruplama yap
              if (i + 1 < keys.length) {
                if (typeof llm_report[key][keys[i + 1]] !== 'string') {
                  groupedKeys.push([currentKey]);
                } else {
                  const nextKey = keys[i + 1];
                  groupedKeys.push([currentKey, nextKey]);
                  i++; // Bir sonraki key'i atla
                }
              } else {
                groupedKeys.push([currentKey]);
              }
            }
          }
          let currentIndex = 0;
          const totalIndex = groupedKeys.flat().length;
          return groupedKeys.map((groupKey, index) => {
            const [firstFieldLang, secondFieldLang] = groupKey;
            const firstField = llm_report[key][firstFieldLang];
            const secondField = llm_report[key][secondFieldLang];

            const firstData = {
              lang: firstFieldLang,
              data: firstField,
              index: currentIndex,
            };
            currentIndex++;

            let secondData = null;
            if (secondFieldLang && secondField) {
              secondData = {
                lang: secondFieldLang,
                data: secondField,
                index: currentIndex,
              };
              currentIndex++;
            }

            if (currentIndex === totalIndex) {
              currentIndex = 0;
            }

            currentLLMLayoutIndex++;

            return {
              id: currentLLMLayoutIndex,
              step: 3,
              is_premium: store.isPremium
                ? false
                : store.LayoutPremiumStatus[formatTitle(key)],
              component: (
                <LlmLayout
                  title={key}
                  slideIndex={currentLLMLayoutIndex}
                  firstData={firstData}
                  secondData={secondData || null}
                  is_premium={
                    store.isPremium
                      ? false
                      : store.LayoutPremiumStatus[formatTitle(key)]
                  }
                />
              ),
              scaleComponent: (
                <LlmLayout
                  scale={1}
                  title={key}
                  slideIndex={currentLLMLayoutIndex}
                  firstData={firstData}
                  secondData={secondData || null}
                  is_premium={
                    store.isPremium
                      ? false
                      : store.LayoutPremiumStatus[formatTitle(key)]
                  }
                />
              ),
            };
          });
        }
      });
    }
  }, []);

  const storyData = useMemo(
    () => [
      {
        key: '1',
        data: [
          createStoryItem(1, SummaryIntro, 'SummaryIntro', 1),
          createStoryItem(2, StoryBeginning, 'StoryBeginning', 2),
          createStoryItem(3, StoryBeginningTime, 'StoryBeginningTime', 3),
          createStoryItem(4, TotalMessage, 'TotalMessage', 4),
          createStoryItem(5, TotalMedia, 'TotalMedia', 5),
          createStoryItem(6, MostActivePerson, 'MostActivePerson', 6),
          createStoryItem(7, MostActiveDay, 'MostActiveDay', 7),
          createStoryItem(8, MostActiveStreak, 'MostActiveStreak', 8),
          createStoryItem(9, HourlyActivity, 'HourlyActivity', 9),
          createStoryItem(10, DayPeriods, 'DayPeriods', 10),
          createStoryItem(11, FavoriteTime, 'FavoriteTime', 11),
        ],
      },
      {
        key: '2',
        demo,
        data: [
          createLLMStoryItem(12, MostUsedWords, 'MostUsedWords', 12),
          createLLMStoryItem(
            13,
            MostUsedWordsPerson,
            'MostUsedWordsPerson',
            13,
          ),
          createLLMStoryItem(14, MostUsedEmojis, 'MostUsedEmojis', 14),
          createLLMStoryItem(
            15,
            MostUsedEmojisPerson,
            'MostUsedEmojisPerson',
            15,
          ),
          createLLMStoryItem(16, LongestMessage, 'LongestMessage', 16),
          createLLMStoryItem(
            17,
            EmotionalExpressions,
            'EmotionalExpressions',
            17,
          ),
          createLLMStoryItem(
            18,
            AverageResponseTime,
            'AverageResponseTime',
            18,
          ),
          createLLMStoryItem(
            19,
            ConversationInitiators,
            'ConversationInitiators',
            19,
          ),
          createLLMStoryItem(20, LongestSilence, 'LongestSilence', 20),
          createLLMStoryItem(21, CommonPhrases, 'CommonPhrases', 21),
          createLLMStoryItem(22, QuestionAnalysis, 'QuestionAnalysis', 22),
        ],
      },
      {
        key: '3',
        demo,
        isVisible:
          store.isPremium && store.selectedSummaryData?.status === 'failed',
        data: LLM_STORY(),
      },
    ],
    [
      store.selectedSummaryData?.llm_report,
      store.isPremium,
      store.LayoutPremiumStatus.LlmParticipantAnalysis,
      LLM_STORY,
      demo,
    ],
  );

  React.useEffect(() => {
    if (isInitialLoad) {
      const timer = setTimeout(() => {
        setIsInitialLoad(false);
      }, 100);

      /* async function setupPlayer() {
        Object.keys(store.sound).length === 0 &&
          isFocused() &&
          playSound('romantic.mp3');
      }
      setupPlayer(); */
      return () => clearTimeout(timer);
    }
  }, [isInitialLoad]);

  // Aktif hikaye değiştiğinde progressive barları yeniden başlatmak için
  React.useEffect(() => {
    // Hikaye değiştiğinde progress'i yeniden başlatmak için bir gecikme ekleyin
    const timer = setTimeout(() => {
      setIsInitialLoad(true);
      setTimeout(() => {
        setIsInitialLoad(false);
      }, 50);
    }, 50);

    return () => clearTimeout(timer);
  }, [activeIndex]);

  /* React.useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        if (Object.keys(store.sound).length > 0) {
          store.sound?.pause();
        }
      } else {
        if (Object.keys(store.sound).length > 0) {
          if (store.isPlaying) {
            store.sound?.play();
          }
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, []); */

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'transparent'} translucent />

      <Animated.FlatList
        ref={ref}
        data={storyData}
        keyExtractor={(item, index) => index.toString()}
        horizontal
        scrollEnabled={!store.isDrawerVisible && !store.isSnapShotModalVisible}
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: true,
          },
        )}
        pagingEnabled
        onScrollBeginDrag={() => setIsScrolling(true)}
        onScrollEndDrag={() => setIsScrolling(false)}
        onMomentumScrollEnd={ev => {
          const newIndex = Math.floor(
            (ev.nativeEvent.contentOffset.x / width)?.toFixed(0),
          );
          setActiveIndex(newIndex);
        }}
        renderItem={({ item, index }) => {
          if (item.isVisible) {
            return null;
          }
          const inputRange = [
            (index - 0.5) * width,
            index * width,
            (index + 0.5) * width,
          ];
          const rotateY = scrollX.interpolate({
            inputRange,
            outputRange: [`${angle / 2}rad`, '0rad', `-${angle / 2}rad`],
          });
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.5, 1, 0.5],
          });
          const translateX1 = scrollX.interpolate({
            inputRange,
            outputRange: [-width / 2, 0, width / 2],
            extrapolate: 'clamp',
          });
          const translateX2 = scrollX.interpolate({
            inputRange,
            outputRange: [width / 2, 0, -width / 2],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View
              style={{
                opacity,
                transform: [
                  { perspective: width * 4 },
                  { translateX: translateX1 },
                  { rotateY },
                  { translateX: translateX2 },
                ],
              }}>
              <Slide
                item={item}
                index={index}
                active={index === activeIndex}
                onNextSlide={() => {
                  ref?.current?.scrollToOffset({
                    offset: (index + 1) * width,
                    animated: true,
                  });
                }}
                isScrolling={isScrolling}
                onPrevSlide={() => {
                  ref?.current?.scrollToOffset({
                    offset: (index - 1) * width,
                    animated: true,
                  });
                }}
                demo={demo}
                isLastSlide={index === storyData.length - 1}
                isInitialLoad={isInitialLoad && index === 0}
                onSlideChange={(key, slideIndex) => {
                  // Eğer değer zaten aynıysa state'i güncelleme
                  if (lastActiveSlides[key] !== slideIndex) {
                    setLastActiveSlides(prev => ({
                      ...prev,
                      [key]: slideIndex,
                    }));
                  }
                }}
                initialSlideIndex={lastActiveSlides[item.key] || 0}
              />
            </Animated.View>
          );
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  paragraph: {
    margin: 24,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  button: {
    width: wp(10),
    height: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(100),
  },
});

export default Stories;
