import {observer} from 'mobx-react-lite';
import React, {useState} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import {COLORS, FONTS, images} from '../../constants';
import Lang from '../../language';
import store from '../../store/store';
import {wp, hp, RFValue, width} from '../../helpers/Responsive';
import LinearGradient from 'react-native-linear-gradient';
import {CustomButton, GradientText} from '..';

const height = Dimensions.get('window').height;

const RestoreModal = observer(() => {
  const [isVisible, setIsVisible] = useState(store.RestoreModal);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('RestoreModal', false);
    }, 400);
  };
  return (
    <Modal
      onSwipeComplete={close}
      isVisible={isVisible}
      onBackdropPress={close}
      animationType={ModalAnimationType.SLIDE_FROM_BOTTOM}
      position={ModalPosition.CENTER}
      swipeDirection={SwipeDirection.CENTER}
      animationInTiming={800}
      animationOutTiming={400}
      backdropColor="rgba(0, 0, 0, 0.8)">
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme.colors.background},
        ]}>
        <Image
          style={{
            width: wp(100),
            height: hp(45),
            position: 'absolute',
            top: hp(-10),
            right: wp(-13),
          }}
          resizeMode="cover"
          source={images.premiumBg}
        />
        <Image
          style={{
            width: wp(50),
            height: wp(15),
          }}
          source={images.premiumTitle}
          resizeMode="contain"
        />

        <View style={{marginVertical: hp(2), marginTop: hp(4)}}>
          <Text style={[styles.text, {color: store.theme?.colors?.text}]}>
            {store.restoreOfMessage}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            close();
          }}
          style={[
            styles.button,
            {
              backgroundColor: store.isDarkMode
                ? 'rgba(255,255,255,1)'
                : 'rgba(0,0,0,1)',
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <Text
            style={[
              styles.buttonText,
              {color: store.theme?.colors?.backgroundGray},
            ]}>
            {Lang.Restore_Text_04}
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(85),
    height: hp(26.3),
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    paddingVertical: hp(2),
    borderRadius: wp(6),
    overflow: 'hidden',
  },

  text: {
    color: 'white',
    fontSize: height <= 736 ? RFValue(14) : RFValue(14),
    width: wp(70),
    fontFamily: FONTS.medium,
    textAlign: 'center',
  },
  button: {
    width: wp(80),
    height: hp(7),
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(1),
  },
  buttonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
  },
});

export default RestoreModal;
