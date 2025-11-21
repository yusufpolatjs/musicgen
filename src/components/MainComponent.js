import {
  FlatList,
  ListRenderItem,
  ViewStyle,
  useWindowDimensions,
  Text,
  View,
  StyleSheet,
  Pressable,
} from 'react-native';
import Animated, {
  AnimatedSensor,
  Extrapolation,
  SharedValue,
  ValueRotation,
  interpolate,
  measure,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import {hp, RFValue, wp} from '../helpers/Responsive';
import {FONTS, images} from '../constants';
import {Image} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import store from '../store/store';
import {observer} from 'mobx-react-lite';
import LinearGradient from 'react-native-linear-gradient';
import Lang from '../language';
import moment from 'moment';
import UTILITY from '../helpers/Utility';
import {useEffect, useState} from 'react';

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

/**
 * @typedef {Object} CarouselProps
 * @property {ListRenderItem} renderItem
 * @property {function(number): void} [onChange]
 * @property {ViewStyle} [style]
 * @property {number} [itemSize]
 * @property {ListRenderItem} [renderOverlayComponent]
 * @property {ViewStyle} [overlayComponentStyle]
 * @property {ViewStyle} [cellStyle]
 */

/**
 * @typedef {Object} AnimatedItemProps
 * @property {SharedValue<number>} scrollX
 * @property {number} index
 */

/**
 * @typedef {Object} AnimatedWrapperProps
 * @property {SharedValue<number>} scrollX
 * @property {number} index
 * @property {AnimatedSensor<ValueRotation>} sensor
 */

const MainComponent = observer(
  ({renderItem, cellStyle, itemSize = 0.6, ...rest}) => {
    const [data, setData] = useState(store.analysis_summaries);
    const {width} = useWindowDimensions();
    const listItemSize = itemSize * width;
    const listRef = useAnimatedRef();
    const scrollX = useSharedValue(0);
    const onScroll = useAnimatedScrollHandler(e => {
      scrollX.value = e.contentOffset.x / listItemSize;
    });
    const navigation = useNavigation();

    function AnimatedWrapper({scrollX, index, style, children}) {
      const stylez = useAnimatedStyle(() => {
        return {
          overflow: 'hidden',
          zIndex: Math.floor(
            interpolate(
              scrollX.value,
              [index - 1, index, index + 1],
              [0, 10000, 0],
              Extrapolation.CLAMP,
            ),
          ),
          transform: [
            {
              perspective: 1000,
            },
            {
              rotateZ: `${interpolate(
                scrollX.value,
                [index - 1, index, index + 1],
                [15, 0, -15],
                Extrapolation.CLAMP,
              )}deg`,
            },
            {
              scale: interpolate(
                scrollX.value,
                [index - 1, index, index + 1],
                [0.9, 1, 0.9],
                Extrapolation.CLAMP,
              ),
            },
          ],
        };
      });

      return (
        <Animated.View style={[style, stylez]}>
          <Text>{children}</Text>
        </Animated.View>
      );
    }

    useEffect(() => {
      if (store.analysis_summaries) {
        setData(store.analysis_summaries);
        setTimeout(() => {
          if (listRef.current) {
            listRef.current.scrollToOffset({
              offset: 0,
              animated: true,
            });
          }
        }, 100);
      }
    }, [store.analysis_summaries]);

    function DotPagination({scrollX, data, listItemSize}) {
      return (
        <View style={styles.paginationContainer}>
          {data?.map((_, index) => {
            return (
              <Animated.View
                key={index}
                style={[
                  styles.paginationDot,
                  {
                    backgroundColor: store.theme?.colors?.text,
                  },
                  useAnimatedStyle(() => {
                    const inputRange = [index - 1, index, index + 1];

                    const dotWidth = interpolate(
                      scrollX.value,
                      inputRange,
                      [8, 20, 8],
                      Extrapolation.CLAMP,
                    );

                    const opacity = interpolate(
                      scrollX.value,
                      inputRange,
                      [0.3, 1, 0.3],
                      Extrapolation.CLAMP,
                    );

                    return {
                      width: dotWidth,
                      opacity,
                    };
                  }),
                ]}
              />
            );
          })}
        </View>
      );
    }

    return (
      <View>
        <AnimatedFlatList
          ref={listRef}
          bounces={false}
          data={
            data?.length > 7
              ? [
                  ...data?.slice(0, 7),
                  {
                    type: 'more',
                  },
                ]
              : data
          }
          horizontal
          keyExtractor={(item, index) => index.toString()}
          onScroll={onScroll}
          scrollEventThrottle={1000 / 60}
          CellRendererComponent={({children, index, style, ...props}) => {
            return (
              <AnimatedWrapper
                key={'main-component-wrapper-' + index}
                style={[
                  style,
                  {width: listItemSize, height: listItemSize * 1.55},
                  cellStyle,
                ]}
                {...props}
                scrollX={scrollX}
                index={index}>
                {children}
              </AnimatedWrapper>
            );
          }}
          overlayComponentStyle={{
            paddingTop: hp(2),
          }}
          style={[rest.style, {flexGrow: 0}]}
          contentContainerStyle={[
            rest.contentContainerStyle,
            {paddingTop: hp(2), paddingHorizontal: (width - listItemSize) / 2},
          ]}
          snapToInterval={listItemSize}
          decelerationRate={'fast'}
          showsHorizontalScrollIndicator={false}
          renderItem={({item, index}) => {
            if (item?.type === 'more') {
              return (
                <Pressable
                  onPress={() => {
                    navigation.navigate('History');
                  }}
                  style={[
                    styles.moreContainer,
                    {backgroundColor: store.theme?.colors?.card},
                  ]}>
                  <Image
                    style={{
                      width: wp(8),
                      height: wp(8),
                      transform: [{rotate: '180deg'}],
                      tintColor: store.theme?.colors?.text,
                    }}
                    source={images.leftArrow}
                    resizeMode="contain"
                  />

                  <Text
                    style={[
                      styles.moreText,
                      {color: store.theme?.colors?.text},
                    ]}>
                    {Lang.main_seeAll}
                  </Text>
                </Pressable>
              );
            }

            return (
              <Pressable
                onPress={() => {
                  UTILITY.Vibrate('soft');
                  navigation.navigate('Detail', {id: item?.id});
                }}>
                <View style={styles.historyContainer}>
                  <LinearGradient
                    colors={
                      store.theme?.colors?.mainTypeColor?.[
                        item?.conversation_type
                      ]?.color || ['#2256D1', '#2256D1']
                    }
                    style={styles.historyGradient}>
                    <View style={styles.historyInnerContainer}>
                      <View style={{}}>
                        <View style={styles.historyIconContainer}>
                          <Text>
                            {
                              store.theme?.colors?.mainTypeColor?.[
                                item?.conversation_type
                              ]?.icon
                            }
                          </Text>
                        </View>

                        <Text
                          style={[
                            styles.historyTypeText,
                            {color: store.theme?.colors?.middleGray},
                          ]}>
                          {Lang[item?.conversation_type]}
                        </Text>

                        <Text
                          numberOfLines={2}
                          style={[
                            styles.historyNameText,
                            {color: store.theme?.colors?.text},
                          ]}>
                          {item?.participants?.[0]?.original_name} &{' '}
                          {item?.participants?.[1]?.original_name}
                        </Text>
                      </View>
                      <View
                        style={{
                          rowGap: hp(1),
                          alignItems: 'center',
                        }}>
                        <View
                          style={[
                            styles.historyMessageContainer,
                            {
                              borderColor: store.isDarkMode
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'rgba(8, 8, 8, 0.05)',
                              backgroundColor: store.isDarkMode
                                ? 'rgba(8, 8, 8, 0.01)'
                                : 'rgba(255, 255, 255, 0.15)',
                            },
                          ]}>
                          <View style={{}}>
                            <Text
                              style={[
                                styles.historyMessageText,
                                {color: store.theme?.colors?.middleGray},
                              ]}>
                              {Lang.total_message}
                            </Text>
                            <Text
                              style={[
                                styles.historyMessageCountText,
                                {color: store.theme?.colors?.text},
                              ]}>
                              {item?.item_count}
                            </Text>
                          </View>
                          <Image
                            style={{
                              width: wp(8),
                              height: wp(8),
                              tintColor: store.theme?.colors?.text,
                            }}
                            source={images.chat}
                            resizeMode="contain"
                          />
                        </View>
                        <View
                          style={[
                            styles.historyMessageContainer,
                            {
                              borderColor: store.isDarkMode
                                ? 'rgba(255, 255, 255, 0.1)'
                                : 'rgba(8, 8, 8, 0.05)',
                              backgroundColor: store.isDarkMode
                                ? 'rgba(8, 8, 8, 0.01)'
                                : 'rgba(255, 255, 255, 0.15)',
                            },
                          ]}>
                          <View style={{}}>
                            <Text
                              style={[
                                styles.historyMessageText,
                                {color: store.theme?.colors?.middleGray},
                              ]}>
                              {Lang.first_message}
                            </Text>
                            <Text
                              style={[
                                styles.historyMessageCountText,
                                {color: store.theme?.colors?.text},
                              ]}>
                              {moment(item?.first_date).format('DD.MM.YYYY')}
                            </Text>
                          </View>
                          <Image
                            style={{
                              width: wp(8),
                              height: wp(8),
                              tintColor: store.theme?.colors?.text,
                            }}
                            source={images.firstMessage}
                            resizeMode="contain"
                          />
                        </View>
                      </View>
                    </View>
                  </LinearGradient>
                </View>
              </Pressable>
            );
          }}
        />
        <DotPagination
          scrollX={scrollX}
          style={styles.paginationContainer}
          data={
            data?.length > 7 ? [...data?.slice(0, 7), {type: 'more'}] : data
          }
          listItemSize={listItemSize}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: wp(80),
    flexWrap: 'wrap',
    alignSelf: 'center',
    rowGap: wp(1),
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#141414',
    marginHorizontal: 4,
  },
  moreContainer: {
    width: wp(60),
    height: hp(37),
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0, 0, 0.05)',
  },
  moreText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
    color: '#141414',
    marginTop: wp(1),
  },
  historyContainer: {
    width: wp(60),
    height: hp(37),
    borderRadius: wp(5),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.07,
    shadowRadius: 3.84,
    elevation: 3,
  },
  historyGradient: {
    width: '100%',
    height: '100%',
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInnerContainer: {
    width: wp(60),
    height: hp(37),
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    justifyContent: 'space-between',
  },
  historyIconContainer: {
    width: wp(10),
    height: wp(10),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyTypeText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#484848',
    marginVertical: hp(1),
  },
  historyNameText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.semibold,
    color: '#141414',
  },
  historyMessageContainer: {
    width: wp(55),
    height: wp(18),
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: 'rgba(20, 20, 20, 0.07)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    alignSelf: 'center',
  },
  historyMessageText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.light,
    color: '#484848',
  },
  historyMessageCountText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.semibold,
    color: '#141414',
    marginTop: hp(0.5),
  },
});

export default MainComponent;
