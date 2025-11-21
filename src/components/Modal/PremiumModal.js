import {observer} from 'mobx-react-lite';
import React, {useEffect, useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ImageBackground,
  ScrollView,
  Platform,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import {FONTS, images} from '../../constants';
import Lang from '../../language';
import store from '../../store/store';
import PremiumComponent from '../PremiumComponent';
import CustomButton from '../uiKit/CustomButton';
import UTILITY from '../../helpers/Utility';
import {toJS} from 'mobx';
import Purchase from '../../helpers/Purchase';

const PremiumModal = observer(() => {
  const navigation = useNavigation();
  const [isVisible, setIsVisible] = useState(store.PremiumModal);
  const [countdown, setCountdown] = useState('30:00');
  const [loading, setLoading] = useState(false);
  const [isClose, setIsClose] = useState(false);

  // Auto scrolling için gerekli değişkenler (performans optimizasyonu)
  const {width} = Dimensions.get('window');
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const ITEM_WIDTH = width * 0.3; // Premium component genişliği
  const SPACING = 16;
  const VISIBLE_ITEMS = Math.floor(width / (ITEM_WIDTH + SPACING));

  // Performans için memoization
  const memoizedRenderItem = React.useCallback(({item, index}) => {
    return (
      <PremiumComponent
        title={item.title}
        icon={item.icon}
        flexDirection={'center'}
        marginTop={hp(2)}
        maxWidth={item.id === 4 ? wp(50) : wp(30)}
        textAlign="center"
      />
    );
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        const [minutes, seconds] = prev.split(':').map(Number);
        if (minutes === 0 && seconds === 0) {
          clearInterval(interval);
          return '30:00';
        }
        if (seconds === 0) {
          return `${minutes - 1}:59`;
        }
        return `${minutes}:${seconds - 1}`;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('PremiumModal', false);
    }, 400);
  };

  const DATA = [
    {
      id: 1,
      icon: images.premium_icon1,
      title: Lang.Premium_Modal_Text_04,
    },
    {
      id: 2,
      icon: images.premium_icon2,
      title: Lang.Premium_Modal_Text_05,
    },
    {
      id: 3,
      icon: images.premium_icon4,
      title: Lang.Premium_Modal_Text_06,
    },
    {
      id: 4,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_07,
    },
    {
      id: 5,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_08,
    },
    {
      id: 6,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_09,
    },
    {
      id: 7,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_10,
    },
    {
      id: 8,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_11,
    },
    {
      id: 9,
      icon: images.premium_icon3,
      title: Lang.Premium_Modal_Text_12,
    },
  ];

  // Sonsuz scroll için DATA'yı çoğalt (daha az veri ile performans artırımı)
  const LOOP_DATA = [...DATA, ...DATA, ...DATA];

  const makePurchase = async () => {
    try {
      setLoading(true);
      const value = await Purchase.makePurchase(
        toJS(store.availablePackagesAnnual[0]),
      );
      if (value) {
        setTimeout(() => {
          setLoading(false);
          close();
        }, 500);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      setIsClose(true);
    }, 2000);
  }, []);

  // Otomatik scroll animasyonu (performans optimizasyonu)
  useEffect(() => {
    let isMounted = true;
    let animation;
    const durationPerPixel = 25; // Daha yavaş scroll

    const startInfiniteScroll = () => {
      if (!isMounted) return;

      const maxOffset =
        (LOOP_DATA.length - VISIBLE_ITEMS) * (ITEM_WIDTH + SPACING);

      // İlk animasyon
      animation = Animated.timing(scrollX, {
        toValue: maxOffset,
        duration: maxOffset * durationPerPixel,
        useNativeDriver: true,
        easing: Easing.linear,
      });

      animation.start(({finished}) => {
        if (finished && isMounted) {
          // Yumuşak geçiş için interpolasyon
          scrollX.setValue(0);
          startInfiniteScroll();
        }
      });
    };

    if (isVisible) {
      // Daha uzun gecikme ile başlat
      const timer = setTimeout(startInfiniteScroll, 2000);
      return () => clearTimeout(timer);
    }

    return () => {
      isMounted = false;
      animation && animation.stop();
    };
  }, [scrollX, isVisible]);

  // Scroll listener (performans optimizasyonu)
  useEffect(() => {
    const id = scrollX.addListener(({value}) => {
      // Throttle ile performans artırımı
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({
          offset: value,
          animated: false,
        });
      }
    });
    return () => scrollX.removeListener(id);
  }, [scrollX]);

  const calculateDiscount = () => {
    const dicountCount =
      (store.availablePackagesWeekly[0]?.product?.price * 52.1).toFixed(0) -
      store.availablePackagesAnnual[0]?.product?.price.toFixed(0);

    const discountPercentage = (
      (dicountCount /
        (store.availablePackagesWeekly[0]?.product?.price * 52.1)) *
      100
    ).toFixed(0);

    return `${discountPercentage}%`;
  };

  return (
    <Modal
      isVisible={isVisible}
      animationType={ModalAnimationType.SLIDE_FROM_BOTTOM}
      position={ModalPosition.BOTTOM}
      swipeDirection={SwipeDirection.BOTTOM}
      animationInTiming={800}
      animationOutTiming={400}
      backdropColor="rgba(0, 0, 0, 0.8)">
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme.colors.background},
        ]}>
        <Image
          resizeMode="cover"
          source={images.premiumBg}
          style={{
            width: wp(100),
            height: hp(35),
            position: 'absolute',
            borderTopRightRadius: wp(7),
            borderTopLeftRadius: wp(7),
            zIndex: 1,
          }}
        />
        <View style={styles.header}>
          {isClose && (
            <TouchableOpacity
              onPress={() => {
                UTILITY.Vibrate('soft');
                close();
              }}
              style={{
                width: wp(10),
                height: wp(10),
                marginTop: hp(2),
                right: wp(5),
                alignSelf: 'flex-end',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: wp(100),
                backgroundColor: !store.isDarkMode
                  ? 'rgba(255,255,255,0.6)'
                  : 'rgba(255,255,255,0.2)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.3)',
                zIndex: 1000,
                position: 'absolute',
              }}>
              <Image
                tintColor={!store.isDarkMode ? 'black' : '#FAFAFA'}
                resizeMode="contain"
                source={images.closeIcon}
                style={styles.headerIcon}
              />
            </TouchableOpacity>
          )}
        </View>
        <Image
          resizeMode="contain"
          source={images.premiumHeart}
          style={{
            width: wp(30),
            height: wp(30),
            marginTop: hp(14),
          }}
        />
        <View
          style={[
            styles.limitedTime,
            {borderColor: !store.isDarkMode ? '#961BFB' : '#fff'},
            {borderWidth: !store.isDarkMode ? 0.6 : 0},
          ]}>
          <Text
            style={[styles.limitedTimeText, {color: store.theme.colors.text}]}>
            {Lang.Premium_Modal_Text_01}
          </Text>
          <Text
            style={[
              styles.countdown,
              {color: !store.isDarkMode ? '#961BFB' : '#fff'},
            ]}>
            {countdown}
          </Text>
        </View>

        <View style={{marginTop: hp(2.5)}}>
          <Image
            resizeMode="contain"
            source={images.orange_box}
            style={{
              width: wp(70),
              height: hp(8),
              position: 'absolute',
              bottom: hp(0),
              alignSelf: 'center',
            }}
          />
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: RFValue(58),
              color: store.theme.colors.text,
              textAlign: 'center',
            }}>
            {calculateDiscount()}
            {'\n'}
            <Text
              style={{fontSize: RFValue(40), color: store.theme.colors.text}}>
              {Lang.Premium_Modal_Text_02}
            </Text>
          </Text>
        </View>

        <Text style={styles.txt}>{Lang.Premium_Modal_Text_03}</Text>

        <Animated.FlatList
          ref={flatListRef}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          horizontal
          style={{
            marginTop: hp(2),
            width: wp(100),
            flexGrow: 0,
          }}
          contentContainerStyle={{
            paddingHorizontal: wp(5),
            columnGap: wp(2),
          }}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          data={LOOP_DATA}
          removeClippedSubviews={true}
          maxToRenderPerBatch={5}
          windowSize={10}
          initialNumToRender={5}
          renderItem={memoizedRenderItem}
          scrollEnabled={false}
        />

        <Text
          style={{
            fontFamily: FONTS.light,
            fontSize: RFValue(10),
            color: '#868686',
            marginTop: hp(3),
            textAlign: 'center',
          }}>
          {store.availablePackagesWeekly[0]?.product?.pricePerYearString} yerine
          yalnızca {store.availablePackagesAnnual[0]?.product?.priceString}{' '}
          Yıllık Tek Seferlik Ödeme.
        </Text>
        <CustomButton
          loading={loading}
          disabled={loading}
          onPress={() => {
            UTILITY.Vibrate('soft');
            makePurchase();
          }}
          buttonStyle={{
            marginTop: hp(2),
            borderRadius: wp(100),
            height: hp(8),
            zIndex: 1000,
          }}
          textStyle={{
            fontFamily: FONTS.medium,
            fontSize: RFValue(14),
            color: !store.isDarkMode ? '#fff' : '#000',
          }}
          colors={!store.isDarkMode ? ['#961BFB', '#961BFB'] : ['#fff', '#fff']}
          text={Lang.Premium_Text_18}
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            width: wp(90),
            marginTop: hp(3),
          }}>
          <TouchableOpacity
            onPress={() => {
              UTILITY.Vibrate('soft');
              close();
              navigation.navigate('Terms');
            }}>
            <Text
              style={{
                color: '#898989',
                fontFamily: FONTS.regular,
                fontSize: RFValue(9),
                textDecorationLine: 'underline',
              }}>
              {Lang.terms_of_use}
            </Text>
          </TouchableOpacity>

          <View
            style={{
              width: wp(1),
              height: wp(1),
              backgroundColor: '#898989',
              borderRadius: wp(100),
              marginHorizontal: wp(2),
            }}
          />

          <TouchableOpacity
            onPress={() => {
              UTILITY.Vibrate('soft');
              close();
              navigation.navigate('PrivacyPolicy');
            }}>
            <Text
              style={{
                color: '#898989',
                fontFamily: FONTS.regular,
                fontSize: RFValue(9),
                textDecorationLine: 'underline',
              }}>
              {Lang.privacy_policy}
            </Text>
          </TouchableOpacity>
        </View>
        {Platform.OS === 'android' && (
          <Text style={styles.subsText}>
            Your subscription will be automatically renewed at the end of each
            period. You can cancel your subscription via your google account at
            any time.
          </Text>
        )}
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(100),
    backgroundColor: '#ffffff',
    borderRadius: wp(4),
    alignItems: 'center',
    paddingVertical: hp(3),
    paddingHorizontal: wp(4),
    height: hp(90),
    borderTopRightRadius: wp(7),
    borderTopLeftRadius: wp(7),
  },
  header: {
    width: wp(100),
    alignItems: 'flex-start',
    paddingHorizontal: wp(6),
  },
  headerIcon: {
    width: wp(3.5),
    height: wp(3.5),
  },
  limitedTime: {
    height: hp(5),
    borderRadius: wp(100),
    backgroundColor: 'rgba(150, 27, 251, 0.1)',
    borderWidth: wp(0.5),
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    zIndex: 1000,
  },
  limitedTimeText: {
    color: '#1D1D1D',
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    width: wp(30),
    marginLeft: wp(5),
  },
  countdown: {
    color: '#FFF',
    fontFamily: FONTS.bold,
    fontSize: RFValue(12),
    marginLeft: wp(1),
    width: wp(17),
  },
  txt: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(11),
    color: '#868686',
    textAlign: 'center',
    marginTop: hp(2),
  },
  subsText: {
    fontFamily: FONTS.regular,
    width: wp(80),
    color: 'rgba(255,255,255,0.5)',
    opacity: 1,
    textAlign: 'center',
    fontSize: RFValue(9),
    marginTop: hp(2),
    alignSelf: 'center',
  },
});

export default PremiumModal;
