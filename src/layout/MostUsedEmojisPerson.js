import React, {useMemo} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const MostUsedEmojisPerson = ({
  backgroundColor = '#2256D1',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {emoji_usage} =
    store.selectedSummaryData?.conversation_metrics_raw || {};
  const participants = store.selectedSummaryData?.participants || [];

  // Her katılımcı için en çok kullanılan emojileri al
  const getParticipantEmojis = participantId => {
    const emojis = emoji_usage?.by_participant?.[participantId] || {};
    return Object.entries(emojis)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 4); // Her katılımcı için ilk 3 emoji
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.most_used_emojis_person_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.subtitle, {color: store.theme.colors.text}]}>
            {Lang.most_used_emojis_person_page_title}
          </Text>

          <View style={styles.participantsContainer}>
            {participants.map((participant, index) => {
              const participantEmojis = getParticipantEmojis(participant.id);
              return (
                <Animatable.View
                  key={index}
                  animation={scale ? null : 'fadeInUp'}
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
                  <View style={styles.participantEmojis}>
                    {participantEmojis
                      ?.slice(0, 4)
                      .map(([emoji, count], emojiIndex) => (
                        <Animatable.View
                          key={emojiIndex}
                          animation={scale ? null : 'fadeInRight'}
                          delay={emojiIndex * 200}
                          style={styles.emojiItem}>
                          <View
                            style={[
                              styles.emojiCircle,
                              {
                                backgroundColor:
                                  store.theme.colors.llmCardBackground,
                              },
                            ]}>
                            <Text
                              style={[
                                styles.emojiText,
                                {color: store.theme.colors.text},
                              ]}>
                              {emoji}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.countText,
                              {color: store.theme.colors.text},
                            ]}>
                            {Lang.most_used_emojis_person_page_description.replace(
                              '$count',
                              count,
                            )}
                          </Text>
                        </Animatable.View>
                      ))}

                    {participantEmojis?.length <= 0 && (
                      <View style={styles.noEmojiContainer}>
                        <Text
                          style={[
                            styles.noEmojiText,
                            {color: store.theme.colors.text},
                          ]}>
                          {Lang.most_used_emojis_person_page_description_2}
                        </Text>
                      </View>
                    )}
                  </View>
                </Animatable.View>
              );
            })}
          </View>
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout18}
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
  subtitle: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
    marginBottom: hp(2),
  },
  participantsContainer: {
    width: wp(90),
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: wp(2),
    rowGap: hp(2),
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
  participantEmojis: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    width: wp(90),
    columnGap: wp(2),
  },
  emojiItem: {
    alignItems: 'center',
  },
  emojiCircle: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1),
  },
  emojiText: {
    fontSize: RFValue(32),
  },
  countText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  plusText: {
    fontSize: RFValue(22),
    color: '#fff',
    fontFamily: FONTS.extraBold,
  },
  noEmojiContainer: {
    width: wp(90),
    height: wp(20),
    borderRadius: wp(2),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1),
    marginTop: hp(1),
  },
  noEmojiText: {
    fontSize: RFValue(14),
    color: '#fff',
    fontFamily: FONTS.medium,
  },
  backgroundImage: {
    width: wp(100),
    height: hp(15),
    position: 'absolute',
    bottom: 0,
  },
});

export default MostUsedEmojisPerson;
