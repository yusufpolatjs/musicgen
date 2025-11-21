import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const ConversationInitiators = ({
  backgroundColor = '#2196F3',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {conversation_initiators} =
    store.selectedSummaryData?.conversation_metrics_raw;
  const participants = store.selectedSummaryData?.participants || [];

  // Toplam başlatma sayısını hesapla
  const totalInitiations = Object.values(conversation_initiators || {}).reduce(
    (a, b) => a + b,
    0,
  );

  // Yüzde hesapla
  const calculatePercentage = count => {
    return ((count / totalInitiations) * 100).toFixed(1);
  };

  let percentageName = participants.reduce((prev, current) => {
    const prevCount = conversation_initiators?.[prev.id] || 0;
    const currentCount = conversation_initiators?.[current.id] || 0;
    return currentCount > prevCount ? current : prev;
  });

  return (
    <CustomLayout
      slideIndex={slideIndex}
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.conversation_initiators_page_description_2}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.conversation_initiators_page_title}
          </Text>

          <Text style={[styles.description, {color: store.theme.colors.text}]}>
            {percentageName.display_name}
          </Text>

          {participants.map((participant, index) => {
            const initiations = conversation_initiators?.[participant.id] || 0;
            const percentage = calculatePercentage(initiations);

            return (
              <Animatable.View
                key={index}
                animation={scale ? null : 'fadeInRight'}
                delay={index * 200}
                style={styles.participantContainer}>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.participantName,
                    {color: store.theme.colors.text},
                  ]}>
                  {participant.display_name}
                </Text>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <Text
                    style={[
                      styles.participantPercentage,
                      {color: store.theme.colors.text},
                    ]}>
                    %
                  </Text>
                  <Text
                    style={[
                      styles.participantPercentage,
                      {color: store.theme.colors.text},
                    ]}>
                    {percentage}
                  </Text>
                </View>

                <View
                  style={[
                    styles.progressBarContainer,
                    {backgroundColor: store.theme.colors.llmCardBackground},
                  ]}>
                  <View
                    style={[
                      styles.progressBar,
                      {backgroundColor: store.theme.colors.text},
                      {width: `${is_premium ? 50 : percentage}%`},
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.initiationCount,
                    {color: store.theme.colors.text},
                  ]}>
                  {Lang.conversation_initiators_page_description?.replace(
                    '$count',
                    initiations,
                  )}
                </Text>
              </Animatable.View>
            );
          })}
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout14}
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
    marginBottom: hp(1),
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#FAFAFA',
    textAlign: 'center',
    marginBottom: hp(7),
    opacity: 0.7,
  },
  participantContainer: {
    width: wp(90),
    marginBottom: hp(3),
  },
  participantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  participantName: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#fff',
    width: wp(90),
  },
  participantPercentage: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(18),
    color: '#fff',
    marginTop: hp(1),
    marginBottom: hp(0.5),
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 5,
    marginBottom: hp(1),
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 5,
  },
  initiationCount: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.7)',
  },
  statsContainer: {
    width: wp(90),
    marginTop: hp(1),
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  statsTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(0.5),
  },
  statsText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(0.3),
    width: wp(80),
    textAlign: 'center',
  },
});

export default ConversationInitiators;
