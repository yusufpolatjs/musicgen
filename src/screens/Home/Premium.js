import { observer } from 'mobx-react-lite';
import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Platform,
} from 'react-native';
import { images, FONTS, animations } from '../../constants';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';
import { height, hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import LinearGradient from 'react-native-linear-gradient';
import { CustomButton } from '../../components';
import Purchase from '../../helpers/Purchase';
import { toJS } from 'mobx';
import * as Animatable from 'react-native-animatable';

const Premium = observer(
  ({
    props,
    navigation: { replace, navigate, goBack, isFocused },
    route: { params },
  }) => {
    const [loading, setLoading] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState('weekly'); // 'weekly' or 'monthly'

    const makePurchase = async () => {
      try {
        setLoading(true);

        const pkg = selectedPackage === 'weekly'
          ? (store.isPremiumDiscount ? store.availablePackagesDiscount[0] : store.availablePackagesWeekly[0])
          : store.availablePackagesMonthly[0]; // Assuming monthly package exists in store

        // Fallback if specific package logic needs adjustment based on store structure
        const targetPackage = pkg || store.availablePackagesWeekly[0];

        const value = await Purchase.makePurchase(toJS(targetPackage));
        if (value) {
          setTimeout(() => {
            setLoading(false);
            navigate('Main');
          }, 500);
        }
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };

    const renderBenefitItem = (icon, title, description) => (
      <View style={styles.benefitItem}>
        <View style={styles.checkIconContainer}>
          <Image source={images.check} style={styles.checkIcon} resizeMode="contain" />
        </View>
        <View style={styles.benefitTextContainer}>
          <Text style={styles.benefitTitle}>{title}</Text>
          <Text style={styles.benefitDescription}>{description}</Text>
        </View>
      </View>
    );

    return (
      <View style={[styles.container, { backgroundColor: '#101010' }]}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <ScrollView contentContainerStyle={{ paddingBottom: hp(5) }} showsVerticalScrollIndicator={false}>
          {/* Header Images Section */}
          <View style={styles.headerImagesContainer}>
            <TouchableOpacity
              disabled={loading}
              onPress={() => {
                UTILITY.Vibrate('soft');
                if (store.premiumBackCount < 2) {
                  store.update('premiumBackCount', store.premiumBackCount + 1);
                }
                navigate('Main');
              }}
              style={styles.closeButton}>
              <Image
                tintColor={'#fff'}
                resizeMode="contain"
                source={images.closeIcon}
                style={styles.headerIcon}
              />
            </TouchableOpacity>

            {/* Wheel - Rotated 90deg */}
            <Image
              source={images.tambourine}
              style={[styles.headerImage, styles.wheelImage]}
              resizeMode="contain"
            />

            {/* Trumpet - Center */}
            <Image
              source={images.trumpet2}
              style={[styles.headerImage, styles.trumpetImage]}
              resizeMode="contain"
            />

            {/* Accordion - Right */}
            <Image
              source={images.accordion}
              style={[styles.headerImage, styles.accordionImage]}
              resizeMode="contain"
            />

            {/* Gradient Overlay for smooth transition if needed, or just background color */}
          </View>

          <Text style={styles.mainTitle}>{Lang.Premium_Title}</Text>

          {/* Benefits List */}
          <View style={styles.benefitsContainer}>
            {renderBenefitItem(null, Lang.Premium_Feature_Unlimited, Lang.Premium_Feature_Unlimited_Desc)}
            {renderBenefitItem(null, Lang.Premium_Feature_Library, Lang.Premium_Feature_Library_Desc)}
            {renderBenefitItem(null, Lang.Premium_Feature_Share, Lang.Premium_Feature_Share_Desc)}
          </View>

          {/* Subscription Options */}
          <View style={styles.subscriptionContainer}>
            <TouchableOpacity
              style={[styles.subscriptionOption, selectedPackage === 'weekly' && styles.selectedOption]}
              onPress={() => setSelectedPackage('weekly')}
            >
              <Text style={styles.optionTitle}>{Lang.Premium_Weekly}</Text>
              <Text style={styles.optionPrice}>
                {store.availablePackagesWeekly[0]?.product?.priceString || '149,99₺'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.subscriptionOption, selectedPackage === 'monthly' && styles.selectedOption]}
              onPress={() => setSelectedPackage('monthly')}
            >
              <Text style={styles.optionTitle}>{Lang.Premium_Monthly}</Text>
              <Text style={styles.optionPrice}>
                {/* Placeholder or fetch from store if available */}
                {'249,99₺'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.cancelText}>{Lang.Premium_Cancel_Anytime}</Text>

          <CustomButton
            loading={loading}
            disabled={loading}
            onPress={() => {
              UTILITY.Vibrate('soft');
              makePurchase();
            }}
            buttonStyle={styles.continueButton}
            textStyle={styles.continueButtonText}
            colors={['#FF9500', '#FF9500']} // Orange color
            text={Lang.Premium_Continue}
          />

          {/* Footer Links */}
          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={() => navigate('Terms')}>
              <Text style={styles.footerLinkText}>{Lang.Premium_Terms}</Text>
            </TouchableOpacity>
            <Text style={styles.footerDot}>•</Text>
            <TouchableOpacity onPress={() => navigate('Terms')}>
              {/* Assuming duplicate links in design for visual balance or maybe Privacy Policy */}
              <Text style={styles.footerLinkText}>{Lang.Premium_Terms}</Text>
            </TouchableOpacity>
            <Text style={styles.footerDot}>•</Text>
            <TouchableOpacity onPress={() => navigate('Terms')}>
              <Text style={styles.footerLinkText}>{Lang.Premium_Terms}</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010', // Dark background
  },
  headerImagesContainer: {
    height: hp(35),
    width: wp(100),
    position: 'relative',
    marginBottom: hp(2),
    backgroundColor: '#1a1a1a', // Slightly lighter dark for the top part if needed, or keep transparent
    overflow: 'hidden', // To clip images if they go out
  },
  closeButton: {
    position: 'absolute',
    top: hp(6),
    right: wp(5),
    zIndex: 100,
    padding: wp(2),
  },
  headerIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#fff',
  },
  wheelImage: {
    position: 'absolute',
    left: -wp(15),
    top: hp(10),
    width: wp(40),
    height: wp(40),

  },
  trumpetImage: {
    position: 'absolute',
    alignSelf: 'center',
    top: hp(5),
    width: wp(60),
    height: wp(60),
    zIndex: 10,
  },
  accordionImage: {
    position: 'absolute',
    right: -wp(10),
    top: hp(15),
    width: wp(35),
    height: wp(35),
    transform: [{ rotate: '-15deg' }],
  },
  mainTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(3),
  },
  benefitsContainer: {
    paddingHorizontal: wp(6),
    marginBottom: hp(3),
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2.5),
  },
  checkIconContainer: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: '#2C2C2E', // Dark circle background
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(4),
    borderWidth: 1,
    borderColor: '#FF9500', // Orange border
  },
  checkIcon: {
    width: wp(3),
    height: wp(3),
    tintColor: '#FF9500',
  },
  benefitTextContainer: {
    flex: 1,
  },
  benefitTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(0.5),
  },
  benefitDescription: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(11),
    color: '#8E8E93', // Gray text
  },
  subscriptionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: wp(6),
    marginBottom: hp(3),
  },
  subscriptionOption: {
    width: wp(42),
    paddingVertical: hp(2),
    paddingHorizontal: wp(4),
    borderRadius: wp(4),
    backgroundColor: '#1C1C1E',
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  selectedOption: {
    borderColor: '#FF9500', // Orange border for selected
    backgroundColor: '#1C1C1E', // Keep background dark or slightly lighter
  },
  optionTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(14),
    color: '#fff',
    marginBottom: hp(1),
  },
  optionPrice: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(13),
    color: '#8E8E93',
  },
  cancelText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(2),
  },
  continueButton: {
    width: wp(90),
    height: hp(7),
    borderRadius: wp(100),
    alignSelf: 'center',
    marginBottom: hp(3),
  },
  continueButtonText: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
    color: '#000', // Black text on orange button
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLinkText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    color: '#636366',
  },
  footerDot: {
    color: '#636366',
    marginHorizontal: wp(2),
    fontSize: RFValue(10),
  },
});

export default Premium;
