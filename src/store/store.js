import AsyncStorage from '@react-native-async-storage/async-storage';
import { action, makeAutoObservable, reaction } from 'mobx';
import {
  makePersistable,
  clearPersistedStore,
  configurePersistable,
  getPersistedStore,
  stopPersisting,
} from 'mobx-persist-store';
import { lightTheme, darkTheme } from '../constants/theme';
import TR from '../ConservationData/tr';
import EN from '../ConservationData/en';

configurePersistable(
  {
    storage: AsyncStorage,
    expireIn: 86400000,
    removeOnExpiration: false,
    stringify: true,
    debugMode: false,
  },
  { delay: 100, fireImmediately: false },
);
class Store {
  appSettings = {};
  deviceId = '';
  appLang = 'tr';
  oneSignalId = '';
  userData = {};
  completePersistLoading = false;
  userToken = '';
  analysis_summaries = [];
  chatData = null;
  newSummaryFilePath = '';
  newSummaryType = null;
  selectedSummary = {
    id: null,
    title: null,
  };
  appConfig = {};
  selectedSummaryId = null;
  isDrawerVisible = false;
  mute = true;
  onboardingCompleted = false;
  sound = {};
  isPlaying = false;
  alreadyPlayed = 0;
  availableOnpress = true;
  isShowPremiumModal = false;
  isRating = false;
  isBanned = false;

  isSnapShotModalVisible = false;
  demoSummaryData = this.appLang === 'tr' ? TR : EN;
  selectedSummaryData = {};
  dataIsDemo = false;

  ParticiapantList = [];
  selectedParticiapant = null;

  LayoutPremiumStatus = {};
  // ⭐⭐ PREMIUM PROPERTIES ⭐⭐ //

  isPremium = false;
  availablePackagesWeekly = [];
  availablePackagesWeeklyDiscount = [];
  availablePackagesAnnual = [];
  selectedPremiumPackage = 'WEEKLY';
  selectedPremiumButton = 'WEEKLY';
  selectedModalPackage = 'ANNUAL';
  selectedModalButton = 'ANNUAL';
  selectedDiscountPackage = 'CUSTOM';
  selectedDiscountButton = 'CUSTOM';
  restoreOfMessage = '';
  isPremiumDiscount = false;
  premiumBackCount = 0;
  notificationPermission = false;
  isNotificationOn = false;
  conversationLoading = false;
  music_styles = [];
  selectedMusic = null;
  musicStatusNotification = false;
  storyMusic = {
    sound: null,
    cleanupAudio: null,
    loadAndPlayAudio: null,
  };
  storyMute = false;
  notId = null;

  // ⭐⭐ MUSIC HISTORY ⭐⭐ //
  musicHistory = {
    musics: [],
    favorites: [],
    recent: [],
    whatsapp: [],
    pagination: {},
    lastFetchTime: null,
  };

  musicFavorites = {
    favorites: [],
    pagination: {},
    lastFetchTime: null,
  };

  // ⭐⭐ COLLECTION PROPERTIES ⭐⭐ //
  collections = [];
  selectedCollection = null;
  CreateCollectionModal = false;
  AddMusicToCollectionModal = false;

  // ⭐⭐ MODAL PROPERTIES ⭐⭐ //
  LoadingModal = false;
  LanguageModal = false;
  ConversationModal = false;
  RestoreModal = false;
  RateModal = false;
  PremiumModal = false;
  EditSummary = false;
  SelectParticiapant = false;
  CreateMusic = false;
  CustomModal = false;
  CreateCollectionModal = false;
  AddMusicToCollectionModal = false;
  isDarkMode = false;
  theme = lightTheme; // Default olarak light theme
  mainTheme = null;
  customModalProps = {
    title: '',
    description: '',
    mainButton: {
      text: '',
      color: '',
    },
    buttons: [
      {
        text: '',
        color: '',
        onPress: () => { },
      },
    ],
  };
  musicCreated = false;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
    makePersistable(this, {
      name: 'Store',
      properties: [
        'isPremium',
        'availablePackges',
        'userData',
        'appLang',
        'oneSignalId',
        'isDarkMode',
        'theme',
        'chatData',
        'onboardingCompleted',
        'premiumBackCount',
        'isPremiumDiscount',
      ],
      storage: AsyncStorage,
    });

    setTimeout(
      action(() => {
        this.completePersistLoading = true;
      }),
      1000,
    );
  }

  toggleTheme = () => {
    this.isDarkMode = !this.isDarkMode;
    this.theme = this.isDarkMode ? darkTheme : lightTheme;
  };

  setTheme = isDark => {
    this.isDarkMode = isDark;
    this.theme = isDark ? darkTheme : lightTheme;
  };

  async clearStoredDate() {
    await clearPersistedStore(this);
  }

  async getStoredData() {
    return getPersistedStore(this);
  }

  async stopStore() {
    stopPersisting(this);
  }

  update = async (key, data) => {
    this[key] = data;
  };

  updateChild = async (key, child, data) => {
    this[key][child] = data;
  };
}

const store = new Store();
export default store;
