import React, {useEffect, useState, useRef} from 'react';
import {View, Animated, Easing, Image} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {RFValue} from '../helpers/Responsive';
import {FONTS, images} from '../constants';
import store from '../store/store';

// Sabitler
const _activeColor = '#fff';
const _inactiveColor = '#fff';
const _spacing = 10;
const _particlesCount = 8;
const _iconColor = '#fff'; // İkon için ayrı bir renk tanımlıyorum

// CheckBox bileşeni
const AnimatedCheckbox = ({checked, text, size}) => {
  const _innerSize = size * 0.2;
  const [width, setWidth] = useState(size);

  // Animasyon değerleri
  const scaleAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;
  const opacityAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;
  const translateXAnim = useRef(
    new Animated.Value(checked ? 0 : size / 2),
  ).current;
  const colorAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;
  const lineWidthAnim = useRef(new Animated.Value(checked ? 1 : 0)).current;

  // Parçacıklar için pozisyonları hesapla
  const particles = React.useMemo(() => {
    return [...Array(_particlesCount).keys()].map(i => {
      const _angle = (i * 2 * Math.PI) / _particlesCount;
      const _radius = 6 + size / 2;
      return {
        key: `particle-${i}`,
        x: _radius * Math.cos(_angle),
        y: _radius * Math.sin(_angle),
      };
    });
  }, [size]);

  // Parçacık animasyonları için referanslar
  const particleAnimations = React.useMemo(() => {
    return particles.map(() => ({
      translateX: new Animated.Value(0),
      translateY: new Animated.Value(0),
      scale: new Animated.Value(1),
      opacity: new Animated.Value(0),
    }));
  }, [particles]);

  // Animasyonları güncelle
  useEffect(() => {
    // Check işareti animasyonu
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: checked ? 1 : 0,
        useNativeDriver: true,
        friction: 8,
      }),
      Animated.timing(opacityAnim, {
        toValue: checked ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Metin rengi animasyonu
    Animated.timing(colorAnim, {
      toValue: checked ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();

    // Çizgi genişliği animasyonu
    Animated.timing(lineWidthAnim, {
      toValue: checked ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    // Metin pozisyonu animasyonu
    Animated.timing(translateXAnim, {
      toValue: checked ? 0 : size / 2,
      duration: 200,
      useNativeDriver: true,
    }).start();

    // Parçacık animasyonları
    if (checked) {
      particleAnimations.forEach((anim, index) => {
        const particle = particles[index];
        Animated.parallel([
          Animated.timing(anim.translateX, {
            toValue: particle.x,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(anim.translateY, {
            toValue: particle.y,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(anim.scale, {
            toValue: 1.2,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(anim.opacity, {
              toValue: 0.5,
              duration: 150,
              useNativeDriver: true,
            }),
            Animated.timing(anim.opacity, {
              toValue: 0,
              duration: 150,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      });
    } else {
      particleAnimations.forEach(anim => {
        anim.translateX.setValue(0);
        anim.translateY.setValue(0);
        anim.scale.setValue(1);
        anim.opacity.setValue(0);
      });
    }
  }, [
    checked,
    colorAnim,
    lineWidthAnim,
    opacityAnim,
    particleAnimations,
    particles,
    scaleAnim,
    size,
    translateXAnim,
  ]);

  // Metin rengi için interpolasyon
  const textColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [_activeColor, _inactiveColor],
  });

  // Çizgi genişliği için interpolasyon
  const lineWidth = lineWidthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [size / 2, width + _spacing],
  });

  return (
    <View style={{flexDirection: 'row'}}>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          marginRight: _spacing,
        }}>
        <Animated.View
          style={{
            transform: [{scale: scaleAnim}],
            opacity: opacityAnim,
          }}>
          <Image
            source={images.check}
            tintColor={store.theme.colors.text}
            style={{width: size - 7, height: size - 7}}
            resizeMode="contain"
          />
        </Animated.View>

        {width !== size &&
          particles.map((particle, index) => {
            const anim = particleAnimations[index];
            return (
              <Animated.View
                key={particle.key}
                style={{
                  width: _innerSize,
                  height: _innerSize,
                  borderRadius: _innerSize,
                  backgroundColor: store.theme.colors.text,
                  position: 'absolute',
                  transform: [
                    {translateX: anim.translateX},
                    {translateY: anim.translateY},
                    {scale: anim.scale},
                  ],
                  opacity: anim.opacity,
                }}
              />
            );
          })}
      </View>

      <Animated.View
        style={{
          justifyContent: 'center',
          transform: [{translateX: translateXAnim}],
        }}
        onLayout={ev => {
          const newWidth = ev.nativeEvent.layout.width;
          if (width !== newWidth) {
            setWidth(newWidth);
          }
        }}>
        <Animated.Text
          style={{
            fontSize: RFValue(16),
            fontFamily: FONTS.bold,
            lineHeight: size + 2,
            color: store.theme.colors.text,
          }}>
          {text}
        </Animated.Text>

        {width !== size && (
          <Animated.View
            style={{
              height: 3,
              backgroundColor: store.theme.colors.text,
              position: 'absolute',
              width: lineWidth,
              transform: [
                {
                  translateX: lineWidthAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-size - _spacing + size / 4, -_spacing / 2],
                  }),
                },
              ],
            }}
          />
        )}
      </Animated.View>
    </View>
  );
};

export default AnimatedCheckbox;
