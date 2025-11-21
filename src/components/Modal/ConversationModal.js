import { observer } from 'mobx-react-lite';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { hp, RFValue, wp } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import store from '../../store/store';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';

const ConversationModal = observer(() => {
  const navigation = useNavigation();
  const [isVisible, setIsVisible] = useState(store.ConversationModal);
  const [selectedCard, setSelectedCard] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsVisible(store.ConversationModal);
  }, [store.ConversationModal]);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('ConversationModal', false);
      setSelectedCard(null);
    }, 400);
  };

  const handleCardSelect = id => {
    setSelectedCard(id);
  };

  const DATA = [
    {
      id: 1,
      type: 'romantic',
      icon: '❤️',
      iconBg: '#8B2E3C',
      title: Lang.ConversationModal_Type_Romantic,
      description: '',
    },
    {
      id: 2,
      type: 'friendship',
      icon: '👯',
      iconBg: '#8B7A2E',
      title: Lang.ConversationModal_Type_Friendship,
      description: '',
    },
    {
      id: 3,
      type: 'group',
      icon: '🎉',
      iconBg: '#5E2E8B',
      title: Lang.ConversationModal_Type_Group,
      description: '',
    },
    {
      id: 4,
      type: 'family',
      icon: '💜',
      iconBg: '#5E2E8B',
      title: Lang.ConversationModal_Type_Family,
      description: '',
    },
    {
      id: 5,
      type: 'work',
      icon: '🐻',
      iconBg: '#5E3E2E',
      title: Lang.ConversationModal_Type_Work,
      description: '',
    },
  ];

  const handleCreateSummary = async () => {
    try {
      const selectedType = DATA.find(item => item.id === selectedCard)?.type;
      store.update('newSummaryType', selectedType);

      if (selectedCard) {
        const data = {
          file: store.newSummaryFilePath,
          type: store.newSummaryType,
        };

        const response = await HandleRequest.handleUploadFile(data);

        if (response?.error) {
          close();
          /*  UTILITY.ToastMessage(Lang.error, Lang.error_message_3, true); */
          Alert.alert(Lang.error, Lang.error_message_3);
          throw new Error(response?.error);
        }

        // Participants kontrolü - hem nested hem de direkt yapı için güvenli
        const participants = response?.analysis?.participants;
        let participantCount = 0;

        if (participants) {
          // Eğer participants.participants varsa (nested yapı)
          if (participants.participants) {
            participantCount = Object.keys(participants.participants).length;
          }
          // Eğer participants bir array ise
          else if (Array.isArray(participants)) {
            participantCount = participants.length;
          }
          // Eğer participants bir object ise
          else if (typeof participants === 'object') {
            participantCount = Object.keys(participants).length;
          }
        }

        if (participantCount < 2) {
          close();
          /*  UTILITY.ToastMessage(Lang.error, Lang.error_message_2, true); */
          Alert.alert(Lang.error, Lang.error_message_2);
          throw new Error(Lang.error_message);
        }
        const summaryData = {
          id: response?.analysis?.id,
          title: response?.analysis?.title,
        };
        store.update('selectedSummary', summaryData);
        store.update('ParticiapantList', response?.analysis.participants);
        close();

        // Upload başarılı, müzik analizi için yönlendir
        navigation.reset({
          index: 0,
          routes: [{
            name: 'MusicAnalyzing',
            params: { analysisId: response?.analysis?.id }
          }],
        });

        /*   setTimeout(() => {
          navigation.navigate('Analyze');
        }, 400); */
      }
    } catch (error) {
      console.log('handleCreateSummary Error: ', error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const renderCard = ({ item }) => {
    const isSelected = selectedCard === item.id;

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.card,
          isSelected && styles.selectedCard,
        ]}
        disabled={loading}
        onPress={() => {
          UTILITY.Vibrate('soft');
          handleCardSelect(item.id);
        }}>
        <View style={[styles.iconCircle, { backgroundColor: item.iconBg }]}>
          <Text style={styles.iconText}>{item.icon}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.title}</Text>
      </TouchableOpacity>
    );
  };

  const ButtonLayout = React.useCallback(() => {
    return (
      <TouchableOpacity
        style={[
          styles.continueButton,
          (!selectedCard || loading) && styles.continueButtonDisabled,
        ]}
        onPress={() => {
          if (selectedCard && !loading) {
            UTILITY.Vibrate('soft');
            setLoading(true);
            handleCreateSummary();
          }
        }}
        disabled={loading || !selectedCard}>
        {loading ? (
          <ActivityIndicator size="small" color="#1A1B2E" />
        ) : (
          <Text style={styles.continueButtonText}>{Lang.ConversationModal_Continue}</Text>
        )}
      </TouchableOpacity>
    );
  }, [loading, selectedCard]);

  return (
    <Modal
      visible={isVisible}
      transparent={false}
      animationType="slide"
      onRequestClose={() => {
        if (!loading) {
          close();
        }
      }}>
      <View style={styles.container}>
        <StatusBar backgroundColor="#1A1B2E" barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            disabled={loading}
            style={styles.closeButton}
            onPress={() => {
              if (!loading) {
                UTILITY.Vibrate('soft');
                close();
              }
            }}>
            <Image
              source={images.closeIcon}
              style={styles.closeIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>{Lang.ConversationModal_Title}</Text>
        <Text style={styles.subtitle}>
          {Lang.ConversationModal_Subtitle}
        </Text>

        {/* Cards */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.cardsContainer}>
          {DATA.map(item => renderCard({ item }))}
        </ScrollView>

        {/* Button */}
        <View style={styles.buttonContainer}>
          <ButtonLayout />
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1B2E',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : hp(6),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    marginBottom: hp(4),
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
  title: {
    fontSize: RFValue(20),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: hp(1.5),
    paddingHorizontal: wp(5),
  },
  subtitle: {
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: hp(4),
    paddingHorizontal: wp(5),
    lineHeight: hp(2.5),
  },
  cardsContainer: {
    paddingHorizontal: wp(5),
    paddingBottom: hp(2),
  },
  card: {
    width: '100%',
    height: hp(8),
    borderRadius: wp(4),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    backgroundColor: '#1E1F32',
    marginBottom: hp(2),
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#F4C430',
  },
  iconCircle: {
    width: wp(12),
    height: wp(12),
    borderRadius: wp(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3),
  },
  iconText: {
    fontSize: RFValue(20),
  },
  cardTitle: {
    fontSize: RFValue(13),
    fontFamily: FONTS.semibold,
    color: '#FFFFFF',
  },
  buttonContainer: {
    paddingHorizontal: wp(5),
    paddingBottom: Platform.OS === 'ios' ? hp(5) : hp(3),
    backgroundColor: '#1A1B2E',
  },
  continueButton: {
    width: '100%',
    height: hp(7),
    borderRadius: wp(6),
    backgroundColor: '#F4C430',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
    color: '#1A1B2E',
  },
});

export default ConversationModal;
