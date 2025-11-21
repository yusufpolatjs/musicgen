import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const FavoriteTime = ({
  backgroundColor = '#2256D1',
  scale,
  is_premium,
  slideIndex,
}) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const [favoriteTime, setFavoriteTime] = useState(null);
  const [timeDescription, setTimeDescription] = useState('');

  useEffect(() => {
    const activityPatterns =
      store.selectedSummaryData?.conversation_metrics_raw?.activity_patterns;
    if (activityPatterns) {
      const {overall} = activityPatterns;
      const maxPeriod = Object.entries(overall.percentages).reduce((a, b) =>
        a[1] > b[1] ? a : b,
      );
      setFavoriteTime(maxPeriod[0]);

      // Her vakit için özel açıklama
      const descriptions = {
        night: Lang.favorite_time_page_title_1,
        evening: Lang.favorite_time_page_title_2,
        morning: Lang.favorite_time_page_title_3,
        afternoon: Lang.favorite_time_page_title_4,
      };

      setTimeDescription(descriptions[maxPeriod[0]]);
    }
  }, []);

  const getTimeEmoji = time => {
    const emojis = {
      night: images.night_icon,
      evening: images.evening_icon,
      morning: images.morning_icon,
      afternoon: images.afternoon_icon,
    };
    return emojis[time] || images.morning_icon;
  };

  const getTimeTitle = time => {
    const titles = {
      night: Lang.night,
      evening: Lang.evening,
      morning: Lang.morning,
      afternoon: Lang.afternoon,
    };
    return titles[time] || 'Vakit';
  };

  return (
    <CustomLayout
      scale={scale}
      title={Lang.favorite_time_page_title1}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.Text
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.favorite_time_page_title}
        </Animatable.Text>

        <Animatable.Image
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          delay={300}
          source={getTimeEmoji(favoriteTime)}
          resizeMode="contain"
          style={[styles.icon, {tintColor: store.theme.colors.text}]}
        />

        <Animatable.Text
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          delay={600}
          style={[styles.time, {color: store.theme.colors.text}]}>
          {getTimeTitle(favoriteTime)}
        </Animatable.Text>

        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          delay={900}>
          <Text style={[styles.desc, {color: store.theme.colors.text}]}>
            {timeDescription}
          </Text>
        </Animatable.View>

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
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: hp(6),
    marginBottom: hp(2),
  },
  emojiContainer: {
    alignItems: 'center',
    marginBottom: hp(2),
  },
  timeContainer: {
    alignItems: 'center',
    marginBottom: hp(2),
  },
  descContainer: {
    alignItems: 'center',
    marginBottom: hp(1),
    paddingHorizontal: wp(5),
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
    lineHeight: hp(4.5),
  },
  icon: {
    width: wp(15),
    height: wp(15),
    marginTop: hp(8),
  },
  time: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(28),
    color: '#fff',
    textAlign: 'center',
    marginTop: hp(3),
  },
  desc: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: '#FAFAFA',
    textAlign: 'center',
    lineHeight: hp(2.5),
    opacity: 0.7,
    width: wp(90),
    marginTop: hp(3),
  },
});

export default FavoriteTime;
