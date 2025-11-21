import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  TouchableOpacity,
  Linking,
  Alert,
  Platform,
  BackHandler,
} from 'react-native';
import {observer} from 'mobx-react-lite';
import {FONTS, images} from '../../constants';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import * as DocumentPicker from 'expo-document-picker';
import HandleRequest from '../../services/requestHandlers';
import {Swiper} from '../../components';
import store from '../../store/store';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';

const Guide = observer(
  ({
    props,
    navigation: {replace, navigate, goBack, isFocused},
    route: {params},
  }) => {
    const pickDocument = async () => {
      try {
        const result = await DocumentPicker.getDocumentAsync({
          type: 'application/zip',
          copyToCacheDirectory: true,
        });

        if (result.canceled) {
          return;
        }

        const file = result.assets[0];

        // Dosya uzantısını kontrol et
        const fileName = file.name || file.uri.split('/').pop();
        const fileExtension = fileName.split('.').pop()?.toLowerCase();

        if (fileExtension !== 'zip') {
          Alert.alert(Lang.select_file_title, Lang.select_file_button, [
            {text: Lang.select_file_button_2, style: 'default'},
          ]);
          return;
        }

        store.update('newSummaryFilePath', file.uri);
        await UTILITY.sleep(250);
        store.update('ConversationModal', true);
      } catch (err) {
        console.error('Dosya seçme hatası:', err);
      }
    };

    const openWhatsApp = async () => {
      try {
        if (Platform.OS === 'ios') {
          const whatsappUrl = 'whatsapp://';
          const supported = await Linking.canOpenURL(whatsappUrl);

          if (supported) {
            await Linking.openURL(whatsappUrl);
          } else {
            Alert.alert(Lang.guide_wp_error, Lang.guide_wp_error_description, [
              {
                text: Lang.guide_wp_error_description_2,
                onPress: () => Linking.openURL('https://web.whatsapp.com'),
              },
              {
                text: Lang.guide_wp_error_description_3,
                style: 'cancel',
              },
            ]);
          }
        } else {
          const whatsappUrl = 'whatsapp://chat';
          await Linking.openURL(whatsappUrl);
        }
      } catch (error) {
        Alert.alert(
          Lang.guide_wp_error_description_4,
          Lang.guide_wp_error_description_5,
        );
      }
    };

    useEffect(() => {
      const backAction = () => {
        if (isFocused()) {
          return true;
        }
        return false;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );
      () => backHandler.remove();
    }, []);

    return (
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme.colors.background},
        ]}>
        <StatusBar backgroundColor={'transparent'} translucent />

        <Image
          resizeMode="cover"
          source={images.premiumBg}
          style={{width: wp(105), height: hp(29), position: 'absolute'}}
        />
        <View style={styles.header}>
          <TouchableOpacity
            style={{
              width: wp(11),
              height: wp(11),
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(100),
              backgroundColor: !store.isDarkMode
                ? 'rgba(255,255,255,0.6)'
                : 'rgba(0,0,0,0.3)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.3)',
              position: 'absolute',
              right: wp(4),
              top: hp(2),
              zIndex: 99999,
            }}
            onPress={() => {
              UTILITY.Vibrate('soft');
              goBack();
            }}>
            <Image
              tintColor={store.theme.colors.text}
              resizeMode="contain"
              source={images.closeIcon}
              style={styles.headerIcon}
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.txt, {color: store.theme.colors.text}]}>
          {Lang.guide_page_title}
        </Text>

        <TouchableOpacity
          onPress={() => {
            UTILITY.Vibrate('soft');
            if (!store.isPremium && store.analysis_summaries?.length > 0) {
              navigate('Premium');
            } else {
              openWhatsApp();
            }
          }}
          style={[
            styles.button,
            {
              backgroundColor: store.theme?.colors?.buttonBackground,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <Text
            style={[
              styles.buttonText,
              {color: store.theme?.colors?.backgroundGray},
            ]}>
            {Lang.guide_page_button}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (!store.isPremium && store.analysis_summaries?.length > 0) {
              navigate('Premium');
            } else {
              UTILITY.Vibrate('soft');
              pickDocument();
            }
          }}
          style={[
            styles.wtspButton,
            {backgroundColor: store.theme.colors.thirdButton},
          ]}>
          <Text
            style={[
              styles.wtspText,
              {color: store.theme.colors.thirdButtonText},
            ]}>
            {Lang.guide_page_button_2}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.textUpload, {color: store.theme.colors.text}]}>
          {Lang.guide_page_content}
        </Text>

        <View style={styles.swiper}>
          <Swiper />
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  txt: {
    fontSize: RFValue(18),
    fontFamily: FONTS.semibold,
    textAlign: 'center',
    maxWidth: wp(90),
    lineHeight: hp(3.5),
    marginTop: hp(14),
  },
  wtspButton: {
    width: wp(85),
    height: hp(7),
    borderRadius: wp(4),
    marginTop: hp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  wtspText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
  },
  textUpload: {
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
    marginTop: hp(2),
    maxWidth: wp(75),
    textAlign: 'center',
    lineHeight: hp(2.5),
  },
  swiper: {
    width: wp(100),
    height: hp(45),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  header: {
    width: wp(100),
    alignItems: 'flex-end',
    paddingHorizontal: wp(4.5),
    marginTop: hp(5),
  },
  headerIcon: {
    width: wp(3.5),
    height: hp(3.5),
  },
  fileName: {
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    marginTop: hp(2),
    textAlign: 'center',
    maxWidth: wp(90),
  },
  button: {
    width: wp(85),
    height: hp(7),
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(2),
  },
  buttonText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
  },
});

export default Guide;
