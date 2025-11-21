import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const AverageResponseTime = ({
  backgroundColor = '#4CAF50',
  scale,
  id,
  is_premium,
  slideIndex,
}) => {
  const {avg_response_time} =
    store.selectedSummaryData?.conversation_metrics_raw;
  const participants = store.selectedSummaryData?.participants || [];

  // Yanıt sürelerini dakikaya çevir
  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes} ${Lang.minute} ${remainingSeconds} ${Lang.second}`;
  };

  // Katılımcı ID'lerini isimlere çevir
  const getParticipantName = id => {
    const participant = participants.find(p => p.id === id);
    return participant ? participant.display_name : Lang.unknown;
  };

  return (
    <CustomLayout
      slideIndex={slideIndex}
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.average_response_time_page_title}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale || id < store.alreadyPlayed ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.average_response_time_page_title}
          </Text>

          {Object.entries(avg_response_time || {})
            ?.slice(0, 3)
            ?.map(([key, value], index) => {
              const [from, to] = key.split(' -> ');
              const toName = getParticipantName(to);
              const fromName = getParticipantName(from);

              return (
                <Animatable.View
                  key={index}
                  animation={
                    scale || id < store.alreadyPlayed ? null : 'fadeInRight'
                  }
                  delay={index * 200}
                  style={[
                    styles.responseItem,
                    {backgroundColor: store.theme.colors.llmCardBackground},
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.responseText,
                      {color: store.theme.colors.text},
                    ]}>
                    {fromName}
                  </Text>
                  <Text
                    style={[styles.timeText, {color: store.theme.colors.text}]}>
                    {formatTime(value)}
                  </Text>
                </Animatable.View>
              );
            })}
        </Animatable.View>
        <Animatable.Image
          animation={scale || id < store.alreadyPlayed ? null : 'fadeIn'}
          source={images.layout10}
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
    marginBottom: hp(7),
  },
  responseItem: {
    width: wp(90),
    backgroundColor: store.theme.colors.llmCardBackground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(4),
    paddingHorizontal: wp(3),
    paddingVertical: wp(6),
    borderRadius: wp(3),
  },
  responseText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#FAFAFA',
    textAlign: 'left',
    opacity: 0.7,
    flex: 1,
  },
  timeText: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(20),
    color: '#FAFAFA',
    textAlign: 'right',
    flex: 1,
  },
  statsContainer: {
    width: wp(90),
    marginTop: hp(2),
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    paddingVertical: hp(2),
  },
  statsText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 1)',
    marginBottom: hp(0.3),
    width: wp(80),
    textAlign: 'center',
  },
});

export default AverageResponseTime;
