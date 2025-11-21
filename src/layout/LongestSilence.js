import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const LongestSilence = ({
  backgroundColor = '#2196F3',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {longest_silence} =
    store.selectedSummaryData?.conversation_metrics_raw || {};
  const participants = store.selectedSummaryData?.participants || [];
  const [timeData, setTimeData] = useState([]);

  // Katılımcı isimlerini al
  const getParticipantName = id => {
    return participants.find(p => p.id === id)?.display_name || '';
  };

  const RenderMessage = ({message, date, name, isMe}) => {
    const backgroundColor = isMe ? '#282828' : '#E7E7E7';
    const textColor = isMe ? '#fff' : '#222';

    return (
      <View style={styles.detailsContainer}>
        <Text
          style={[
            styles.participantName,
            {
              alignSelf: isMe ? 'flex-end' : 'flex-start',
              color: store.theme.colors.text,
            },
          ]}>
          {name}
        </Text>
        <View
          style={[
            styles.messageContainer,
            {
              alignSelf: isMe ? 'flex-end' : 'flex-start',
              backgroundColor,
              alignItems: isMe ? 'flex-end' : 'flex-start',
            },
          ]}>
          <Text
            style={[
              styles.messageText,
              {
                color: textColor,
              },
            ]}>
            {message}
          </Text>
          <Text
            style={[
              styles.dateText,
              {
                color: textColor,
              },
            ]}>
            {new Date(date).toLocaleString('tr-TR')}
          </Text>
        </View>

        <Image
          style={[
            {
              tintColor: isMe ? '#282828' : '#E7E7E7',
              right: isMe ? wp(-1) : undefined,
              left: isMe ? undefined : wp(-1),
              transform: [{scaleX: isMe ? 1 : -1}],
            },
            styles.messagePart,
          ]}
          source={images.messagePart}
          resizeMode="contain"
        />
      </View>
    );
  };

  useEffect(() => {
    const startDate = new Date(longest_silence.start_date);
    const endDate = new Date(longest_silence.end_date);
    const diffTime = Math.abs(endDate - startDate);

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
  }, []);

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.longest_silence_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.longest_silence_page_title}
          </Text>

          <Text style={[styles.summaryText, {color: store.theme.colors.text}]}>
            {timeData.map((item, index) => (
              <Text key={index}>
                {item.value + ''} {item.text + ' '}
              </Text>
            ))}
          </Text>

          {longest_silence && (
            <View
              style={{
                marginTop: hp(5),
              }}>
              <RenderMessage
                message={longest_silence.from_message}
                date={longest_silence.start_date}
                name={getParticipantName(longest_silence.from_id)}
                isMe={
                  longest_silence.from_id ===
                  store.selectedSummaryData.user_participant_id
                }
              />

              <RenderMessage
                message={longest_silence.to_message}
                date={longest_silence.end_date}
                name={getParticipantName(longest_silence.to_id)}
                isMe={
                  longest_silence.to_id ===
                  store.selectedSummaryData.user_participant_id
                }
              />
            </View>
          )}
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout2}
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
    marginBottom: hp(2),
  },
  summaryText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  detailsContainer: {
    width: wp(90),
    marginBottom: hp(3),
  },
  messageContainer: {
    maxWidth: wp(70),
    padding: 15,
    backgroundColor: '#282828',
    borderRadius: 12,
  },
  participantName: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: '#fff',
    marginBottom: hp(1),
  },
  messageText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(1),
  },
  dateText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    color: 'rgba(255, 255, 255, 0.5)',
    opacity: 0.7,
  },
  messagePart: {
    width: wp(3),
    height: hp(3),
    position: 'absolute',
    bottom: hp(-0.5),
  },
});

export default LongestSilence;
