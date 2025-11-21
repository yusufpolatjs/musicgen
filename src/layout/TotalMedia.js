import React, {useEffect, useState, useMemo} from 'react';
import {View, Text, StyleSheet, Image, ScrollView} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const TotalMedia = ({backgroundColor, scale, is_premium, slideIndex}) => {
  const [visibleCount, setVisibleCount] = useState(0);
  const {total, by_type} =
    store.selectedSummaryData?.conversation_metrics_raw?.media_usage;

  const mediaData = useMemo(
    () => [
      {
        type: 'photo',
        value: by_type.photo,
        label: Lang.media_page_text_1,
        icon: images.camera,
      },
      {
        type: 'video',
        value: by_type.video,
        label: Lang.media_page_text_2,
        icon: images.video,
      },
      {
        type: 'audio',
        value: by_type.audio,
        label: Lang.media_page_text_3,
        icon: images.voice,
      },
      {
        type: 'gif',
        value: by_type.gif,
        label: Lang.media_page_text_4,
        icon: images.gif,
      },
      {
        type: 'sticker',
        value: by_type.sticker,
        label: Lang.media_page_text_5,
        icon: images.sticker,
      },
      {
        type: 'other',
        value: by_type.other,
        label: Lang.media_page_text_6,
        icon: images.other,
      },
    ],
    [by_type],
  );

  return (
    <CustomLayout
      title={Lang.media_page_title}
      opacity={1}
      backgroundColor={backgroundColor}
      scale={scale}
      slideIndex={slideIndex}
      premium={is_premium}>
      <ScrollView style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={1000}
          style={styles.headerContainer}>
          <Text style={[styles.headerValue, {color: store.theme.colors.text}]}>
            {total}
          </Text>
          <Text style={[styles.headerLabel, {color: store.theme.colors.text}]}>
            {Lang.media_page_text_7}
          </Text>
        </Animatable.View>

        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          delay={500}
          style={styles.gridContainer}>
          {mediaData.map((item, idx) => (
            <View
              key={item.type}
              style={[
                styles.mediaItem,
                {
                  backgroundColor: store.theme.colors.cardBackground,
                  borderColor: store.theme.colors.cardBorder,
                },
              ]}>
              <Image
                source={item.icon}
                resizeMode="contain"
                style={[styles.mediaIcon, {tintColor: store.theme.colors.text}]}
              />
              <View style={styles.mediaContent}>
                <Text
                  style={[styles.mediaValue, {color: store.theme.colors.text}]}>
                  {item.value}
                </Text>
                <Text
                  style={[styles.mediaLabel, {color: store.theme.colors.text}]}>
                  {item.label}
                </Text>
              </View>
            </View>
          ))}
        </Animatable.View>
      </ScrollView>
      <Animatable.Image
        animation={'fadeIn'}
        source={images.layout4}
        resizeMode="cover"
        style={{
          width: wp(100),
          height: hp(25),
          position: 'absolute',
          bottom: 0,
        }}
      />
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: hp(4),
    paddingHorizontal: 20,
  },
  headerValue: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(48),
    color: '#fff',
    marginBottom: hp(1),
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 2,
  },
  headerLabel: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(18),
    color: '#fff',
    opacity: 0.9,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: hp(20),
  },
  mediaItem: {
    width: wp(43),
    height: wp(18),
    borderRadius: wp(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(2),
    paddingHorizontal: wp(5),
  },
  mediaIcon: {
    width: wp(7),
    height: wp(7),
    tintColor: '#fff',
  },
  mediaContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  mediaValue: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(0.5),
  },
  mediaLabel: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    color: '#FAFAFA',
    opacity: 0.5,
  },
  bottomImage: {
    width: wp(100),
    height: hp(15),
    position: 'absolute',
    bottom: 0,
  },
});

export default TotalMedia;
