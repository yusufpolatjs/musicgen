import React, {useMemo} from 'react';
import {View, Text, StyleSheet, FlatList, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const MostUsedEmojis = ({
  backgroundColor = '#2256D1',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {emoji_usage} =
    store.selectedSummaryData?.conversation_metrics_raw || {};

  // useMemo ile emoji verilerini optimize ediyoruz
  const emojiData = useMemo(() => {
    if (!emoji_usage?.top_overall) return [];
    return Object.entries(emoji_usage.top_overall)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 12);
  }, [emoji_usage]);

  const renderEmoji = ({item, index}) => {
    const [emoji, count] = item;
    return (
      <Animatable.View
        key={`most-used-emoji-${index}`}
        animation={scale ? null : 'fadeInRight'}
        duration={500}
        delay={index * 100}
        style={[styles.emojiItem]}>
        <View
          style={[
            styles.emojiCircle,
            {backgroundColor: store.theme.colors.llmCardBackground},
          ]}>
          <Text style={[styles.emojiText, {color: store.theme.colors.text}]}>
            {emoji}
          </Text>
        </View>
        <Text style={[styles.countText, {color: store.theme.colors.text}]}>
          {Lang.most_used_emojis_page_description_2.replace('$count', count)}
        </Text>
      </Animatable.View>
    );
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.most_used_emojis_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={800}
          style={styles.titleContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.most_used_emojis_page_title}
          </Text>
          <Text style={[styles.totalCount, {color: store.theme.colors.text}]}>
            {Lang.most_used_emojis_page_description.replace(
              '$count',
              emoji_usage?.total_emoji_count || 0,
            )}
          </Text>
        </Animatable.View>

        <View style={styles.listContainer}>
          {emojiData
            ?.slice(0, 13)
            ?.map((item, index) => renderEmoji({item, index}))}
        </View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout17}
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
    padding: 20,

    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: hp(3),
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
  },
  totalCount: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: hp(1),
  },
  listContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: wp(90),
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: wp(2),
    rowGap: hp(2),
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
});

export default MostUsedEmojis;
