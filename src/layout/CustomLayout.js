import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Platform,
  TouchableOpacity,
  Image,
  Pressable,
} from 'react-native';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import {observer} from 'mobx-react-lite';
import Lang from '../language';
import store from '../store/store';
import {useNavigation} from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';

const CustomLayout = observer(
  ({
    children,
    title,
    backgroundColor,
    opacity,
    scale = 1,
    premium = true,
    slideIndex,
  }) => {
    const navigation = useNavigation();

    useEffect(() => {
      if (
        slideIndex !== 12 &&
        slideIndex !== 24 &&
        slideIndex > store.alreadyPlayed
      ) {
        store.update('alreadyPlayed', slideIndex);
      }
    }, [slideIndex]);

    return (
      <View
        style={[
          {transform: [{scale: scale || 1}]},
          {
            width: wp(100),
            height: Platform.OS === 'ios' ? hp(100) : hp(106),
          },
        ]}>
        {premium && !store.dataIsDemo && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1000,
              width: wp(100),
              height: hp(106),
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: store.isDarkMode
                ? 'rgba(0, 0, 0, 0.5)'
                : 'rgba(255, 255, 255, 0.7)',
            }}>
            <Image
              style={{width: wp(25), height: wp(25), marginBottom: hp(2)}}
              source={!store.isDarkMode ? images.lock_dark : images.lock_light}
              resizeMode="contain"
            />
            <Text
              style={{
                color: store.theme.colors.text,
                fontFamily: FONTS.bold,
                width: wp(90),
                textAlign: 'center',
                fontSize: RFValue(21),
              }}>
              {title}
            </Text>
            <Text
              style={{
                color: store.theme.colors.text,
                fontFamily: FONTS.regular,
                width: wp(90),
                textAlign: 'center',
                fontSize: RFValue(15),
                marginTop: hp(1),
              }}>
              {Lang.lock_screen_layout_description}
            </Text>
            {/*  <Animatable.View
              animation={'fadeIn'}
              duration={1000}
              style={{
                paddingHorizontal: wp(5),
                paddingVertical: hp(1.6),
                borderRadius: wp(100),
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(4),
                backgroundColor: '#242424',
                flexDirection: 'row',
              }}>
              <Image
                tintColor={'#fff'}
                source={images.magnifier}
                style={{width: wp(4.5), height: wp(4.5), marginRight: wp(1.5)}}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontSize: RFValue(11),
                  fontFamily: FONTS.regular,
                  color: '#fff',
                  textAlign: 'center',
                }}>
                {title}
              </Text>
            </Animatable.View> */}
            <Pressable
              onPress={() => {
                navigation.reset({
                  index: 0,
                  routes: [{name: 'Premium'}],
                });
              }}
              style={[
                styles.button,
                {
                  width: wp(90),
                  height: hp(8),
                  borderRadius: wp(4),
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: hp(4),
                  position: 'absolute',
                  bottom: Platform.OS === 'ios' ? hp(10) : hp(7.5),
                  backgroundColor: store.theme?.colors?.buttonBackground,
                },
              ]}>
              <Text
                style={{
                  color: store.theme?.colors?.backgroundGray,
                  fontSize: RFValue(15),
                  fontFamily: FONTS.semibold,
                }}>
                {Lang.lock_screen_layout_button}
              </Text>
            </Pressable>
          </View>
        )}
        <ImageBackground
          source={images.storyBg}
          style={[
            styles.container,
            {
              opacity:
                (Platform.OS === 'android' && (opacity || 1)) ||
                (Platform.OS === 'ios' &&
                  (premium && !store.dataIsDemo ? 0 : opacity || 1)),
              backgroundColor: store.isDarkMode ? '#080808' : '#FAFAFA',
              paddingTop: hp(17.5),
              borderRadius: scale ? wp(4) : 0,
              filter:
                premium && !store.dataIsDemo && Platform.OS !== 'ios'
                  ? 'blur(20px)'
                  : undefined,
            },
          ]}>
          <View style={styles.content}>{children}</View>
        </ImageBackground>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default CustomLayout;
