import React, {useMemo} from 'react';
import {View, Text, StyleSheet, FlatList, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const MostUsedWords = ({
  backgroundColor = '#9C27B0',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {common_words} =
    store.selectedSummaryData?.conversation_metrics_raw || {};

  // useMemo ile kelimeleri sıralama ve filtreleme işlemini optimize ediyoruz
  const sortedWords = useMemo(() => {
    if (!common_words?.top_overall) return [];
    return Object.entries(common_words.top_overall)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);
  }, [common_words]);

  const renderWord = ({item, index}) => {
    const [word, count] = item;
    return (
      <Animatable.View
        key={`word-${index}`}
        animation={scale ? null : 'fadeInRight'}
        duration={500}
        delay={index * 100}
        style={[
          styles.wordItem,
          {backgroundColor: store.theme.colors.llmCardBackground},
        ]}>
        <Text
          numberOfLines={1}
          style={[styles.wordText, {color: store.theme.colors.text}]}>
          {word}
        </Text>
        <Text style={[styles.countText, {color: store.theme.colors.text}]}>
          {Lang.most_used_words_page_description.replace('$count', count)}
        </Text>
      </Animatable.View>
    );
  };

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.most_used_words_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.Text
          animation={scale ? null : 'fadeInDown'}
          duration={800}
          style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.most_used_words_page_title}
        </Animatable.Text>

        <View style={styles.listContainer}>
          {sortedWords.map((item, index) => renderWord({item, index}))}
        </View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout20}
          resizeMode="cover"
          style={{
            width: wp(100),
            height: hp(30),
            position: 'absolute',
            bottom: hp(-5),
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
    width: '100%',
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    overflow: 'hidden',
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
  listContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: hp(1.5),
    columnGap: wp(3),
    marginTop: hp(3),
  },
  wordItem: {
    paddingHorizontal: wp(5),
    height: hp(7),
    backgroundColor: '#141414',
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordText: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(15),
    color: '#fff',
    textAlign: 'center',
  },
  countText: {
    fontFamily: FONTS.light,
    fontSize: RFValue(10),
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: hp(0.5),
  },
});

export default MostUsedWords;
