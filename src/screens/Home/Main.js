import React, { useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  BackHandler,
  Platform,
  ScrollView,
  FlatList,
} from 'react-native';
import { requestTrackingPermission } from 'react-native-tracking-transparency';
import { observer } from 'mobx-react-lite';
import store from '../../store/store';
import { FONTS, images, songs } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';
import LinearGradient from 'react-native-linear-gradient';
import {
  CheckNotification,
  OneSignalPrompt,
} from '../../helpers/NotificationUtils';
import { selectDemoData } from '../../ConservationData';

const Main = observer(
  ({
    props,
    navigation: { replace, navigate, isFocused, reset },
    route: { params },
  }) => {
    useEffect(() => {
      OneSignalPrompt();
      CheckNotification();

      // ATT iznini iste (sadece iOS'ta)
      if (Platform.OS === 'ios') {
        const requestTracking = async () => {
          try {
            const result = await requestTrackingPermission();
          } catch (error) {
            console.log('ATT Permission error:', error);
          }
        };

        setTimeout(() => {
          requestTracking();
        }, 1000);
      }
    }, []);

    useFocusEffect(
      useCallback(() => {
        const onBackPress = () => true;
        const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

        // rateForce true ve isRating false ise rate modal'ını aç

        if (store.rateForce && !store.isRating) {

          setTimeout(() => {
            store.update('RateModal', true);
          }, 500); // Sayfa yüklendikten 500ms sonra aç
        } else {
          // ('❌ Rate Modal açılmayacak');
        }

        return () => subscription?.remove();
      }, [])
    );





    const renderCollectionCard = (item) => (
      <TouchableOpacity
        key={item.id}
        style={styles.collectionCard}
        onPress={() => {
          UTILITY.Vibrate('soft');
          navigate('CollectionDetail', { collectionId: item.id, title: item.name });
        }}>
        {item.cover_image_url ? (
          <Image source={{ uri: item.cover_image_url }} style={styles.collectionImage} />
        ) : (
          <View style={[styles.collectionImage, { backgroundColor: '#2A2B3E', alignItems: 'center', justifyContent: 'center' }]}>
            <Image source={images.disk} style={{ width: wp(10), height: wp(10), tintColor: '#fff' }} resizeMode="contain" />
          </View>
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.collectionGradient}>
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{item.music_count} {Lang.Main_Song_Count}</Text>
          </View>
          <TouchableOpacity style={styles.playButton}>
            <Image
              source={images.play}
              style={styles.playIcon}
            />
          </TouchableOpacity>
        </LinearGradient>
        <Text style={styles.collectionTitle} numberOfLines={1}>{item.name}</Text>
      </TouchableOpacity>
    );

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>ChatMelody</Text>
            {!store.isPremium && (
              <TouchableOpacity
                onPress={() => {
                  UTILITY.Vibrate('soft');
                  navigate('Premium');
                }}
                style={styles.proButton}>
                <Image
                  source={images.premium}
                  style={styles.proIcon}
                />
                <Text style={styles.proText}>{Lang.Main_Pro_Text}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Hero Card */}
          <LinearGradient
            colors={['#7C3AED', '#EC4899', '#F97316']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}>
            <Text style={styles.heroTitle}>
              {Lang.Main_Hero_Title_1} <Text style={styles.heroBold}>{Lang.Main_Hero_Title_2}</Text>
            </Text>
            <Text style={styles.heroSubtitle}>
              {Lang.Main_Hero_Subtitle_1} <Text style={styles.heroBold}>{Lang.Main_Hero_Subtitle_2}</Text> {Lang.Main_Hero_Subtitle_3}
            </Text>
            <TouchableOpacity
              onPress={() => {
                UTILITY.Vibrate('soft');
                navigate('Create');
              }}
              style={styles.createButton}>
              <Image
                source={images.plus}
                style={styles.createIcon}
              />
              <Text style={styles.createButtonText}>{Lang.Main_Create_Song}</Text>
            </TouchableOpacity>
          </LinearGradient>

          {/* Koleksiyonlarım */}
          <View style={styles.section}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: wp(5) }}>
              <Text style={styles.sectionTitle}>{Lang.Main_My_Collections}</Text>
              {store.collections && store.collections.length > 0 && (
                <TouchableOpacity onPress={() => navigate('AllCollections')}>
                  <Text style={{ color: '#F4C430', fontFamily: FONTS.bold, fontSize: RFValue(12) }}>{Lang.Main_See_All}</Text>
                </TouchableOpacity>
              )}
            </View>

            {store.collections && store.collections.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}>
                {store.collections.slice(0, 3).map(item => renderCollectionCard(item))}
              </ScrollView>
            ) : (
              <View style={{ paddingHorizontal: wp(5), alignItems: 'center', paddingVertical: hp(2) }}>
                <Text style={{ color: '#9CA3AF', fontFamily: FONTS.regular, fontSize: RFValue(12), marginBottom: hp(2) }}>{Lang.Main_No_Collection}</Text>
                <TouchableOpacity
                  style={{
                    backgroundColor: 'rgba(244, 196, 48, 0.1)',
                    paddingVertical: hp(1),
                    paddingHorizontal: wp(4),
                    borderRadius: wp(2),
                    borderWidth: 1,
                    borderColor: 'rgba(244, 196, 48, 0.3)',
                  }}
                  onPress={() => store.update('CreateCollectionModal', true)}>
                  <Text style={{ color: '#F4C430', fontFamily: FONTS.bold, fontSize: RFValue(12) }}>{Lang.Main_New_Collection}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Curated Melodies */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{Lang.Main_Curated_Melodies}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScroll}>
              {[
                { id: 1, name: 'Pop', displayName: Lang.Genre_Pop, image: images.pops, color: '#8B5CF6' },
                { id: 2, name: 'Classical', displayName: Lang.Genre_Classical, image: images.classicals, color: '#D97706' },
                { id: 3, name: 'R&B', displayName: Lang.Genre_RnB, image: images.randb, color: '#EC4899' },
                { id: 4, name: 'Country', displayName: Lang.Genre_Country, image: images.country, color: '#F59E0B' },
                { id: 5, name: 'Reggae', displayName: Lang.Genre_Reggae, image: images.reggea, color: '#10B981' },
                { id: 6, name: 'Metal', displayName: Lang.Genre_Metal, image: images.metals, color: '#4B5563' },
                { id: 7, name: 'Blues', displayName: Lang.Genre_Blues, image: images.blues, color: '#3B82F6' },
                { id: 8, name: 'Electronic', displayName: Lang.Genre_Electronic, image: images.electronic, color: '#06B6D4' },
                { id: 9, name: 'Folk', displayName: Lang.Genre_Folk, image: images.folks, color: '#84CC16' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.melodyCard}
                  onPress={() => {
                    UTILITY.Vibrate('soft');
                    navigate('Main', { screen: 'Create', params: { genre: item.name } });
                  }}>
                  <Image source={item.image} style={styles.melodyImage} resizeMode="cover" />
                  <View style={styles.melodyBadgeContainer}>
                    <View style={[styles.melodyBadge, { backgroundColor: item.color }]}>
                      <Text style={styles.melodyBadgeText}>{item.displayName}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
  },
  scrollContent: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(8),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    marginBottom: hp(3),

  },
  logo: {
    fontSize: RFValue(20),
    fontFamily: FONTS.bold,
    color: '#F4C430',
  },
  proButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1),
    borderRadius: wp(6),
    borderWidth: 1,
    borderColor: 'rgba(244, 196, 48, 0.3)',
  },
  proIcon: {
    width: wp(5),
    height: wp(5),
    marginRight: wp(1.5),
  },
  proText: {
    color: '#F4C430',
    fontSize: RFValue(12),
    fontFamily: FONTS.bold,
  },
  heroCard: {

    borderRadius: wp(4),
    paddingVertical: hp(2.5),
    paddingHorizontal: wp(5),
    marginBottom: hp(2.5),
    height: hp(28),
    width: wp(100),
    display: 'flex',
    alignItems: 'flex-start',


  },
  heroTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.regular,
    color: '#FFFFFF',
    marginBottom: hp(0.5),
    lineHeight: RFValue(22),
    paddingRight: wp(8),
  },
  heroSubtitle: {
    fontSize: RFValue(14),
    fontFamily: FONTS.regular,
    color: '#FFFFFF',
    marginBottom: hp(2),
    lineHeight: RFValue(20),
    paddingHorizontal: wp(1),
  },
  heroBold: {
    fontFamily: FONTS.bold,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(212, 175, 55, 0.9)',
    paddingVertical: hp(1.3),
    paddingHorizontal: wp(5),
    borderRadius: wp(3),
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  createIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#FFFFFF',
    marginRight: wp(2),
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
  },
  section: {
    marginBottom: hp(2.5),
  },
  sectionTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(1.5),
    paddingHorizontal: wp(5),
  },
  horizontalScroll: {
    paddingHorizontal: wp(5),
    gap: wp(4),
  },
  collectionCard: {
    width: wp(35),
    marginRight: wp(2),
  },
  collectionImage: {
    width: wp(35),
    height: hp(16),
    borderRadius: wp(4),
  },
  collectionGradient: {
    position: 'absolute',
    width: wp(35),
    height: hp(16),
    borderRadius: wp(4),
    justifyContent: 'space-between',

  },
  durationBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.5),
    borderRadius: wp(2),
    alignSelf: 'flex-start',
    marginTop: wp(1),
    marginLeft: wp(1),
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: RFValue(10),
    fontFamily: FONTS.medium,
  },
  playButton: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginBottom: wp(1),
    marginRight: wp(1),
  },
  playIcon: {
    width: wp(5),
    height: wp(5),
    tintColor: '#1A1B2E',
  },
  collectionTitle: {
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
    marginTop: hp(1),
  },
  melodyCard: {
    width: wp(42),
    height: hp(17),
    borderRadius: wp(4),
    marginRight: wp(2),
    overflow: 'hidden',
  },
  melodyImage: {
    width: '100%',
    height: '100%',
  },
  melodyBadgeContainer: {
    position: 'absolute',
    bottom: wp(3),
    width: '100%',
    alignItems: 'center',
  },
  melodyBadge: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(0.5),
    borderRadius: wp(2),
  },
  melodyBadgeText: {
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.bold,
  },
});

export default Main;
