import {Pressable, View} from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {wp} from '../helpers/Responsive';
import {images} from '../constants';
import UTILITY from '../helpers/Utility';
import {useEffect} from 'react';
import store from '../store/store';
import {observer} from 'mobx-react-lite';

const Switch = observer(({value, onToggle}) => {
  const SIZE = wp(6);
  const TRACK_SIZE = SIZE * 2.3;
  const TRACK_HEIGHT = SIZE * 1.3;

  const translateX = useSharedValue(value ? TRACK_SIZE / 2.4 : 0);
  const backgroundColor = useSharedValue(value ? '#3c3c3c' : '#121212');

  useEffect(() => {
    translateX.value = withTiming(!value ? 0 : TRACK_SIZE / 2.4, {
      duration: 300,
      easing: Easing.inOut(Easing.ease),
    });

    backgroundColor.value = withTiming(
      !value ? store.theme.colors.text : store.theme.colors.text,
      {
        duration: 300,
        easing: Easing.inOut(Easing.ease),
      },
    );
  }, [value]);

  const toggleSwitch = () => {
    UTILITY.Vibrate();
    onToggle(!value);
  };

  const backgroundColorStyle = useAnimatedStyle(() => ({
    backgroundColor: backgroundColor.value,
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateX: translateX.value}],
  }));

  return (
    <Pressable onPress={toggleSwitch}>
      <View
        style={{
          justifyContent: 'center',
          width: TRACK_SIZE,
          paddingHorizontal: wp(1),
        }}>
        <Animated.View
          style={[
            {
              width: TRACK_SIZE,
              height: TRACK_HEIGHT,
              borderRadius: TRACK_HEIGHT,
              position: 'absolute',
              backgroundColor: '#3c3c3c',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.1)',
            },
          ]}
        />
        {/*   {value && (
          <Animated.Image
            source={images.stars}
            style={{
              width: SIZE * 0.7,
              height: SIZE * 0.7,
              tintColor: 'white',
              position: 'absolute',
              top: wp(0.7),
              opacity: 0.5,
              left: wp(1.5),
            }}
          />
        )} */}

        <Animated.View
          style={[
            {
              width: SIZE,
              height: SIZE,
              borderRadius: SIZE,
              backgroundColor: 'white',
              alignItems: 'center',
              justifyContent: 'center',
            },
            animatedStyle,
          ]}>
          {/* {value ? (
            <Animated.Image
              source={images.moon}
              style={{
                width: SIZE * 0.6,
                height: SIZE * 0.6,
              }}
            />
          ) : (
            <Animated.Image
              source={images.sun}
              style={{
                width: SIZE * 0.6,
                height: SIZE * 0.6,
              }}
            />
          )} */}
        </Animated.View>
      </View>
    </Pressable>
  );
});

export default Switch;
