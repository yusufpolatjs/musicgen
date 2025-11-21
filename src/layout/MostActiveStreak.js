import React, {useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import * as Animatable from 'react-native-animatable';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import store from '../store/store';
import Lang from '../language';

const MostActiveStreak = ({scale, is_premium, slideIndex}) => {
  const Component = ({type}) => {
    return (
      <View
        style={{
          alignItems: 'center',
          marginTop: type === 2 ? hp(6) : 0,
        }}>
        <Animatable.Image
          animation={scale ? null : 'fadeInDown'}
          delay={type * 200}
          style={{width: wp(17), height: wp(17)}}
          source={images.flareWhite}
          resizeMode="contain"
          tintColor={store.theme.colors.text}
        />
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          delay={type * 300}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang[`most_active_streak_page_title${type}`]}
          </Text>
        </Animatable.View>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          delay={type * 400}>
          <Text style={[styles.count, {color: store.theme.colors.text}]}>
            {Lang.most_active_streak_page_day.replace(
              '$count',
              store.selectedSummaryData.conversation_metrics_raw.message_streaks
                .general.longest.days,
            )}
          </Text>
        </Animatable.View>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          delay={type * 500}>
          <Text style={[styles.desc, {color: store.theme.colors.text}]}>
            {type === 1
              ? Lang[`most_active_streak_page_description${type}`]
                  .replace(
                    '$count',
                    store.selectedSummaryData.conversation_metrics_raw
                      .message_streaks.general.longest.days,
                  )
                  .replace(
                    '$date',
                    store.selectedSummaryData.conversation_metrics_raw
                      .message_streaks.general.longest.start_date,
                  )
                  .replace(
                    '$date2',
                    store.selectedSummaryData.conversation_metrics_raw
                      .message_streaks.general.longest.end_date,
                  )
              : Lang[`most_active_streak_page_description${type}`].replace(
                  '$count',
                  store.selectedSummaryData.conversation_metrics_raw
                    .message_streaks.general.latest.days,
                )}
          </Text>
        </Animatable.View>
      </View>
    );
  };

  return (
    <CustomLayout
      scale={scale}
      title={Lang.most_active_streak_page_description3}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Component type={1} />
        <Component type={2} />
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout16}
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
  },
  title: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#FAFAFA',
    textAlign: 'center',
    marginTop: hp(2),
    opacity: 0.7,
  },
  emoji: {
    fontSize: RFValue(80),
    textAlign: 'center',
  },
  count: {
    fontFamily: FONTS.black,
    color: '#FAFAFA',
    fontSize: RFValue(25),
    marginVertical: hp(1),
  },
  desc: {
    fontFamily: FONTS.regular,
    color: '#FAFAFA',
    fontSize: RFValue(12),
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: hp(2.5),
  },
});

export default MostActiveStreak;
