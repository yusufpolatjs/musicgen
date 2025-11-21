import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  StatusBar,
  Alert,
  BackHandler,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { FONTS, images } from '../../constants';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import HandleRequest from '../../services/requestHandlers';
import UTILITY from '../../helpers/Utility';
import Lang from '../../language';

const MusicAnalyzing = observer(
  ({
    props,
    navigation: { replace, navigate, goBack },
    route: { params },
  }) => {
    const { analysisId } = params || {};
    const [status, setStatus] = useState('analyzing'); // analyzing, completed, error
    const [progress, setProgress] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const [dots, setDots] = useState('');
    const statusCheckInterval = useRef(null);
    const dotsInterval = useRef(null);
    const MAX_RETRIES = 3;

    useEffect(() => {
      console.log('🎵 MusicAnalyzing mounted, analysisId:', analysisId);
      startMusicAnalysis();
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
      }, 500);
    };

    const startMusicAnalysis = async (forceRefresh = false) => {
      try {
        console.log('🎼 startMusicAnalysis başladı, forceRefresh:', forceRefresh);

        // Müzik analizi başlat
        const analyzeResponse = await HandleRequest.handleAnalyzeMusic(analysisId, forceRefresh);
        console.log('📥 Analyze response:', analyzeResponse);

        if (analyzeResponse && analyzeResponse.success) {
          console.log('✅ Analiz başlatıldı, status kontrolü başlıyor');
          // Status kontrolünü başlat
          checkAnalysisStatus();
        } else if (analyzeResponse && analyzeResponse.error && analyzeResponse.message && analyzeResponse.message.includes('already in progress')) {
          console.log('⚠️ Analiz zaten devam ediyor, status kontrolü başlıyor');
          // Analiz zaten devam ediyor, status kontrolüne geç
          checkAnalysisStatus();
        } else {
          console.log('❌ Analiz başlatılamadı!');
          handleAnalysisError();
        }
      } catch (error) {
        console.error('❌ Music analysis error:', error);
        // Eğer error objesi içinde response varsa ve 400 ise kontrol et
        if (error?.response?.data?.message?.includes('already in progress')) {
          console.log('⚠️ Analiz zaten devam ediyor (catch), status kontrolü başlıyor');
          checkAnalysisStatus();
          return;
        }
        handleAnalysisError();
      }
    };

    const checkAnalysisStatus = () => {
      console.log('⏱️ Status check interval başlatıldı (5 sn)');
      statusCheckInterval.current = setInterval(async () => {
        try {
          console.log('🔍 Status kontrolü yapılıyor...');
          const statusResponse = await HandleRequest.handleMusicStatus(analysisId);
          console.log('📥 Status response:', statusResponse);

          if (statusResponse && statusResponse.data) {
            const {
              music_generation_status,
              progress: musicProgress,
              is_music_generated,
            } = statusResponse.data;

            console.log('📊 Music status:', music_generation_status, 'Progress:', musicProgress);

            if (musicProgress) {
              setProgress(musicProgress);
            }

            // Status kontrolü
            if (music_generation_status === 'analysis_completed') {
              console.log('✅ Müzik analizi tamamlandı!');
              clearInterval(statusCheckInterval.current);

              // MusicStyleSelection'a git
              console.log('🎨 MusicStyleSelection sayfasına yönlendiriliyor...');
              replace('MusicStyleSelection', {
                analysisId: analysisId,
              });
            } else if (music_generation_status === 'failed') {
              console.log('❌ Müzik analizi başarısız!');
              clearInterval(statusCheckInterval.current);
              handleAnalysisError();
            } else if (music_generation_status === 'processing') {
              console.log('⏳ Analiz devam ediyor...');
            }
          } else {
            console.log('⚠️ Status response data yok!');
          }
        } catch (error) {
          console.error('❌ Status check error:', error);
        }
      }, 5000); // Her 5 saniyede bir kontrol et
    };

    const handleAnalysisError = () => {
      // Interval'i temizle
      if (statusCheckInterval.current) {
        clearInterval(statusCheckInterval.current);
        statusCheckInterval.current = null;
      }

      if (retryCount < MAX_RETRIES) {
        console.log(`🔄 Retry attempt ${retryCount + 1}/${MAX_RETRIES}`);
        setRetryCount(retryCount + 1);
        setStatus('analyzing'); // Status'u tekrar analyzing'e al
        // force_refresh: true ile tekrar dene
        setTimeout(() => {
          startMusicAnalysis(true);
        }, 2000);
      } else {
        console.log('❌ Max retry reached, showing error');
        setStatus('error');
        UTILITY.ToastMessage(Lang.MusicAnalyzing_Error_Message, true, 'error');
        setTimeout(() => {
          navigate('Main');
        }, 2000);
      }
    };

    const getStatusMessage = () => {
      switch (status) {
        case 'analyzing':
          return `${Lang.MusicAnalyzing_Analyzing}${dots}`;
        case 'error':
          return Lang.MusicAnalyzing_Error;
        default:
          return Lang.MusicAnalyzing_Processing;
      }
    };

    return (
      <View style={styles.container}>
        <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

        <View style={styles.content}>
          {/* Trumpet Icon - No rotation */}
          <View style={styles.iconContainer}>
            <Image
              source={images.trumpet2}
              style={styles.icon}
              resizeMode="contain"
            />
          </View>

          {/* Creating Icon - Tilted */}
          <View style={styles.creatingIconContainer}>
            <Image
              source={images.creating}
              style={styles.creatingIcon}
              resizeMode="contain"
            />
          </View>

          {/* Status Message */}
          <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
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
    paddingHorizontal: wp(5),
    paddingBottom: wp(32)
  },
  iconContainer: {
    width: wp(50),
    height: wp(50),
    marginBottom: hp(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: '100%',
    height: '100%',
  },
  creatingIconContainer: {
    width: wp(100),
    height: wp(100),
    marginBottom: hp(8),


    position: 'absolute',
    left: 0,
    top: 0
  },

  statusMessage: {
    fontSize: RFValue(18),
    fontFamily: FONTS.semibold,
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default MusicAnalyzing;
