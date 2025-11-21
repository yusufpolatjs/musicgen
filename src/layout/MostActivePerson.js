import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const MostActivePerson = ({scale, is_premium, slideIndex}) => {
  let mostActivePerson = store.selectedSummaryData?.participants.reduce(
    (prev, current) =>
      prev.message_count > current.message_count ? prev : current,
  );

  let otherParticipant = store.selectedSummaryData?.participants.find(
    p => p.id !== mostActivePerson.id,
  );

  let ratio = (
    mostActivePerson.message_count / otherParticipant.message_count
  ).toFixed(1);

  return (
    <CustomLayout
      scale={scale}
      title={Lang.most_active_person_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.Text
          animation={scale ? null : 'fadeInDown'}
          duration={1000}
          style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.most_active_person_page_title}
        </Animatable.Text>
        <Animatable.View
          animation={scale ? null : 'fadeInDown'}
          duration={1000}
          delay={500}>
          <Text style={[styles.name, {color: store.theme.colors.text}]}>
            {
              store.selectedSummaryData?.participants.reduce((prev, current) =>
                prev.message_count > current.message_count ? prev : current,
              ).display_name
            }
          </Text>
        </Animatable.View>

        <View style={styles.participants}>
          <Animatable.View
            animation={scale ? null : 'fadeInLeft'}
            duration={1000}
            delay={1000}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
            <Text
              numberOfLines={2}
              style={[styles.text, {color: store.theme.colors.text}]}>
              {otherParticipant.display_name}
            </Text>
            <Text style={[styles.count, {color: store.theme.colors.text}]}>
              {otherParticipant.message_count}
            </Text>
            <Text style={[styles.text, {color: store.theme.colors.text}]}>
              {Lang.most_active_person_page_description}
            </Text>
          </Animatable.View>
          <Animatable.View
            animation={scale ? null : 'fadeInRight'}
            duration={1000}
            delay={1000}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
            <Text
              numberOfLines={2}
              style={[styles.text, {color: store.theme.colors.text}]}>
              {mostActivePerson.display_name}
            </Text>
            <Text style={[styles.count, {color: store.theme.colors.text}]}>
              {mostActivePerson.message_count}
            </Text>
            <Text style={[styles.text, {color: store.theme.colors.text}]}>
              {Lang.most_active_person_page_description}
            </Text>
          </Animatable.View>
        </View>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          delay={1000}>
          <Text style={[styles.description, {color: store.theme.colors.text}]}>
            {Lang.most_active_person_page_description_2
              ?.replace('$name', mostActivePerson.display_name)
              ?.replace('$count', ratio)}
          </Text>
        </Animatable.View>

        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout8}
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
    width: '100%',
    height: '100%',
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    textAlign: 'center',
  },
  name: {
    width: wp(100),
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
    marginTop: hp(2),
  },
  count: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(22),
    color: '#FAFAFA',
    textAlign: 'center',
    marginVertical: hp(1),
  },
  text: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(15),
    color: '#FAFAFA',
    textAlign: 'center',
    opacity: 0.7,
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(13),
    color: '#FAFAFA',
    opacity: 0.7,
    textAlign: 'center',
    marginTop: hp(6),
    lineHeight: hp(2.5),
  },
  participants: {
    width: wp(100),
    paddingHorizontal: wp(5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: hp(7),
  },
});

export default MostActivePerson;
