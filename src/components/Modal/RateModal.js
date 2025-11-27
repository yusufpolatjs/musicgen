import { observer } from 'mobx-react-lite';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import { wp, hp, RFValue } from '../../helpers/Responsive';
import { FONTS, animations, images } from '../../constants';
import Rate, { AndroidMarket } from 'react-native-rate';
import store from '../../store/store';
import { CustomButton } from '../';
import Lang from '../../language';
import LottieView from 'lottie-react-native';
import appConfig from '../../config/appConfig';
import LinearGradient from 'react-native-linear-gradient';
import HandleRequest from '../../services/requestHandlers';

const height = Dimensions.get('window').height;

const RateModal = observer(props => {
  const [isVisible, setIsVisible] = useState(store.RateModal);
  const [loading, setLoading] = useState(false);
  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('RateModal', false);
    }, 400);
  };

  const options = {
    AppleAppID: '6755679547',
    GooglePackageName: 'com.chatmelody.orgapp',
    AmazonPackageName: 'com.chatmelody.orgapp',
    preferredAndroidMarket: AndroidMarket.Google,
    preferInApp: true,
    openAppStoreIfInAppFails: true,
  };

  const rateUs = async () => {
    try {
      setLoading(true);
      Rate.rate(options, async (success, errorMessage) => {
        if (success) {
          const result = await HandleRequest.handleRate();

          if (result) {
            close();
          }
        }
        if (errorMessage) {
          console.error(`Example page Rate.rate() error: ${errorMessage}`);
        }
      });
    } catch (error) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isVisible={isVisible}
      animationType={ModalAnimationType.SLIDE_FROM_BOTTOM}
      position={ModalPosition.BOTTOM}
      onBackdropPress={() => {
        if (!store.rateForce) {
          close();
        }
      }}
      onBackButtonPress={() => {
        if (!store.rateForce) {
          close();
        }
      }}
      swipeDirection={store.rateForce ? null : SwipeDirection.BOTTOM}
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
        {/* Star Icon */}
        <Image
          style={{
            width: wp(20),
            height: wp(20),
            marginTop: hp(4),
            marginBottom: hp(2),
            tintColor: '#FFFFFF',
          }}
          source={images.rate}
          resizeMode="contain"
        />

        <Text style={[styles.header, { color: "#FFFFFF" }]}>
          {Lang.Rate_Text_01}
        </Text>
        <Text style={[styles.info, { color: "#FFFFFF" }]}>
          {Platform.OS === 'ios' ? Lang.Rate_Text_05 : Lang.Rate_Text_02}
        </Text>

        <TouchableOpacity
          disabled={loading}
          onPress={() => {
            rateUs();
          }}
          style={[
            styles.button,
            {
              backgroundColor: store.theme?.colors?.premiumButton,
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          {loading ? (
            /*  <LottieView
            style={{
              width: wp(18),
              height: wp(18),
            }}
            resizeMode="contain"
            source={animations.loading}
            autoPlay
            loop
          /> */
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <Text
              style={[
                styles.buttonText,
                { color: store.theme?.colors?.crossText },
              ]}>
              {Lang.Rate_Text_03}
            </Text>
          )}
        </TouchableOpacity>

        {!store.rateForce && (
          <TouchableOpacity
            onPress={() => [close()]}
            style={{ marginBottom: hp(3), marginTop: hp(2) }}>
            <Text style={[styles.cancelText, { color: "#FFFFFF" }]}>
              {Lang.Rate_Text_04}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(91),
    height: hp(55),
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'flex-end',
    alignSelf: 'center',
    overflow: 'hidden',
    paddingBottom: hp(1),
    marginBottom: hp(5),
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
    marginTop: hp(4),
  },
  buttonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
  },
});

export default RateModal;
