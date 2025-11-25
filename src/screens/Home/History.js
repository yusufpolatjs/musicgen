import { observer } from 'mobx-react-lite';
import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { images, FONTS, animations } from '../../constants';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import LinearGradient from 'react-native-linear-gradient';
import moment from 'moment';
import ENDPOINTS from '../../services/appEndpoints';
import appConfig from '../../config/appConfig';
import HandleRequest from '../../services/requestHandlers';

const History = observer(
  ({
    props,
    navigation: { goBack, navigate, push, addListener, dispatch, isFocused },
    route: { params },
  }) => {
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [selectedTab, setSelectedTab] = useState('all'); // 'all' veya 'favorites'

    useEffect(() => {
      if (isFocused()) {
        // Store'da veri varsa loading gösterme
        if (store.musicHistory?.musics?.length > 0) {
          setLoading(false);
        } else {
          setLoading(true);
        }

        // Her zaman fresh data çek
        fetchMusicHistory();
        fetchMusicFavorites();
      }
    }, [isFocused()]);

    const fetchMusicHistory = async () => {
      try {
        const device_id = await appConfig.uniqueDeviceID;
        const platform = Platform.OS;

        // Tüm müzikleri getir
        const response = await ENDPOINTS.musicHistory(
          { device_id, platform },
          { page: 1, limit: 100, sort: 'created_at_desc', source_type: 'all' }
        );

        if (response?.status === 200 && response?.data?.success) {
          const musics = response?.data?.data?.musics || [];
          const pagination = response?.data?.data?.pagination || {};

          // Kategorilere ayır
          const favorites = musics.filter(music => music.is_favorite);
          const recent = musics.slice(0, 10);
          const whatsapp = musics.filter(music => music.source_type === 'whatsapp_chat');

          // Store'a kaydet
          store.update('musicHistory', {
            musics,
            favorites,
            recent,
            whatsapp,
            pagination,
            lastFetchTime: new Date().toISOString(),
          });
        } else {
          console.error('Music history fetch failed:', response);
        }
      } catch (error) {
        console.error('Music history error:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchMusicFavorites = async () => {
      try {
        const device_id = await appConfig.uniqueDeviceID;
        const platform = Platform.OS;

        const response = await ENDPOINTS.musicFavorites(
          { device_id, platform },
          { page: 1, limit: 100 }
        );

        if (response?.status === 200 && response?.data?.success) {
          const favorites = response?.data?.data?.musics || [];
          const pagination = response?.data?.data?.pagination || {};

          store.update('musicFavorites', {
            favorites,
            pagination,
            lastFetchTime: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error('Music favorites fetch hatası:', error);
      }
    };

    const formatDuration = (seconds) => {
      if (!seconds) return '0:00';
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const handleMusicPress = (music) => {
      UTILITY.Vibrate('soft');

      // Player sayfasına music_id ile navigate
      navigate('Player', {
        music_id: music.id,
      });
    };

    const renderSongCard = (item) => (
      <TouchableOpacity
        key={item.id}
        style={styles.songCard}
        onPress={() => handleMusicPress(item)}>
        {item.cover_image_url ? (
          <Image source={{ uri: item.cover_image_url }} style={styles.songImage} />
        ) : (
          <View style={[styles.songImage, { backgroundColor: '#2A2B3E' }]} />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.songGradient}>
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
          </View>
          <TouchableOpacity style={styles.playButton} onPress={() => handleMusicPress(item)}>
            <Image
              source={images.play}
              style={styles.playIcon}
            />
          </TouchableOpacity>
        </LinearGradient>
        <Text style={styles.songTitle} numberOfLines={1}>{item.title || Lang.History_Music_Default}</Text>
      </TouchableOpacity>
    );

    const filterData = (data) => {
      if (!searchText) return data;
      return data?.filter(item =>
        item.title?.toLowerCase().includes(searchText.toLowerCase())
      );
    };

    const renderHorizontalSection = (title, data) => {
      if (!data || data.length === 0) return null;

      return (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <TouchableOpacity
              onPress={() => {
                UTILITY.Vibrate('soft');
                navigate('HistoryDetail', { title, data });
              }}>
              <Text style={styles.seeAllText}>{Lang.History_See_All}</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            data={data}
            renderItem={({ item }) => renderSongCard(item)}
            keyExtractor={item => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        </View>
      );
    };

    const renderEmptyState = () => (
      <View style={styles.emptyStateContainer}>
        <View style={styles.emptyIconContainer}>
          <View style={styles.emptyIconCircle}>
            <Image
              source={images.disk}
              style={styles.emptyIcon}
              resizeMode="contain"
            />
          </View>
        </View>
        <Text style={styles.emptyStateText}>{Lang.History_Empty_Title}</Text>
        <Text style={styles.emptyStateSubtext}>
          {Lang.History_Empty_Subtitle}
        </Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => {
            UTILITY.Vibrate('soft');
            navigate('Main', { screen: 'Create' });
          }}>
          <Text style={styles.createButtonText}>{Lang.History_Create_Button}</Text>
        </TouchableOpacity>
      </View>
    );
    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>{Lang.History_Header_Title}</Text>
          <View style={styles.headerRight}>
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
            <TouchableOpacity
              onPress={() => {
                UTILITY.Vibrate('soft');
                navigate('Settings');
              }}
              style={styles.settingsButton}>
              <Image
                source={images.settings}
                style={styles.settingsIcon}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Image source={images.magnifier} style={styles.searchIcon} resizeMode="contain" />
          <TextInput
            style={styles.searchInput}
            placeholder={Lang.History_Search_Placeholder}
            placeholderTextColor="#9CA3AF"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#F4C430" />
            <Text style={styles.loadingText}>{Lang.History_Loading}</Text>
          </View>
        ) : !store.musicHistory?.musics || store.musicHistory.musics.length === 0 ? (
          renderEmptyState()
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>

            {renderHorizontalSection(Lang.History_Favorites, filterData(store.musicHistory?.favorites))}

            {renderHorizontalSection(Lang.History_WhatsApp, filterData(store.musicHistory?.whatsapp))}

            {renderHorizontalSection(Lang.History_All_Music, filterData(store.musicHistory?.musics))}

            <View style={{ height: hp(12) }} />
          </ScrollView>
        )}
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : hp(6),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    marginBottom: hp(3),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(8),
  },
  logo: {
    fontSize: RFValue(20),
    fontFamily: FONTS.bold,
    color: '#F4C430',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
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
  settingsButton: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIcon: {
    width: wp(5),
    height: wp(5),
    tintColor: '#FFFFFF',
  },
  section: {
    marginBottom: hp(3),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    marginBottom: hp(1.5),
  },
  sectionTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
  },
  seeAllText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
    color: '#F4C430',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginHorizontal: wp(5),

    paddingHorizontal: wp(4),
    height: hp(6),
    borderRadius: wp(3),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  searchIcon: {
    width: wp(5),
    height: wp(5),
    tintColor: '#9CA3AF',
    marginRight: wp(3),
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontFamily: FONTS.regular,
    fontSize: RFValue(14),
    height: '100%',
  },
  horizontalList: {
    paddingHorizontal: wp(5),
  },
  songCard: {
    width: wp(35),
    marginRight: wp(3),
  },
  songImage: {
    width: wp(35),
    height: hp(16),
    borderRadius: wp(4),
  },
  songGradient: {
    position: 'absolute',
    width: wp(35),
    height: hp(16),
    borderRadius: wp(4),
    justifyContent: 'space-between',

  },
  durationBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.4),
    borderRadius: wp(2),
    alignSelf: 'flex-start',
    marginTop: hp(1),
    marginLeft: wp(1),
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: RFValue(9),
    fontFamily: FONTS.medium,
  },
  playButton: {
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginBottom: hp(1),
    marginRight: wp(1),
  },
  playIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#1A1B2E',
  },
  songTitle: {
    color: '#FFFFFF',
    fontSize: RFValue(11),
    fontFamily: FONTS.semibold,
    marginTop: hp(0.8),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
    marginTop: hp(2),
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(10),
  },
  emptyIconContainer: {
    marginBottom: hp(4),
  },
  emptyIconCircle: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(20),
    backgroundColor: 'rgba(244, 196, 48, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(244, 196, 48, 0.3)',
  },
  emptyIcon: {
    width: wp(10),
    height: wp(10),
    tintColor: '#F4C430',
  },
  emptyStateText: {
    color: '#FFFFFF',
    fontSize: RFValue(18),
    fontFamily: FONTS.bold,
    textAlign: 'center',
    marginBottom: hp(1.5),
  },
  emptyStateSubtext: {
    color: '#9CA3AF',
    fontSize: RFValue(13),
    fontFamily: FONTS.regular,
    textAlign: 'center',
    lineHeight: hp(2.5),
    marginBottom: hp(4),
  },
  createButton: {
    backgroundColor: '#F4C430',
    paddingVertical: hp(1.8),
    paddingHorizontal: wp(10),
    borderRadius: wp(8),
    shadowColor: '#F4C430',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  createButtonText: {
    color: '#1A1B2E',
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
  },
});

export default History;
