import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Image, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { observer } from 'mobx-react-lite';
import * as Screens from '../screens';
import { images } from '../constants';
import { hp, wp } from '../helpers/Responsive';
import UTILITY from '../helpers/Utility';
import Lang from '../language';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = observer(({ navigation }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1B2E',
          borderTopWidth: 0.5,
          borderTopColor: '#555555',
          height: Platform.OS === 'ios' ? hp(10) : hp(10),
          paddingBottom: Platform.OS === 'ios' ? hp(4) : hp(2),
          paddingTop: hp(1),
          paddingHorizontal: wp(5),
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#F4C430',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}>
      <Tab.Screen
        name="MainTab"
        component={Screens.Main}
        options={{
          tabBarLabel: Lang.BottomTab_Explore,
          tabBarIcon: ({ focused }) => (
            <Image
              source={images.bottomBarLeft}
              style={[
                styles.tabIcon,
                { tintColor: focused ? '#F4C430' : '#8E8E93' },
              ]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Create"
        component={Screens.Create}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => (
            <View style={styles.createButtonContainer}>
              <Image source={images.bottomBarMid} style={styles.createButtonImage} />
            </View>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            UTILITY.Vibrate('soft');
          },
        }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={Screens.History}
        options={{
          tabBarLabel: Lang.BottomTab_Library,
          tabBarIcon: ({ focused }) => (
            <Image
              source={images.bottomBarRight}
              style={[
                styles.tabIcon,
                { tintColor: focused ? '#F4C430' : '#8E8E93' },
              ]}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
});

const styles = StyleSheet.create({
  tabIcon: {
    width: wp(6),
    height: wp(6),
    resizeMode: 'contain',
  },
  createButtonContainer: {
    marginTop: -hp(2),
  },
  createButtonImage: {
    width: wp(35),
    height: wp(35),
    resizeMode: 'contain',
  },
});

export default BottomTabNavigator;
