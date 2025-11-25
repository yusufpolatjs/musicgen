import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  TextInput,
  Platform,
  Switch,
  Dimensions,
  FlatList,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FONTS, images } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import UTILITY from '../../helpers/Utility';
import * as DocumentPicker from 'expo-document-picker';
import Lang from '../../language';
import ENDPOINTS from '../../services/appEndpoints';
import appConfig from '../../config/appConfig';
import HandleRequest from '../../services/requestHandlers';
import UploadSourceModal from '../../components/Modal/UploadSourceModal';

const { width } = Dimensions.get('window');

const Create = observer(
  ({
    props,
    navigation: { replace, navigate, goBack, isFocused },
    route: { params },
  }) => {
    const [activeTab, setActiveTab] = useState('custom'); // 'custom' or 'whatsapp'
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [lyrics, setLyrics] = useState('');
    const [instrumental, setInstrumental] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState(null);
    const [selectedMood, setSelectedMood] = useState(null);
    const [selectedVoice, setSelectedVoice] = useState('female');
    const [selectedDuration, setSelectedDuration] = useState('1-1.30 min');
    const [selectedTempo, setSelectedTempo] = useState('medium');
    const [currentSlide, setCurrentSlide] = useState(0);
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef(null);

    useEffect(() => {
      if (params?.genre) {
        setSelectedGenre(params.genre);
      }
    }, [params]);

    // Platform ve dile göre guide resimleri
    const getGuideImages = () => {
      const lang = store.appLang === 'tr' ? 'tr' : 'en';
      const platform = Platform.OS === 'ios' ? 'ios' : 'android';

      return [
        images[`${lang}_${platform}_guide0`],
        images[`${lang}_${platform}_guide1`],
        images[`${lang}_${platform}_guide2`],
        images[`${lang}_${platform}_guide3`],
        images[`${lang}_${platform}_guide4`],
      ];
    };

    const guideImages = getGuideImages();

    // WhatsApp'ı aç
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
        UTILITY.ToastMessage(Lang.guide_wp_error_description_5, true, 'error');
      }
    };

    // Handle upload button press - check counters BEFORE opening modal
    const handleUploadPress = () => {
      // Check local counters BEFORE modal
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

      // If checks pass, open modal
      store.update('UploadSourceModal', true);
    };

    // Dosya seç (fallback)
    const pickDocument = async () => {
      try {
        console.log('📂 pickDocument başladı');
        console.log('📂 DocumentPicker.getDocumentAsync çağrılıyor...');

        const result = await DocumentPicker.getDocumentAsync({
          type: 'application/zip',
          copyToCacheDirectory: true,
        });

        console.log('📂 DocumentPicker sonucu:', result);

        if (result.canceled) {
          console.log('❌ Kullanıcı dosya seçimini iptal etti');
          return;
        }

        const file = result.assets[0];
        console.log('📄 Seçilen dosya:', file);

        // Dosya uzantısını kontrol et
        const fileName = file.name || file.uri.split('/').pop();
        const fileExtension = fileName.split('.').pop()?.toLowerCase();
        console.log('📝 Dosya adı:', fileName);
        console.log('📝 Dosya uzantısı:', fileExtension);

        if (fileExtension !== 'zip') {
          console.log('❌ Geçersiz dosya uzantısı');
          UTILITY.ToastMessage(Lang.select_file_button, true, 'error');
          return;
        }

        console.log('✅ Dosya geçerli, ConversationModal açılıyor');
        store.update('newSummaryFilePath', file.uri);
        await UTILITY.sleep(250);
        store.update('ConversationModal', true);
      } catch (err) {
        console.error('💥 Dosya seçme hatası:', err);
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
      }
    };

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
      if (viewableItems.length > 0) {
        setCurrentSlide(viewableItems[0].index);
      }
    }).current;

    const viewabilityConfig = useRef({
      itemVisiblePercentThreshold: 50,
    }).current;

    // Auto scroll effect for WhatsApp tab
    useEffect(() => {
      let interval;
      if (activeTab === 'whatsapp') {
        interval = setInterval(() => {
          setCurrentSlide((prevSlide) => {
            const nextSlide = (prevSlide + 1) % guideImages.length;
            flatListRef.current?.scrollToIndex({
              index: nextSlide,
              animated: true,
            });
            return nextSlide;
          });
        }, 3000); // 3 saniyede bir değişir
      }
      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    }, [activeTab, guideImages.length]);

    // Backend'den gelen seçeneklerle tam uyumlu liste
    const genres = [
      { value: null, display: Lang.Create_Option_Random },
      { value: 'Pop', display: 'Pop' },
      { value: 'Rock', display: Lang.Create_Genre_Rock },
      { value: 'Jazz', display: Lang.Create_Genre_Jazz },
      { value: 'Blues', display: Lang.Create_Genre_Blues },
      { value: 'Classical', display: Lang.Create_Genre_Classical },
      { value: 'Electronic', display: Lang.Create_Genre_Electronic },
      { value: 'Hip Hop', display: Lang.Create_Genre_HipHop },
      { value: 'R&B', display: Lang.Create_Genre_RnB },
      { value: 'Country', display: Lang.Create_Genre_Country },
      { value: 'Folk', display: Lang.Create_Genre_Folk },
      { value: 'Reggae', display: Lang.Create_Genre_Reggae },
      { value: 'Metal', display: Lang.Create_Genre_Metal },
      { value: 'Punk', display: Lang.Create_Genre_Punk },
      { value: 'Indie', display: Lang.Create_Genre_Indie },
      { value: 'Soul', display: Lang.Create_Genre_Soul },
      { value: 'Funk', display: Lang.Create_Genre_Funk },
      { value: 'Disco', display: Lang.Create_Genre_Disco },
      { value: 'House', display: Lang.Create_Genre_House },
      { value: 'Techno', display: Lang.Create_Genre_Techno },
      { value: 'Trance', display: Lang.Create_Genre_Trance },
      { value: 'Dubstep', display: Lang.Create_Genre_Dubstep },
      { value: 'Drum and Bass', display: Lang.Create_Genre_DrumAndBass },
      { value: 'Ambient', display: Lang.Create_Genre_Ambient },
      { value: 'Acoustic', display: Lang.Create_Genre_Acoustic },
      { value: 'Alternative', display: Lang.Create_Genre_Alternative },
      { value: 'Latin', display: Lang.Create_Genre_Latin },
      { value: 'World', display: Lang.Create_Genre_World },
      { value: 'Gospel', display: Lang.Create_Genre_Gospel },
      { value: 'Swing', display: Lang.Create_Genre_Swing },
      { value: 'Opera', display: Lang.Create_Genre_Opera },
    ];

    const moods = [
      { value: null, display: Lang.Create_Option_Random },
      { value: 'happy', display: Lang.Create_Mood_Happy },
      { value: 'sad', display: Lang.Create_Mood_Sad },
      { value: 'romantic', display: Lang.Create_Mood_Romantic },
      { value: 'energetic', display: Lang.Create_Mood_Energetic },
      { value: 'peaceful', display: Lang.Create_Mood_Peaceful },
      { value: 'melancholic', display: Lang.Create_Mood_Melancholic },
      { value: 'cheerful', display: Lang.Create_Mood_Cheerful },
      { value: 'relaxing', display: Lang.Create_Mood_Relaxing },
      { value: 'motivational', display: Lang.Create_Mood_Motivational },
      { value: 'nostalgic', display: Lang.Create_Mood_Nostalgic },
      { value: 'dramatic', display: Lang.Create_Mood_Dramatic },
      { value: 'mysterious', display: Lang.Create_Mood_Mysterious },
      { value: 'epic', display: Lang.Create_Mood_Epic },
      { value: 'dark', display: Lang.Create_Mood_Dark },
      { value: 'hopeful', display: Lang.Create_Mood_Hopeful },
      { value: 'thoughtful', display: Lang.Create_Mood_Thoughtful },
      { value: 'aggressive', display: Lang.Create_Mood_Aggressive },
      { value: 'soft', display: Lang.Create_Mood_Soft },
    ];

    const voices = [
      { value: null, display: Lang.Create_Option_Random },
      { value: 'female', display: Lang.Create_Option_Female },
      { value: 'male', display: Lang.Create_Option_Male },
      { value: 'mixed', display: Lang.Create_Option_Mixed },
      { value: 'child', display: Lang.Create_Option_Child },
    ];

    const durations = [
      { value: '1-1.30 min', display: Lang.Create_Option_Duration_1 },
      { value: '1.30-2 min', display: Lang.Create_Option_Duration_2 },
      { value: '2-2.30 min', display: Lang.Create_Option_Duration_3 },
      { value: '2.30-3 min', display: Lang.Create_Option_Duration_4 },
      { value: '3-4 min', display: Lang.Create_Option_Duration_5 },
    ];

    const tempos = [
      { value: 'slow', display: Lang.Create_Option_Slow },
      { value: 'medium', display: Lang.Create_Option_Medium },
      { value: 'fast', display: Lang.Create_Option_Fast },
    ];


    const processMusicCreation = async () => {
      try {
        store.update('CustomModal', false);
        setLoading(true);
        UTILITY.Vibrate('soft');

        const device_id = await appConfig.uniqueDeviceID;
        const platform = Platform.OS;

        // Request body oluştur
        const requestBody = {
          device_id,
          platform,
        };

        // Title ekle (varsa)
        if (title.trim()) {
          requestBody.title = title.trim();
        }

        // Description ekle (varsa)
        if (description.trim()) {
          requestBody.description = description.trim();
        }

        // Lyrics ekle (varsa)
        if (lyrics.trim()) {
          requestBody.lyrics = lyrics.trim();
        }

        // Instrumental
        requestBody.instrumental = instrumental;

        // Genre (null değilse ekle)
        if (selectedGenre) {
          requestBody.genre = selectedGenre;
        }

        // Mood (null değilse ekle)
        if (selectedMood) {
          requestBody.mood = selectedMood;
        }

        // Voice (null değilse ekle)
        if (selectedVoice) {
          requestBody.voice = selectedVoice;
        }

        // Duration
        requestBody.duration = selectedDuration;

        // Tempo
        requestBody.tempo = selectedTempo;

        console.log('🎵 Creating direct music');
        console.log('📋 Request Body Details:');
        console.log('  - Device ID:', requestBody.device_id);
        console.log('  - Platform:', requestBody.platform);
        console.log('  - Title:', requestBody.title || 'N/A');
        console.log('  - Description:', requestBody.description || 'N/A');
        console.log('  - Lyrics:', requestBody.lyrics ? `${requestBody.lyrics.substring(0, 50)}...` : 'N/A');
        console.log('  - Instrumental:', requestBody.instrumental);
        console.log('  - Genre:', requestBody.genre || 'Random');
        console.log('  - Mood:', requestBody.mood || 'Random');
        console.log('  - Voice:', requestBody.voice || 'Random');
        console.log('  - Duration:', requestBody.duration);
        console.log('  - Tempo:', requestBody.tempo);
        console.log('📦 Full Request Body:', JSON.stringify(requestBody, null, 2));

        // Use HandleRequest instead of ENDPOINTS directly
        const result = await HandleRequest.createDirectMusic(requestBody);

        console.log('📥 Result:', JSON.stringify(result, null, 2));

        if (result.success) {
          const { music_id, status } = result.data;

          console.log('✅ Music creation started:', { music_id, status });

          // Decrement appropriate counter (same as MusicStyleSelection)
          if (!store.isPremium) {
            store.update('countFree', store.countFree - 1);
            console.log('📉 countFree decremented:', store.countFree);
          } else {
            store.update('countPremium', store.countPremium - 1);
            console.log('📉 countPremium decremented:', store.countPremium);
          }

          // MusicGenerating sayfasına navigate (polling için)
          navigate('MusicGenerating', { music_id });

          // Form'u temizle
          setTitle('');
          setDescription('');
          setLyrics('');
          setInstrumental(false);
          setSelectedGenre(null);
          setSelectedMood(null);
          setSelectedVoice('female');
          setSelectedDuration('1-1.30 min');
          setSelectedTempo('medium');
        } else {
          // Handle errors
          console.error('❌ Music creation failed:', result);

          if (result.error === 'premium_required') {
            // Navigate directly to Premium screen
            navigate('Premium');
          } else if (result.error === 'limit_expired') {
            // LimitExpiredModal opened automatically by HandleRequest
            // No action needed here
          } else {
            // Show toast for generic errors
            UTILITY.ToastMessage(result.message || Lang.Create_Error_Music_Failed, true, 'error');
          }
        }
      } catch (error) {
        console.error('❌ Create music error:', error);
        UTILITY.ToastMessage(Lang.Create_Error_General, true, 'error');
      } finally {
        setLoading(false);
      }
    };

    const handleCreateMusic = async () => {
      // Validasyon
      if (!description.trim() && !lyrics.trim()) {
        UTILITY.ToastMessage(Lang.Create_Error_Validation, true, 'error');
        return;
      }

      store.update('customModalProps', {
        title: Lang.Create_Modal_Title,
        description: Lang.Create_Modal_Description,
        mainButton: {
          text: Lang.Create_Modal_Create_Button,
          color: '#F4C430',
          onPress: processMusicCreation,
        },
        buttons: [
          {
            text: Lang.Create_Modal_Cancel_Button,
            color: '#FFFFFF',
            onPress: () => store.update('CustomModal', false),
          },
        ],
      });
      store.update('CustomModal', true);
    };

    const renderGenreButton = (item) => (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.genreButton,
          selectedGenre === item.value && styles.genreButtonActive,
        ]}
        onPress={() => {
          UTILITY.Vibrate('soft');
          setSelectedGenre(item.value);
        }}>
        <Text
          style={[
            styles.genreButtonText,
            selectedGenre === item.value && styles.genreButtonTextActive,
          ]}>
          {item.display}
        </Text>
      </TouchableOpacity>
    );

    const renderMoodButton = (item) => (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.genreButton,
          selectedMood === item.value && styles.genreButtonActive,
        ]}
        onPress={() => {
          UTILITY.Vibrate('soft');
          setSelectedMood(item.value);
        }}>
        <Text
          style={[
            styles.genreButtonText,
            selectedMood === item.value && styles.genreButtonTextActive,
          ]}>
          {item.display}
        </Text>
      </TouchableOpacity>
    );

    const renderVoiceButton = (item) => (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.genreButton,
          selectedVoice === item.value && styles.genreButtonActive,
        ]}
        onPress={() => {
          UTILITY.Vibrate('soft');
          setSelectedVoice(item.value);
        }}>
        <Text
          style={[
            styles.genreButtonText,
            selectedVoice === item.value && styles.genreButtonTextActive,
          ]}>
          {item.display}
        </Text>
      </TouchableOpacity>
    );

    const renderDurationButton = (item) => (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.genreButton,
          selectedDuration === item.value && styles.genreButtonActive,
        ]}
        onPress={() => {
          UTILITY.Vibrate('soft');
          setSelectedDuration(item.value);
        }}>
        <Text
          style={[
            styles.genreButtonText,
            selectedDuration === item.value && styles.genreButtonTextActive,
          ]}>
          {item.display}
        </Text>
      </TouchableOpacity>
    );

    const renderTempoButton = (item) => (
      <TouchableOpacity
        key={item.value}
        style={[
          styles.genreButton,
          selectedTempo === item.value && styles.genreButtonActive,
        ]}
        onPress={() => {
          UTILITY.Vibrate('soft');
          setSelectedTempo(item.value);
        }}>
        <Text
          style={[
            styles.genreButtonText,
            selectedTempo === item.value && styles.genreButtonTextActive,
          ]}>
          {item.display}
        </Text>
      </TouchableOpacity>
    );

    return (
      <View style={styles.container}>
        <StatusBar
          backgroundColor={'transparent'}
          translucent
          barStyle="light-content"
        />

        {/* Header */}
        <View style={styles.header} />

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'custom' && styles.tabActive,
            ]}
            onPress={() => {
              UTILITY.Vibrate('soft');
              setActiveTab('custom');
            }}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'custom' && styles.tabTextActive,
              ]}>
              {Lang.Create_Tab_Custom}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'whatsapp' && styles.tabActive,
            ]}
            onPress={() => {
              UTILITY.Vibrate('soft');
              setActiveTab('whatsapp');
            }}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'whatsapp' && styles.tabTextActive,
              ]}>
              {Lang.Create_Tab_WhatsApp}
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'custom' ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            {/* Başlık Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Title_Section}</Text>
              <TextInput
                style={styles.textInput}
                placeholder={Lang.Create_Title_Placeholder}
                placeholderTextColor="#6B7280"
                value={title}
                onChangeText={setTitle}
              />
            </View>

            {/* Tarif Et Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Describe_Section}</Text>
              <Text style={styles.sectionSubtitle}>
                {Lang.Create_Describe_Subtitle}
              </Text>
              <TextInput
                style={styles.textArea}
                placeholder={Lang.Create_Describe_Placeholder}
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={6}
                value={description}
                onChangeText={setDescription}
              />
            </View>

            {/* Şarkı Sözü Ekle Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Lyrics_Section}</Text>
              <Text style={styles.sectionSubtitle}>
                {Lang.Create_Lyrics_Subtitle}
              </Text>
              <TextInput
                style={styles.textArea}
                placeholder={Lang.Create_Lyrics_Placeholder}
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={6}
                value={lyrics}
                onChangeText={setLyrics}
              />

              {/* Enstrümantal Switch */}
              <View style={styles.switchContainer}>
                <Text style={styles.switchLabel}>{Lang.Create_Instrumental}</Text>
                <Switch
                  value={instrumental}
                  onValueChange={setInstrumental}
                  trackColor={{ false: '#3E3E3E', true: '#F4C430' }}
                  thumbColor={instrumental ? '#FFFFFF' : '#FFFFFF'}
                />
              </View>
            </View>

            {/* Şarkı Türü Seç */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Genre_Section}</Text>
              <View style={styles.genreContainer}>
                {genres.map((genre) => renderGenreButton(genre))}
              </View>
            </View>

            {/* Duygu Seçimi */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Mood_Section}</Text>
              <View style={styles.genreContainer}>
                {moods.map((mood) => renderMoodButton(mood))}
              </View>
            </View>

            {/* Vokal */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Voice_Section}</Text>
              <View style={styles.genreContainer}>
                {voices.map((voice) => renderVoiceButton(voice))}
              </View>
            </View>

            {/* Tempo */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{Lang.Create_Tempo_Section}</Text>
              <View style={styles.genreContainer}>
                {tempos.map((tempo) => renderTempoButton(tempo))}
              </View>
            </View>

            {/* Süre */}
            <View style={[styles.section, { marginBottom: hp(15) }]}>
              <Text style={styles.sectionTitle}>{Lang.Create_Duration_Section}</Text>
              <View style={styles.genreContainer}>
                {durations.map((duration) => renderDurationButton(duration))}
              </View>

            </View>
          </ScrollView>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.whatsappScrollContent}>
            <View style={styles.whatsappContainer}>
              {/* Title */}
              <Text style={styles.whatsappTitle}>{Lang.Create_WhatsApp_Title}</Text>

              {/* Description */}
              <Text style={styles.whatsappDescription}>
                {Lang.Create_WhatsApp_Description}
              </Text>

              {/* WhatsApp Button */}
              <TouchableOpacity
                style={styles.whatsappButton}
                onPress={() => {
                  UTILITY.Vibrate('soft');
                  handleUploadPress();
                }}>
                <Text style={styles.whatsappButtonText}>{Lang.Create_WhatsApp_Button}</Text>
              </TouchableOpacity>

              {/* Guide Section Title */}
              <Text style={styles.guideTitle}>
                {Lang.Create_WhatsApp_Guide_Title}
              </Text>

              {/* Bottom Description */}
              <Text style={styles.bottomDescription}>
                {Lang.Create_WhatsApp_Guide_Description}
              </Text>

              {/* Slider */}
              <View style={styles.sliderContainer}>
                <FlatList
                  ref={flatListRef}
                  data={guideImages}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onViewableItemsChanged={onViewableItemsChanged}
                  viewabilityConfig={viewabilityConfig}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item }) => (
                    <View style={styles.slide}>
                      <Image source={item} style={styles.guideImage} resizeMode="contain" />
                    </View>
                  )}
                />

                {/* Pagination Dots */}
                <View style={styles.pagination}>
                  {guideImages.map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.paginationDot,
                        currentSlide === index && styles.paginationDotActive,
                      ]}
                    />
                  ))}
                </View>
              </View>


            </View>
          </ScrollView>
        )}

        {/* Create Button */}
        {activeTab === 'custom' && (
          <View style={styles.createButtonContainer}>
            <TouchableOpacity
              style={[styles.createButton, loading && styles.createButtonDisabled]}
              onPress={handleCreateMusic}
              disabled={loading}>
              {loading ? (
                <ActivityIndicator size="small" color="#1A1B2E" />
              ) : (
                <Text style={styles.createButtonText}>{Lang.Create_Continue_Button}</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Upload Source Modal */}
        <UploadSourceModal
          onWhatsAppPress={() => openWhatsApp()}
          onFilePress={() => pickDocument()}
        />
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(7),
    marginBottom: hp(2),
  },
  closeButton: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#FFFFFF',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: wp(5),
    marginBottom: hp(3),
    gap: wp(3),
  },
  tab: {
    flex: 1,
    paddingVertical: hp(1.5),
    borderRadius: wp(4),
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: hp(6),
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.semibold,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: hp(2),
  },
  tabTextActive: {
    color: '#1A1B2E',
  },
  scrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  section: {
    marginBottom: hp(3),
  },
  sectionTitle: {
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(1.5),
  },
  sectionSubtitle: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    marginBottom: hp(2),
    lineHeight: hp(2),
  },
  textInput: {
    backgroundColor: '#2A2B3E',
    borderRadius: wp(4),
    padding: wp(4),
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    height: hp(6),
  },
  textArea: {
    backgroundColor: '#2A2B3E',
    borderRadius: wp(4),
    padding: wp(4),
    color: '#FFFFFF',
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    height: hp(15),
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp(2),
  },
  switchLabel: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
    color: '#FFFFFF',
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2),
    marginTop: hp(1),
  },
  genreButton: {
    paddingHorizontal: wp(4),
    paddingVertical: hp(1),
    borderRadius: wp(5),
    backgroundColor: '#2A2B3E',
    marginBottom: hp(1),
  },
  genreButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  genreButtonText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.medium,
    color: '#9CA3AF',
  },
  genreButtonTextActive: {
    color: '#1A1B2E',
  },
  creditNote: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    marginTop: hp(1),
  },
  createButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    paddingBottom: Platform.OS === 'ios' ? hp(6) : hp(4),
    backgroundColor: '#1A1B2E',
  },
  createButton: {
    backgroundColor: '#F4C430',
    paddingVertical: hp(2),
    borderRadius: wp(6),
    alignItems: 'center',
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
    color: '#1A1B2E',
  },
  whatsappScrollContent: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(15),
  },
  whatsappContainer: {
    width: '100%',
  },
  whatsappTitle: {
    fontSize: RFValue(24),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(1.5),
  },
  whatsappDescription: {
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    lineHeight: hp(2.2),
    marginBottom: hp(3),
  },
  whatsappButton: {
    backgroundColor: '#F4C430',
    paddingVertical: hp(2),
    borderRadius: wp(6),
    alignItems: 'center',
    marginBottom: hp(3),
  },
  whatsappButtonText: {
    fontSize: RFValue(13),
    fontFamily: FONTS.bold,
    color: '#1A1B2E',
  },
  guideTitle: {
    fontSize: RFValue(16),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: hp(1),
    lineHeight: hp(2.5),
  },
  sliderContainer: {
    marginBottom: hp(0.5),
  },
  slide: {
    width: width - wp(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideImage: {
    width: wp(85),
    height: hp(40),
    borderRadius: wp(4),
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp(0.5),
    gap: wp(2),
  },
  paginationDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: '#4A4A5A',
  },
  paginationDotActive: {
    backgroundColor: '#F4C430',
    width: wp(6),
  },
  bottomDescription: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: hp(2.2),
    marginTop: hp(1),
  },
});

export default Create;
