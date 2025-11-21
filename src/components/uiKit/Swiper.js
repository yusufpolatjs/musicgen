import {observer} from 'mobx-react-lite';
import React, {useCallback, useRef, useEffect} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {COLORS, FONTS, images} from '../../constants';
import {RFValue, wp, hp} from '../../helpers/Responsive';
import store from '../../store/store';
import Swiper from 'react-native-swiper';
import Lang from '../../language';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const SwiperComponent = observer(({}) => {
  const swiperRef = useRef(null);
  const scrollViewRef = useRef(null);
  const activeIndexRef = useRef(0);
  const dotWidths = useRef([0, 0, 0, 0, 0].map(() => useSharedValue(wp(2))));
  const dotOpacities = useRef([0, 0, 0, 0, 0].map(() => useSharedValue(0.5)));
  const autoScrollInterval = useRef(null);

  const Card = React.memo(({item, index}) => {
    return (
      <View style={styles.card}>
        <Image
          source={
            images[
              `${store.appLang !== 'tr' ? 'en' : 'tr'}_${
                Platform.OS
              }_guide${index}`
            ]
          }
          style={{
            width: wp(90),
            height: hp(31.6),
          }}
          resizeMode="contain"
        />
        <Text
          style={{
            fontFamily: FONTS.medium,
            fontSize: RFValue(10),
            color: store.theme.colors.text,
            textAlign: 'center',
            maxWidth: wp(90),
            lineHeight: hp(2),
            marginTop: hp(1),
          }}>
          {Lang[`guide_page_swiper_description_${index + 1}`]}
        </Text>
      </View>
    );
  });

  const updateDotStyles = useCallback(index => {
    dotWidths.current.forEach((width, i) => {
      width.value = withSpring(i === index ? wp(4) : wp(2), {
        damping: 15,
        stiffness: 100,
      });
      dotOpacities.current[i].value = withTiming(i === index ? 1 : 0.5, {
        duration: 200,
      });
    });
  }, []);

  const renderDots = useCallback(() => {
    return (
      <View style={styles.dotsContainer}>
        {[0, 1, 2, 3, 4].map(index => {
          const animatedStyle = useAnimatedStyle(() => {
            return {
              width: dotWidths.current[index].value,
              opacity: dotOpacities.current[index].value,
            };
          });

          return (
            <TouchableOpacity
              key={index}
              onPress={() => {
                if (Platform.OS === 'android') {
                  scrollViewRef.current?.scrollTo({
                    x: index * wp(100),
                    animated: true,
                  });
                } else {
                  swiperRef.current?.scrollTo(index);
                }
                activeIndexRef.current = index;
                updateDotStyles(index);
              }}>
              <Animated.View
                style={[
                  styles.dot,
                  {
                    backgroundColor: store.theme.colors.text,
                  },
                  animatedStyle,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  }, [updateDotStyles]);

  const startAutoScroll = useCallback(() => {
    if (Platform.OS === 'android') {
      stopAutoScroll();
      autoScrollInterval.current = setInterval(() => {
        const nextIndex = (activeIndexRef.current + 1) % 5;
        scrollViewRef.current?.scrollTo({
          x: nextIndex * wp(100),
          animated: true,
        });
        activeIndexRef.current = nextIndex;
        updateDotStyles(nextIndex);
      }, 3000);
    }
  }, [updateDotStyles]);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollInterval.current) {
      clearInterval(autoScrollInterval.current);
      autoScrollInterval.current = null;
    }
  }, []);

  const handleScroll = useCallback(
    event => {
      const newIndex = Math.round(
        event.nativeEvent.contentOffset.x /
          event.nativeEvent.layoutMeasurement.width,
      );
      if (
        newIndex !== activeIndexRef.current &&
        newIndex >= 0 &&
        newIndex <= 4
      ) {
        activeIndexRef.current = newIndex;
        updateDotStyles(newIndex);
      }
    },
    [updateDotStyles],
  );

  const handleMomentumScrollEnd = useCallback(
    event => {
      const newIndex = Math.round(
        event.nativeEvent.contentOffset.x /
          event.nativeEvent.layoutMeasurement.width,
      );

      if (newIndex >= 0 && newIndex <= 4) {
        activeIndexRef.current = newIndex;
        updateDotStyles(newIndex);

        if (newIndex === 4) {
          setTimeout(() => {
            scrollViewRef.current?.scrollTo({x: 0, animated: true});
            activeIndexRef.current = 0;
            updateDotStyles(0);
          }, 1000);
        }
      } else {
        const validIndex = Math.max(0, Math.min(4, newIndex));
        scrollViewRef.current?.scrollTo({
          x: validIndex * wp(100),
          animated: true,
        });
        activeIndexRef.current = validIndex;
        updateDotStyles(validIndex);
      }

      setTimeout(() => {
        startAutoScroll();
      }, 1000);
    },
    [updateDotStyles, startAutoScroll],
  );

  const SwiperComponent = useCallback(() => {
    if (Platform.OS === 'android') {
      return (
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          scrollEventThrottle={16}
          onTouchStart={stopAutoScroll}
          onTouchEnd={() => {
            setTimeout(() => {
              startAutoScroll();
            }, 1000);
          }}
          decelerationRate="fast"
          snapToInterval={wp(100)}
          snapToAlignment="center"
          contentContainerStyle={{width: wp(500)}}>
          {[0, 1, 2, 3, 4].map((item, index) => (
            <View
              key={index.toString()}
              style={{width: wp(100), alignItems: 'center'}}>
              <Card item={item} index={index} />
            </View>
          ))}
        </ScrollView>
      );
    }

    return (
      <Swiper
        ref={swiperRef}
        autoplay={true}
        loop={true}
        showsButtons={false}
        showsPagination={false}
        onIndexChanged={index => {
          activeIndexRef.current = index;
          updateDotStyles(index);
        }}>
        {[0, 1, 2, 3, 4].map((item, index) => (
          <View key={index.toString()} style={{alignItems: 'center'}}>
            <Card item={item} index={index} />
          </View>
        ))}
      </Swiper>
    );
  }, [
    updateDotStyles,
    handleScroll,
    handleMomentumScrollEnd,
    startAutoScroll,
    stopAutoScroll,
  ]);

  useEffect(() => {
    updateDotStyles(0);
    if (Platform.OS === 'android') {
      startAutoScroll();
    }
    return () => {
      stopAutoScroll();
    };
  }, [updateDotStyles, startAutoScroll, stopAutoScroll]);

  return (
    <View style={styles.container}>
      <SwiperComponent />
      {renderDots()}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(100),
    height: hp(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: wp(90),
    height: hp(35),
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(1),
    gap: wp(2),
  },
  dot: {
    height: wp(2),
    borderRadius: wp(1),
  },
});

export default SwiperComponent;
