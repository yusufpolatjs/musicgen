import React, {useEffect, useState, useMemo} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';
import {slicePolicyAndTermsText} from '../helpers/TextSlice';

const TotalMessage = ({backgroundColor, scale, is_premium, slideIndex}) => {
  const [dailyMessageCount, setDailyMessageCount] = useState(0);
  const [averageChatHours, setAverageChatHours] = useState(0);

  useEffect(() => {
    if (
      store.selectedSummaryData?.first_date &&
      store.selectedSummaryData?.last_date &&
      store.selectedSummaryData?.message_count
    ) {
      const firstDate = new Date(store.selectedSummaryData.first_date);

      const lastDate = new Date(store.selectedSummaryData.last_date);

      const diffTime = Math.abs(lastDate - firstDate);

      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Günlük ortalama mesaj sayısı
      const averageMessagesNotRounded =
        store.selectedSummaryData.message_count / totalDays;
      const averageMessages = Math.round(
        store.selectedSummaryData.message_count / totalDays,
      );
      if (averageMessages < 1) {
        setDailyMessageCount(averageMessagesNotRounded.toFixed(1));
      } else {
        setDailyMessageCount(averageMessages);
      }

      // Ortalama sohbet süresi hesaplama
      // Her mesaj için ortalama 30 saniye
      const averageMessageTime = 15; // saniye
      const totalSeconds =
        store.selectedSummaryData.message_count * averageMessageTime;
      const totalHoursNotRounded = totalSeconds / 3600;
      const totalHours = Math.round(totalSeconds / 3600);
      if (totalHours < 1) {
        setAverageChatHours(totalHoursNotRounded.toFixed(1));
      } else {
        setAverageChatHours(totalHours);
      }
    }
  }, []);

  const ColoredText = ({}) => {
    let SlicedText = slicePolicyAndTermsText(
      Lang.total_message_page_description
        ?.replace('$count', dailyMessageCount)
        ?.replace('$count2', averageChatHours),
      Lang.total_message_page_description_colored?.replace(
        '$count',
        dailyMessageCount,
      ),
      Lang.total_message_page_description_colored_2?.replace(
        '$count2',
        averageChatHours,
      ),
    );

    return (
      <Text style={[styles.count, {color: store.theme.colors.text}]}>
        {SlicedText.startText}{' '}
        <Text
          style={{
            color: '#E99319',
          }}>
          {SlicedText.firstText}
        </Text>
        {SlicedText.middleText}
        <Text
          style={{
            color: '#00CA5E',
          }}>
          {SlicedText.secondText}
        </Text>
        {SlicedText.lastText}
      </Text>
    );
  };

  return (
    <CustomLayout
      title={Lang.total_message_page_title}
      backgroundColor={backgroundColor}
      scale={scale}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={1000}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.total_message_page_title}
          </Text>
        </Animatable.View>

        <Animatable.Text
          animation={scale ? null : 'fadeInDown'}
          duration={1000}
          delay={300}
          style={[styles.titleCount, {color: store.theme.colors.text}]}>
          {store.selectedSummaryData?.message_count}
        </Animatable.Text>

        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={{
            marginTop: hp(4),
          }}>
          <ColoredText />
        </Animatable.View>

        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout7}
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
  title: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  titleCount: {
    fontFamily: FONTS.black,
    fontSize: RFValue(40),
    color: '#FAFAFA',
    textAlign: 'center',
    marginTop: hp(2),
  },
  count: {
    textAlign: 'center',
    fontFamily: FONTS.regular,
    fontSize: RFValue(16),
    lineHeight: hp(3.5),
    color: 'rgba(250, 250, 250, 0.7)',
  },
});

export default TotalMessage;
