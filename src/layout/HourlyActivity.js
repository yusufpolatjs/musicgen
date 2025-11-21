import React from 'react';
import {View, Text, StyleSheet, Image} from 'react-native';
import CustomLayout from './CustomLayout';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import * as Animatable from 'react-native-animatable';
import store from '../store/store';
import Lang from '../language';

const HourlyActivity = ({
  backgroundColor = '#4CAF50',
  scale,
  is_premium,
  slideIndex,
}) => {
  const conversationMetrics =
    store.selectedSummaryData?.conversation_metrics_raw || {};
  const hourlyCounts = conversationMetrics.hourly_counts || {};

  // En yüksek mesaj sayısını bul
  const maxMessages = Math.max(...Object.values(hourlyCounts), 0);

  // Saatleri sırala ve formatla
  const hours = Array.from({length: 24}, (_, i) => {
    const hour = i.toString();
    const count = hourlyCounts[hour] || 0;
    const percentage = maxMessages > 0 ? (count / maxMessages) * 100 : 0;
    return {
      hour: i,
      count,
      percentage,
      formattedHour: `${i.toString().padStart(2, '0')}:00`,
    };
  });

  // Saatleri iki kolona böl
  const leftColumn = hours.slice(0, 12);
  const rightColumn = hours.slice(12);

  const renderHourItem = ({hour, count, percentage, formattedHour}) => (
    <View key={hour} style={styles.hourContainer}>
      <View style={styles.hourHeader}>
        <Text style={[styles.hourText, {color: store.theme.colors.text}]}>
          {formattedHour}
        </Text>
        <Text style={[styles.countText, {color: store.theme.colors.text}]}>
          {count}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${is_premium ? 50 : percentage}%`,
              backgroundColor: store.theme.colors.text,
            },
          ]}
        />
      </View>
    </View>
  );

  return (
    <CustomLayout
      scale={scale}
      title={Lang.hourly_activity_page_title}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={[styles.container]}>
        <Animatable.View
          animation={scale ? null : 'fadeInUp'}
          duration={1000}
          style={styles.contentContainer}>
          <Text style={[styles.title, {color: store.theme.colors.text}]}>
            {Lang.hourly_activity_page_title}
          </Text>

          <View style={styles.columnsContainer}>
            <Animatable.View
              animation={scale ? null : 'fadeInRight'}
              duration={800}
              style={styles.column}>
              {leftColumn.map(renderHourItem)}
            </Animatable.View>
            <Animatable.View
              animation={scale ? null : 'fadeInRight'}
              duration={800}
              delay={200}
              style={styles.column}>
              {rightColumn.map(renderHourItem)}
            </Animatable.View>
          </View>
        </Animatable.View>
        <Animatable.Image
          animation={'fadeIn'}
          source={images.layout13}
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
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    padding: 10,
  },
  contentContainer: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(18),
    color: '#fff',
    textAlign: 'center',
    marginBottom: hp(1),
  },
  columnsContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: hp(2),
  },
  column: {
    width: '44%',
  },
  hourContainer: {
    marginBottom: hp(1),
  },
  hourHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(0.5),
  },
  hourText: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(12),
    color: '#fff',
  },
  countText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    color: 'rgba(255, 255, 255, 0.7)',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: store.theme.colors.opacity01,
    borderRadius: 3,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
  },
});

export default HourlyActivity;
