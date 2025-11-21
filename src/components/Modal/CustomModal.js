import { observer } from 'mobx-react-lite';
import React, { useState } from 'react';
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
import { COLORS, FONTS, images } from '../../constants';
import Lang from '../../language';
import store from '../../store/store';
import { wp, hp, RFValue, width } from '../../helpers/Responsive';
import LinearGradient from 'react-native-linear-gradient';
import { CustomButton, GradientText } from '..';

const height = Dimensions.get('window').height;

const CustomModal = observer(() => {
  const [isVisible, setIsVisible] = useState(store.CustomModal);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('CustomModal', false);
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
      <View style={styles.container}>
        <View style={{ marginVertical: hp(2), marginTop: hp(4) }}>
          <Text
            style={[
              styles.text,
              {
                color: '#FFFFFF',
                fontFamily: FONTS.bold,
                fontSize: RFValue(16),
                marginTop: hp(2),
              },
            ]}>
            {store.customModalProps.title}
          </Text>
          <Text
            style={[
              styles.text,
              {
                color: '#9CA3AF',
                fontFamily: FONTS.regular,
                fontSize: RFValue(12),
                marginTop: hp(1),
                marginBottom: hp(2),
              },
            ]}>
            {store.customModalProps.description}
          </Text>
        </View>
        <TouchableOpacity
          onPress={
            store.customModalProps.mainButton.onPress
              ? () => {
                store.customModalProps.mainButton.onPress();
                close();
              }
              : () => {
                close();
              }
          }
          style={[
            styles.button,
            {
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <Text
            style={[
              styles.buttonText,
              { color: store.customModalProps.mainButton.color },
            ]}>
            {store.customModalProps.mainButton.text}
          </Text>
        </TouchableOpacity>
        {store.customModalProps.buttons?.length > 0 &&
          store.customModalProps.buttons.map((button, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                button.onPress();
                close();
              }}
              style={[
                styles.button,
                {
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}>
              <Text style={[styles.buttonText, { color: button.color }]}>
                {button.text}
              </Text>
            </TouchableOpacity>
          ))}
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(85),
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    borderRadius: wp(6),
    overflow: 'hidden',
    backgroundColor: '#1A1B2E',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  text: {
    color: '#FFFFFF',
    fontSize: height <= 736 ? RFValue(14) : RFValue(14),
    width: wp(70),
    fontFamily: FONTS.medium,
    textAlign: 'center',
  },
  button: {
    width: wp(90),
    height: hp(7),
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  buttonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
  },
});

export default CustomModal;
