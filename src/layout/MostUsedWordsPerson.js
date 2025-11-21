import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const MostUsedWordsPerson = ({
  backgroundColor = '#9C27B0',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {common_words} = store.selectedSummaryData?.conversation_metrics_raw;
  const participants = store.selectedSummaryData?.participants || [];

  const getParticipantWords = participantId => {
    const words = common_words?.by_participant?.[participantId] || {};
    return Object.entries(words)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5); // Her katılımcı için ilk 5 kelime
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.most_used_words_person_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.subtitle, {color: store.theme.colors.text}]}>
            {Lang.most_used_words_person_page_title}
          </Text>

          {participants.map((participant, index) => {
            const participantWords = getParticipantWords(participant.id);
            return (
              <Animatable.View
                key={`most-used-words-person-${index}`}
                animation={scale ? null : 'fadeInUp'}
                delay={index * 200}
                style={styles.participantContainer}>
                <Text
                  style={[
                    styles.participantName,
                    {color: store.theme.colors.text},
                  ]}>
                  {participant.display_name}
                </Text>
                <View style={styles.participantWords}>
                  {participantWords.map(([word, count], wordIndex) => (
                    <View
                      key={`most-used-words-person-${wordIndex}`}
                      style={[
                        styles.participantWordItem,
                        {backgroundColor: store.theme.colors.llmCardBackground},
                      ]}>
                      <Text
                        style={[
                          styles.participantWordText,
                          {color: store.theme.colors.text},
                        ]}>
                        {word}
                      </Text>
                      <Text
                        style={[
                          styles.participantCountText,
                          {color: store.theme.colors.text},
                        ]}>
                        {Lang.most_used_words_page_description.replace(
                          '$count',
                          count,
                        )}
                      </Text>
                    </View>
                  ))}
                </View>
              </Animatable.View>
            );
          })}
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout21}
          resizeMode="cover"
          style={{
            width: wp(100),
            height: hp(35),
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
  subtitle: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
    marginBottom: hp(2),
  },
  wordsContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  wordItem: {
    backgroundColor: store.theme.colors.opacity01,
    padding: 10,
    borderRadius: 8,
    margin: 5,
    minWidth: '30%',
    alignItems: 'center',
  },
  wordText: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(16),
    color: store.theme.colors.text,
    textAlign: 'center',
  },
  countText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: hp(0.5),
  },
  participantContainer: {
    width: '100%',
    marginBottom: hp(3),
  },
  participantName: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    marginBottom: hp(1),
  },
  participantWords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: hp(1),
    columnGap: wp(3),
    marginTop: hp(1),
  },
  participantWordItem: {
    paddingHorizontal: wp(5),
    height: hp(7),
    backgroundColor: store.theme.colors.llmCardBackground,
    borderWidth: 1,
    borderColor: 'rgba(250, 250, 250, 0.03)',
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantWordText: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(15),
    color: '#fff',
    textAlign: 'center',
  },
  participantCountText: {
    fontFamily: FONTS.light,
    fontSize: RFValue(10),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: hp(0.5),
  },
});

export default MostUsedWordsPerson;
