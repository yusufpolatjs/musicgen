import { observer } from 'mobx-react-lite';
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    StatusBar,
    Platform,
    Alert,
} from 'react-native';
import { images, FONTS } from '../../constants';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import UTILITY from '../../helpers/Utility';
import LinearGradient from 'react-native-linear-gradient';
import HandleRequest from '../../services/requestHandlers';
import store from '../../store/store';
import Lang from '../../language';

const CollectionDetail = observer(({ navigation, route }) => {
    const { collectionId, title } = route.params || {};
    const [collection, setCollection] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCollectionDetail();
    }, [store.AddMusicToCollectionModal]);

    const fetchCollectionDetail = async () => {
        try {
            setLoading(true);
            const device_id = await UTILITY.getDeviceId();
            const response = await HandleRequest.getCollectionDetail(collectionId, {
                device_id,
                platform: Platform.OS,
            });

            if (response?.data?.success) {
                setCollection(response.data.data);
            }
        } catch (error) {
            console.log('Error fetching collection detail:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMusicPress = (music) => {
        UTILITY.Vibrate('soft');
        navigation.navigate('Player', {
            music_id: music.id,
        });
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const handleDeleteCollection = async () => {
        store.update('customModalProps', {
            title: Lang.CollectionDetail_Delete_Title,
            description: Lang.CollectionDetail_Delete_Description,
            mainButton: {
                text: Lang.CollectionDetail_Delete_Button,
                color: '#EF4444',
                onPress: async () => {
                    try {
                        const device_id = await UTILITY.getDeviceId();
                        const response = await HandleRequest.deleteCollection(collectionId, {
                            device_id,
                            platform: Platform.OS,
                        });

                        if (response?.data?.success) {
                            // Refresh collections list in store
                            const collectionsResponse = await HandleRequest.getCollections({
                                device_id,
                                platform: Platform.OS,
                            });
                            if (collectionsResponse?.data?.success) {
                                store.update('collections', collectionsResponse.data.data.collections);
                            }
                            navigation.goBack();
                        } else {
                            UTILITY.ToastMessage('Hata', response?.data?.error || Lang.CollectionDetail_Delete_Error, true);
                        }
                    } catch (error) {
                        console.log('Error deleting collection:', error);
                    }
                },
            },
            buttons: [
                {
                    text: Lang.CollectionDetail_Cancel_Button,
                    color: '#FFFFFF',
                    onPress: () => store.update('CustomModal', false),
                },
            ],
        });
        store.update('CustomModal', true);
    };

    const handleRemoveMusic = async (musicId) => {
        store.update('customModalProps', {
            title: Lang.CollectionDetail_Remove_Title,
            description: Lang.CollectionDetail_Remove_Description,
            mainButton: {
                text: Lang.CollectionDetail_Remove_Button,
                color: '#EF4444',
                onPress: async () => {
                    try {
                        const device_id = await UTILITY.getDeviceId();
                        const response = await HandleRequest.removeMusicFromCollection(collectionId, musicId, {
                            device_id,
                            platform: Platform.OS,
                        });

                        if (response?.data?.success) {
                            fetchCollectionDetail(); // Refresh detail
                            // Refresh collections list in store to update counts
                            const collectionsResponse = await HandleRequest.getCollections({
                                device_id,
                                platform: Platform.OS,
                            });
                            if (collectionsResponse?.data?.success) {
                                store.update('collections', collectionsResponse.data.data.collections);
                            }
                        }
                    } catch (error) {
                        console.log('Error removing music:', error);
                    }
                },
            },
            buttons: [
                {
                    text: Lang.CollectionDetail_Cancel_Button,
                    color: '#FFFFFF',
                    onPress: () => store.update('CustomModal', false),
                },
            ],
        });
        store.update('CustomModal', true);
    };

    const renderSongCard = ({ item }) => (
        <TouchableOpacity
            style={styles.songCard}
            onPress={() => handleMusicPress(item.music)}>
            {item.music.cover_image_url ? (
                <Image source={{ uri: item.music.cover_image_url }} style={styles.songImage} />
            ) : (
                <View style={[styles.songImage, { backgroundColor: '#2A2B3E' }]} />
            )}

            <View style={styles.songInfo}>
                <Text style={styles.songTitle} numberOfLines={1}>{item.music.title || Lang.CollectionDetail_Music_Default}</Text>
                <Text style={styles.songDuration}>{formatDuration(item.music.duration)}</Text>
            </View>

            <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveMusic(item.music.id)}>
                <Image source={images.trash} style={styles.removeIcon} resizeMode="contain" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.playButton} onPress={() => handleMusicPress(item.music)}>
                <Image source={images.play} style={styles.playIcon} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={'transparent'} translucent barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => {
                        UTILITY.Vibrate('soft');
                        navigation.goBack();
                    }}
                    style={styles.backButton}>
                    <Image source={images.leftArrow} style={styles.backIcon} resizeMode="contain" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{title || collection?.name || Lang.CollectionDetail_Header_Default}</Text>
                <TouchableOpacity onPress={handleDeleteCollection}>
                    <Image source={images.trash} style={[styles.backIcon, { tintColor: '#EF4444' }]} resizeMode="contain" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={collection?.music_items || []}
                renderItem={renderSongCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={() => (
                    <View style={styles.infoContainer}>
                        <Text style={styles.description}>{collection?.description}</Text>
                        <View style={styles.statsContainer}>
                            <Text style={styles.statsText}>{collection?.music_count || 0} {Lang.Main_Song_Count}</Text>
                            <Text style={styles.statsDot}>•</Text>
                            <Text style={styles.statsText}>{formatDuration(collection?.total_duration)} {Lang.CollectionDetail_Total_Duration}</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.addMusicButton}
                            onPress={() => {
                                store.update('selectedCollection', collection);
                                store.update('AddMusicToCollectionModal', true);
                            }}
                        >
                            <Text style={styles.addMusicText}>{Lang.CollectionDetail_Add_Music}</Text>
                        </TouchableOpacity>
                    </View>
                )}
            />
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1B2E',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: wp(5),
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + hp(2) : hp(8),
        paddingBottom: hp(2),
    },
    backButton: {
        width: wp(10),
        height: wp(10),
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    backIcon: {
        width: wp(6),
        height: wp(6),
        tintColor: '#FFFFFF',
    },
    headerTitle: {
        fontSize: RFValue(18),
        fontFamily: FONTS.bold,
        color: '#FFFFFF',
    },
    listContent: {
        paddingHorizontal: wp(5),
        paddingBottom: hp(5),
    },
    infoContainer: {
        marginBottom: hp(3),
    },
    description: {
        color: '#9CA3AF',
        fontSize: RFValue(12),
        fontFamily: FONTS.regular,
        marginBottom: hp(1),
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: hp(2),
    },
    statsText: {
        color: '#9CA3AF',
        fontSize: RFValue(12),
        fontFamily: FONTS.medium,
    },
    statsDot: {
        color: '#9CA3AF',
        marginHorizontal: wp(2),
    },
    addMusicButton: {
        backgroundColor: 'rgba(244, 196, 48, 0.1)',
        paddingVertical: hp(1.5),
        borderRadius: wp(3),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(244, 196, 48, 0.3)',
    },
    addMusicText: {
        color: '#F4C430',
        fontSize: RFValue(14),
        fontFamily: FONTS.bold,
    },
    songCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: wp(4),
        padding: wp(3),
        marginBottom: hp(2),
    },
    songImage: {
        width: wp(16),
        height: wp(16),
        borderRadius: wp(3),
    },
    songInfo: {
        flex: 1,
        marginLeft: wp(3),
        justifyContent: 'center',
    },
    songTitle: {
        color: '#FFFFFF',
        fontSize: RFValue(14),
        fontFamily: FONTS.semibold,
        marginBottom: hp(0.5),
    },
    songDuration: {
        color: '#9CA3AF',
        fontSize: RFValue(12),
        fontFamily: FONTS.regular,
    },
    playButton: {
        width: wp(10),
        height: wp(10),
        borderRadius: wp(5),
        backgroundColor: 'rgba(244, 196, 48, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playIcon: {
        width: wp(4),
        height: wp(4),
        tintColor: '#F4C430',
    },
    removeButton: {
        width: wp(10),
        height: wp(10),
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: wp(2),
    },
    removeIcon: {
        width: wp(5),
        height: wp(5),
        tintColor: '#EF4444',
    },
});

export default CollectionDetail;
