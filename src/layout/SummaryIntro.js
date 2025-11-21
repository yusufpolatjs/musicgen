import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import Lang from '../language';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import toJS from 'mobx';

const SummaryIntro = ({
  title = null,
  description = null,
  backgroundColor = '#00CA5E',
  scale = false,
  is_premium = false,
  slideIndex = 0,
}) => {
  return (
    <CustomLayout
      scale={scale}
      title={Lang.summary_intro_page_title}
      backgroundColor={backgroundColor || '#00CA5E'}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.summary_intro_page_title}
          </Text>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={[styles.description, {color: store.theme.colors.text}]}>
            {store.selectedSummaryData?.participants[0]?.display_name}
          </Text>

          <Text style={[styles.andSymbol, {color: store.theme.colors.text}]}>
            &
          </Text>

          <Text style={[styles.description, {color: store.theme.colors.text}]}>
            {store.selectedSummaryData?.participants[1].display_name}
          </Text>
        </View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout1}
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
    alignItems: 'center',
    padding: 20,
    width: '100%',
    height: '100%',
    paddingTop: hp(20),
  },
  titleContainer: {
    marginBottom: hp(1),
  },
  title: {
    textAlign: 'center',
    fontFamily: FONTS.regular,
    fontSize: RFValue(16),
    opacity: 0.7,
  },
  descriptionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    fontSize: RFValue(28),
    textAlign: 'center',
    fontFamily: FONTS.extraBold,
  },
  andSymbol: {
    fontSize: RFValue(40),
    textAlign: 'center',
    fontFamily: FONTS.extraBold,
    marginVertical: hp(2),
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: hp(4),
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: RFValue(24),
    color: '#fff',
    fontFamily: FONTS.bold,
    marginBottom: hp(1),
  },
  statLabel: {
    fontSize: RFValue(14),
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: FONTS.regular,
  },
});

export default SummaryIntro;
