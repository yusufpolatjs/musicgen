import { observer } from 'mobx-react-lite';
import React, { useEffect, useCallback } from 'react';
import { StyleSheet, StatusBar, View, Text, Platform } from 'react-native';
import { wp, hp } from '../../helpers/Responsive';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import * as Animatable from 'react-native-animatable';
import { images } from '../../constants';
import store from '../../store/store';
import { OneSignalExternalId } from '../../helpers/NotificationUtils';
import LinearGradient from 'react-native-linear-gradient';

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
      <LinearGradient
        colors={['#1A1B2E', '#2A2B3E']}
        style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <Animatable.View
          style={styles.logoContainer}
          animation="bounceIn"
          duration={1000}>
          <Animatable.Image
            source={images.logo}
            style={styles.logo}
            resizeMode="cover"
          />
        </Animatable.View>

        {/* Optional: Add app name or tagline */}
        <Animatable.View
          animation="fadeInUp"
          delay={500}
          duration={800}
          style={styles.textContainer}>
          {/* You can add app name here if needed */}
        </Animatable.View>
      </LinearGradient>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logoContainer: {
    width: wp(35),
    height: wp(35),
    borderRadius: wp(17.5), // 50% border radius for circular shape
    overflow: 'hidden',
    backgroundColor: 'rgba(244, 196, 48, 0.1)',
    borderWidth: 3,
    borderColor: '#F4C430',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    marginTop: hp(3),
    alignItems: 'center',
  },
});

export default Splash;


