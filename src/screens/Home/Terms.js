import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
//**************Responsive**************//
import { wp, hp, RFValue } from '../../helpers/Responsive';
const height = Dimensions.get('window').height;
//**************OwnLibrary**************//
import { animations, COLORS, FONTS, images } from '../../constants';
import LinearGradient from 'react-native-linear-gradient';
import appConfig from '../../config/appConfig';
import Lang from '../../language';
import store from '../../store/store';
import UTILITY from '../../helpers/Utility';

const Terms = ({
  props,
  navigation: { goBack, navigate, push, addListener, dispatch, replace },
  route: { params },
}) => {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: '#1A1B2E' },
      ]}>
      <StatusBar
        backgroundColor={'transparent'}
        translucent
        barStyle="light-content"
      />
      <View
        style={{
          marginVertical: hp(2),
          flexDirection: 'row',
          marginHorizontal: wp(5),
          justifyContent: 'space-between',
          alignItems: 'center',
          width: wp(90),
        }}>
        <View style={{ flex: 1 }}></View>

        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              fontFamily: FONTS.bold,
              fontSize: RFValue(14),
              color: '#FFFFFF',
              textAlign: 'center',
              marginHorizontal: wp(4),
            }}>
            {Lang.terms_of_use}
          </Text>
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <TouchableOpacity
            onPress={() => {
              UTILITY.Vibrate('soft');
              goBack();
            }}
            style={{
              width: wp(11),
              height: wp(11),
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(100),
              borderWidth: 1,
              borderColor: !store.isDarkMode ? 'transparent' : '#fff2',
              backgroundColor: !store.isDarkMode
                ? 'rgba(28, 28, 30, 0.05)'
                : '#fff1',
            }}>
            <Image
              resizeMode="contain"
              source={images.closeIcon}
              tintColor="#FFFFFF"
              style={{
                width: wp(3.5),
                height: wp(3.5),
              }}
            />
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp(15) }}
        style={{ width: wp(100) }}>
        <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            Effective Date: {appConfig.policyAndTermsDate}
            {`\n`}
            Last Updated: {appConfig.policyAndTermsDate} ‍{`\n`}
            Welcome to our App. By using this application, you agree to the
            following terms and conditions:
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            1. Use of the App
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            The App is intended to help users visualize and analyze their own
            WhatsApp chat backups.{`\n`}
            {`\n`}You agree not to upload or process chats that you are not
            legally authorized to use.{`\n`}
            {`\n`}You are solely responsible for the content you upload and
            analyze.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            2. License
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            We grant you a limited, non-exclusive, non-transferable license to
            use the App for personal, non-commercial purposes.{`\n`}
            {`\n`}You may not reverse-engineer, resell, or distribute the App or
            its components.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            3. Intellectual Property
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            All branding, UI design, and analytics templates are owned by the
            App creators.{`\n`}
            {`\n`}WhatsApp is a registered trademark of WhatsApp LLC. This App
            is not affiliated with or endorsed by WhatsApp LLC.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            4. User Conduct
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            Do not use the App for any unlawful purpose.{`\n`}
            {`\n`}Do not attempt to bypass security measures or modify the App's
            code.{`\n`}
            {`\n`}Any abuse or misuse may result in termination of access.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            5. Disclaimer
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            The App is provided "as-is" without warranties of any kind.{`\n`}
            {`\n`}We make no guarantees regarding the accuracy of statistics or
            insights generated.{`\n`}
            {`\n`}You use the App at your own risk.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            6. Limitation of Liability
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            We are not responsible for any data loss, device damage, or
            consequences resulting from the use of the App.{`\n`}
            {`\n`}In no case shall our liability exceed the amount you paid to
            use the App, if any.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            7. Termination
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            We may terminate your access to the App at any time if these Terms
            are violated.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            8. Governing Law
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            These terms are governed by and construed in accordance with the
            laws of United States.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            9. Contact
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            For questions about these terms:{`\n`}
            📧 {appConfig.contactMail}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#1A1B2E',
    paddingTop: Platform.OS === 'ios' ? hp(0) : hp(5),
  },
  ArrowStyle: {
    height: wp(12),
    width: wp(12),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(100),
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: '#fff1',
  },
  header: {
    fontSize: RFValue(24),
    color: 'white',
    fontFamily: FONTS.semibold,
    width: wp(60),
  },
  headers: {
    width: wp(90),
    color: 'white',
    fontFamily: FONTS.black,
    marginTop: hp(2),
    fontSize: RFValue(15),
  },
  maintxt: {
    width: wp(90),
    color: 'white',
    marginTop: hp(1),
    fontWeight: '500',
    fontSize: RFValue(12),
    opacity: 0.5,
  },
  closeButton: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Terms;
