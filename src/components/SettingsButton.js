import {observer} from 'mobx-react-lite';
import React, {useEffect, useRef, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import {FONTS, images} from '../constants';
import {RFValue, wp, hp} from '../helpers/Responsive';
import Switch from './Switch';
import store from '../store/store';

const SettingsButton = observer(
  ({icon, onPress, text, marginTop, line, Switchh}) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[styles.settingsBigButton, {marginTop: marginTop}]}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Image
              style={styles.icon}
              resizeMode="contain"
              source={icon}
            />
          </View>
          <Text style={styles.settingsBigButtonText}>
            {text}
          </Text>
        </View>
        {Switchh ? (
          <Switch isActive={store.isDarkMode} onToggle={onPress} />
        ) : (
          <Image
            style={styles.arrow}
            resizeMode="contain"
            source={images.rightArrow}
          />
        )}

        {line && (
          <View style={styles.line} />
        )}
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  settingsBigButton: {
    width: '100%',
    height: hp(7),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: wp(10),
    height: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: wp(5),
    height: wp(5),
    tintColor: '#F97316',
  },
  settingsBigButtonText: {
    fontSize: RFValue(13),
    color: '#FFFFFF',
    fontFamily: FONTS.regular,
    marginLeft: wp(3),
  },
  arrow: {
    width: wp(4),
    height: wp(4),
    tintColor: '#9CA3AF',
  },
  line: {
    width: '90%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    position: 'absolute',
    bottom: 0,
    left: wp(4),
  },
});

export default SettingsButton;
