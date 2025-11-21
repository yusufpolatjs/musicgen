import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const StoryBeginningTime = ({
  backgroundColor,
  scale,
  is_premium,
  slideIndex,
}) => {
  const [timeData, setTimeData] = useState([]);
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (store.selectedSummaryData?.first_date) {
      const firstDate = new Date(store.selectedSummaryData.first_date);
      const now = new Date();
      const diffTime = Math.abs(now - firstDate);

      const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));

      const newTimeData = [
        {label: 'day', value: days, text: Lang.day},
        {
          label: 'hour',
          value: hours,
          text: Lang.hour_full_upper,
        },
        {label: 'minute', value: minutes, text: Lang.minute_full_upper},
      ];

      setTimeData(newTimeData);
    }
  }, []);

  useEffect(() => {
    if (scale) setVisibleCount(timeData.length);
    let timeouts = [];
    timeData.forEach((_, i) => {
      timeouts.push(
        setTimeout(() => {
          setVisibleCount(v => v + 1);
        }, 400 * i),
      );
    });
    return () => timeouts.forEach(t => clearTimeout(t));
  }, [timeData]);

  return (
    <CustomLayout
      title={Lang.story_beginning_time_page_title}
      backgroundColor={backgroundColor}
      scale={scale}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.Text
          animation={scale ? null : 'fadeInDown'}
          duration={1500}
          style={[styles.infoText, {color: store.theme.colors.text}]}>
          {Lang.story_beginning_time_page_title}
        </Animatable.Text>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={1500}>
          <Text
            style={[styles.infoDescription, {color: store.theme.colors.text}]}>
            {Lang.story_beginning_time_page_description?.replace(
              '$count',
              new Date(
                store.selectedSummaryData?.first_date,
              ).toLocaleDateString('tr-TR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              }),
            )}
          </Text>
        </Animatable.View>

        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={1500}
          style={{
            marginTop: hp(7),
          }}>
          <Text
            style={{
              fontFamily: FONTS.regular,
              fontSize: RFValue(15),
              color: store.theme.colors.text,
              textAlign: 'center',
              opacity: 0.7,
            }}>
            {Lang.story_beginning_time_page_description_2}
          </Text>
        </Animatable.View>

        <View style={styles.timeContainer}>
          {timeData.slice(0, visibleCount).map((item, idx) => (
            <Animatable.View
              key={item.label}
              animation={scale ? null : 'fadeInUp'}
              duration={800}
              delay={idx * 400}
              style={styles.timeItem}>
              <Text
                style={[styles.timeValue, {color: store.theme.colors.text}]}>
                {item.value}
              </Text>
              <Text
                style={[styles.timeLabel, {color: store.theme.colors.text}]}>
                {' '}
                {item.text}
              </Text>
            </Animatable.View>
          ))}
        </View>

        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout6}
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
  infoTextContainer: {
    width: '100%',
    marginBottom: hp(1),
    marginTop: hp(2),
    alignItems: 'center',
  },
  infoText: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(1),
    lineHeight: hp(4.2),
  },
  infoDescription: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  timeContainer: {
    width: wp(100),
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: wp(10),
    marginBottom: hp(1),
    marginTop: hp(1),
  },
  timeItem: {
    marginVertical: hp(0.5),
    alignItems: 'center',
  },
  timeValue: {
    fontFamily: FONTS.black,
    fontSize: RFValue(35),
    color: '#FAFAFA',
    textAlign: 'left',
    lineHeight: RFValue(60),
  },
  timeLabel: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(16),
    color: '#FAFAFA',
    opacity: 0.7,
  },
  endTextContainer: {
    width: wp(100),
    alignItems: 'center',
    marginTop: hp(1),
  },
  endText: {
    color: '#FAFAFA',
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    opacity: 0.7,
  },
  bottomImage: {
    width: wp(100),
    height: hp(12),
    position: 'absolute',
    bottom: 0,
  },
});

export default StoryBeginningTime;
