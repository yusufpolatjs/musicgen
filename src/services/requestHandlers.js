import { Alert, Platform } from 'react-native';
import appConfig from '../config/appConfig';
import ENDPOINTS from './appEndpoints';
import Lang from '../language';
import store from '../store/store';

const HandleRequest = {
  checkAnalysisSummaries: async analysis_summaries => {
    try {
      const newAnalysis_summaries = analysis_summaries.filter(item => {
        if (item?.item_count !== 0 && item?.first_date && item?.last_date) {
          return item;
        } else {
          HandleRequest.handleDeleteSummary(item?.id);
        }
      });

      return newAnalysis_summaries;
    } catch (error) {
      console.error('Check Analysis Summaries hatası:', error);
      return false;
    }
  },
  handleAppInit: async (navigate, replace) => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;
      const country = appConfig.deviceCountry;
      const LayoutPremiumStatus = {
        SummaryIntro: false,
        StoryBeginning: false,
        StoryBeginningTime: false,
        TotalMessage: false,
        TotalMedia: false,
        MostActivePerson: false,
        MostActiveDay: true,
        MostActiveStreak: true,
        HourlyActivity: true,
        DayPeriods: true,
        FavoriteTime: true,
        MostUsedWords: true,
        MostUsedWordsPerson: true,
        MostUsedEmojis: true,
        MostUsedEmojisPerson: true,
        LongestMessage: true,
        EmotionalExpressions: true,
        AverageResponseTime: true,
        ConversationInitiators: true,
        LongestSilence: true,
        CommonPhrases: true,
        QuestionAnalysis: true,
        ParticipantAnalysis: true,
        CommunicationPatterns: true,
        SilencePeriodsAnalysis: true,
        WorkCollaborationAnalysis: true,
        FriendshipAnalysis: true,
        ConflictResolutionPatterns: true,
        FamilyDynamicsAnalysis: true,
        SilencePeriods: true,
        RelationshipAnalysis: true,
        LongTermOutlook: true,
      };

      const response = await ENDPOINTS.appConnect({
        device_id,
        platform,
        country,
        language: store.appLang,
      });
      if (response?.status === 200) {
        const {
          analysis_summaries,
          packages,
          user,
          config,
          layout_premium_status,
          music_styles,
        } = response?.data?.result;
        const newAnalysis_summaries =
          await HandleRequest.checkAnalysisSummaries(analysis_summaries);

        store.update('analysis_summaries', newAnalysis_summaries);
        store.update('music_styles', music_styles);
        store.update('availablePackages', packages);
        store.update('userData', user);
        store.update('isPremium', user?.is_premium);
        store.update('isRating', user?.is_rated);
        store.update('isBanned', user?.is_banned);
        store.update('appConfig', config);
        store.update('freeTrial', config?.free_trial || false);
        store.update('rateForce', config?.rate_module || false);
        store.update(
          'LayoutPremiumStatus',
          Object.keys(layout_premium_status)?.length < 1
            ? LayoutPremiumStatus
            : layout_premium_status,
        );

        if (user?.is_banned) {
          Alert.alert(Lang.Error_002, Lang.Error_010);
        }

        // Fetch music history and favorites
        HandleRequest.fetchMusicHistory();
        HandleRequest.fetchMusicFavorites();

        if (!store.onboardingCompleted) {
          replace('Onboarding');
        } else {
          replace('Main');
        }
      } else {
        return;
      }
    } catch (err) {
      console.log('err', err);
    }
  },
  handleSummaryDetail: async id => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const data = {
        device_id,
        analysis_id: id,
      };

      const response = await ENDPOINTS.summaryDetail(data);
      return response?.data;
    } catch (error) {
      console.error('Summary hatası:', error);
      return false;
    }
  },
  handleDeleteSummary: async id => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const data = {
        device_id,
        analysis_id: id,
      };

      const response = await ENDPOINTS.deleteSummary(data);
      return response?.data;
    } catch (error) {
      console.error('Summary silme hatası:', error);
      return false;
    }
  },
  handleClearSummary: async () => {
    try {
      store.update('analysis_summaries', []);
      const device_id = await appConfig.uniqueDeviceID;
      const data = {
        device_id,
        platform: Platform.OS,
      };
      const response = await ENDPOINTS.clearSummary(data);
      return response?.data;
    } catch (error) {
      console.error('Summary silme hatası:', error);
      return false;
    }
  },
  handleEditParticipant: async data => {
    try {
      const { summaryId, title, ownerParticipantId } = data;
      const device_id = await appConfig.uniqueDeviceID;
      const name = Lang.me;
      const summaryData = {
        device_id: device_id,
        analysis_id: summaryId,
        data: {
          title: title,
          user_participant_id: ownerParticipantId,
          participants: {
            [ownerParticipantId]: name,
          },
        },
      };

      const response = await ENDPOINTS.editParticipant(summaryData);
      return response?.data;
    } catch (error) {
      console.error('Participant edit hatası:', error);
      return false;
    }
  },
  handleAdvancedAnalysis: async summaryId => {
    try {
      const device_id = await appConfig.uniqueDeviceID;

      const response = await ENDPOINTS.adventedAnalysis({
        device_id,
        analysis_id: summaryId,
      });
      return response?.data;
    } catch (error) {
      console.error('Advanced analysis hatası:', error);
      return false;
    }
  },
  handleAnalyzeMusic: async (summaryId, forceRefresh = false) => {
    try {
      console.log('🎵 handleAnalyzeMusic başladı, summaryId:', summaryId, 'forceRefresh:', forceRefresh);
      const device_id = await appConfig.uniqueDeviceID;
      console.log('📱 device_id:', device_id);

      const response = await ENDPOINTS.analyzeMusic({
        device_id,
        platform: Platform.OS,
        analysis_id: summaryId,
        force_refresh: forceRefresh,
      });

      console.log('📥 Analyze Music response:', response);
      return response?.data;
    } catch (error) {
      console.error('❌ Analyze Music hatası:', error);
      console.error('Error stack:', error.stack);
      return false;
    }
  },
  handleMusicGenerate: async (summaryId, versionId, style) => {
    try {
      console.log('🔥 handleMusicGenerate (burn) başladı');

      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;

      const requestBody = {
        device_id,
        platform,
        analysis_id: summaryId,
        song_version_id: versionId,
        style: style,
      };

      console.log('📋 Music Generate Request Details:');
      console.log('  - Device ID:', device_id);
      console.log('  - Platform:', platform);
      console.log('  - Analysis ID:', summaryId);
      console.log('  - Song Version ID:', versionId);
      console.log('  - Style:', style);
      console.log('📦 Full Request Body:', JSON.stringify(requestBody, null, 2));

      const response = await ENDPOINTS.musicGenerate(requestBody);

      console.log('📥 Response Status:', response?.status);
      console.log('📥 Response Data:', JSON.stringify(response?.data, null, 2));

      // Check for premium_required error
      if (response?.data?.premium_required === true) {
        return {
          success: false,
          error: 'premium_required',
          message: response?.data?.message,
        };
      }

      // Check for limit_expired error
      if (response?.data?.limit_expired === true) {
        store.update('limitResetDate', response?.data?.reset_date);
        store.update('LimitExpiredModal', true);
        return {
          success: false,
          error: 'limit_expired',
          message: response?.data?.message,
          reset_date: response?.data?.reset_date,
        };
      }

      return response?.data;
    } catch (error) {
      console.error('❌ Music Generate hatası:', error);
      console.error('Error stack:', error.stack);
      return false;
    }
  },
  handleMusicStatus: async summaryId => {
    try {
      console.log('🔍 handleMusicStatus başladı, summaryId:', summaryId);
      const device_id = await appConfig.uniqueDeviceID;

      const response = await ENDPOINTS.musicStatus({
        device_id,
        platform: Platform.OS,
        analysis_id: summaryId,
      });

      console.log('📥 Music Status response:', response);
      return response?.data;
    } catch (error) {
      console.error('❌ Music Status hatası:', error);
      console.error('Error stack:', error.stack);
      return false;
    }
  },
  handleRate: async () => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const response = await ENDPOINTS.rate({
        device_id: device_id,
      });
      if (response?.status === 200) {
        store.update('userData', response?.data?.result?.user);
        store.update('isRating', response?.data?.result?.user?.is_rated);
      }
      return response?.data;
    } catch (error) {
      console.error('Rate hatası:', error);
      return false;
    }
  },
  handleCheckPremium: async () => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;
      const response = await ENDPOINTS.checkPremium({
        device_id,
        platform
      });

      if (response?.data?.status === 'success') {
        const isPremium = response?.data?.is_premium === true;
        store.update('isPremium', isPremium);
      }

      return response?.data;
    } catch (error) {
      console.error('Premium hatası:', error);
      return false;
    }
  },
  handleUploadFile: async (fileUriOrData, conversationType) => {
    try {
      console.log('📤 handleUploadFile başladı');

      let fileUri, convType;

      // Eski API (data object) veya yeni API (fileUri, conversationType) kontrolü
      if (typeof fileUriOrData === 'object' && fileUriOrData.file) {
        // Eski API: {file: '...', type: '...'}
        fileUri = fileUriOrData.file;
        convType = fileUriOrData.type;
        console.log('📁 Eski API kullanılıyor - file:', fileUri, 'type:', convType);
      } else {
        // Yeni API: (fileUri, conversationType)
        fileUri = fileUriOrData;
        convType = conversationType;
        console.log('📁 Yeni API kullanılıyor - fileUri:', fileUri, 'conversationType:', convType);
      }

      // Null check for fileUri
      if (!fileUri) {
        console.error('❌ fileUri is undefined or null!');
        return false;
      }

      const device_id = await appConfig.uniqueDeviceID;
      console.log('📱 device_id:', device_id);

      const formData = new FormData();

      formData.append('device_id', device_id);
      formData.append('platform', Platform.OS);
      formData.append('source_type', 'whatsapp');
      formData.append('conversation_type', convType);

      const fileName = fileUri.split('/').pop();
      const fileType = fileName.endsWith('.zip') ? 'application/zip' : 'text/plain';

      console.log('📄 fileName:', fileName);
      console.log('📋 fileType:', fileType);

      // Platform-specific file object
      let fileObject = {};
      if (Platform.OS === 'ios') {
        fileObject = {
          uri: fileUri,
          type: fileType,
          name: fileName,
        };
      } else {
        fileObject = {
          uri: fileUri.startsWith('file://') ? fileUri : `file://${fileUri}`,
          type: fileType,
          name: fileName.endsWith('.zip') ? fileName : `${fileName}.zip`,
        };
      }

      formData.append('source_file', fileObject);

      console.log('🌐 API çağrısı yapılıyor...');
      const response = await ENDPOINTS.uploadFile(formData);
      console.log('✅ API response:', response);
      console.log('📊 Response data:', response?.data);

      return response?.data;
    } catch (error) {
      console.error('❌ File Upload hatası:', error);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      return false;
    }
  },
  fetchMusicHistory: async () => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;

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

        return response?.data;
      }

      return false;
    } catch (error) {
      console.error('Music history fetch hatası:', error);
      return false;
    }
  },
  fetchMusicFavorites: async () => {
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

        // Store'a kaydet
        store.update('musicFavorites', {
          favorites,
          pagination,
          lastFetchTime: new Date().toISOString(),
        });

        return response?.data;
      }

      return false;
    } catch (error) {
      console.error('Music favorites fetch hatası:', error);
      return false;
    }
  },

  // Collection Handlers
  getCollections: async (data) => {
    try {
      const response = await ENDPOINTS.getCollections(data);
      return response;
    } catch (error) {
      console.error('Get Collections error:', error);
      return false;
    }
  },
  createCollection: async (data) => {
    try {
      const response = await ENDPOINTS.createCollection(data);
      return response;
    } catch (error) {
      console.error('Create Collection error:', error);
      return false;
    }
  },
  getCollectionDetail: async (collectionId, data) => {
    try {
      const response = await ENDPOINTS.getCollectionDetail(collectionId, data);
      return response;
    } catch (error) {
      console.error('Get Collection Detail error:', error);
      return false;
    }
  },
  addMusicToCollection: async (collectionId, data) => {
    try {
      const response = await ENDPOINTS.addMusicToCollection(collectionId, data);
      return response;
    } catch (error) {
      console.error('Add Music To Collection error:', error);
      return false;
    }
  },
  removeMusicFromCollection: async (collectionId, musicId, data) => {
    try {
      const response = await ENDPOINTS.removeMusicFromCollection(collectionId, musicId, data);
      return response;
    } catch (error) {
      console.error('Remove Music From Collection error:', error);
      return false;
    }
  },
  deleteCollection: async (collectionId, data) => {
    try {
      const response = await ENDPOINTS.deleteCollection(collectionId, data);
      return response;
    } catch (error) {
      console.error('Delete Collection error:', error);
      return false;
    }
  },

  // Direct Music Creation Handler
  createDirectMusic: async (musicData) => {
    try {
      const device_id = await appConfig.uniqueDeviceID;
      const platform = Platform.OS;

      const requestData = {
        device_id,
        platform,
        ...musicData,
      };

      console.log('Music Data', musicData)

      const response = await ENDPOINTS.createDirectMusic(requestData);

      // Check for premium_required error
      if (response?.data?.premium_required === true) {
        // Don't open modal, let the screen handle navigation
        return {
          success: false,
          error: 'premium_required',
          message: response?.data?.message,
        };
      }

      // Check for limit_expired error
      if (response?.data?.limit_expired === true) {
        store.update('limitResetDate', response?.data?.reset_date);
        store.update('LimitExpiredModal', true);
        return {
          success: false,
          error: 'limit_expired',
          message: response?.data?.message,
          reset_date: response?.data?.reset_date,
        };
      }

      // Success case
      if (response?.data?.success === true) {
        return {
          success: true,
          data: response?.data?.data,
        };
      }

      // Generic error
      return {
        success: false,
        error: 'generic',
        message: response?.data?.message || 'Music creation failed',
      };
    } catch (error) {
      console.error('Create Direct Music error:', error);
      return {
        success: false,
        error: 'exception',
        message: error.message,
      };
    }
  },
};

export default HandleRequest;
