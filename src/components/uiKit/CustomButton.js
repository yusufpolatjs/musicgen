import React from 'react';
import {
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  View,
} from 'react-native';
import {animations, FONTS} from '../../constants';
import {RFValue, wp, hp} from '../../helpers/Responsive';
import LinearGradient from 'react-native-linear-gradient';
import LottieView from 'lottie-react-native';
import {observer} from 'mobx-react-lite';
import store from '../../store/store';

/* // ⭐⭐ Örnek Kullanım ⭐⭐
<CustomButton
  buttonStyle={{
    width: wp(60),
    height: hp(6),
    marginBottom: hp(2),
    marginTop: hp(2),
  }}
  textStyle={{
    fontSize: RFValue(16),
  }}
  onPress={() => {
    close()
  }}
  text={Lang.Rate_Text_04}
/> */

const CustomButton = observer(
  ({
    text,
    onPress,
    loading = false,
    disabled = false,
    buttonStyle,
    icon,
    props,
    textStyle,
    iconStyle,
    colors = ['#AB3EFF', '#760DFF'],
    flex,
    transparent = false,
  }) => {
    return (
      <TouchableOpacity disabled={disabled} onPress={onPress} {...props}>
        <LinearGradient
          colors={transparent ? ['transparent', 'transparent'] : colors}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={[styles.button, buttonStyle, {opacity: disabled ? 0.8 : 1}]}>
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
            <ActivityIndicator
              size="small"
              color={!store.isDarkMode ? '#fff' : '#000'}
            />
          ) : (
            <>
              {icon && (
                <Image
                  resizeMode="contain"
                  source={icon}
                  style={{
                    width: wp(6.5),
                    height: wp(6.5),
                    position: 'absolute',
                    left: wp(4),
                    ...iconStyle,
                  }}
                />
              )}
              <Text style={[styles.text, textStyle]}>{text}</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    width: wp(90),
    height: hp(7),
    borderRadius: wp(4),
  },
  text: {
    color: '#fff',
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
  },
});

export default CustomButton;
