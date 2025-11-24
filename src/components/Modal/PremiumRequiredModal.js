import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Image,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import store from '../../store/store';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import Lang from '../../language';
import { useNavigation } from '@react-navigation/native';

const PremiumRequiredModal = observer(() => {
    const navigation = useNavigation();

    const handlePremiumPress = () => {
        store.update('PremiumRequiredModal', false);
        // Navigate to premium screen
        navigation.navigate('Premium');
    };

    const handleClose = () => {
        store.update('PremiumRequiredModal', false);
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={store.PremiumRequiredModal}
            onRequestClose={handleClose}>
            <TouchableOpacity
                style={styles.container}
                activeOpacity={1}
                onPress={handleClose}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => { }}
                    style={styles.content}>
                    {/* Close Button */}
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={handleClose}>
                        <Image
                            source={images.closeIcon}
                            style={styles.closeIcon}
                        />
                    </TouchableOpacity>

                    {/* Premium Icon */}
                    <Image
                        source={images.premium}
                        style={styles.premiumIcon}
                        resizeMode="contain"
                    />

                    {/* Title */}
                    <Text style={styles.title}>{Lang.PremiumRequired_Title}</Text>

                    {/* Description */}
                    <Text style={styles.description}>
                        {Lang.PremiumRequired_Description}
                    </Text>

                    {/* Buttons */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={handlePremiumPress}>
                        <Text style={styles.primaryButtonText}>
                            {Lang.PremiumRequired_Button_Premium}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={handleClose}>
                        <Text style={styles.secondaryButtonText}>
                            {Lang.PremiumRequired_Button_Cancel}
                        </Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        backgroundColor: '#1A1B2E',
        borderRadius: wp(6),
        width: wp(85),
        padding: wp(6),
        alignItems: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: wp(4),
        right: wp(4),
        zIndex: 10,
    },
    closeIcon: {
        width: wp(4),
        height: wp(4),
        tintColor: '#9CA3AF',
    },
    premiumIcon: {
        width: wp(20),
        height: wp(20),
        marginTop: hp(2),
        marginBottom: hp(2),
        tintColor: '#F4C430',
    },
    title: {
        color: '#FFFFFF',
        fontSize: RFValue(20),
        fontFamily: FONTS.bold,
        textAlign: 'center',
        marginBottom: hp(1),
    },
    description: {
        color: '#9CA3AF',
        fontSize: RFValue(14),
        fontFamily: FONTS.regular,
        textAlign: 'center',
        marginBottom: hp(3),
        lineHeight: RFValue(20),
    },
    primaryButton: {
        width: '100%',
        height: hp(6),
        backgroundColor: '#F4C430',
        borderRadius: wp(3),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: hp(1.5),
    },
    primaryButtonText: {
        color: '#1A1B2E',
        fontSize: RFValue(16),
        fontFamily: FONTS.bold,
    },
    secondaryButton: {
        width: '100%',
        height: hp(6),
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: wp(3),
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.semibold,
    },
});

export default PremiumRequiredModal;
