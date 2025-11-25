import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Image,
    Platform,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import LinearGradient from 'react-native-linear-gradient';
import store from '../../store/store';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import Lang from '../../language';

const UploadSourceModal = observer(({ onWhatsAppPress, onFilePress }) => {
    const handleClose = () => {
        store.update('UploadSourceModal', false);
    };

    const handleWhatsApp = () => {
        console.log('📱 WhatsApp Selected');
        store.update('UploadSourceModal', false);
        if (onWhatsAppPress) {
            setTimeout(onWhatsAppPress, 100);
        }
    };

    const handleFile = () => {
        console.log('📁 File Selected');
        store.update('UploadSourceModal', false);
        if (onFilePress) {
            setTimeout(onFilePress, 100);
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={store.UploadSourceModal}
            onRequestClose={handleClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={handleClose}
                />

                <LinearGradient
                    colors={['#1A1B2E', '#252638']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={styles.modalContainer}
                >
                    <View style={styles.contentContainer}>
                        {/* Header Section */}
                        <View style={styles.header}>
                            <Text style={styles.title}>{Lang.UploadSource_Title}</Text>
                            <TouchableOpacity
                                onPress={handleClose}
                                style={styles.closeButton}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Image
                                    source={images.closeIcon}
                                    style={styles.closeIcon}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Description */}
                        <Text style={styles.description}>
                            {Lang.UploadSource_Description}
                        </Text>

                        {/* Action Buttons */}
                        <View style={styles.actions}>
                            {/* WhatsApp Button */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleWhatsApp}
                                style={styles.buttonContainer}
                            >
                                <LinearGradient
                                    colors={['rgba(37, 211, 102, 0.15)', 'rgba(37, 211, 102, 0.05)']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.buttonGradient}
                                >
                                    <View style={styles.buttonInnerContent}>
                                        <View style={[styles.iconBox, { backgroundColor: 'rgba(37, 211, 102, 0.1)' }]}>
                                            <Image
                                                source={images.whatsapp}
                                                style={[styles.icon, { tintColor: '#25D366' }]}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <View style={styles.buttonContent}>
                                            <Text style={styles.buttonTitle}>{Lang.UploadSource_WhatsApp_Title}</Text>
                                            <Text style={styles.buttonSubtitle} numberOfLines={1}>
                                                {Lang.UploadSource_WhatsApp_Description}
                                            </Text>
                                        </View>
                                        <Image
                                            source={images.rightArrow}
                                            style={styles.arrow}
                                            resizeMode="contain"
                                        />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>

                            {/* File Button */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleFile}
                                style={styles.buttonContainer}
                            >
                                <LinearGradient
                                    colors={['rgba(244, 196, 48, 0.15)', 'rgba(244, 196, 48, 0.05)']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.buttonGradient}
                                >
                                    <View style={styles.buttonInnerContent}>
                                        <View style={[styles.iconBox, { backgroundColor: 'rgba(244, 196, 48, 0.1)' }]}>
                                            <Image
                                                source={images.zip}
                                                style={[styles.icon, { tintColor: '#F4C430' }]}
                                                resizeMode="contain"
                                            />
                                        </View>
                                        <View style={styles.buttonContent}>
                                            <Text style={styles.buttonTitle}>{Lang.UploadSource_File_Title}</Text>
                                            <Text style={styles.buttonSubtitle} numberOfLines={1}>
                                                {Lang.UploadSource_File_Description}
                                            </Text>
                                        </View>
                                        <Image
                                            source={images.rightArrow}
                                            style={styles.arrow}
                                            resizeMode="contain"
                                        />
                                    </View>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>
            </View>
        </Modal>
    );
});

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: wp(5),
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 400,
        borderRadius: wp(5),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 20,
        overflow: 'hidden', // Ensure gradient respects border radius
    },
    contentContainer: {
        padding: wp(5), // Padding is now applied to inner content only
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: hp(1.5),
    },
    title: {
        fontSize: RFValue(18),
        fontFamily: FONTS.bold,
        color: '#FFFFFF',
        flex: 1,
        textAlign: 'center',
        marginLeft: wp(8),
    },
    closeButton: {
        width: wp(8),
        height: wp(8),
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: wp(4),
    },
    closeIcon: {
        width: wp(3),
        height: wp(3),
        tintColor: '#FFFFFF',
        opacity: 0.7,
    },
    description: {
        fontSize: RFValue(13),
        fontFamily: FONTS.regular,
        color: '#9CA3AF',
        textAlign: 'center',
        marginBottom: hp(3),
        lineHeight: RFValue(19),
        paddingHorizontal: wp(2),
    },
    actions: {
        gap: hp(1.5),
    },
    buttonContainer: {
        width: '100%',
        borderRadius: wp(4),
        overflow: 'hidden',
    },
    buttonGradient: {
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: wp(4),
    },
    buttonInnerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: wp(3.5),
    },
    iconBox: {
        width: wp(11),
        height: wp(11),
        borderRadius: wp(3.5),
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: wp(3.5),
    },
    icon: {
        width: wp(5.5),
        height: wp(5.5),
    },
    buttonContent: {
        flex: 1,
        justifyContent: 'center',
    },
    buttonTitle: {
        fontSize: RFValue(15),
        fontFamily: FONTS.bold,
        color: '#FFFFFF',
        marginBottom: hp(0.4),
    },
    buttonSubtitle: {
        fontSize: RFValue(11),
        fontFamily: FONTS.medium,
        color: 'rgba(255, 255, 255, 0.6)',
    },
    arrow: {
        width: wp(4),
        height: wp(4),
        tintColor: 'rgba(255, 255, 255, 0.4)',
        marginLeft: wp(2),
    },
});

export default UploadSourceModal;
