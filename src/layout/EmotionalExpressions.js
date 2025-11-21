import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const EmotionalExpressions = ({
  backgroundColor = '#FF6B6B',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {love_expressions} =
    store.selectedSummaryData?.conversation_metrics_raw;

  // by_expression verilerini sıralı bir şekilde düzenle
  const sortedExpressions = Object.entries(
    love_expressions?.by_expression || {},
  ).sort(([, a], [, b]) => b - a);

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.emotional_expressions_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.emotional_expressions_page_title}
          </Text>

          <View style={styles.expressionContainer}>
            {sortedExpressions?.length > 0 ? (
              sortedExpressions
                ?.slice(0, 5)
                ?.map(([expression, count], index) => (
                  <Animatable.View
                    key={index}
                    animation={scale ? null : 'fadeInRight'}
                    delay={index * 200}
                    style={[
                      styles.expressionItem,
                      {backgroundColor: store.theme.colors.llmCardBackground},
                    ]}>
                    <Text
                      style={[
                        styles.expressionText,
                        {color: store.theme.colors.text},
                      ]}>
                      {expression}
                    </Text>
                    <Text
                      style={[
                        styles.expressionCount,
                        {color: store.theme.colors.text},
                      ]}>
                      {Lang.emotional_expressions_page_description.replace(
                        '$count',
                        count,
                      )}
                    </Text>
                  </Animatable.View>
                ))
            ) : (
              <View
                style={{
                  width: wp(90),
                  height: wp(20),
                  borderRadius: wp(2),
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: hp(1),
                  marginTop: hp(1),
                }}>
                <Text style={styles.noDataText}>
                  {Lang.emotional_expressions_page_no_data}
                </Text>
              </View>
            )}
          </View>
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout20}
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

    marginBottom: hp(3),
  },
  expressionItem: {
    paddingHorizontal: wp(5),
    height: hp(7),
    backgroundColor: '#141414',
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  expressionText: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(15),
    color: '#fff',
    textAlign: 'center',
  },
  expressionCount: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: hp(0.5),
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
  expressionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: hp(1.5),
    columnGap: wp(3),
    marginTop: hp(2),
  },
  noDataText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
});

export default EmotionalExpressions;
