import { observer } from 'mobx-react-lite';
import React, { useEffect, useCallback } from 'react';
import { StyleSheet, StatusBar, View, Text, ImageBackground, Platform } from 'react-native';
import { wp } from '../../helpers/Responsive';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import * as Animatable from 'react-native-animatable';
import { images } from '../../constants';
import store from '../../store/store';
import { OneSignalExternalId } from '../../helpers/NotificationUtils';

const Splash = observer(
  ({ navigation: { replace, navigate }, route: { params } }) => {
    const initilization = useCallback(async () => {
      try {
        await UTILITY.checkLanguage();
        await UTILITY.getDeviceId();
        await OneSignalExternalId();
        await HandleRequest.handleAppInit(navigate, replace);

        // Fetch Collections
        const device_id = await UTILITY.getDeviceId();
        const collectionsResponse = await HandleRequest.getCollections({
          device_id,
          platform: Platform.OS,
        });

        if (collectionsResponse?.data?.success) {
          store.update('collections', collectionsResponse.data.data.collections);
        }
      } catch (error) {
        console.log(error);
      }
    }, []);

    useEffect(() => {
      if (store.completePersistLoading) {
        initilization();
      }
    }, [store.completePersistLoading]);

    return (
      <ImageBackground
        source={
          store.theme?.colors?.background === '#080808'
            ? images.onboarding_dark_bg
            : images.onboarding_light_bg
        }
        style={[styles.container]}>
        <StatusBar backgroundColor={'transparent'} translucent />

        <Animatable.Image
          source={images.logo}
          style={{
            width: wp(35),
            height: wp(35),
          }}
          animation="bounceIn"
          duration={1000}
        />
      </ImageBackground>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  lottieStyle: {
    width: wp(60),
    height: wp(60),
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default Splash;
