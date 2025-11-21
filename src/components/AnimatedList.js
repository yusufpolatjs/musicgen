// Inspiration: https://dribbble.com/shots/10629617-Simple-checklist-animation

import Icon from 'react-native-vector-icons/Feather';
import {MotiText, MotiView} from 'moti';
import {memo, useMemo, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

const _activeColor = '#4431E7';
const _inactiveColor = '#BBC0D5';
const _spacing = 20;
const _particlesCount = 8;

const CheckBox = memo(({checked, text, size}) => {
  const _innerSize = size * 0.2;
  const [width, setWidth] = useState(size);
  const particles = useMemo(() => {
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
  return (
    <MotiView style={{flexDirection: 'row'}}>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: size,
          marginRight: _spacing,
        }}>
        <MotiView
          animate={{
            scale: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{
            type: checked ? 'spring' : 'timing',
          }}>
          <Icon name="check" size={size} color={_activeColor} />
        </MotiView>
        {width !== size &&
          particles.map(item => {
            return (
              <MotiView
                key={item.key}
                animate={{
                  transform: [
                    {
                      translateX: checked ? item.x : 0,
                    },
                    {
                      translateY: checked ? item.y : 0,
                    },
                    {
                      scale: checked ? 1.2 : 1,
                    },
                  ],
                  opacity: checked ? [0.5, 0] : 0,
                }}
                transition={{
                  type: 'timing',
                  duration: 300,
                  delay: 100,
                }}
                style={{
                  width: _innerSize,
                  height: _innerSize,
                  borderRadius: _innerSize,
                  backgroundColor: _activeColor,
                  position: 'absolute',
                }}
              />
            );
          })}
      </View>
      <MotiView
        animate={{
          translateX: checked ? [size / 2, 0] : 0,
        }}
        transition={{
          type: 'timing',
          duration: 200,
          delay: 100,
        }}
        style={{justifyContent: 'center'}}
        onLayout={ev => {
          const newWidth = ev.nativeEvent.layout.width;
          if (width !== newWidth) {
            setWidth(newWidth);
          }
        }}>
        <MotiText
          animate={{
            color: checked ? _inactiveColor : _activeColor,
          }}
          style={{fontSize: size, fontWeight: 'bold', lineHeight: size + 2}}>
          {text}
        </MotiText>
        {width !== size && (
          <MotiView
            animate={{
              translateX: checked ? -_spacing / 2 : -size - _spacing + size / 4,
              width: checked ? width + _spacing : size / 2,
              backgroundColor: checked ? _inactiveColor : _activeColor,
            }}
            transition={{
              type: checked ? 'spring' : 'timing',
            }}
            style={{
              height: 3,
              backgroundColor: _activeColor,
              position: 'absolute',
            }}
          />
        )}
      </MotiView>
    </MotiView>
  );
});

export default CheckBox;
