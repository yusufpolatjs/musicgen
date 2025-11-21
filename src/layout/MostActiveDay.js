import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import store from '../store/store';
import * as Animatable from 'react-native-animatable';
import MOMENT from '../helpers/Moment';
import Lang from '../language';

const MostActiveDay = ({
  backgroundColor = '#F57C2B',
  scale,
  is_premium,
  slideIndex,
}) => {
  let mostActiveDayData =
    store.selectedSummaryData?.conversation_metrics_raw?.most_active_days;

  let maxDay = Object.entries(mostActiveDayData).reduce((a, b) =>
    a[1] > b[1] ? a : b,
  );

  let mostActiveDay = maxDay[0];
  let messageCount = maxDay[1];
  let averageMessageTime =
    store.selectedSummaryData?.conversation_metrics_raw?.conversation_time_estimate?.hours?.toFixed(
      1,
    );

  const MostActiveDate = () => {
    const mostActiveDate = new Date(mostActiveDay).getTime();
    const momentDate = MOMENT.formatTime('LL', mostActiveDate);
    return momentDate;
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.most_active_day_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.Image
          animation={scale ? null : 'fadeInDown'}
          duration={800}
          style={{width: wp(15), height: wp(15)}}
          source={images.mostMessageDay}
          resizeMode="contain"
          tintColor={store.theme.colors.text}
        />
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={800}
          delay={300}
          style={styles.dateContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.most_active_day_page_title}
          </Text>
          <Text style={[styles.date, {color: store.theme.colors.text}]}>
            {MostActiveDate()}
          </Text>
        </Animatable.View>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={800}
          delay={600}
          style={styles.descContainer}>
          <Text style={[styles.desc, {color: store.theme.colors.text}]}>
            {Lang.most_active_day_page_description
              .replace('$date', MostActiveDate())
              .replace('$count', messageCount)
              .replace('$count2', averageMessageTime)}
          </Text>
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout22}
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
    padding: 20,
    width: '100%',
    height: '100%',
    paddingTop: hp(10),
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: hp(6),
    marginBottom: hp(2),
  },
  dateContainer: {
    alignItems: 'center',
    marginTop: hp(6),
    marginBottom: hp(2),
  },
  descContainer: {
    alignItems: 'center',
    marginTop: hp(2),
    marginBottom: hp(2),
  },
  title: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  title2: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(1),
  },
  date: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(27),
    color: '#FAFAFA',
    textAlign: 'center',
    marginTop: hp(1),
  },
  desc: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: '#FAFAFA',
    textAlign: 'center',
    lineHeight: hp(2.5),
    opacity: 0.7,
  },
});

export default MostActiveDay;
