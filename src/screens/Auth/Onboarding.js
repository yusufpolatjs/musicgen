import {observer} from 'mobx-react-lite';
import React, {useEffect, useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  Image,
} from 'react-native';
import {FONTS, images} from '../../constants';
import Lang from '../../language';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import store from '../../store/store';

const Onboarding = observer(
  ({
    props,
    navigation: {isFocused, replace},
    route: {params},
  }) => {
    const [step, setStep] = useState(0);
    const maxSteps = 2;

    useEffect(() => {
      const backAction = () => {
        if (isFocused()) {
          return true;
        }
        return false;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );
      return () => backHandler.remove();
    }, []);

    const musicGenres = [
      {id: 1, image: images.metal, size: 'small'},
      {id: 2, image: images.POP, size: 'large'},
      {id: 3, image: images.CLASSICAL, size: 'large'},
      {id: 4, image: images.RB, size: 'medium'},
      {id: 5, image: images.folk, size: 'small'},
    ];

    const renderStep1 = () => (
      <>
        <Image
          source={images.staronboarding}
          style={styles.backgroundImage}
          resizeMode="cover"
        />
        <View style={styles.contentContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              Sohbetini Şarkıya{'\n'}Dönüştür!
            </Text>
            <Text style={styles.description}>
              WhatsApp sohbetlerinizi analiz edin,{'\n'}özel anılarınızı keşfedin.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setStep(1)}
            style={styles.button}>
            <Text style={[styles.buttonText, {color: '#6CB6E4'}]}>Devam Et</Text>
          </TouchableOpacity>
        </View>
      </>
    );

    const renderStep3 = () => (
      <>
        <Image
          source={images.wheel}
          style={styles.wheelImage}
          resizeMode="contain"
        />

        <View style={styles.contentContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              İstediğin Gibi{'\n'}Düzenle
            </Text>
            <Text style={styles.description}>
              Oluşturduğunuz müziği dilediğiniz gibi{'\n'}özelleştirin ve paylaşın.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              replace('Main');
              store.update('onboardingCompleted', true);
            }}
            style={styles.button}>
            <Text style={[styles.buttonText, {color: '#F4C430'}]}>Hemen Başla</Text>
          </TouchableOpacity>
        </View>
      </>
    );

    const renderStep2 = () => (
      <>
        <Image
          source={images.misc}
          style={styles.miscImage}
          resizeMode="contain"
        />

        <View style={styles.musicCardsContainer}>
          {musicGenres.map((genre, index) => (
            <Image
              key={genre.id}
              source={genre.image}
              style={[
                styles.musicCard,
                genre.size === 'small' && styles.musicCardSmall,
                genre.size === 'medium' && styles.musicCardMedium,
                genre.size === 'large' && styles.musicCardLarge,
              ]}
              resizeMode="cover"
            />
          ))}
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.title}>
              İstediğin Türde!
            </Text>
            <Text style={styles.description}>
              Metal'den Pop'a, Klasik'ten R&B'ye{'\n'}her türde müziğinizi oluşturun.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setStep(2)}
            style={styles.button}>
            <Text style={[styles.buttonText, {color: '#5CC382'}]}>Devam Et</Text>
          </TouchableOpacity>
        </View>
      </>
    );

    const getBackgroundColor = () => {
      if (step === 0) return '#6CB6E4';
      if (step === 1) return '#5CC382';
      return '#F4C430';
    };

    return (
      <View style={[styles.container, {backgroundColor: getBackgroundColor()}]}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="dark-content" />
        {step === 0 && renderStep1()}
        {step === 1 && renderStep2()}
        {step === 2 && renderStep3()}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
   
    height: hp(55),
  },
  miscImage: {
    position: 'absolute',
    right: -wp(20),
    top: hp(5),
    width: wp(80),
    height: hp(60),
  },
  wheelImage: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: wp(65),
    height: hp(55),
  },
  musicCardsContainer: {
    position: 'absolute',
    top: hp(8),
    left: -wp(10),
    right: 0,
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: hp(55),
  },
  musicCard: {
    borderRadius: wp(8),
    overflow: 'hidden',
    marginBottom: hp(1.5),
  },
  musicCardSmall: {
    width: wp(30),
    height: hp(10),
  },
  musicCardMedium: {
    width: wp(55),
    height: hp(12),
  },
  musicCardLarge: {
    width: wp(90),
    height: hp(13),
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: wp(10),

    paddingHorizontal: wp(10),
    zIndex: 10,
  },
  textContainer: {
    marginBottom: hp(4),
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(26),
    color: '#000000',
    marginBottom: hp(2),
    lineHeight: RFValue(32),
  },
  description: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(13),
    color: '#000000',
    opacity: 0.7,
    lineHeight: RFValue(18),
  },
  button: {
    width: '100%',
    height: hp(7),
    backgroundColor: '#1A1A1A',
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(14),
  },
});

export default Onboarding;
