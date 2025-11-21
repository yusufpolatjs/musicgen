import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';
import {observer} from 'mobx-react-lite';

const StoryBeginning = observer(
  ({backgroundColor = '#F2AB30', scale, is_premium, slideIndex}) => {
    const [visibleCount, setVisibleCount] = useState(0);
    const [messages, setMessages] = useState([]);

    useEffect(() => {
      if (scale) setVisibleCount(messages.length);

      if (store.selectedSummaryData?.conversation_metrics_raw?.first_messages) {
        const firstMessages =
          store.selectedSummaryData.conversation_metrics_raw.first_messages
            .slice(0, 7)
            .map(msg => ({
              text: msg.content,
              from:
                msg.sender_id === store.selectedSummaryData.user_participant_id
                  ? 'me'
                  : 'other',
            }));
        setMessages(firstMessages);
      }
    }, []);

    return (
      <CustomLayout
        title={Lang.story_beginning_page_title}
        backgroundColor={backgroundColor}
        scale={scale}
        slideIndex={slideIndex}
        premium={is_premium}>
        <View style={[styles.container]}>
          <Animatable.View
            animation={scale ? null : 'fadeInDown'}
            duration={1500}
            style={styles.headerContainer}>
            <Text style={[styles.storyTitle, {color: store.theme.colors.text}]}>
              {Lang.story_beginning_page_title}
            </Text>
            <Text style={[styles.dateLabel, {color: store.theme.colors.text}]}>
              {Lang.story_beginning_page_description}{' '}
              {new Date(
                store.selectedSummaryData?.first_date,
              ).toLocaleDateString('tr-TR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </Text>
          </Animatable.View>

          <View style={styles.messagesContainer}>
            {messages?.map((msg, idx) => (
              <Animatable.View
                key={idx}
                animation={
                  !scale
                    ? msg.from === 'me'
                      ? 'fadeInRight'
                      : 'fadeInLeft'
                    : null
                }
                duration={500}
                style={[
                  styles.messageRow,
                  msg.from === 'me' ? styles.right : styles.left,
                ]}>
                <View
                  style={[
                    styles.bubble,
                    msg.from === 'me' ? styles.bubbleMe : styles.bubbleOther,
                  ]}>
                  <Text
                    style={[
                      styles.bubbleText,
                      {
                        color: msg.from === 'me' ? '#fff' : '#222',
                      },
                    ]}>
                    {msg.text}
                  </Text>
                  <Image
                    style={[
                      {
                        tintColor: msg.from === 'me' ? '#282828' : '#E7E7E7',
                        right: msg.from === 'me' ? wp(-1) : undefined,
                        left: msg.from === 'me' ? undefined : wp(-1),
                        transform: [{scaleX: msg.from === 'me' ? 1 : -1}],
                      },
                      styles.messagePart,
                    ]}
                    source={images.messagePart}
                    resizeMode="contain"
                  />
                </View>
              </Animatable.View>
            ))}
          </View>
          <Animatable.Image
            animation={'fadeIn'}
            source={images.layout2}
            resizeMode="cover"
            style={{
              width: wp(100),
              height: hp(25),
              position: 'absolute',
              bottom: 0,
            }}
          />
        </View>
      </CustomLayout>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: wp(100),
    height: hp(100),
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 20,
  },
  headerContainer: {
    width: '100%',
    marginBottom: hp(1),
  },
  storyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(22),
    color: '#fff',
    lineHeight: hp(4.2),
    marginBottom: hp(1),
    textAlign: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 12,
  },
  dateLabel: {
    color: '#FAFAFA',
    fontFamily: FONTS.medium,
    fontSize: RFValue(15),
    opacity: 0.7,
    textAlign: 'center',
  },
  dateValue: {
    color: '#fff',
    fontFamily: FONTS.bold,
    fontSize: RFValue(16),
  },
  dateIcon: {
    fontSize: RFValue(30),
    marginRight: 15,
  },
  dateRowIcon: {
    alignItems: 'flex-start',
  },
  messagesContainer: {
    width: '100%',
    flex: 1,
    justifyContent: 'flex-start',
    paddingBottom: 20,
  },
  messageRow: {
    marginVertical: hp(0.7),
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  left: {
    justifyContent: 'flex-start',
  },
  right: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  bubble: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: '80%',
  },
  bubbleMe: {
    backgroundColor: '#282828',
    alignSelf: 'flex-end',
  },
  bubbleOther: {
    backgroundColor: '#E7E7E7',
    alignSelf: 'flex-start',
  },
  bubbleText: {
    fontSize: RFValue(12),
    color: '#222',
    fontFamily: FONTS.regular,
  },
  footerContainer: {
    width: '100%',
    padding: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginTop: hp(2),
  },
  footerText: {
    color: '#fff',
    fontFamily: FONTS.medium,
    fontSize: RFValue(14),
    textAlign: 'center',
    lineHeight: RFValue(20),
  },
  messagePart: {
    width: wp(3),
    height: hp(3),
    position: 'absolute',
    bottom: hp(-0.5),
  },
});

export default StoryBeginning;
