import {observer} from 'mobx-react-lite';
import React from 'react';
import {Text, StyleSheet, Pressable, View, Image} from 'react-native';
import {FONTS, images} from '../constants';
import {RFValue, wp, hp} from '../helpers/Responsive';
import Lang from '../language';
import store from '../store/store';
import * as Animatable from 'react-native-animatable';

const PremiumButton = observer(({item, limit}) => {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: store.theme?.colors?.llmCardBackground,
          borderColor: '#fff',
        },
      ]}>
      <Animatable.View
        key={store.isPremiumDiscount}
        animation={'pulse'}
        style={{
          backgroundColor: 'rgba(2, 177, 240, 1)',
          borderRadius: wp(100),
          position: 'absolute',
          top: hp(-1.5),
          right: wp(2),
        }}>
        <Text
          style={{
            color: '#fff',
            fontFamily: FONTS.semibold,
            fontSize: RFValue(10),
            paddingHorizontal: wp(3),
            paddingVertical: wp(1),
          }}>
          {store.isPremiumDiscount ? Lang.Premium_Text_5 : Lang.Premium_Text_4}
        </Text>
      </Animatable.View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          flex: 1,
        }}>
        <Text
          style={[
            styles.day,
            {
              color: store.theme?.colors?.text,
            },
          ]}>
          {Lang.WEEKLY}
        </Text>
        <Animatable.View
          key={store.isPremiumDiscount}
          animation={'pulse'}
          style={{alignItems: 'center'}}>
          <Text
            style={{
              textDecorationLine: store.isPremiumDiscount
                ? 'line-through'
                : 'none',
              fontFamily: FONTS.regular,
              fontSize: store.isPremiumDiscount ? RFValue(11) : RFValue(14),
              color: store.isPremiumDiscount
                ? store.theme?.colors?.text
                : store.theme?.colors?.text,
            }}>
            {store.isPremiumDiscount
              ? store.availablePackagesWeekly[0]?.product?.priceString
              : item?.product?.priceString}
          </Text>
          {store.isPremiumDiscount && (
            <Text style={[styles.price, {color: store.theme?.colors?.text}]}>
              {item?.product?.priceString}
            </Text>
          )}
        </Animatable.View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(90),
    height: hp(10),
    borderRadius: wp(5),
    borderWidth: 1.5,
    marginBottom: hp(3),
    justifyContent: 'space-between',
    paddingVertical: hp(2),
    paddingHorizontal: wp(4),
  },
  day: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(16),
  },
  price: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    color: store.theme?.colors?.text,
  },
  bottomText: {
    fontFamily: FONTS.light,
    fontSize: RFValue(13),
    color: 'white',
  },
});

export default PremiumButton;
