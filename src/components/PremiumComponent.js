import {observer} from 'mobx-react-lite';
import React from 'react';
import {Text, View, StyleSheet, Image} from 'react-native';
import {FONTS} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import store from '../store/store';

const PremiumComponent = observer(
  ({
    icon,
    title,
    flexDirection = 'row',
    marginTop,
    maxWidth,
    textAlign,
    marginLeft = wp(3),
  }) => {
    return (
      <View
        style={[
          styles.premiumContainer,
          {
            flexDirection: 'row',
            backgroundColor: store.theme.colors.llmCardBackground,
          },
        ]}>
        <Text
          style={[
            styles.premiumText,
            {
              textAlign: textAlign,
              marginLeft: wp(2),
              color: store.theme.colors.text,
            },
          ]}>
          {title}
        </Text>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  premiumContainer: {
    alignItems: 'center',
    marginVertical: hp(1),
    marginRight: wp(2),
    height: hp(6),
    borderRadius: wp(100),
    justifyContent: 'center',
    paddingHorizontal: wp(5),
  },

  premiumText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    maxWidth: wp(65),
  },
});

export default PremiumComponent;
