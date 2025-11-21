import React, {useMemo} from 'react';
import {View, Text, StyleSheet, Image, Platform} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const LlmLayout = ({
  scale,
  display_name_for_reference,
  firstData,
  secondData,
  title,
  slideIndex,
  is_premium,
}) => {
  /*   const sortedWords = useMemo(
    words => {
      if (!words?.top_overall) return [];
      return Object.entries(words.top_overall)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10);
    },
    [words],
  ); */

  const ParticipantTitleLayout = React.useCallback(() => {
    return (
      <View style={{width: wp(90), alignItems: 'center'}}>
        <Text
          style={{
            fontFamily: FONTS.extraBold,
            fontSize: RFValue(18),
            color: store.theme.colors.text,
            textAlign: 'left',
            width: wp(90),
          }}>
          {Lang[`${title}`]}
        </Text>
        {display_name_for_reference && (
          <Text
            style={{
              fontFamily: FONTS.medium,
              fontSize: RFValue(13),
              color: store.theme.colors.text,
              textAlign: 'left',
              width: wp(90),
              marginTop: hp(1),
            }}>
            {display_name_for_reference}
          </Text>
        )}
      </View>
    );
  }, [display_name_for_reference, title]);

  const COLOR = [
    '#4CAF50',
    '#FF5722',
    '#E91E63',
    '#9C27B0',
    '#673AB7',
    '#FF9800',
    '#2196F3',
    '#FFC107',
    '#009688',
    '#4CAF50',
    '#8BC34A',
    '#CDDC39',
    '#FFEB3B',
    '#FFC107',
  ];

  const ParticipantContentLayout = ({participantData, aniamtionIndex}) => {
    const {lang, data, index} = participantData;

    let newData = data;
    if (lang === 'initiation_maintenance') {
      const name_id_mapping = store.selectedSummaryData?.name_id_mapping;
      const name_id_mapping_keys = Object.keys(name_id_mapping);
      name_id_mapping_keys.forEach(key => {
        if (newData.includes(`(${name_id_mapping[key]})`)) {
          newData = newData.replace(`(${name_id_mapping[key]})`, '');
        } else {
          newData = newData.replace(`${name_id_mapping[key]}`, `${key} `);
        }
      });
    }

    return (
      <Animatable.View
        animation={`fadeInUp`}
        duration={500 * aniamtionIndex}
        style={styles.participantContainer}>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            width: wp(100),
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text
              style={{
                backgroundColor: COLOR[index],
                width: wp(9),
                height: wp(9),
                color: '#fff',
                fontFamily: FONTS.bold,
                fontSize: RFValue(12),
                textAlign: 'center',
                textAlignVertical: 'center',
                borderRadius: wp(2),
                marginRight: wp(3),
                paddingTop: Platform.OS === 'ios' ? wp(2.5) : 0,
              }}>
              {index + 1}
            </Text>
            <Text
              style={{
                color: store.theme.colors.text,
                fontFamily: FONTS.bold,
                fontSize: RFValue(13),
                width: wp(80),
              }}>
              {Lang[`${lang}`]}
            </Text>
          </View>
          <Text
            style={{
              color: store.theme.colors.llmColor,
              fontFamily: FONTS.regular,
              fontSize: RFValue(11),
              width: wp(90),
              marginTop: hp(1.5),
              lineHeight: hp(2.3),
            }}>
            {Lang[`${lang}_description`]}
          </Text>
        </View>
        {typeof data !== 'object' ? (
          <View
            style={{
              marginTop: hp(2),
              backgroundColor: store.theme.colors.llmCardBackground,
              paddingHorizontal: wp(4),
              paddingVertical: wp(4),
              borderRadius: wp(3),
              width: wp(90),
            }}>
            <Text
              style={{
                fontFamily: FONTS.regular,
                fontSize: RFValue(12),
                color: store.theme.colors.text,
                lineHeight: hp(2.5),
              }}>
              {newData}
            </Text>
          </View>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              width: wp(90),
            }}>
            {data
              .sort((a, b) => b.length - a.length)
              .map((item, index) => (
                <View
                  key={`${lang}-${index}`}
                  style={{
                    marginTop: hp(2),
                    backgroundColor: store.theme.colors.llmCardBackground,
                    paddingHorizontal: wp(4),
                    paddingVertical: wp(4),
                    borderRadius: wp(3),
                    marginRight: wp(2),
                  }}>
                  <Text
                    style={{
                      fontFamily: FONTS.regular,
                      fontSize: RFValue(12),
                      color: store.theme.colors.text,
                      lineHeight: hp(2.5),
                    }}>
                    {item}
                  </Text>
                </View>
              ))}
          </View>
        )}
      </Animatable.View>
    );
  };

  return (
    <CustomLayout
      scale={scale}
      title={Lang[title]}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        {/* {index === 0 && display_name_for_reference && (
          <ParticipantHeaderLayout />
        )} */}
        {title && <ParticipantTitleLayout />}
        {firstData && (
          <ParticipantContentLayout
            participantData={firstData}
            aniamtionIndex={1}
          />
        )}
        {secondData && (
          <ParticipantContentLayout
            participantData={secondData}
            aniamtionIndex={2}
          />
        )}
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout9}
          resizeMode="cover"
          style={{
            width: wp(100),
            height: hp(25),
            position: 'absolute',
            bottom: hp(-10),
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
  participantContainer: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: hp(4),
    zIndex: 1,
  },
  participantTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    marginBottom: hp(1),
    textAlign: 'center',
  },
  participantName: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(13),
    color: '#fff',
    lineHeight: hp(4.2),
    marginBottom: hp(1),
    textAlign: 'center',
  },
});

export default LlmLayout;
