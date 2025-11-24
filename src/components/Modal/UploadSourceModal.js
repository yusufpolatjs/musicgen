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
import LinearGradient from 'react-native-linear-gradient';

const UploadSourceModal = observer(({ onWhatsAppPress, onFilePress }) => {
    const handleClose = () => {
        store.update('UploadSourceModal', false);
    };

    const handleWhatsApp = () => {
        console.log('📱 WhatsApp seçildi, callback:', typeof onWhatsAppPress);
        store.update('UploadSourceModal', false);
        if (onWhatsAppPress) {
            setTimeout(() => {
                onWhatsAppPress();
            }, 100);
        }
    };

    const handleFile = () => {
        console.log('📁 Dosya seçildi, callback:', typeof onFilePress);
        store.update('UploadSourceModal', false);
        if (onFilePress) {
            setTimeout(() => {
                onFilePress();
            }, 100);
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={store.UploadSourceModal}
            onRequestClose={handleClose}>
            <TouchableOpacity
                style={styles.container}
                activeOpacity={1}
                onPress={handleClose}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => { }}
                    style={styles.modalWrapper}>
                    <LinearGradient
                        colors={['#1A1B2E', '#2A2B3E']}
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

                        {/* Title */}
                        <Text style={styles.title}>{Lang.UploadSource_Title}</Text>

                        {/* Description */}
                        <Text style={styles.description}>
                            {Lang.UploadSource_Description}
                        </Text>

                        {/* WhatsApp Option */}
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={handleWhatsApp}>
                            <LinearGradient
                                colors={['rgba(37, 211, 102, 0.2)', 'rgba(37, 211, 102, 0.05)']}
                                style={styles.optionGradient}>
                                <View style={styles.optionIconContainer}>
                                    <Image
                                        source={images.whatsapp}
                                        style={styles.whatsappIcon}
                                        resizeMode="contain"
                                    />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>{Lang.UploadSource_WhatsApp_Title}</Text>
                                    <Text style={styles.optionDescription}>{Lang.UploadSource_WhatsApp_Description}</Text>
                                </View>
                                <Image
                                    source={images.rightArrow}
                                    style={styles.arrowIcon}
                                    resizeMode="contain"
                                />
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* File Option */}
                        <TouchableOpacity
                            style={styles.optionButton}
                            onPress={handleFile}>
                            <LinearGradient
                                colors={['rgba(244, 196, 48, 0.2)', 'rgba(244, 196, 48, 0.05)']}
                                style={styles.optionGradient}>
                                <View style={styles.optionIconContainer}>
                                    <Image
                                        source={images.upload}
                                        style={styles.fileIcon}
                                        resizeMode="contain"
                                    />
                                </View>
                                <View style={styles.optionTextContainer}>
                                    <Text style={styles.optionTitle}>{Lang.UploadSource_File_Title}</Text>
                                    <Text style={styles.optionDescription}>{Lang.UploadSource_File_Description}</Text>
                                </View>
                                <Image
                                    source={images.rightArrow}
                                    style={styles.arrowIcon}
                                    resizeMode="contain"
                                />
                            </LinearGradient>
                        </TouchableOpacity>
                    </LinearGradient>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalWrapper: {
        width: wp(90),
        borderRadius: wp(6),
        overflow: 'hidden',
    },
    content: {
        padding: wp(6),
        alignItems: 'center',
        borderRadius: wp(6),
        borderWidth: 1,
        borderColor: 'rgba(244, 196, 48, 0.2)',
    },
    closeButton: {
        position: 'absolute',
        top: wp(4),
        right: wp(4),
        zIndex: 10,
        width: wp(8),
        height: wp(8),
        borderRadius: wp(4),
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeIcon: {
        width: wp(3.5),
        height: wp(3.5),
        tintColor: '#FFFFFF',
    },
    title: {
        color: '#FFFFFF',
        fontSize: RFValue(22),
        fontFamily: FONTS.bold,
        textAlign: 'center',
        marginBottom: hp(1),
        marginTop: hp(2),
    },
    description: {
        color: '#9CA3AF',
        fontSize: RFValue(13),
        fontFamily: FONTS.regular,
        textAlign: 'center',
        marginBottom: hp(3),
        lineHeight: RFValue(20),
        paddingHorizontal: wp(2),
    },
    optionButton: {
        width: '100%',
        marginBottom: hp(2),
        borderRadius: wp(4),
        overflow: 'hidden',
    },
    optionGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: wp(4),
        borderRadius: wp(4),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    optionIconContainer: {
        width: wp(12),
        height: wp(12),
        borderRadius: wp(6),
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: wp(3),
    },
    whatsappIcon: {
        width: wp(7),
        height: wp(7),
        tintColor: '#25D366',
    },
    fileIcon: {
        width: wp(7),
        height: wp(7),
        tintColor: '#F4C430',
    },
    optionTextContainer: {
        flex: 1,
    },
    optionTitle: {
        color: '#FFFFFF',
        fontSize: RFValue(15),
        fontFamily: FONTS.bold,
        marginBottom: hp(0.5),
    },
    optionDescription: {
        color: '#9CA3AF',
        fontSize: RFValue(11),
        fontFamily: FONTS.regular,
        lineHeight: RFValue(16),
    },
    arrowIcon: {
        width: wp(4),
        height: wp(4),
        tintColor: '#9CA3AF',
        marginLeft: wp(2),
    },
});

export default UploadSourceModal;
