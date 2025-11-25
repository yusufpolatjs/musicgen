import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ImageBackground,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import RNFS from 'react-native-fs';
import { images, FONTS } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import { observer } from 'mobx-react-lite';
// Slider removed - using custom progress bar to avoid Fabric rendering bug
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';
import * as Animatable from 'react-native-animatable';
import ENDPOINTS from '../../services/appEndpoints';
import appConfig from '../../config/appConfig';
import HandleRequest from '../../services/requestHandlers';

// Dimensions kaldırıldı

const Player = observer(({ navigation, route: { params } }) => {
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [loading, setLoading] = useState(false);
  const [musicData, setMusicData] = useState(null);
  const [fetchingDetail, setFetchingDetail] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  // Fetch music detail from API
  const fetchMusicDetail = async () => {
    try {
      setFetchingDetail(true);
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;

      const response = await ENDPOINTS.musicDetail(params.music_id, {
        device_id,
        platform,
      });

      if (response?.status === 200 && response?.data?.success) {
        setMusicData(response.data.data);
        setIsFavorite(response.data.data?.is_favorite || false);
        return response.data.data;
      }

      console.error('Music detail fetch failed:', response);
      return null;
    } catch (error) {
      console.error('Music detail error:', error);
      return null;
    } finally {
      setFetchingDetail(false);
    }
  };

  const getSongTitle = () => {
    // Önce musicData'dan al
    if (musicData) {
      return musicData.title || Lang.Player_Default_Title;
    }

    // Backward compatibility: eski format
    const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
    const primaryUrl = params?.musicUrl || musicDetails?.primary_audio_url;

    if (!musicDetails?.songs || !primaryUrl) {
      return Lang.Player_Default_Title;
    }

    const currentSong = musicDetails.songs.find(
      song => song.audio_url === primaryUrl
    );

    return currentSong?.title || Lang.Player_Default_Title;
  };

  const getCoverImage = () => {
    // Önce musicData'dan al
    if (musicData) {
      return musicData.cover_image_url || null;
    }

    // Backward compatibility: eski format
    const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
    return musicDetails?.cover_image_url || null;
  };

  const getSongDuration = () => {
    // Support both old format (musicAnalysis.music_details) and new format (musicDetails)
    const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
    const primaryUrl = params?.musicUrl || musicDetails?.primary_audio_url;

    if (!musicDetails?.songs || !primaryUrl) {
      return null;
    }

    return musicDetails.songs.find(
      song => song.audio_url === primaryUrl,
    )?.duration;
  };

  useEffect(() => {
    const initPlayer = async () => {
      // Eğer music_id varsa, önce detail fetch et
      if (params?.music_id) {
        const detail = await fetchMusicDetail();
        if (detail) {
          // Detail geldi, şimdi audio yükle (detail'i parametre olarak geç)
          loadAndPlayAudio(detail);
        }
      } else {
        // Eski format, direkt audio yükle
        loadAndPlayAudio(null);
      }
    };

    initPlayer();

    return () => {
      cleanupAudio();
    };
  }, []);

  const cleanupAudio = async () => {
    if (sound) {
      try {
        await sound.unloadAsync();
      } catch (e) { }
      setSound(null);
      setIsPlaying(false);
      setPosition(0);
      setDuration(0);
    }
  };

  const loadAndPlayAudio = async (fetchedDetail = null) => {
    try {
      setLoading(true);

      // Önce parametre olarak gelen detail'den al
      let audioUrl = fetchedDetail?.primary_audio_url;

      // Yoksa musicData state'inden al
      if (!audioUrl) {
        audioUrl = musicData?.primary_audio_url;
      }

      // Yoksa backward compatibility için eski formatlardan al
      if (!audioUrl) {
        const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
        audioUrl = params?.musicUrl || musicDetails?.primary_audio_url;
      }

      console.log('🎵 Player loading audio, URL:', audioUrl);

      if (!audioUrl) {
        console.error('❌ No audio URL found!');
        Alert.alert(Lang.Player_Error, Lang.Player_Music_Not_Found);
        setLoading(false);
        return;
      }

      const { sound: audioSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate,
      );

      setSound(audioSound);
      setIsPlaying(true);

      // Audio yüklendikten sonra status'u manuel olarak kontrol et
      setTimeout(async () => {
        try {
          const status = await audioSound.getStatusAsync();
          const songDuration = getSongDuration();
          if (status.isLoaded) {
            setDuration(status.durationMillis || (songDuration ? songDuration * 1000 : 0));
            setPosition(status.positionMillis || 0);
          }
        } catch (e) {
          console.error('❌ Error getting status:', e);
        }
      }, 100);
    } catch (err) {
      console.error('❌ Error loading audio:', err);
      Alert.alert(Lang.Player_Error, Lang.Player_Music_Load_Error);
      setLoading(false);
    }
  };

  const onPlaybackStatusUpdate = status => {
    if (status.isLoaded) {
      const songDuration = getSongDuration();
      setIsPlaying(status.isPlaying);
      setDuration(status.durationMillis || (songDuration ? songDuration * 1000 : 0));
      setPosition(status.positionMillis || 0);
      setLoading(false);
    }
  };

  const playAudio = async () => {
    if (!sound) {
      await loadAndPlayAudio(musicData);
      return;
    }

    try {
      await sound.playAsync();
      setIsPlaying(true);
    } catch (err) {
      // Hata yok sayılıyor
    }
  };

  const pauseAudio = async () => {
    if (sound) {
      try {
        await sound.pauseAsync();
        setIsPlaying(false);
      } catch (err) {
        // Hata yok sayılıyor
      }
    }
  };

  const seekBackward = async () => {
    if (sound) {
      try {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          const newPosition = Math.max(0, status.positionMillis - 10000);
          await sound.setPositionAsync(newPosition);
        }
      } catch (err) {
        // Hata yok sayılıyor
      }
    }
  };

  const seekForward = async () => {
    if (sound) {
      try {
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          const newPosition = status.positionMillis + 10000;
          await sound.setPositionAsync(newPosition);
        }
      } catch (err) {
        // Hata yok sayılıyor
      }
    }
  };

  const seekTo = async value => {
    if (sound && duration > 0) {
      try {
        const newPosition = (value / 100) * duration;
        await sound.setPositionAsync(newPosition);
      } catch (err) {
        // Hata yok sayılıyor
      }
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  };

  const formatTime = millis => {
    if (!millis) return '0:00';
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatRemainingTime = () => {
    const remaining = duration - position;
    if (!remaining || remaining <= 0) return '-0:00';
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `-${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (duration === 0) return 0;
    return (position / duration) * 100;
  };

  const downloadMusic = async () => {
    try {
      // iOS'ta paylaşım menüsünü aç (iOS'un standart yaklaşımı)
      if (Platform.OS === 'ios') {
        await shareMusic();
        return;
      }

      // Android'de onay modalı göster
      store.customModalProps = {
        title: Lang.Player_Download_Title,
        description: Lang.Player_Download_Description,
        mainButton: {
          text: Lang.Player_Download_Button,
          color: '#F4C430',
          onPress: async () => {
            await performDownload();
          },
        },
        buttons: [
          {
            text: Lang.Player_Cancel,
            color: '#9CA3AF',
            onPress: () => {
              store.update('CustomModal', false);
            },
          },
        ],
      };
      store.update('CustomModal', true);
    } catch (error) {
      console.error('❌ Download error:', error);
      UTILITY.ToastMessage(Lang.Player_Download_Failed, '', true);
    }
  };

  const performDownload = async () => {
    try {

      // Android için direkt indirme
      // Önce musicData'dan al
      let audioUrl = musicData?.primary_audio_url;

      // Yoksa backward compatibility için eski formatlardan al
      if (!audioUrl) {
        const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
        audioUrl = params?.musicUrl || musicDetails?.primary_audio_url;
      }

      if (!audioUrl) {
        console.error('❌ Download failed: No audio URL');
        UTILITY.ToastMessage(Lang.Error_Text_01, '', true);
        return;
      }

      // Dosya adı ve Downloads klasörü yolu
      const time = new Date().getTime();
      const fileName = `EchoLab_${time}.mp3`;
      const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;

      console.log('⬇️ Starting download:', audioUrl);
      console.log('📁 Download path:', downloadPath);
      UTILITY.ToastMessage(Lang.Player_Downloading, '', false);

      // RNFS ile doğrudan Downloads klasörüne indir
      const downloadResult = await RNFS.downloadFile({
        fromUrl: audioUrl,
        toFile: downloadPath,
      }).promise;

      console.log('✅ Download result:', downloadResult);

      if (downloadResult.statusCode === 200) {
        // Android MediaStore'a dosyayı bildir (dosya yöneticisinde görünsün)
        if (Platform.OS === 'android') {
          await RNFS.scanFile(downloadPath);
          console.log('📱 File registered in MediaStore');
        }

        UTILITY.ToastMessage(Lang.Player_Download_Success, '', false);
      } else {
        throw new Error(`İndirme hatası: ${downloadResult.statusCode}`);
      }
    } catch (error) {
      console.error('❌ Download error:', error);
      UTILITY.ToastMessage(Lang.Player_Download_Failed, '', true);
    }
  };

  const toggleFavorite = async () => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;

      const musicId = params?.music_id || musicData?.id;
      if (!musicId) {
        UTILITY.ToastMessage(Lang.Player_Music_Info_Not_Found, '', true);
        return;
      }

      const response = await ENDPOINTS.toggleFavorite(musicId, {
        device_id,
        platform,
      });

      if (response?.status === 200 && response?.data?.success) {
        const newFavoriteStatus = response.data.data?.is_favorite;
        setIsFavorite(newFavoriteStatus);

        if (newFavoriteStatus) {
          UTILITY.ToastMessage(Lang.Player_Added_To_Favorites, '', false);
        } else {
          UTILITY.ToastMessage(Lang.Player_Removed_From_Favorites, '', false);
        }

        // History ve Favorites listelerini refresh et
        HandleRequest.fetchMusicHistory();
        HandleRequest.fetchMusicFavorites();
      } else {
        console.error('Toggle favorite failed:', response);
        UTILITY.ToastMessage(Lang.Player_Error_Generic, '', true);
      }
    } catch (error) {
      console.error('Toggle favorite error:', error);
      UTILITY.ToastMessage(Lang.Player_Error_Generic, '', true);
    }
  };

  const deleteMusic = async () => {
    try {
      store.customModalProps = {
        title: Lang.Player_Delete_Title,
        description: Lang.Player_Delete_Confirmation,
        mainButton: {
          text: Lang.Player_Delete_Button,
          color: '#EF4444',
          onPress: async () => {
            try {
              const device_id = await appConfig.uniqueDeviceID;
              const platform = Platform.OS;

              const musicId = params?.music_id || musicData?.id;
              if (!musicId) {
                UTILITY.ToastMessage(Lang.Player_Music_Info_Not_Found, '', true);
                return;
              }

              const response = await ENDPOINTS.deleteMusic(musicId, {
                device_id,
                platform,
              });

              if (response?.status === 200 && response?.data?.success) {
                UTILITY.ToastMessage(Lang.Player_Delete_Success, '', false);

                // History'yi refresh et
                HandleRequest.fetchMusicHistory();

                // 1 saniye bekle ve geri dön
                setTimeout(() => {
                  if (sound) {
                    sound.unloadAsync().catch(e => { });
                  }
                  navigation.goBack();
                }, 1000);
              } else {
                console.error('Delete music failed:', response);
                UTILITY.ToastMessage(Lang.Player_Delete_Error, '', true);
              }
            } catch (error) {
              console.error('Delete music error:', error);
              UTILITY.ToastMessage(Lang.Player_Delete_Error, '', true);
            }
          },
        },
        buttons: [
          {
            text: Lang.Player_Cancel,
            color: '#9CA3AF',
            onPress: () => {
              store.update('CustomModal', false);
            },
          },
        ],
      };
      store.update('CustomModal', true);
    } catch (error) {
      console.error('Delete music error:', error);
    }
  };

  const shareMusic = async () => {
    try {
      // Önce musicData'dan al
      let audioUrl = musicData?.primary_audio_url;

      // Yoksa backward compatibility için eski formatlardan al
      if (!audioUrl) {
        const musicDetails = params?.musicDetails || params?.musicAnalysis?.music_details;
        audioUrl = params?.musicUrl || musicDetails?.primary_audio_url;
      }

      console.log('📤 Sharing music, URL:', audioUrl);

      if (!audioUrl) {
        UTILITY.ToastMessage(Lang.Player_Music_URL_Not_Found, '', true);
        return;
      }

      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        UTILITY.ToastMessage(Lang.Player_Share_Not_Supported, '', true);
        return;
      }

      // Önce dosyanın var olup olmadığını kontrol et
      const time = new Date().getTime();
      const fileName = time + '.mp3';
      const fileUri = FileSystem.documentDirectory + fileName;

      const fileInfo = await FileSystem.getInfoAsync(fileUri);

      if (!fileInfo.exists) {
        // Dosya yoksa önce indir
        console.log('⬇️ Downloading for share...');
        UTILITY.ToastMessage(Lang.Player_Preparing_Share, '', false);

        const downloadResult = await FileSystem.downloadAsync(
          audioUrl,
          fileUri,
        );

        if (downloadResult.status !== 200) {
          throw new Error(`İndirme hatası: ${downloadResult.status}`);
        }
      } else {
        console.log('Dosya mevcut, paylaşım başlatılıyor...');
      }

      console.log('📤 Sharing file:', fileUri);

      // expo-sharing kullanarak paylaş
      await Sharing.shareAsync(fileUri, {
        mimeType: 'audio/mp3',
        dialogTitle: Lang.Share_Text_13,
        UTI: 'public.mp3',
      });

      UTILITY.ToastMessage(Lang.Success_Text_03, '', false);
    } catch (error) {
      console.error('❌ Share error:', error);
      if (error.message === 'User did not share') {
        // Kullanıcı paylaşımı iptal etti, hata gösterme
      } else {
        UTILITY.ToastMessage(Lang.Error_Text_02, '', true);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

      {fetchingDetail ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={styles.loadingText}>{Lang.Player_Loading}</Text>
        </View>
      ) : (
        <>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => {
                if (sound) {
                  sound.unloadAsync().catch(e => {
                    // Hata yok sayılıyor
                  });
                }
                navigation.goBack();
              }}
              style={styles.closeButton}>
              <Image
                source={images.closeIcon}
                style={[styles.closeIcon, { tintColor: '#FFFFFF' }]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            {/* Album Art */}
            <View style={styles.albumArtContainer}>
              {getCoverImage() ? (
                <Image
                  source={{ uri: getCoverImage() }}
                  style={styles.albumArt}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.albumArt, { backgroundColor: 'rgba(255, 255, 255, 0.1)' }]} />
              )}
            </View>

            {/* Song Info */}
            <View style={styles.songInfo}>
              <Text style={[styles.songTitle, { color: '#FFFFFF' }]}>
                {getSongTitle()}
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.timeContainer}>
                <Text
                  style={[
                    styles.timeText,
                    { color: '#FFFFFF', opacity: 0.7 },
                  ]}>
                  {formatTime(position)}
                </Text>
                <Text
                  style={[
                    styles.timeText,
                    { color: '#FFFFFF', opacity: 0.7 },
                  ]}>
                  {formatRemainingTime()}
                </Text>
              </View>

              {/* Custom Progress Bar */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={(event) => {
                  const { locationX } = event.nativeEvent;
                  const progressBarWidth = wp(90);
                  const percentage = (locationX / progressBarWidth) * 100;
                  seekTo(Math.max(0, Math.min(100, percentage)));
                }}
                style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${getProgressPercentage()}%`,
                    },
                  ]}
                />
                <View
                  style={[
                    styles.progressThumb,
                    {
                      left: `${getProgressPercentage()}%`,
                    },
                  ]}
                />
              </TouchableOpacity>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity
                disabled={loading}
                onPress={seekBackward}
                style={styles.controlButton}>
                <Image
                  tintColor="#FFFFFF"
                  source={images.backward}
                  style={styles.seekButton}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity
                disabled={loading}
                onPress={handlePlayPause}
                style={styles.playButton}>
                <Image
                  tintColor="#000000"
                  source={isPlaying ? images.wpause : images.wplay}
                  style={[styles.playButtonText, loading && { opacity: 0.5 }]}
                  resizeMode="contain"
                />
              </TouchableOpacity>

              <TouchableOpacity
                disabled={loading}
                onPress={seekForward}
                style={styles.controlButton}>
                <Image
                  tintColor="#FFFFFF"
                  source={images.forward}
                  style={styles.seekButton}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              {[
                {
                  type: 'download',
                  icon: images.download,
                  text: Lang.Player_Download,
                  onPress: downloadMusic,
                  hideOnIOS: true, // iOS'ta gizle
                },
                {
                  type: 'share',
                  icon: images.other,
                  text: Platform.OS === 'ios' ? `${Lang.Player_Share} / ${Lang.Player_Text_02}` : Lang.Player_Share,
                  onPress: shareMusic,
                },
                {
                  type: 'favorite',
                  icon: images.star,
                  text: isFavorite ? Lang.Player_In_Favorites : Lang.Player_Favorite,
                  onPress: toggleFavorite,
                  isFavorite: isFavorite,
                },
                {
                  type: 'delete',
                  icon: images.trash,
                  text: Lang.Player_Delete,
                  onPress: deleteMusic,
                },
              ]
                .filter(item => !(item.hideOnIOS && Platform.OS === 'ios'))
                .map(({ type, icon, text, onPress, isFavorite: isFav }, index) => (
                  <View key={type + index} style={styles.actionButtonWrapper}>
                    <TouchableOpacity
                      disabled={loading}
                      onPress={onPress}
                      style={[
                        styles.actionButton,
                        type === 'favorite' && isFav && {
                          backgroundColor: 'rgba(244, 196, 48, 0.25)',
                          borderWidth: 1,
                          borderColor: '#F4C430',
                        },
                        type === 'delete' && {
                          backgroundColor: 'rgba(239, 68, 68, 0.15)',
                          borderWidth: 1,
                          borderColor: 'rgba(239, 68, 68, 0.3)',
                        },
                      ]}>
                      <Image
                        style={[
                          styles.actionIcon,
                          {
                            tintColor:
                              type === 'favorite' && isFav
                                ? '#F4C430'
                                : type === 'delete'
                                  ? '#EF4444'
                                  : '#FFFFFF'
                          },
                        ]}
                        source={icon}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.actionButtonText,
                        {
                          color:
                            type === 'favorite' && isFav
                              ? '#F4C430'
                              : type === 'delete'
                                ? '#EF4444'
                                : '#FFFFFF'
                        },
                      ]}>
                      {text}
                    </Text>
                  </View>
                ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
    paddingTop: hp(3),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: wp(5),
    paddingVertical: hp(2),
    marginTop: hp(2),
  },
  closeButton: {
    width: wp(10),
    height: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: wp(5),
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  closeIcon: {
    width: wp(4),
    height: wp(4),
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: hp(5),
  },
  albumArtContainer: {
    width: wp(70),
    height: wp(70),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(3),
  },
  albumArt: {
    width: '100%',
    height: '100%',
    borderRadius: wp(4),
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: hp(3),
  },
  songTitle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(18),
    textAlign: 'center',
  },
  progressContainer: {
    width: wp(90),
    marginBottom: hp(5),
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(12),
  },
  progressBar: {
    width: wp(90),
    height: hp(0.4),
    borderRadius: hp(0.2),
    marginTop: hp(1),
    position: 'relative',
    overflow: 'visible',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressFill: {
    height: '100%',
    borderRadius: hp(0.2),
    backgroundColor: '#FFFFFF',
  },
  progressThumb: {
    position: 'absolute',
    width: wp(3),
    height: wp(3),
    borderRadius: wp(1.5),
    top: -wp(1.25),
    marginLeft: -wp(1.5),
    backgroundColor: '#FFFFFF',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(8),
    marginBottom: hp(5),
  },
  controlButton: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(8),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  playButton: {
    width: wp(20),
    height: wp(20),
    borderRadius: wp(10),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  playButtonText: {
    width: wp(8),
    height: wp(8),
  },
  seekButton: {
    width: wp(5),
    height: wp(5),
  },
  actionButtonsContainer: {
    width: wp(85),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  actionButton: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  actionIcon: {
    width: wp(6),
    height: wp(6),
  },
  actionButtonText: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    marginTop: hp(0.8),
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: RFValue(14),
    fontFamily: FONTS.medium,
    marginTop: hp(2),
  },
});

export default Player;
