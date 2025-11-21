import {observer} from 'mobx-react-lite';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ImageBackground,
  ScrollView,
  Platform,
  Pressable,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Modal, {
  ModalAnimationType,
  ModalPosition,
  SwipeDirection,
} from '../Library/Modal';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import {FONTS, images} from '../../constants';
import Lang from '../../language';
import store from '../../store/store';
import CustomButton from '../uiKit/CustomButton';
import HandleRequest from '../../services/requestHandlers';
import * as Animatable from 'react-native-animatable';

const SelectParticiapant = observer(() => {
  const navigation = useNavigation();
  const [isVisible, setIsVisible] = useState(store.SelectParticiapant);
  const [selectedParticipants, setSelectedParticipants] = useState({});
  const [participantsList, setParticipantsList] = useState([]);
  const [loading, setLoading] = useState(false);
  // ParticiapantList verisini düzenle
  useEffect(() => {
    if (store.ParticiapantList && store.ParticiapantList.participants) {
      const formattedParticipants = Object.entries(
        store.ParticiapantList.participants,
      ).map(([id, data]) => ({
        id,
        name: data.display_name || data.original_name || 'İsimsiz Katılımcı',
        messageCount: data.message_count || 0,
        percentage: data.percentage || 0,
      }));
      setParticipantsList(formattedParticipants);
    }
  }, []);

  const close = () => {
    setIsVisible(false);
    setTimeout(() => {
      store.update('SelectParticiapant', false);
    }, 400);
  };

  const handleParticipantSelect = participant => {
    setSelectedParticipants(participant);
  };

  const handleStartAnalyze = async () => {
    try {
      if (selectedParticipants.id) {
        await HandleRequest.handleEditParticipant({
          summaryId: store.selectedSummary?.id,
          title: store.selectedSummary?.title,
          ownerParticipantId: selectedParticipants.id,
        });

        if (store.isPremium) {
          store.update('notId', store.selectedSummary?.id);
          await HandleRequest.handleAdvancedAnalysis(store.selectedSummary?.id);
          await HandleRequest.handleAnalyzeMusic(store.selectedSummary.id);
        }
        store.update('selectedParticiapant', selectedParticipants.id);
        close();
      }
    } catch (error) {
      console.log('handleStartAnalyze Error: ', error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  const renderParticipant = ({item}) => {
    const isSelected = selectedParticipants.id === item.id;

    return (
      <Pressable
        style={[
          styles.participantCard,
          {
            backgroundColor: store.theme.colors.llmCardBackground,

            borderColor: isSelected
              ? store.isDarkMode
                ? 'white'
                : '#961BFB'
              : 'transparent',
          },
        ]}
        onPress={() => handleParticipantSelect(item)}>
        <View style={styles.participantTextContainer}>
          <Text
            style={[styles.participantName, {color: store.theme.colors.text}]}>
            {item.name}
          </Text>
        </View>
        <View style={styles.checkboxContainer}>
          <View style={styles.checkboxContainer}>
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
          </View>
        </View>
      </Pressable>
    );
  };

  const ButtonLayout = React.useCallback(() => {
    return (
      <CustomButton
        colors={
          store.isDarkMode ? ['#FAFAFA', '#FAFAFA'] : ['#141414', '#141414']
        }
        buttonStyle={{
          marginTop: hp(1),
          height: hp(8),
          opacity: selectedParticipants.id > 0 ? 1 : 0.5,
        }}
        textStyle={{
          fontFamily: FONTS.regular,
          fontSize: RFValue(13),
          color: store.theme.colors.crossText,
        }}
        text={Lang.select_participant_modal_button}
        onPress={() => {
          setLoading(true);
          handleStartAnalyze();
        }}
        loading={loading}
        disabled={!selectedParticipants.id || loading}
      />
    );
  }, [loading, selectedParticipants]);

  return (
    <Modal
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
            height: hp(20),
            position: 'absolute',
            borderTopRightRadius: wp(10),
            borderTopLeftRadius: wp(10),
          }}
        />

        <Text style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.select_participant_modal_title}
        </Text>

        <View style={styles.participantsContainer}>
          <FlatList
            data={participantsList}
            renderItem={renderParticipant}
            keyExtractor={item => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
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
    paddingBottom: hp(5),
    borderTopRightRadius: wp(7),
    borderTopLeftRadius: wp(7),
    maxHeight: hp(80),
  },
  header: {
    width: wp(100),
    alignItems: 'flex-start',
    paddingHorizontal: wp(6),
  },
  headerIcon: {
    width: wp(4),
    height: hp(4),
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: RFValue(18),
    textAlign: 'center',
    marginTop: hp(15),
    marginBottom: hp(3),
  },
  participantsContainer: {
    width: wp(100),
    paddingHorizontal: wp(4),
    maxHeight: hp(50),
  },
  listContent: {
    paddingBottom: hp(2),
  },
  participantCard: {
    width: wp(92),
    borderRadius: wp(3),
    paddingVertical: hp(2),
    paddingHorizontal: wp(3),
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    textAlignVertical: 'center',
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: hp(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedCard: {
    borderWidth: 2,
  },

  participantTextContainer: {
    flex: 1,
  },
  participantName: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(14),
  },
  participantInfo: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(12),
    color: '#868686',
  },
  checkboxContainer: {
    marginLeft: wp(2),
  },
  checkIcon: {
    width: wp(2.5),
    height: wp(2.5),
  },
  checkbox: {
    width: wp(5),
    height: wp(5),
    borderRadius: wp(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SelectParticiapant;
