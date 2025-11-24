import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import * as Screens from '../screens';
import { observer } from 'mobx-react-lite';
import { NavigationContainer } from '@react-navigation/native';
import store from '../store/store';
import * as Modals from '../components';
import { Platform, View, Text } from 'react-native';
import { wp } from '../helpers/Responsive';
import FlashMessage from '../components/FlashMessage/FlashMessage';
import BottomTabNavigator from './BottomTabNavigator';

const AppStack = createNativeStackNavigator();

const SCREENS = [
  { name: 'Splash', component: Screens.Splash },
  {
    name: 'PrivacyPolicy',
    component: Screens.PrivacyPolicy,
    presentation: 'modal',
  },
  { name: 'Terms', component: Screens.Terms, presentation: 'modal' },
  { name: 'Premium', component: Screens.Premium },
  { name: 'Settings', component: Screens.Settings },
  { name: 'Main', component: BottomTabNavigator },
  { name: 'Preview', component: Screens.Preview },
  { name: 'Guide', component: Screens.Guide },
  { name: 'Analyze', component: Screens.Analyze },
  { name: 'Detail', component: Screens.Detail },
  { name: 'Onboarding', component: Screens.Onboarding },
  { name: 'Player', component: Screens.Player },
  { name: 'MusicStyleSelection', component: Screens.MusicStyleSelection },
  { name: 'MusicGenerating', component: Screens.MusicGenerating },
  { name: 'MusicAnalyzing', component: Screens.MusicAnalyzing },
  { name: 'HistoryDetail', component: Screens.HistoryDetail },
  { name: 'CollectionDetail', component: Screens.CollectionDetail },
  { name: 'AllCollections', component: Screens.AllCollections },
];

const openModal = name => store[name] === true;

const StackNavigation = observer(() => {
  return (
    <NavigationContainer>
      <AppStack.Navigator
        initialRouteName={'Splash'}
        screenOptions={{
          gestureEnabled: false,
          gestureDirection: 'vertical',
          headerShown: false,
          animation: 'fade',
        }}>
        {SCREENS.map((screen, index) => (
          <AppStack.Screen
            key={`screen-${screen.name}`}
            options={{
              animation: screen.presentation
                ? Platform.OS === 'ios'
                  ? 'slide_from_bottom'
                  : 'slide_from_bottom'
                : 'fade',
              presentation: screen.presentation
                ? Platform.OS === 'ios'
                  ? 'modal'
                  : 'containedTransparentModal'
                : 'card',
              /* gestureEnabled:
                screen.presentation &&
                !store.EndSessionModal &&
                !store.TimerModal &&
                !store.DiaryModal
                  ? true
                  : false, */
              gestureDirection: 'vertical',
              headerShown: false,
            }}
            name={screen.name}
            component={screen.component}
          />
        ))}
      </AppStack.Navigator>
      {openModal('RateModal') && <Modals.RateModal />}
      {openModal('PremiumModal') && <Modals.PremiumModal />}
      {openModal('ConversationModal') && <Modals.ConversationModal />}
      {openModal('EditSummary') && <Modals.EditSummary />}
      {openModal('SelectParticiapant') && <Modals.SelectParticiapant />}
      {openModal('LanguageModal') && <Modals.LanguageModal />}
      {openModal('RestoreModal') && <Modals.RestoreModal />}
      {openModal('CreateMusic') && <Modals.CreateMusic />}
      {openModal('CustomModal') && <Modals.CustomModal />}
      {openModal('CreateCollectionModal') && <Modals.CreateCollectionModal />}
      {openModal('AddMusicToCollectionModal') && <Modals.AddMusicToCollectionModal />}
      {openModal('PremiumRequiredModal') && <Modals.PremiumRequiredModal />}
      {openModal('LimitExpiredModal') && <Modals.LimitExpiredModal />}
      <FlashMessage
        style={{
          marginHorizontal: '5%',
          paddingTop: Platform.OS === 'ios' ? -20 : 16,
          top: /* Platform.OS === 'ios' ? 50 : */ 50,
          borderRadius: wp(100),
          borderWidth: 1,
          borderColor: store.isDarkMode
            ? store.theme.colors.border
            : 'rgba(255, 255, 255, 0.1)',
        }}
        position="top"
      />
    </NavigationContainer>
  );
});

export default StackNavigation;
