import {observer} from 'mobx-react-lite';
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import {FONTS, images} from '../../constants';
import store from '../../store/store';
import CustomButton from '../uiKit/CustomButton';
import UTILITY from '../../helpers/Utility';
import * as Animatable from 'react-native-animatable';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';

const CreateMusic = observer(() => {
  const [isVisible, setIsVisible] = useState(store.CreateMusic);
  const [selectedLyrics, setSelectedLyrics] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [currentStep, setCurrentStep] = useState(1); // 1: Lyrics selection, 2: Style selection
  const [loading, setLoading] = useState(false);

  // Sözlerdeki bölüm başlıklarını (Verse, Chorus, vb.) gizle
  const cleanLyrics = React.useCallback(text => {
    if (!text) {
      return '';
    }
    // Sadece satır tamamen bölüm başlığından oluşuyorsa eşleşsin (cümle içindeki geçişleri koru)
    // Desteklenen varyasyonlar: [Chorus], (Verse 2), Final-Chorus x2, - Bridge -, Intro: vb.
    const sectionRegex =
      /^\s*-*\s*[\[\(\{«“"']?\s*(final\s*-?\s*)?(verse|chorus|pre\s*-?\s*chorus|bridge|intro|outro|hook|refrain)\s*(\d+|x\s*\d+|×\s*\d+)?\s*[\]\)\}»”"']?\s*:?-*\s*$/i;
    return text
      .split(/\r?\n/)
      .filter(line => !sectionRegex.test(line))
      .join('\n')
      .trim();
  }, []);

  // Müzik stili icon'larını döndüren fonksiyon
  const getStyleIcon = styleName => {
    const iconMap = {
      pop: '🎵',
      acoustic: '🎻',
      indie: '🎨',
      electronic: '🎛️',
      rock: '🎸',
      jazz: '🎺',
      classical: '🎼',
      hip_hop: '🎤',
      country: '🤠',
      r_and_b: '🎶',
    };
    return iconMap[styleName] || '🎵';
  };

  // Müzik stilleri - store'dan çek
  const MUSIC_STYLES =
    store.music_styles?.map(style => ({
      id: style.name,
      name: style.display_name,
      description: style.description,
      icon: getStyleIcon(style.name),
    })) || [];

  const close = () => {
    if (loading) {
      return;
    }
    setIsVisible(false);
    setTimeout(() => {
      store.update('CreateMusic', false);
    }, 400);
  };

  const handleLyricsSelect = lyrics => {
    setSelectedLyrics(lyrics);
  };

  const handleStyleSelect = style => {
    setSelectedStyle(style);
  };

  const handleNext = () => {
    if (currentStep === 1 && selectedLyrics) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const handleCreateMusic = async () => {
    try {
      setLoading(true);

      const response = await HandleRequest.handleMusicGenerate(
        store.selectedSummaryId,
        selectedLyrics.id,
        selectedStyle.id,
      );
      if (response?.success === true) {
        store.update('musicCreated', true);
        close();
        UTILITY.sleep(100);
        UTILITY.ToastMessage(
          Lang.Create_Music_Modal_Text_09,
          Lang.Create_Music_Modal_Text_12,
          false,
        );
      } else {
        store.update('customModalProps', {
          title: Lang.Create_Music_Modal_Text_13,
          description: Lang.Create_Music_Modal_Text_10,
          mainButton: {
            text: Lang.Create_Music_Modal_Text_11,
            color: store.theme?.colors?.text,
          },
        });
        UTILITY.sleep(100);
        store.update('CustomModal', true);
      }
    } catch (error) {
      console.log('handleCreateMusic Error: ', error);
    } finally {
      setLoading(false);
    }
  };

  const renderLyricsCard = ({item, index}) => {
    const isSelected = selectedLyrics?.id === item.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.lyricsCard,
          isSelected && styles.selectedCard,
          {
            backgroundColor: store.theme.colors.llmCardBackground,
            borderColor: isSelected
              ? store.isDarkMode
                ? 'white'
                : '#961BFB'
              : 'transparent',
          },
        ]}
        disabled={loading}
        onPress={() => handleLyricsSelect(item)}>
        <View style={styles.lyricsHeader}>
          <View style={styles.lyricsInfo}>
            <Text
              style={[styles.lyricsStyle, {color: store.theme.colors.text}]}>
              {Lang.Create_Music_Modal_Text_01.toUpperCase()} {index + 1}
            </Text>
            <Text
              style={[
                styles.lyricsMood,
                {color: store.theme.colors.textSecondary},
              ]}>
              {item.mood} • {item.tempo}
            </Text>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={[styles.scoreText, {color: store.theme.colors.text}]}>
              {item.suitability_score}%
            </Text>
          </View>
        </View>

        <Text style={[styles.lyricsText, {color: store.theme.colors.text}]}>
          {cleanLyrics(item.lyrics)}
        </Text>

        <Animatable.View style={styles.checkboxContainer}>
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: isSelected
                  ? store.isDarkMode
                    ? 'white'
                    : '#961BFB'
                  : 'transparent',
              },
            ]}>
            {isSelected && (
              <Image
                tintColor={store.isDarkMode ? 'black' : 'white'}
                source={images.check}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            )}
          </View>
        </Animatable.View>
      </TouchableOpacity>
    );
  };

  const renderStyleCard = ({item}) => {
    const isSelected = selectedStyle?.id === item.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.styleCard,
          isSelected && styles.selectedCard,
          {
            backgroundColor: store.theme.colors.llmCardBackground,
            borderColor: isSelected
              ? store.isDarkMode
                ? 'white'
                : '#961BFB'
              : 'transparent',
          },
        ]}
        disabled={loading}
        onPress={() => handleStyleSelect(item)}>
        <Text style={styles.styleIcon}>{item.icon}</Text>

        <View style={styles.styleTextContainer}>
          <Text style={[styles.styleName, {color: store.theme.colors.text}]}>
            {item.name}
          </Text>
          <Text
            style={[
              styles.styleDescription,
              {color: store.theme.colors.textSecondary},
            ]}>
            {item.description}
          </Text>
        </View>

        <Animatable.View
          style={[styles.checkboxContainer, {alignSelf: 'center'}]}>
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: isSelected
                  ? store.isDarkMode
                    ? 'white'
                    : '#961BFB'
                  : 'transparent',
              },
            ]}>
            {isSelected && (
              <Image
                tintColor={store.isDarkMode ? 'black' : 'white'}
                source={images.check}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            )}
          </View>
        </Animatable.View>
      </TouchableOpacity>
    );
  };

  const ButtonLayout = React.useCallback(() => {
    if (currentStep === 1) {
      return (
        <CustomButton
          disabled={loading || !selectedLyrics}
          colors={
            store.isDarkMode ? ['#FAFAFA', '#FAFAFA'] : ['#141414', '#141414']
          }
          buttonStyle={{
            height: hp(7),
            opacity: selectedLyrics ? 1 : 0.8,
          }}
          textStyle={{
            fontFamily: FONTS.regular,
            fontSize: RFValue(13),
            color: store.theme.colors.crossText,
          }}
          text={Lang.Create_Music_Modal_Text_08}
          onPress={handleNext}
        />
      );
    } else {
      return (
        <View style={styles.buttonContainer}>
          <CustomButton
            disabled={loading}
            colors={
              store.isDarkMode ? ['#FAFAFA', '#FAFAFA'] : ['#141414', '#141414']
            }
            buttonStyle={{
              height: hp(7),
              opacity: 0.8,
              width: wp(43),
            }}
            textStyle={{
              fontFamily: FONTS.regular,
              fontSize: RFValue(13),
              color: store.theme.colors.crossText,
            }}
            text={Lang.Create_Music_Modal_Text_07}
            onPress={handleBack}
          />
          <CustomButton
            loading={loading}
            colors={
              store.isDarkMode ? ['#FAFAFA', '#FAFAFA'] : ['#141414', '#141414']
            }
            buttonStyle={{
              height: hp(7),
              opacity: selectedStyle ? 1 : 0.8,
              width: wp(43),
            }}
            textStyle={{
              fontFamily: FONTS.regular,
              fontSize: RFValue(13),
              color: store.theme.colors.crossText,
            }}
            text={Lang.Create_Music_Modal_Text_06}
            onPress={handleCreateMusic}
            disabled={loading || !selectedStyle}
          />
        </View>
      );
    }
  }, [
    currentStep,
    loading,
    selectedLyrics,
    selectedStyle,
    handleBack,
    handleCreateMusic,
    handleNext,
  ]);

  return (
    <Modal
      onBackdropPress={() => {
        if (!loading) {
          close();
        }
      }}
      isVisible={isVisible}
      animationType={ModalAnimationType.SLIDE_FROM_BOTTOM}
      position={ModalPosition.BOTTOM}
      swipeDirection={SwipeDirection.BOTTOM}
      animationInTiming={800}
      animationOutTiming={400}
      backdropColor="rgba(0, 0, 0, 0.8)">
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme.colors.background},
        ]}>
        <Image
          resizeMode="cover"
          source={images.premiumBg}
          style={{
            width: wp(105),
            height: hp(15),
            position: 'absolute',
            borderTopRightRadius: wp(10),
            borderTopLeftRadius: wp(10),
          }}
        />

        <View style={styles.header}>
          <TouchableOpacity
            disabled={loading}
            style={{
              width: wp(10),
              height: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(100),
              backgroundColor: !store.isDarkMode
                ? 'rgba(255,255,255,0.6)'
                : 'rgba(0,0,0,0.3)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.3)',
            }}
            onPress={() => {
              if (!loading) {
                UTILITY.Vibrate('soft');
                close();
              }
            }}>
            <Image
              tintColor={store.theme.colors.text}
              resizeMode="contain"
              source={images.closeIcon}
              style={[styles.headerIcon]}
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, {color: store.theme.colors.text}]}>
          {currentStep === 1
            ? Lang.Create_Music_Modal_Text_02
            : Lang.Create_Music_Modal_Text_03}
        </Text>

        <Text
          style={[styles.subtitle, {color: store.theme.colors.textSecondary}]}>
          {currentStep === 1
            ? Lang.Create_Music_Modal_Text_04
            : Lang.Create_Music_Modal_Text_05}
        </Text>

        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>
          {currentStep === 1
            ? store.selectedMusic.map((item, index) =>
                renderLyricsCard({item, index}),
              )
            : MUSIC_STYLES.map(item => renderStyleCard({item}))}
        </ScrollView>

        <ButtonLayout />
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    width: wp(100),
    backgroundColor: '#ffffff',
    borderRadius: wp(4),
    alignItems: 'center',
    paddingVertical: hp(3),
    paddingHorizontal: wp(4),
    position: 'absolute',
    bottom: hp(-2),
    paddingBottom: hp(5),
    borderTopRightRadius: wp(7),
    borderTopLeftRadius: wp(7),
    height: hp(95),
  },
  header: {
    width: wp(100),
    alignItems: 'flex-end',
    paddingHorizontal: wp(6),
  },
  headerIcon: {
    width: wp(3),
    height: hp(3),
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(18),
    textAlign: 'center',
    marginTop: hp(3),
    marginBottom: hp(1),
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    textAlign: 'center',
    marginBottom: hp(3),
    paddingHorizontal: wp(4),
  },
  scrollContainer: {
    width: wp(100),
    maxHeight: hp(60),
  },
  scrollContent: {
    paddingHorizontal: wp(4),
    paddingBottom: hp(2),
  },
  lyricsCard: {
    width: wp(92),
    borderRadius: wp(3),
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: hp(2),
    padding: wp(4),
    backgroundColor: '#121212',
  },
  styleCard: {
    width: wp(92),
    height: hp(12),
    borderRadius: wp(3),
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    backgroundColor: '#121212',
  },
  selectedCard: {
    borderWidth: 2,
  },
  lyricsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  lyricsInfo: {
    flex: 1,
  },
  lyricsStyle: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(12),
  },
  lyricsMood: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(10),
    marginTop: hp(0.2),
  },
  scoreContainer: {
    backgroundColor: 'rgba(150, 27, 251, 0.2)',
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.5),
    borderRadius: wp(2),
  },
  scoreText: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(10),
  },
  lyricsText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(11),
    lineHeight: hp(2.5),
    marginBottom: hp(1),
  },
  styleIcon: {
    fontSize: wp(8),
    marginRight: wp(3),
  },
  styleTextContainer: {
    flex: 1,
  },
  styleName: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(14),
    marginBottom: hp(0.5),
  },
  styleDescription: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(11),
  },
  checkboxContainer: {
    marginRight: wp(2),
    alignSelf: 'flex-end',
  },
  checkbox: {
    width: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    width: wp(2.5),
    height: wp(2.5),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: wp(90),
  },
});

export default CreateMusic;
