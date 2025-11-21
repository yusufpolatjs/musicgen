import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import {observer} from 'mobx-react-lite';
import {useNavigation} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import store from '../store/store';
import {RFValue, wp, hp} from '../helpers/Responsive';
import {FONTS, images} from '../constants';
import Lang from '../language';

const LanguagesButton = observer(({language, value, imageName}) => {
  useEffect(() => {}, [store.appLang]);
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => {
        Lang.setLanguage(value);
        store.update('languageModal', false);
        store.update('appLang', value);
        setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{name: 'Splash'}],
          });
        }, 500);
      }}>
      <View style={styles.cntnr}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Image
            style={styles.sttngsimgs}
            source={imageName}
            resizeMode="contain"
          />
          <Text style={styles.sttngstxt}>{language}</Text>
        </View>

        <View style={styles.checkview}>
          <Image
            tintColor={store.appLang === value ? '#fff' : '#fff'}
            style={{
              width: wp(3),
              height: wp(3),
            }}
            resizeMode="contain"
            source={store.appLang === value ? images.check : null}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  containerButton: {
    width: wp(90),
    height: hp(10),
    flexDirection: 'row',
    backgroundColor: 'rgba(29, 29, 29, 0.8)',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: hp(0.5),
    borderRadius: wp(5),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  subhdrcntnr: {
    width: wp(90),
    height: hp(8),
    borderRadius: wp(3),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  cntnr: {
    width: wp(90),
    height: hp(10),
    flexDirection: 'row',
    backgroundColor: 'rgba(38, 42, 52, 0.2)',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: hp(0.5),
    borderRadius: wp(5),
    paddingHorizontal: wp(5),
  },
  sttngsimgs: {
    width: wp(8),
    height: hp(4),
    marginLeft: wp(2),
  },
  sttngstxt: {
    color: '#fff',
    fontSize: RFValue(12),
    marginLeft: wp(4),
    fontFamily: FONTS.semibold,
    width: wp(30),
  },
  open: {
    width: wp(8),
    height: hp(4),
    color: '#D1D3FF',
    marginRight: hp(2),
  },
  header: {
    fontSize: RFValue(24),
    color: 'white',
    fontWeight: 'bold',
  },
  checkview: {
    width: wp(8),
    height: wp(8),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp(10),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
});

export default LanguagesButton;
