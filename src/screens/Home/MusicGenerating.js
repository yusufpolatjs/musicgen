import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  Platform,
  BackHandler,
  Alert,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FONTS, images } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import store from '../../store/store';
import HandleRequest from '../../services/requestHandlers';
import ENDPOINTS from '../../services/appEndpoints';
import appConfig from '../../config/appConfig';
import UTILITY from '../../helpers/Utility';
import Lang from '../../language';

const MusicGenerating = observer(
  ({
    props,
    navigation: { replace, navigate, goBack },
    route: { params },
  }) => {
    const { analysisId, versionId, style, music_id } = params || {};
    const [status, setStatus] = useState('generating');
    const [progress, setProgress] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const [dots, setDots] = useState('');
    const statusCheckInterval = useRef(null);
    const dotsInterval = useRef(null);
    const isDirectMusic = !!music_id; // Direct music creation mı yoksa WhatsApp chat mi?
    const MAX_RETRIES = 3;

    useEffect(() => {
      console.log('🎼 MusicGenerating mounted');
      console.log('📊 Params:', { analysisId, versionId, style, music_id });
      console.log('🎵 Mode:', isDirectMusic ? 'Direct Music Creation' : 'WhatsApp Chat Music');
      startMusicGeneration();
      startDotsAnimation();

      // Prevent back navigation
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        return true;
      });

      return () => {
        if (statusCheckInterval.current) {
          console.log('🛑 Clearing status check interval');
          clearInterval(statusCheckInterval.current);
        }
        if (dotsInterval.current) {
          clearInterval(dotsInterval.current);
        }
        backHandler.remove();
      };
    }, []);

    const startDotsAnimation = () => {
      let count = 0;
      dotsInterval.current = setInterval(() => {
        count = (count + 1) % 4; // 0, 1, 2, 3 arası döngü
        setDots('.'.repeat(count));
      }, 500); // Her 500ms'de bir güncelle
    };

    const startMusicGeneration = async () => {
      try {
        console.log('🔥 startMusicGeneration başladı');
        console.log('📊 Params:', { analysisId, versionId, style });
        console.log('ℹ️ Burn işlemi zaten MusicStyleSelection\'da yapıldı, direkt status kontrolüne geçiliyor');

        // Burn işlemi MusicStyleSelection'da yapıldı, direkt status kontrolüne başla
        checkMusicStatus();
      } catch (error) {
        console.error('❌ Music generation error:', error);
        console.error('Error stack:', error.stack);
        setStatus('error');
      }
    };

    const handleGenerationError = () => {
      // Interval'i temizle
      if (statusCheckInterval.current) {
        clearInterval(statusCheckInterval.current);
        statusCheckInterval.current = null;
      }

      if (retryCount < MAX_RETRIES) {
        console.log(`🔄 Retry attempt ${retryCount + 1}/${MAX_RETRIES}`);
        setRetryCount(retryCount + 1);
        setStatus('generating'); // Status'u tekrar generating'e al
        // 2 saniye bekle ve tekrar başla
        setTimeout(() => {
          startMusicGeneration();
        }, 2000);
      } else {
        console.log('❌ Max retry reached, showing error');
        setStatus('error');
        UTILITY.ToastMessage(Lang.MusicGenerating_Error_Message, true, 'error');
        setTimeout(() => {
          navigate('Main');
        }, 2000);
      }
    };

    const checkMusicStatus = () => {
      console.log('⏱️ Status check interval başlatıldı (5 sn)');
      statusCheckInterval.current = setInterval(async () => {
        try {
          console.log('🔍 Status kontrolü yapılıyor...');

          if (isDirectMusic) {
            // Direct music creation flow - /api/music/:music_id endpoint'ini kullan
            const device_id = await appConfig.uniqueDeviceID;
            const platform = Platform.OS;

            const response = await ENDPOINTS.musicDetail(music_id, {
              device_id,
              platform,
            });

            console.log('📥 Direct music status response:', response);

            if (response?.status === 200 && response?.data?.success) {
              const musicData = response.data.data;
              const { generation_status, primary_audio_url } = musicData;

              console.log('📊 Generation status:', generation_status);

              if (generation_status === 'completed' && primary_audio_url) {
                console.log('✅ Müzik tamamlandı! URL:', primary_audio_url);
                clearInterval(statusCheckInterval.current);

                // History'yi refresh et
                HandleRequest.fetchMusicHistory();

                // Player'a direkt git
                console.log('🎵 Player sayfasına yönlendiriliyor...');
                replace('Player', {
                  music_id: music_id,
                });
              } else if (generation_status === 'failed' || generation_status === 'error') {
                console.log('❌ Müzik oluşturma başarısız!');
                handleGenerationError();
              } else if (generation_status === 'processing' || generation_status === 'queued') {
                console.log('⏳ Müzik oluşturuluyor...');
              }
            }
          } else {
            // WhatsApp chat music flow - eski endpoint
            const statusResponse = await HandleRequest.handleMusicStatus(analysisId);
            console.log('📥 Status response:', statusResponse);

            if (statusResponse && statusResponse.data) {
              const {
                music_generation_status,
                progress: musicProgress,
                music_details,
              } = statusResponse.data;

              console.log('📊 Music generation status:', music_generation_status, 'Progress:', musicProgress);

              if (musicProgress) {
                setProgress(musicProgress);
                console.log('📈 Progress güncellendi:', musicProgress);
              }

              // Check for completion - music_url response'da yok, music_details.primary_audio_url kullan
              const musicUrl = music_details?.primary_audio_url;

              if (music_generation_status === 'music_generated' && musicUrl) {
                console.log('✅ Müzik tamamlandı! URL:', musicUrl);
                clearInterval(statusCheckInterval.current);

                // Müzik tamamlandı, Player'a direkt git
                console.log('🎵 Player sayfasına yönlendiriliyor...');
                replace('Player', {
                  analysisId: analysisId,
                  musicUrl: musicUrl,
                  musicDetails: music_details,
                  style: style,
                });
              } else if (music_generation_status === 'failed') {
                console.log('❌ Müzik oluşturma başarısız!');
                handleGenerationError();
              } else if (music_generation_status === 'suno_request_sent' || music_generation_status === 'processing') {
                console.log('⏳ Müzik oluşturuluyor...');
              }
            } else {
              console.log('⚠️ Status response data yok!');
            }
          }
        } catch (error) {
          console.error('❌ Status check error:', error);
          console.error('Error stack:', error.stack);
        }
      }, 5000); // Her 5 saniyede bir kontrol et
    };

    const getStatusMessage = () => {
      switch (status) {
        case 'generating':
          return `${Lang.MusicGenerating_Generating}${dots}`;
        case 'error':
          return Lang.MusicGenerating_Error;
        default:
          return Lang.MusicGenerating_Processing;
      }
    };

    const getStatusDescription = () => {
      switch (status) {
        case 'generating':
          return Lang.MusicGenerating_Description;
        case 'error':
          return Lang.MusicGenerating_Error_Description;
        default:
          return '';
      }
    };

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <View style={styles.content}>
          {/* Main Icon - Accordion */}
          <View style={styles.iconContainer}>
            <Image
              source={status === 'completed' ? images.success : status === 'error' ? images.error : images.accordion}
              style={styles.mainIcon}
              resizeMode="contain"
            />
          </View>

          {/* Creating Image - sola yatmış */}
          {status === 'generating' && (
            <Image
              source={images.creating}
              style={styles.creatingIcon}
              resizeMode="contain"
            />
          )}

          {/* Status Message */}
          <Text style={styles.statusMessage}>{getStatusMessage()}</Text>

          {/* Description */}
          <Text style={styles.description}>{getStatusDescription()}</Text>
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
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: wp(8),
    paddingBottom: wp(12)

  },
  iconContainer: {
    width: wp(50),
    height: wp(50),
    marginBottom: hp(4),

  },
  mainIcon: {
    width: '100%',
    height: '100%',
  },
  creatingIcon: {

    marginBottom: hp(2),
    transform: [{ rotateZ: '-15deg' }],
    position: 'absolute',
    left: -wp(12),
    top: 0
  },
  statusMessage: {
    fontSize: RFValue(24),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(2),
    textAlign: 'center',
  },
  description: {
    fontSize: RFValue(13),
    fontFamily: FONTS.regular,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: hp(4),
    textAlign: 'center',
    lineHeight: hp(2.5),
    paddingHorizontal: wp(5),
  },
});

export default MusicGenerating;
