import React, {useRef, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import {hp, RFValue, wp} from '../helpers/Responsive';
import {FONTS} from '../constants';
import store from '../store/store';
import {observer} from 'mobx-react-lite';
import Lang from '../language';

const {width} = Dimensions.get('window');

const DATA = [
  {id: '1', title: Lang.AutoScrollingFlatList_01},
  {id: '2', title: Lang.AutoScrollingFlatList_02},
  {id: '3', title: Lang.AutoScrollingFlatList_03},
  {id: '4', title: Lang.AutoScrollingFlatList_04},
  {id: '5', title: Lang.AutoScrollingFlatList_05},
];

const LOOP_DATA = [...DATA, ...DATA, ...DATA, ...DATA, ...DATA];
const ITEM_WIDTH = width * 0.7;
const SPACING = 16;
const VISIBLE_ITEMS = Math.floor(width / (ITEM_WIDTH + SPACING));

const AutoScrollingFlatList = observer(() => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [containerColor, setContainerColor] = useState(
    store.theme?.colors?.backgroundGray,
  );

  useEffect(() => {
    setContainerColor(store.theme?.colors?.backgroundGray);
  }, [store.theme?.colors?.backgroundGray]);

  useEffect(() => {
    let isMounted = true;
    let animation;
    const durationPerPixel = 15;

    const startInfiniteScroll = () => {
      if (!isMounted) return;

      const maxOffset =
        (LOOP_DATA.length - VISIBLE_ITEMS) * (ITEM_WIDTH + SPACING);

      // İlk animasyon
      animation = Animated.timing(scrollX, {
        toValue: maxOffset,
        duration: maxOffset * durationPerPixel,
        useNativeDriver: true,
        easing: Easing.linear,
      });

      animation.start(({finished}) => {
        if (finished && isMounted) {
          // Yumuşak geçiş için interpolasyon
          scrollX.setValue(0);
          startInfiniteScroll();
        }
      });
    };

    startInfiniteScroll();

    return () => {
      isMounted = false;
      animation && animation.stop();
    };
  }, [scrollX]);

  useEffect(() => {
    const id = scrollX.addListener(({value}) => {
      flatListRef.current?.scrollToOffset({
        offset: value,
        animated: false,
      });
    });
    return () => scrollX.removeListener(id);
  }, [scrollX]);

  return (
    <View style={{marginVertical: hp(2)}}>
      <Animated.FlatList
        ref={flatListRef}
        data={LOOP_DATA}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id + Math.random()}
        style={{
          flexGrow: 0,
        }}
        contentContainerStyle={{
          columnGap: wp(2),
          paddingHorizontal: wp(5),
        }}
        renderItem={({item}) => (
          <View style={[styles.item, {backgroundColor: containerColor}]}>
            <Text style={[styles.text, {color: store.theme?.colors?.text}]}>
              {item.title}
            </Text>
          </View>
        )}
        scrollEnabled={false}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  item: {
    height: hp(5),
    paddingHorizontal: wp(4),
    borderRadius: wp(100),
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    color: '#141414',
    textAlign: 'center',
  },
});

export default AutoScrollingFlatList;
