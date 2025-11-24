import React, { useState, useEffect } from 'react';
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
import LinearGradient from 'react-native-linear-gradient';

const LimitExpiredModal = observer(() => {
    const navigation = useNavigation();
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

    useEffect(() => {
        if (store.limitResetDate) {
            calculateTimeLeft();
            const interval = setInterval(calculateTimeLeft, 1000);
            return () => clearInterval(interval);
        }
    }, [store.limitResetDate]);

    const calculateTimeLeft = () => {
        if (!store.limitResetDate) return;

        const now = new Date();
        const resetDate = new Date(store.limitResetDate);
        const diff = resetDate - now;

        if (diff <= 0) {
            setTimeLeft({ days: 0, hours: 0, minutes: 0 });
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        setTimeLeft({ days, hours, minutes });
    };

    const handlePremiumPress = () => {
        store.update('LimitExpiredModal', false);
        navigation.navigate('Premium');
    };

    const handleClose = () => {
        store.update('LimitExpiredModal', false);
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={store.LimitExpiredModal}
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

                        {/* Lock Icon with Gradient Background */}
                        <View style={styles.iconContainer}>
                            <LinearGradient
                                colors={['rgba(239, 68, 68, 0.2)', 'rgba(239, 68, 68, 0.05)']}
                                style={styles.iconGradient}>
                                <Image
                                    source={images.lockIcon}
                                    style={styles.lockIcon}
                                    resizeMode="contain"
                                />
                            </LinearGradient>
                        </View>

                        {/* Title */}
                        <Text style={styles.title}>{Lang.LimitExpired_Title}</Text>

                        {/* Description */}
                        <Text style={styles.description}>
                            {Lang.LimitExpired_Description}
                        </Text>

                        {/* Countdown Timer Cards - Only show if limitResetDate exists */}
                        {store.limitResetDate && (
                            <View style={styles.timerContainer}>
                                {/* Days */}
                                <View style={styles.timerCard}>
                                    <LinearGradient
                                        colors={['rgba(244, 196, 48, 0.15)', 'rgba(244, 196, 48, 0.05)']}
                                        style={styles.timerCardGradient}>
                                        <Text style={styles.timerValue}>{timeLeft.days}</Text>
                                        <Text style={styles.timerLabel}>{Lang.LimitExpired_Days}</Text>
                                    </LinearGradient>
                                </View>

                                {/* Separator */}
                                <Text style={styles.timerSeparator}>:</Text>

                                {/* Hours */}
                                <View style={styles.timerCard}>
                                    <LinearGradient
                                        colors={['rgba(244, 196, 48, 0.15)', 'rgba(244, 196, 48, 0.05)']}
                                        style={styles.timerCardGradient}>
                                        <Text style={styles.timerValue}>{timeLeft.hours}</Text>
                                        <Text style={styles.timerLabel}>{Lang.LimitExpired_Hours}</Text>
                                    </LinearGradient>
                                </View>

                                {/* Separator */}
                                <Text style={styles.timerSeparator}>:</Text>

                                {/* Minutes */}
                                <View style={styles.timerCard}>
                                    <LinearGradient
                                        colors={['rgba(244, 196, 48, 0.15)', 'rgba(244, 196, 48, 0.05)']}
                                        style={styles.timerCardGradient}>
                                        <Text style={styles.timerValue}>{timeLeft.minutes}</Text>
                                        <Text style={styles.timerLabel}>{Lang.LimitExpired_Minutes}</Text>
                                    </LinearGradient>
                                </View>
                            </View>
                        )}



                        {/* Close Button */}
                        <TouchableOpacity
                            style={styles.secondaryButton}
                            onPress={handleClose}>
                            <Text style={styles.secondaryButtonText}>
                                {Lang.LimitExpired_Button_Close}
                            </Text>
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
    iconContainer: {
        marginTop: hp(2),
        marginBottom: hp(2),
    },
    iconGradient: {
        width: wp(24),
        height: wp(24),
        borderRadius: wp(12),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    lockIcon: {
        width: wp(12),
        height: wp(12),
        tintColor: '#EF4444',
    },
    title: {
        color: '#FFFFFF',
        fontSize: RFValue(22),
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
        lineHeight: RFValue(22),
        paddingHorizontal: wp(2),
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: hp(4),
        width: '100%',
    },
    timerCard: {
        flex: 1,
        maxWidth: wp(22),
    },
    timerCardGradient: {
        borderRadius: wp(4),
        padding: wp(3),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(244, 196, 48, 0.3)',
    },
    timerValue: {
        color: '#F4C430',
        fontSize: RFValue(28),
        fontFamily: FONTS.bold,
        marginBottom: hp(0.5),
    },
    timerLabel: {
        color: '#9CA3AF',
        fontSize: RFValue(9),
        fontFamily: FONTS.medium,
    },
    timerSeparator: {
        color: '#F4C430',
        fontSize: RFValue(24),
        fontFamily: FONTS.bold,
        marginHorizontal: wp(2),
        marginBottom: hp(2),
    },
    premiumButtonWrapper: {
        width: '100%',
        marginBottom: hp(1.5),
        borderRadius: wp(4),
        overflow: 'hidden',
    },
    primaryButton: {
        flexDirection: 'row',
        height: hp(6.5),
        justifyContent: 'center',
        alignItems: 'center',
        gap: wp(2),
    },
    buttonIcon: {
        width: wp(5),
        height: wp(5),
        tintColor: '#1A1B2E',
    },
    primaryButtonText: {
        color: '#1A1B2E',
        fontSize: RFValue(16),
        fontFamily: FONTS.bold,
    },
    secondaryButton: {
        width: '100%',
        height: hp(6),
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: wp(4),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    secondaryButtonText: {
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.semibold,
    },
});

export default LimitExpiredModal;
