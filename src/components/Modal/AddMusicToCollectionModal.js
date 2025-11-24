import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    FlatList,
    Image,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import store from '../../store/store';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import { FONTS, images } from '../../constants';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import Lang from '../../language';

const AddMusicToCollectionModal = observer(() => {
    const [loading, setLoading] = useState(false);
    const [musics, setMusics] = useState([]);
    const [adding, setAdding] = useState(null);

    useEffect(() => {
        if (store.AddMusicToCollectionModal) {
            fetchUserMusics();
        }
    }, [store.AddMusicToCollectionModal]);

    const fetchUserMusics = async () => {
        try {
            setLoading(true);
            const response = await HandleRequest.fetchMusicHistory();

            if (response?.success) {
                // Flatten all music lists (recent, favorites, etc.) or just use 'all' if available
                // Based on previous file view, musicHistory has: musics, favorites, recent, whatsapp
                // Let's combine them or just use 'musics' if it contains everything.
                // Assuming 'musics' is the main list.
                setMusics(response.data.musics || []);
            }
        } catch (error) {
            console.log('Error fetching user musics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMusic = async (musicId) => {
        try {
            setAdding(musicId);
            const device_id = await UTILITY.getDeviceId();
            const response = await HandleRequest.addMusicToCollection(store.selectedCollection.id, {
                device_id,
                platform: Platform.OS,
                music_id: musicId,
            });

            if (response?.data?.success) {
                UTILITY.ToastMessage(Lang.AddMusicModal_Success_Title, Lang.AddMusicModal_Success_Message, false);
                store.update('AddMusicToCollectionModal', false);

                // Refresh collections list in store
                const collectionsResponse = await HandleRequest.getCollections({
                    device_id,
                    platform: Platform.OS,
                });
                if (collectionsResponse?.data?.success) {
                    store.update('collections', collectionsResponse.data.data.collections);
                }

            } else {
                UTILITY.ToastMessage(Lang.AddMusicModal_Error_Title, response?.data?.error || Lang.AddMusicModal_Error_Message, true);
            }
        } catch (error) {
            console.log('Error adding music:', error);
            UTILITY.ToastMessage(Lang.AddMusicModal_Error_Title, Lang.AddMusicModal_Error_Generic, true);
        } finally {
            setAdding(null);
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.musicItem}
            onPress={() => handleAddMusic(item.id)}
            disabled={adding === item.id}>
            {item.cover_image_url ? (
                <Image source={{ uri: item.cover_image_url }} style={styles.musicImage} />
            ) : (
                <View style={[styles.musicImage, { backgroundColor: '#2A2B3E' }]} />
            )}
            <View style={styles.musicInfo}>
                <Text style={styles.musicTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.musicDuration}>{item.duration ? `${Math.floor(item.duration / 60)}:${(item.duration % 60).toString().padStart(2, '0')}` : ''}</Text>
            </View>
            {adding === item.id ? (
                <ActivityIndicator size="small" color="#F4C430" />
            ) : (
                <Image source={images.plus} style={styles.addIcon} />
            )}
        </TouchableOpacity>
    );

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={store.AddMusicToCollectionModal}
            onRequestClose={() => store.update('AddMusicToCollectionModal', false)}>
            <TouchableOpacity
                style={styles.container}
                activeOpacity={1}
                onPress={() => store.update('AddMusicToCollectionModal', false)}
            >
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => { }}
                    style={styles.content}
                >
                    <View style={styles.header}>
                        <Text style={styles.title}>{Lang.AddMusicModal_Title}</Text>
                        <TouchableOpacity onPress={() => store.update('AddMusicToCollectionModal', false)}>
                            <Image source={images.closeIcon} style={styles.closeIcon} />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#F4C430" style={{ marginTop: hp(5) }} />
                    ) : (
                        <FlatList
                            data={musics}
                            renderItem={renderItem}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={styles.listContent}
                            ListEmptyComponent={() => (
                                <Text style={styles.emptyText}>{Lang.AddMusicModal_Empty}</Text>
                            )}
                        />
                    )}
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    content: {
        backgroundColor: '#1A1B2E',
        borderTopLeftRadius: wp(6),
        borderTopRightRadius: wp(6),
        height: hp(70),
        padding: wp(5),
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: hp(2),
    },
    title: {
        color: '#FFFFFF',
        fontSize: RFValue(18),
        fontFamily: FONTS.bold,
    },
    closeIcon: {
        width: wp(4),
        height: wp(4),
        tintColor: '#FFFFFF',
    },
    listContent: {
        paddingBottom: hp(5),
    },
    musicItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: wp(4),
        padding: wp(3),
        marginBottom: hp(1.5),
    },
    musicImage: {
        width: wp(12),
        height: wp(12),
        borderRadius: wp(3),
    },
    musicInfo: {
        flex: 1,
        marginLeft: wp(3),
    },
    musicTitle: {
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.semibold,
    },
    musicDuration: {
        color: '#9CA3AF',
        fontSize: RFValue(12),
        fontFamily: FONTS.regular,
    },
    addIcon: {
        width: wp(5),
        height: wp(5),
        tintColor: '#F4C430',
    },
    emptyText: {
        color: '#9CA3AF',
        textAlign: 'center',
        marginTop: hp(5),
        fontFamily: FONTS.regular,
    },
});

export default AddMusicToCollectionModal;
