import { observer } from 'mobx-react-lite';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  Platform,
  Pressable,
} from 'react-native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import { wp, hp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import store from '../../store/store';
import Lang from '../../language';
import { useNavigation } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';

const LanguageModal = observer(props => {
  const [isVisible, setIsVisible] = useState(store.LanguageModal);
  const [selectedLanguage, setSelectedLanguage] = useState(store.appLang);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('LanguageModal', false);
    }, 400);
  };

  useEffect(() => { }, [store.appLang]);

  const languagesData = [
    { lang: 'Türkçe', langCode: 'tr' },
    { lang: 'English', langCode: 'en' },
  ];

  const LANGUAGES = languagesData.map((language, index) => ({
    ...language,
    image: images[language.langCode],
    id: index + 1,
  }));

  const navigation = useNavigation();

  const changeLanguage = value => {
    Lang.setLanguage(value);
    store.update('LanguageModal', false);
    store.update('appLang', value);
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      });
    }, 500);
  };

  const LanguagesButton = ({ value, imageName, language }) => {
    return (
      <Pressable
        style={[
          styles.containerButton,
          {
            backgroundColor: selectedLanguage === value ? 'rgba(244, 196, 48, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            borderWidth: 1,
            borderColor: selectedLanguage === value ? '#F4C430' : 'rgba(255, 255, 255, 0.1)',
          },
        ]}
        onPress={() => {
          setSelectedLanguage(value);
        }}>
        <View style={styles.cntnr}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              style={styles.sttngsimgs}
              source={imageName}
              resizeMode="contain"
            />
            <Text
              style={[styles.sttngstxt, { color: "#FFFFFF" }]}>
              {language}
            </Text>
          </View>

          <View
            style={[
              styles.checkview,
              {
                backgroundColor: selectedLanguage === value ? '#F4C430' : 'rgba(255, 255, 255, 0.05)',
                borderColor: selectedLanguage === value ? '#F4C430' : 'rgba(255,255,255,0.15)',
              },
            ]}>
            <Image
              tintColor={selectedLanguage === value ? '#1A1B2E' : 'transparent'}
              style={{
                width: wp(3),
                height: wp(3),
              }}
              resizeMode="contain"
              source={selectedLanguage === value ? images.check : null}
            />
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <Modal
      onSwipeComplete={close}
      isVisible={isVisible}
      onBackdropPress={close}
      animationType={ModalAnimationType.SLIDE_FROM_BOTTOM}
      position={ModalPosition.BOTTOM}
      swipeDirection={SwipeDirection.BOTTOM}
      animationInTiming={800}
      animationOutTiming={400}
      backdropColor="rgba(0, 0, 0, 0.8)">
      <View
        style={[
          styles.container,
          {
            backgroundColor: '#1A1B2E',
          },
        ]}>
        <TouchableOpacity
          style={{
            width: wp(11),
            height: wp(11),
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: wp(100),
            backgroundColor: !store.isDarkMode
              ? 'rgba(0,0,0,0.1)'
              : 'rgba(0,0,0,0.3)',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.3)',
            position: 'absolute',
            top: hp(5),
            right: wp(5),
            zIndex: 1000,
          }}
          onPress={() => {
            close();
          }}>
          <Image
            resizeMode="contain"
            source={images.closeIcon}
            tintColor="#FFFFFF"
            style={{ width: wp(3.5), height: wp(3.5) }}
          />
        </TouchableOpacity>
        <Animatable.Image
          animation="fadeIn"
          duration={1000}
          style={{
            width: wp(100),
            height: hp(15),
            position: 'absolute',
            top: 0,
          }}
          resizeMode="cover"
          source={images.premiumBg}
        />

        <Text
          style={[
            styles.header,
            { color: '#FFFFFF', marginTop: hp(6) },
          ]}>
          {Lang.Language_Text_01}
        </Text>
        <FlatList
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: hp(2) }}
          data={LANGUAGES}
          renderItem={({ item, index }) => {
            return (
              <LanguagesButton
                value={item.langCode}
                imageName={item.image}
                language={item.lang}
              />
            );
          }}
          keyExtractor={(item, index) => index.toString()}
        />

        <TouchableOpacity
          onPress={() => {
            changeLanguage(selectedLanguage);
          }}
          style={[
            styles.button,
            {
              backgroundColor: store.theme?.colors?.buttonBackground,
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <Text
            style={[
              styles.buttonText,
              { color: store.theme?.colors?.backgroundGray },
            ]}>
            {Lang.Language_Text_02}
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(100),
    height: hp(90),
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'absolute',
    alignSelf: 'center',
    overflow: 'hidden',
    bottom: hp(2.5),
    paddingBottom: hp(3),
  },
  ppContainer: {
    width: wp(17),
    height: wp(17),
    borderRadius: wp(5),
    backgroundColor: '#060B15',
    borderWidth: 1,
    borderColor: '#822fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(2),
  },
  header: {
    color: 'white',
    fontSize: RFValue(16),
    width: wp(80),
    fontFamily: FONTS.bold,
    textAlign: 'center',
    marginBottom: hp(2),
  },
  info: {
    color: '#EFEFF1',
    fontSize: RFValue(12),
    width: wp(80),
    fontFamily: FONTS.light,
    textAlign: 'center',
    marginTop: hp(2),
    lineHeight: hp(2.5),
  },
  cancelText: {
    color: '#EFEFF1',
    fontSize: RFValue(11),
    fontFamily: FONTS.medium,
    textAlign: 'center',
    marginTop: hp(2.5),
  },
  button: {
    width: wp(80),
    height: hp(7),
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(2),
  },
  buttonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
  },

  containerButton: {
    width: wp(90),
    height: hp(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: hp(0.5),
    borderRadius: wp(5),
  },

  cntnr: {
    width: wp(90),
    height: hp(10),
    flexDirection: 'row',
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

  checkview: {
    width: wp(8),
    height: wp(8),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: wp(10),
  },
});

export default LanguageModal;
