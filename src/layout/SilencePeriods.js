import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS} from '../constants';
import {hp, RFValue} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const SilencePeriods = ({
  backgroundColor = '#FF5722',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {silence_periods} = store.selectedSummaryData?.llm_report || {};

  // Sessizlik süresini formatla
  const formatDuration = duration => {
    const [hours, minutes] = duration.split(' saat ');
    const [mins] = minutes.split(' dakika');
    return `${hours} saat ${mins} dakika`;
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.silence_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation="fadeInUp"
          duration={1000}
          style={styles.contentContainer}>
          <Text style={styles.title}>{Lang.silence_page_title}</Text>

          <View style={styles.summaryContainer}>
            <Text style={styles.summaryText}>{silence_periods?.frequency}</Text>
            <Text style={styles.impactText}>
              {silence_periods?.overall_impact}
            </Text>
          </View>

          <Text style={styles.subtitle}>{Lang.silence_page_description}</Text>
          <View style={styles.triggersContainer}>
            {silence_periods?.common_triggers?.map((trigger, index) => (
              <Animatable.View
                key={index}
                animation="fadeInRight"
                delay={index * 100}
                style={styles.triggerItem}>
                <Text style={styles.triggerText}>{trigger}</Text>
              </Animatable.View>
            ))}
          </View>

          <Text style={styles.subtitle}>{Lang.silence_page_description_2}</Text>
          {silence_periods?.detailed_analysis?.map((period, index) => (
            <Animatable.View
              key={index}
              animation="fadeInUp"
              delay={index * 200}
              style={styles.periodContainer}>
              <Text style={styles.periodTitle}>
                {new Date(period.period.split(' - ')[0]).toLocaleDateString(
                  'tr-TR',
                )}
              </Text>
              <Text style={styles.periodDuration}>
                {Lang.silence_page_description_3}:{' '}
                {formatDuration(period.duration)}
              </Text>
              <Text style={styles.periodImpact}>
                {Lang.silence_page_description_4}: {period.inferred_impact}
              </Text>
              <Text style={styles.periodContext}>
                {Lang.silence_page_description_5}: {period.preceding_context}
              </Text>
              <Text style={styles.periodBreaking}>
                {Lang.silence_page_description_6}: {period.breaking_the_silence}
              </Text>
            </Animatable.View>
          ))}

          <View style={styles.patternsContainer}>
            <Text style={styles.patternsTitle}>
              {Lang.silence_page_description_7}
            </Text>
            <Text style={styles.patternsText}>
              {silence_periods?.observed_patterns}
            </Text>
            <Text style={styles.patternsTitle}>
              {Lang.silence_page_description_8}
            </Text>
            <Text style={styles.patternsText}>
              {silence_periods?.resolution_patterns}
            </Text>
          </View>
        </Animatable.View>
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
    fontFamily: FONTS.bold,
    fontSize: RFValue(24),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(3),
  },
  subtitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(20),
    color: '#fff',
    textAlign: 'center',
    marginTop: hp(4),
    marginBottom: hp(2),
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
    marginBottom: hp(1),
  },
  impactText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  triggersContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: hp(3),
  },
  triggerItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 10,
    borderRadius: 8,
    margin: 5,
  },
  triggerText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: '#fff',
  },
  periodContainer: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginBottom: hp(2),
  },
  periodTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
    color: '#fff',
    marginBottom: hp(1),
  },
  periodDuration: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(0.5),
  },
  periodImpact: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(0.5),
  },
  periodContext: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(0.5),
  },
  periodBreaking: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
  },
  patternsContainer: {
    width: '100%',
    marginTop: hp(3),
  },
  patternsTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
    color: '#fff',
    marginBottom: hp(1),
  },
  patternsText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(2),
  },
});

export default SilencePeriods;
