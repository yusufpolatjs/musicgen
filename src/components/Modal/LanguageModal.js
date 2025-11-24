import { observer } from 'mobx-react-lite';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Pressable,
  Animated,
  Easing,
} from 'react-native';
import { wp, hp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import store from '../../store/store';
import Lang from '../../language';
import { useNavigation } from '@react-navigation/native';

const LanguageModal = observer(props => {
  const [isVisible, setIsVisible] = useState(store.LanguageModal);
  const [selectedLanguage, setSelectedLanguage] = useState(store.appLang);
  const slideAnim = React.useRef(new Animated.Value(hp(90))).current;

  const close = () => {
    Animated.timing(slideAnim, {
      toValue: hp(90),
      duration: 500,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setIsVisible(false);
      setTimeout(() => {
        store.update('LanguageModal', false);
      }, 100);
    });
  };

  useEffect(() => {
    setIsVisible(store.LanguageModal);
    if (store.LanguageModal) {
      slideAnim.setValue(hp(90));
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [store.LanguageModal]);

  const languagesData = [
    { lang: 'Türkçe', langCode: 'tr' },
    { lang: 'English', langCode: 'en' },
    { lang: 'العربية', langCode: 'ar' },
    { lang: 'Deutsch', langCode: 'de' },
    { lang: 'Español', langCode: 'es' },
    { lang: 'Français', langCode: 'fr' },
    { lang: 'Indonesia', langCode: 'id' },
    { lang: 'Italiano', langCode: 'it' },
    { lang: 'Português', langCode: 'pt' },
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
              tintColor={selectedLanguage === value ? '#FFFFFF' : 'transparent'}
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
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={close}>
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={close}>
            <Image
              resizeMode="contain"
              source={images.closeIcon}
              tintColor="#FFFFFF"
              style={{ width: wp(3.5), height: wp(3.5) }}
            />
          </TouchableOpacity>

          {/* Language Icon */}
          <Image
            style={styles.langIcon}
            source={images.lang}
            resizeMode="contain"
          />

          {/* Title */}
          <Text style={styles.header}>
            {Lang.Language_Text_01}
          </Text>

          {/* Scrollable Language List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={true}>
            {LANGUAGES.map((item, index) => (
              <LanguagesButton
                key={index}
                value={item.langCode}
                imageName={item.image}
                language={item.lang}
              />
            ))}
          </ScrollView>

          {/* Apply Button */}
          <TouchableOpacity
            onPress={() => {
              changeLanguage(selectedLanguage);
            }}
            style={styles.button}>
            <Text style={styles.buttonText}>
              {Lang.Language_Text_02}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    width: wp(100),
    height: hp(90),
    backgroundColor: '#1A1B2E',
    borderTopLeftRadius: wp(5),
    borderTopRightRadius: wp(5),
    alignItems: 'center',
    paddingTop: hp(2),
    paddingBottom: hp(3),
  },
  closeButton: {
    width: wp(11),
    height: wp(11),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(100),
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    position: 'absolute',
    top: hp(2),
    right: wp(5),
    zIndex: 1000,
  },
  langIcon: {
    width: wp(14),
    height: wp(14),
    marginTop: hp(4),
    marginBottom: hp(2),
    tintColor: '#F4C430',
  },
  header: {
    color: '#FFFFFF',
    fontSize: RFValue(16),
    width: wp(80),
    fontFamily: FONTS.bold,
    textAlign: 'center',
    marginBottom: hp(2),
  },
  scrollView: {
    width: '100%',
    flex: 1,
  },
  scrollViewContent: {
    alignItems: 'center',
    paddingVertical: hp(1),
  },
  button: {
    width: wp(80),
    height: hp(7),
    borderRadius: wp(4),
    backgroundColor: '#F4C430',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(2),
  },
  buttonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
    color: '#1A1B2E',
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
