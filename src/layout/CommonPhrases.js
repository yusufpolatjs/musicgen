import React, {useMemo} from 'react';
import {View, Text, StyleSheet, FlatList, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const CommonPhrases = ({
  backgroundColor = '#4CAF50',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {common_phrases} =
    store.selectedSummaryData?.conversation_metrics_raw || {};

  // useMemo ile ifadeleri sıralama ve filtreleme işlemini optimize ediyoruz
  const sortedPhrases = useMemo(() => {
    if (!common_phrases) return [];
    return common_phrases.sort((a, b) => b.count - a.count).slice(0, 10);
  }, [common_phrases]);

  const renderPhrase = ({item, index}) => {
    return (
      <Animatable.View
        key={`common-phrases-${index}`}
        animation={scale ? null : 'fadeInRight'}
        duration={500}
        delay={index * 100}
        style={[
          styles.phraseItem,
          {backgroundColor: store.theme.colors.llmCardBackground},
        ]}>
        <Text
          numberOfLines={1}
          style={[styles.phraseText, {color: store.theme.colors.text}]}>
          {item.phrase}
        </Text>
        <Text style={[styles.countText, {color: store.theme.colors.text}]}>
          {Lang.common_phrases_page_description?.replace('$count', item.count)}
        </Text>
      </Animatable.View>
    );
  };

  return (
    <CustomLayout
      slideIndex={slideIndex}
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.common_phrases_page_title}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={800}
          style={styles.titleContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.common_phrases_page_title}
          </Text>
        </Animatable.View>

        <View style={styles.phraseContainer}>
          {sortedPhrases.map((item, index) => renderPhrase({item, index}))}
        </View>

        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout5}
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
  listContainer: {
    paddingBottom: hp(2),
    width: wp(90),
  },
  phraseItem: {
    paddingHorizontal: wp(5),
    height: hp(7),
    backgroundColor: '#141414',
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  phraseText: {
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
  backgroundImage: {
    width: wp(100),
    height: hp(15),
    position: 'absolute',
    bottom: 0,
  },
  phraseContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: hp(1.5),
    columnGap: wp(3),
  },
});

export default CommonPhrases;
