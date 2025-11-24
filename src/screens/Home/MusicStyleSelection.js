import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Platform,
  BackHandler,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FONTS, images } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';

const MusicStyleSelection = observer(
  ({
    props,
    navigation: { replace, navigate, goBack },
    route: { params },
  }) => {
    const { analysisId, fileUri } = params || {};
    const [loading, setLoading] = useState(true);
    const [musicVersions, setMusicVersions] = useState([]);
    const [selectedVersion, setSelectedVersion] = useState(null);

    useEffect(() => {
      console.log('🎵 MusicStyleSelection mounted, analysisId:', analysisId);
      fetchMusicVersions();

      // Prevent back navigation
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        // Return true to prevent default back behavior
        return true;
      });

      return () => {
        backHandler.remove();
      };
    }, []);

    const fetchMusicVersions = async () => {
      try {
        console.log('🔍 fetchMusicVersions başladı');
        setLoading(true);

        console.log('📤 handleAnalyzeMusic çağrılıyor, analysisId:', analysisId);
        const response = await HandleRequest.handleAnalyzeMusic(analysisId);
        console.log('📥 Music versions response:', response);

        if (response && response.data && response.data.music_analysis) {
          const versions = response.data.music_analysis.song_versions || [];
          console.log('✅ Versions alındı:', versions);
          setMusicVersions(versions);
          if (versions.length > 0) {
            setSelectedVersion(versions[0].id);
            console.log('✅ İlk version seçildi:', versions[0].id);
          }
        } else {
          console.log('❌ Response data yok!');
        }
      } catch (error) {
        console.error('❌ Music versions fetch error:', error);
        console.error('Error stack:', error.stack);
      } finally {
        setLoading(false);
        console.log('✅ Loading tamamlandı');
      }
    };

    const handleGenerate = async () => {
      if (!selectedVersion) {
        UTILITY.Vibrate('soft');
        return;
      }

      try {
        UTILITY.Vibrate('soft');

        // Check local counters BEFORE calling API
        if (!store.isPremium) {
          // Free user - check countFree
          if (store.countFree <= 0) {
            console.log('❌ Free hakkı bitti, Premium\'a yönlendiriliyor');
            navigate('Premium');
            return;
          }
        } else {
          // Premium user - check countPremium
          if (store.countPremium <= 0) {
            console.log('❌ Premium aylık limit doldu');
            store.update('LimitExpiredModal', true);
            return;
          }
        }

        // Seçilen versiyonun style'ını al
        const selectedVersionData = musicVersions.find(v => v.id === selectedVersion);
        const versionStyle = selectedVersionData?.style || 'pop';

        console.log('🎵 Müzik oluşturma başlatılıyor...');
        console.log('📊 Params:', { analysisId, selectedVersion, versionStyle });

        // Call burn API
        const burnResponse = await HandleRequest.handleMusicGenerate(
          analysisId,
          selectedVersion,
          versionStyle
        );

        console.log('📥 Burn response:', burnResponse);

        if (burnResponse && burnResponse.success) {
          console.log('✅ Burn başarılı, MusicGenerating\'e yönlendiriliyor...');

          // Decrement appropriate counter
          if (!store.isPremium) {
            store.update('countFree', store.countFree - 1);
            console.log('📉 countFree decremented:', store.countFree);
          } else {
            store.update('countPremium', store.countPremium - 1);
            console.log('📉 countPremium decremented:', store.countPremium);
          }

          navigate('MusicGenerating', {
            analysisId,
            versionId: selectedVersion,
            style: versionStyle,
          });
        } else if (burnResponse && burnResponse.error === 'premium_required') {
          console.log('❌ Premium gerekli!');
          navigate('Premium');
        } else if (burnResponse && burnResponse.error === 'limit_expired') {
          console.log('❌ Aylık limit doldu!');
          // LimitExpiredModal automatically opened by HandleRequest
        } else {
          console.log('❌ Burn başarısız!');
          UTILITY.ToastMessage(Lang.MusicStyleSelection_Error_Generate, '', true);
        }
      } catch (error) {
        console.error('❌ handleGenerate error:', error);
        UTILITY.ToastMessage(Lang.MusicStyleSelection_Error_Generic, '', true);
      }
    };


    if (loading) {
      return (
        <View style={styles.container}>
          <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>{Lang.MusicStyleSelection_Loading}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              UTILITY.Vibrate('soft');
              navigate('Main', { screen: 'Create' });
            }}
            style={styles.backButton}>
            <Image source={images.leftArrow} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{Lang.MusicStyleSelection_Header}</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>

          {/* Description */}
          <Text style={styles.description}>
            {Lang.MusicStyleSelection_Description}
          </Text>

          {/* Music Versions */}
          {musicVersions.length > 0 && (
            <View style={styles.section}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {musicVersions.map((version, index) => (
                  <TouchableOpacity
                    key={version.id || index}
                    style={[
                      styles.versionCard,
                      selectedVersion === version.id && styles.versionCardActive,
                    ]}
                    onPress={() => {
                      UTILITY.Vibrate('soft');
                      setSelectedVersion(version.id);
                    }}>
                    {/* Version Header */}
                    <View style={styles.versionHeader}>
                      <Text style={[
                        styles.versionTitle,
                        selectedVersion === version.id && styles.versionTitleActive,
                      ]}>
                        {Lang.MusicStyleSelection_Version} {index + 1}
                      </Text>
                      {version.suitability_score && (
                        <View style={styles.scoreContainer}>
                          <Text style={styles.scoreText}>{version.suitability_score}%</Text>
                        </View>
                      )}
                    </View>

                    {/* Style, Mood, Tempo */}
                    <View style={styles.versionTags}>
                      {version.style && (
                        <View style={styles.tag}>
                          <Text style={styles.tagText}>{version.style.toUpperCase()}</Text>
                        </View>
                      )}
                      {version.mood && (
                        <View style={[styles.tag, styles.tagMood]}>
                          <Text style={styles.tagText}>{version.mood}</Text>
                        </View>
                      )}
                      {version.tempo && (
                        <View style={[styles.tag, styles.tagTempo]}>
                          <Text style={styles.tagText}>{version.tempo}</Text>
                        </View>
                      )}
                    </View>

                    {/* Lyrics */}
                    <ScrollView
                      style={styles.lyricsScroll}
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}>
                      <Text style={styles.lyricsText}>
                        {version.lyrics || Lang.MusicStyleSelection_Lyrics_Loading}
                      </Text>
                    </ScrollView>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>

        {/* Generate Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.generateButton,
              !selectedVersion && styles.generateButtonDisabled,
            ]}
            onPress={handleGenerate}
            disabled={!selectedVersion}>
            <Text style={styles.generateButtonText}>{Lang.MusicStyleSelection_Button_Generate}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.regular,
    color: '#FFFFFF',
    marginTop: hp(2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(7),
    marginBottom: hp(2),
  },
  backButton: {
    width: wp(10),
    height: wp(10),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backIcon: {
    width: wp(6),
    height: wp(6),
    tintColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: RFValue(18),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(15),
  },
  description: {
    fontSize: RFValue(13),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    marginBottom: hp(3),
    textAlign: 'center',
    lineHeight: hp(2.5),
  },
  section: {
    marginBottom: hp(3),
  },
  sectionTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(2),
  },
  versionCard: {
    width: wp(75),
    height: hp(55),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: wp(4),
    borderWidth: 2,
    borderColor: 'transparent',
    padding: wp(4),
    marginRight: wp(3),
  },
  versionCardActive: {
    borderColor: '#F4C430',
    backgroundColor: 'rgba(244, 196, 48, 0.1)',
  },
  versionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  versionTitle: {
    fontSize: RFValue(15),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
  },
  versionTitleActive: {
    color: '#F4C430',
  },
  scoreContainer: {
    backgroundColor: 'rgba(244, 196, 48, 0.2)',
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.5),
    borderRadius: wp(2),
  },
  scoreText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.bold,
    color: '#F4C430',
  },
  versionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2),
    marginBottom: hp(2),
  },
  tag: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.5),
    borderRadius: wp(3),
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  tagMood: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  tagTempo: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  tagText: {
    fontSize: RFValue(10),
    fontFamily: FONTS.semibold,
    color: '#FFFFFF',
    textTransform: 'capitalize',
  },
  lyricsScroll: {
    flex: 1,
    maxHeight: hp(38),
  },
  lyricsText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#E5E7EB',
    lineHeight: hp(2.2),
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    paddingBottom: Platform.OS === 'ios' ? hp(4) : hp(2),
    backgroundColor: '#1A1B2E',
  },
  generateButton: {
    backgroundColor: '#F4C430',
    paddingVertical: hp(2),
    borderRadius: wp(6),
    alignItems: 'center',
  },
  generateButtonDisabled: {
    backgroundColor: '#6B7280',
    opacity: 0.5,
  },
  generateButtonText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
    color: '#1A1B2E',
  },
});

export default MusicStyleSelection;
