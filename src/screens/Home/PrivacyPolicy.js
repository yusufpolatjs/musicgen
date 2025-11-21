import React from 'react';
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
//**************Responsive**************//
import { wp, hp, RFValue } from '../../helpers/Responsive';
import { COLORS, FONTS, images } from '../../constants';
import appConfig from '../../config/appConfig';
import LinearGradient from 'react-native-linear-gradient';
import store from '../../store/store';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';

const PrivacyPolicy = ({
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
      <StatusBar backgroundColor={'transparent'} translucent />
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
            {Lang.privacy_policy}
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
          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            1. Introduction
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            Effective Date: {appConfig.policyAndTermsDate}
            {`\n`}
            Last Updated: {appConfig.policyAndTermsDate} ‍{`\n`}
            Thank you for choosing to use our application {appConfig.appName}.
            Your privacy is critically important to us. This Privacy Policy
            explains how we collect, use, and protect your personal data when
            you use our App, which analyzes your WhatsApp chat backups to
            generate visual insights.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            1. Information We Collect
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            We only process the data you explicitly choose to share with the
            App. Specifically, we may collect:{`\n`}
            {`\n`}Chat backup files (e.g., exported WhatsApp .txt or .json
            files): Only used locally on your device to generate visual and
            statistical insights.{`\n`}
            {`\n`}Metadata such as number of messages, most used words, and
            message timestamps.{`\n`}
            {`\n`}Usage data (e.g., screens visited or interactions) — anonymous
            and only if app analytics is enabled.{`\n`}
            {`\n`}We do not collect:{`\n`}
            {`\n`}Your phone number{`\n`}
            {`\n`}Your contact list{`\n`}
            {`\n`}Message content beyond statistical and visual summaries{`\n`}
            {`\n`}Any personally identifiable data without consent
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            2. How Your Data Is Used
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            The App processes your WhatsApp data to provide:{`\n`}
            {`\n`}Relationship-based insights (first message, total messages,
            longest message, emoji usage, etc.){`\n`}
            {`\n`}Keyword and usage frequency visualizations{`\n`}
            {`\n`}In-app onboarding and analytics display{`\n`}
            {`\n`}All analysis is performed locally on your device. We do not
            transmit your chat data to our servers.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            3. Data Storage & Security
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            Chat exports are not uploaded or shared outside the device.{`\n`}
            {`\n`}No third-party access to your personal data.{`\n`}
            {`\n`}Optional anonymous analytics (if enabled) may help us improve
            user experience.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            4. Third-Party Services
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            Currently, we do not integrate any third-party SDKs that access your
            chat data. Future features may include optional cloud backups — user
            consent will be explicitly required in such cases.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            5. Your Rights
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            You may delete any chat files at any time.{`\n`}
            {`\n`}Uninstalling the App permanently removes all stored local
            data.{`\n`}
            {`\n`}No external backup of your data is performed by us.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            6. Children's Privacy
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            This App is not intended for users under the age of 13. If you are a
            parent or guardian and believe your child has provided personal
            data, please contact us.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            7. Changes to This Policy
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            We may update this policy from time to time. Continued use of the
            App after changes indicates your acceptance.
          </Text>

          <Text style={[styles.headers, { color: "#FFFFFF" }]}>
            8. Contact Us
          </Text>

          <Text style={[styles.maintxt, { color: "#FFFFFF" }]}>
            If you have questions, please contact:{`\n`}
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

export default PrivacyPolicy;
