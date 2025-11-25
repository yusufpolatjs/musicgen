import { observer } from 'mobx-react-lite';
import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    StatusBar,
    Platform,
} from 'react-native';
import { images, FONTS } from '../../constants';
import { hp, wp, RFValue } from '../../helpers/Responsive';
import UTILITY from '../../helpers/Utility';
import HandleRequest from '../../services/requestHandlers';
import store from '../../store/store';
import LinearGradient from 'react-native-linear-gradient';
import Lang from '../../language';

const AllCollections = observer(({ navigation }) => {

    useEffect(() => {
        // Refresh collections on mount
        fetchCollections();
    }, []);

    const fetchCollections = async () => {
        try {
            const device_id = await UTILITY.getDeviceId();
            const response = await HandleRequest.getCollections({
                device_id,
                platform: Platform.OS,
            });
            if (response?.data?.success) {
                store.update('collections', response.data.data.collections);
            }
        } catch (error) {
            console.log('Error fetching collections:', error);
        }
    };

    const handleCollectionPress = (collection) => {
        navigation.navigate('CollectionDetail', {
            collectionId: collection.id,
            title: collection.name,
        });
    };

    const renderCollectionCard = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => handleCollectionPress(item)}
        >
            <View style={styles.cardImageContainer}>
                {item.cover_image_url ? (
                    <Image source={{ uri: item.cover_image_url }} style={styles.cardImage} />
                ) : (
                    <View style={[styles.cardImage, { backgroundColor: '#2A2B3E', alignItems: 'center', justifyContent: 'center' }]}>
                        <Image source={images.disk} style={{ width: wp(10), height: wp(10), tintColor: '#fff' }} resizeMode="contain" />
                    </View>
                )}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.collectionGradient}>
                    <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>{item.music_count} {Lang.Main_Song_Count}</Text>
                    </View>
                    <View style={styles.playButton}>
                        <Image source={images.play} style={styles.playIcon} />
                    </View>
                </LinearGradient>
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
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
                <Text style={styles.headerTitle}>{Lang.AllCollections_Title}</Text>
                <TouchableOpacity
                    onPress={() => store.update('CreateCollectionModal', true)}
                    style={styles.addButton}>
                    <Image source={images.plus} style={styles.addIcon} resizeMode="contain" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={store.collections}
                renderItem={renderCollectionCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>{Lang.AllCollections_Empty_Text}</Text>
                        <TouchableOpacity
                            style={styles.createButton}
                            onPress={() => store.update('CreateCollectionModal', true)}>
                            <Text style={styles.createText}>{Lang.AllCollections_Create_New}</Text>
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
    addButton: {
        width: wp(10),
        height: wp(10),
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    addIcon: {
        width: wp(6),
        height: wp(6),
        tintColor: '#F4C430',
    },
    listContent: {
        paddingHorizontal: wp(5),
        paddingBottom: hp(5),
        paddingTop: hp(2),
    },
    columnWrapper: {
        justifyContent: 'space-between',
    },
    card: {
        width: wp(43),
        marginBottom: hp(2.5),
    },
    cardImageContainer: {
        width: '100%',
        height: wp(43),
        borderRadius: wp(4),
        marginBottom: hp(1),
        overflow: 'hidden',
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    collectionGradient: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        justifyContent: 'space-between',

    },
    durationBadge: {
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.5),
        borderRadius: wp(2),
        alignSelf: 'flex-start',
        marginTop: wp(1),
        marginLeft: wp(1),
    },
    durationText: {
        color: '#FFFFFF',
        fontSize: RFValue(10),
        fontFamily: FONTS.medium,
    },
    playButton: {
        width: wp(10),
        height: wp(10),
        borderRadius: wp(5),
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-end',
        marginBottom: wp(1),
        marginRight: wp(1),
    },
    playIcon: {
        width: wp(5),
        height: wp(5),
        tintColor: '#1A1B2E',
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: RFValue(12),
        fontFamily: FONTS.semibold,
        marginTop: hp(1),
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: hp(10),
    },
    emptyText: {
        color: '#9CA3AF',
        fontSize: RFValue(14),
        fontFamily: FONTS.regular,
        marginBottom: hp(3),
    },
    createButton: {
        backgroundColor: '#F4C430',
        paddingHorizontal: wp(6),
        paddingVertical: hp(1.5),
        borderRadius: wp(3),
    },
    createText: {
        color: '#1A1B2E',
        fontSize: RFValue(14),
        fontFamily: FONTS.bold,
    },
});

export default AllCollections;
