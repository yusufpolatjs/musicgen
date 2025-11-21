import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TextInput,
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import store from '../../store/store';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';

const CreateCollectionModal = observer(() => {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!name.trim()) {
            UTILITY.ToastMessage(Lang.CreateCollectionModal_Warning, Lang.CreateCollectionModal_Warning_Message, false);
            return;
        }

        try {
            setLoading(true);
            const device_id = await UTILITY.getDeviceId();
            const response = await HandleRequest.createCollection({
                device_id,
                platform: Platform.OS,
                name: name.trim(),
            });

            if (response?.data?.success) {
                UTILITY.ToastMessage(Lang.CreateCollectionModal_Success, Lang.CreateCollectionModal_Success_Message, false);
                store.update('CreateCollectionModal', false);
                setName('');

                // Refresh collections
                const collectionsResponse = await HandleRequest.getCollections({
                    device_id,
                    platform: Platform.OS,
                });
                if (collectionsResponse?.data?.success) {
                    store.update('collections', collectionsResponse.data.data.collections);
                }
            } else {
                UTILITY.ToastMessage(Lang.CreateCollectionModal_Error, response?.data?.error || Lang.CreateCollectionModal_Error_Message, true);
            }
        } catch (error) {
            console.log('Error creating collection:', error);
            UTILITY.ToastMessage(Lang.CreateCollectionModal_Error, Lang.CreateCollectionModal_Error_Generic, true);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={store.CreateCollectionModal}
            onRequestClose={() => store.update('CreateCollectionModal', false)}>
            <TouchableWithoutFeedback onPress={() => store.update('CreateCollectionModal', false)}>
                <View style={styles.container}>
                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={styles.modalContent}>
                            <View style={styles.content}>
                                <Text style={styles.title}>{Lang.CreateCollectionModal_Title}</Text>
                                <Text style={styles.subtitle}>{Lang.CreateCollectionModal_Subtitle}</Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder={Lang.CreateCollectionModal_Placeholder}
                                    placeholderTextColor="#9CA3AF"
                                    value={name}
                                    onChangeText={setName}
                                    autoFocus
                                />

                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity
                                        style={styles.cancelButton}
                                        onPress={() => store.update('CreateCollectionModal', false)}>
                                        <Text style={styles.cancelText}>{Lang.CreateCollectionModal_Cancel}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.createButton}
                                        onPress={handleCreate}
                                        disabled={loading}>
                                        <Text style={styles.createText}>
                                            {loading ? Lang.CreateCollectionModal_Creating : Lang.CreateCollectionModal_Create}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </KeyboardAvoidingView>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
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
    modalContent: {
        width: wp(90),
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        width: '100%',
        backgroundColor: '#1A1B2E',
        borderRadius: wp(5),
        padding: wp(6),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    title: {
        color: '#FFFFFF',
        fontSize: RFValue(18),
        fontFamily: FONTS.bold,
        marginBottom: hp(1),
    },
    subtitle: {
        color: '#9CA3AF',
        fontSize: RFValue(14),
        fontFamily: FONTS.regular,
        marginBottom: hp(3),
        textAlign: 'center',
    },
    input: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: wp(3),
        paddingHorizontal: wp(4),
        paddingVertical: hp(1.5),
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.regular,
        marginBottom: hp(3),
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        gap: wp(3),
    },
    cancelButton: {
        flex: 1,
        paddingVertical: hp(1.5),
        borderRadius: wp(3),
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    cancelText: {
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.medium,
    },
    createButton: {
        flex: 1,
        paddingVertical: hp(1.5),
        borderRadius: wp(3),
        alignItems: 'center',
        backgroundColor: '#F4C430',
    },
    createText: {
        color: '#1A1B2E',
        fontSize: RFValue(14),
        fontFamily: FONTS.bold,
    },
});

export default CreateCollectionModal;
