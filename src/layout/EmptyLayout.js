import React from 'react';
import {View, Text, StyleSheet, ImageBackground} from 'react-native';
import {images, FONTS, animations} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import store from '../store/store';
import {observer} from 'mobx-react-lite';
import * as Animatable from 'react-native-animatable';
import LottieView from 'lottie-react-native';
import Lang from '../language';

const EmptyLayout = observer(() => {
  return (
    <View
      source={images.storyBg}
      style={[
        styles.container,
        {
          backgroundColor: store.isDarkMode
            ? 'rgba(0, 0, 0, 0.5)'
            : 'rgba(255, 255, 255, 0.7)',
        },
      ]}>
      <ImageBackground
        source={images.storyBg}
        style={[
          styles.container,
          {
            backgroundColor: store.isDarkMode ? '#080808' : '#FAFAFA',
            paddingTop: hp(17.5),
          },
        ]}></ImageBackground>
      <View style={[styles.content]}>
        {/* Icon */}

        {/* Title */}
        <Text style={[styles.title, {color: store.theme?.colors?.text}]}>
          {Lang.Empty_Layout_Text_01}
        </Text>

        {/* Description */}
        <Text
          style={[
            styles.description,
            {color: store.theme?.colors?.textSecondary},
          ]}>
          {Lang.Empty_Layout_Text_02}
          {'\n'}
          {Lang.Empty_Layout_Text_03}
        </Text>
      </View>
      <Animatable.Image
        animation={'fadeIn'}
        source={images.layout11}
        resizeMode="cover"
        style={{
          width: wp(100),
          height: hp(25),
          position: 'absolute',
          bottom: 0,
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: hp(100),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: hp(3),
  },
  icon: {
    fontSize: wp(15),
    textAlign: 'center',
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(20),
    textAlign: 'center',
    marginBottom: hp(2),
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    textAlign: 'center',
    lineHeight: RFValue(20),
    marginBottom: hp(4),
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(2),
  },
  loadingDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    opacity: 0.6,
  },
});

export default EmptyLayout;
