import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const QuestionAnalysis = ({
  backgroundColor = '#FF9800',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {question_analysis} =
    store.selectedSummaryData?.conversation_metrics_raw;
  const participants = store.selectedSummaryData?.participants || [];

  // Toplam soru sayısını hesapla
  const totalQuestions = Object.values(
    question_analysis?.question_counts || {},
  ).reduce((a, b) => a + b, 0);

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.question_analysis_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.question_analysis_page_title}
          </Text>
          <Text style={[styles.description, {color: store.theme.colors.text}]}>
            {
              participants.reduce((prev, current) => {
                const prevCount =
                  question_analysis?.question_counts?.[prev.id] || 0;
                const currentCount =
                  question_analysis?.question_counts?.[current.id] || 0;
                return currentCount > prevCount ? current : prev;
              }).display_name
            }
          </Text>

          {participants.map((participant, index) => {
            const questionCount =
              question_analysis?.question_counts?.[participant.id] || 0;
            const responseTime =
              question_analysis?.avg_response_times?.[participant.id] || 0;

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
                <Text
                  style={[
                    styles.participantPercentage,
                    {
                      color: index === 0 ? '#E68E22' : '#9122E6',
                    },
                  ]}>
                  {Lang.question_analysis_page_description?.replace(
                    '$count',
                    questionCount,
                  )}
                </Text>
                <View
                  style={[
                    styles.progressBarContainer,
                    {backgroundColor: store.theme.colors.llmCardBackground},
                  ]}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${(questionCount / totalQuestions) * 100}%`,
                        backgroundColor: index === 0 ? '#E68E22' : '#9122E6',
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.responseTime,
                    {color: store.theme.colors.text},
                  ]}>
                  {Lang.question_analysis_page_description_2?.replace(
                    '$time',
                    Math.round(responseTime / 60),
                  )}
                  {/* 
                  
                    Ortalama yanıt süresi: {Math.round(responseTime / 60)} dakika*/}
                </Text>
              </Animatable.View>
            );
          })}
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout9}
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
  summaryContainer: {
    width: '100%',
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    marginBottom: hp(3),
  },
  summaryText: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(16),
    color: '#fff',
    textAlign: 'center',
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
  responseTime: {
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

export default QuestionAnalysis;
