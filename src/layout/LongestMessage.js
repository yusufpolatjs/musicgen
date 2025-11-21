import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const LongestMessage = ({
  backgroundColor = '#38C976',
  scale,
  is_premium,
  slideIndex,
}) => {
  const {longest_message} =
    store.selectedSummaryData?.conversation_metrics_raw || {};

  return (
    <CustomLayout
      backgroundColor={backgroundColor}
      scale={scale}
      title={Lang.longest_message_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={800}
          style={styles.titleContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.longest_message_page_title}
          </Text>
        </Animatable.View>

        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={800}
          delay={300}
          style={styles.descContainer}>
          <Text style={[styles.desc, {color: store.theme.colors.text}]}>
            {Lang.longest_message_page_description_2
              .replace(
                '$date',
                new Date(longest_message?.by_char?.date).toLocaleDateString(
                  'tr-TR',
                  {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  },
                ),
              )
              ?.replace(
                '$name',
                store.selectedSummaryData?.id_name_mapping[
                  longest_message?.by_char?.sender_id
                ]?.display_name,
              )
              ?.replace('$count', longest_message?.by_char?.length)}
          </Text>
        </Animatable.View>

        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={800}
          delay={600}
          style={styles.messageContainer}>
          <View
            style={[
              styles.messageBox,
              {backgroundColor: store.theme.colors.llmCardBackground},
            ]}>
            <Text
              numberOfLines={18}
              style={[styles.messageText, {color: store.theme.colors.text}]}>
              {longest_message?.by_char?.content}
            </Text>
          </View>
        </Animatable.View>

        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout19}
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
  descContainer: {
    alignItems: 'center',
    marginBottom: hp(3),
  },
  desc: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(13),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  messageContainer: {
    width: '100%',
    alignItems: 'center',
  },
  messageBox: {
    backgroundColor: '#141414',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    marginTop: hp(2),
    maxHeight: hp(45),
  },
  messageText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(13),
    color: '#FAFAFA',
    textAlign: 'left',
    lineHeight: hp(2.5),
  },
});

export default LongestMessage;
