import {observer} from 'mobx-react-lite';
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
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
import {useNavigation} from '@react-navigation/native';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';
import UTILITY from '../../helpers/Utility';

const EditSummary = observer(() => {
  const navigation = useNavigation();
  const [isVisible, setIsVisible] = useState(store.EditSummary);

  const close = () => {
    setIsVisible(false);
    store.update('selectedSummaryId', null);
    setTimeout(() => {
      store.update('EditSummary', false);
    }, 400);
  };

  const handleEdit = () => {
    // Düzenleme işlemi için gerekli fonksiyonlar buraya eklenecek
    close();
  };

  const handleDelete = async () => {
    try {
      const response = await HandleRequest.handleDeleteSummary(
        store.selectedSummaryId,
      );

      if (response && response.success) {
        store.update(
          'analysis_summaries',
          store.analysis_summaries.filter(
            item => item.id !== store.selectedSummaryId,
          ),
        );
        store.update('selectedSummaryId', null);
        close();
        navigation.reset({
          index: 0,
          routes: [{name: 'Main'}],
        });
      }
    } catch (error) {
      console.log('handleDelete Error: ', error);
    }
  };

  return (
    <Modal
      onBackdropPress={close}
      hardwareAccelerated={false}
      backdropColor="rgba(0,0,0,0.8)"
      backdropOpacity={0.7}
      animationInTiming={800}
      animationOutTiming={400}
      backdropTransitionOutTiming={400}
      onSwipeComplete={close}
      animationIn={Platform.OS === 'android' ? 'fadeIn' : 'slideInUp'}
      isVisible={isVisible}
      style={{alignItems: 'center', justifyContent: 'center'}}>
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme.colors.background},
        ]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              UTILITY.Vibrate('soft');
              close();
            }}>
            <Image
              tintColor={store.theme.colors.text}
              resizeMode="contain"
              source={images.closeIcon}
              style={styles.headerIcon}
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.edit_summary_modal_title}
        </Text>

        <View style={styles.buttonContainer}>
          <CustomButton
            buttonStyle={styles.button}
            textStyle={styles.buttonText}
            text={Lang.edit_summary_modal_button}
            onPress={handleEdit}
          />
          <CustomButton
            buttonStyle={[styles.button, styles.deleteButton]}
            textStyle={styles.buttonText}
            text={Lang.edit_summary_modal_delete}
            onPress={handleDelete}
          />
        </View>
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
    marginTop: hp(2),
    marginBottom: hp(3),
  },
  buttonContainer: {
    width: wp(100),
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: wp(4),
  },
  button: {
    width: wp(40),
    height: hp(6),
    borderRadius: wp(2),
    backgroundColor: '#961BFB',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(14),
    color: '#FFFFFF',
  },
});

export default EditSummary;
