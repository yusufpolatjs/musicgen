import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const DayPeriods = ({
  backgroundColor = '#4CAF50',
  scale,
  is_premium,
  slideIndex,
}) => {
  const conversationMetrics =
    store.selectedSummaryData?.conversation_metrics_raw || {};
  const activityPatterns = conversationMetrics.activity_patterns || {};

  const timePeriods = {
    gece: {start: 0, end: 5, label: Lang.day_night_title},
    sabah: {start: 6, end: 11, label: Lang.day_morning_title},
    öğle: {start: 12, end: 17, label: Lang.day_afternoon_title},
    akşam: {start: 18, end: 23, label: Lang.day_evening_title},
  };

  return (
    <CustomLayout
      slideIndex={slideIndex}
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.day_periods_page_title}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.day_periods_page_title}
          </Text>

          <View
            style={[
              styles.periodsContainer,
              {
                width: scale ? wp(80) : wp(90),
              },
            ]}>
            {activityPatterns.overall &&
              Object.entries(activityPatterns.overall.percentages).map(
                ([period, percentage]) => (
                  <Animatable.View
                    key={period}
                    animation={scale ? null : 'fadeInRight'}
                    delay={period === 'gece' ? 0 : 200}
                    style={styles.periodItem}>
                    <View style={styles.periodHeader}>
                      <Text
                        style={[
                          styles.periodLabel,
                          {color: store.theme.colors.text},
                        ]}>
                        {Lang[timePeriods[period]?.label || period]}
                      </Text>
                      <View
                        style={{flexDirection: 'row', alignItems: 'center'}}>
                        <Text
                          style={[
                            styles.periodValue,
                            {color: store.theme.colors.text},
                          ]}>
                          {percentage.toFixed(1)}
                        </Text>
                        <Text
                          style={[
                            styles.periodValue,
                            {color: store.theme.colors.text},
                          ]}>
                          %
                        </Text>
                      </View>
                    </View>
                    <View style={styles.progressBarContainer}>
                      <View
                        style={[
                          styles.progressBar,
                          {
                            width: `${is_premium ? 25 : percentage}%`,
                            backgroundColor: store.theme.colors.text,
                          },
                        ]}
                      />
                    </View>
                  </Animatable.View>
                ),
              )}
          </View>
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout12}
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
  },
  contentContainer: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
    marginBottom: hp(4),
  },
  periodsContainer: {
    width: wp(90),
    marginBottom: hp(3),
    rowGap: hp(2),
  },
  periodItem: {
    marginBottom: hp(2),
  },
  periodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1),
    columnGap: wp(2),
    justifyContent: 'space-between',
  },
  periodLabel: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(16),
    color: '#fff',
  },
  periodValue: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
    color: '#fff',
  },
  progressBarContainer: {
    height: hp(0.8),
    backgroundColor: store.theme.colors.opacity01,
    borderRadius: wp(100),
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: wp(100),
  },
});

export default DayPeriods;
