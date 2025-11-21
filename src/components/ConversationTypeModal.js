import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import {FONTS, images} from '../constants';
import {hp, RFValue, wp} from '../helpers/Responsive';
import UTILITY from '../helpers/Utility';

const ConversationTypeModal = ({visible, onClose, onSelectType}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              UTILITY.Vibrate('soft');
              onClose();
            }}>
            <Image source={images.closeIcon} style={styles.closeIcon} />
          </TouchableOpacity>

          {/* Title */}
          <Text style={styles.title}>Sohbet Türü</Text>
          <Text style={styles.subtitle}>
            Yüklemek istediğiniz sohbet türünü seçin
          </Text>

          {/* Options */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => {
                UTILITY.Vibrate('soft');
                onSelectType('group');
              }}>
              <View style={styles.iconContainer}>
                <Image source={images.chat} style={styles.optionIcon} />
              </View>
              <Text style={styles.optionTitle}>Grup Sohbeti</Text>
              <Text style={styles.optionDescription}>
                WhatsApp grup sohbetlerini analiz edin
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => {
                UTILITY.Vibrate('soft');
                onSelectType('private');
              }}>
              <View style={styles.iconContainer}>
                <Image source={images.firstMessage} style={styles.optionIcon} />
              </View>
              <Text style={styles.optionTitle}>Özel Sohbet</Text>
              <Text style={styles.optionDescription}>
                Bire bir sohbetlerinizi analiz edin
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: wp(85),
    backgroundColor: '#1A1B2E',
    borderRadius: wp(4),
    padding: wp(6),
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: wp(4),
    right: wp(4),
    width: wp(8),
    height: wp(8),
    borderRadius: wp(4),
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: '#FFFFFF',
  },
  title: {
    fontSize: RFValue(18),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(1),
    marginTop: hp(2),
  },
  subtitle: {
    fontSize: RFValue(12),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    marginBottom: hp(3),
    textAlign: 'center',
  },
  optionsContainer: {
    width: '100%',
    gap: hp(2),
  },
  optionButton: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: wp(4),
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: wp(4),
    alignItems: 'center',
  },
  iconContainer: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    backgroundColor: 'rgba(244, 196, 48, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.5),
  },
  optionIcon: {
    width: wp(7),
    height: wp(7),
    tintColor: '#F4C430',
  },
  optionTitle: {
    fontSize: RFValue(14),
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    marginBottom: hp(0.5),
  },
  optionDescription: {
    fontSize: RFValue(11),
    fontFamily: FONTS.regular,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});

export default ConversationTypeModal;
