import { observer } from 'mobx-react-lite';
import React from 'react';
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
import LinearGradient from 'react-native-linear-gradient';
import Lang from '../../language';

const HistoryDetail = observer(({ navigation, route }) => {
    const { title, data } = route.params || {};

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

    const renderSongCard = ({ item }) => (
        <TouchableOpacity
            style={styles.songCard}
            onPress={() => handleMusicPress(item)}>
            {item.cover_image_url ? (
                <Image source={{ uri: item.cover_image_url }} style={styles.songImage} />
            ) : (
                <View style={[styles.songImage, { backgroundColor: '#2A2B3E' }]} />
            )}

            <View style={styles.songInfo}>
                <Text style={styles.songTitle} numberOfLines={1}>{item.title || Lang.HistoryDetail_Music_Default}</Text>
                <Text style={styles.songDuration}>{formatDuration(item.duration)}</Text>
            </View>

            <TouchableOpacity style={styles.playButton} onPress={() => handleMusicPress(item)}>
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
                <Text style={styles.headerTitle}>{title || Lang.HistoryDetail_Header_Default}</Text>
                <View style={{ width: wp(10) }} />
            </View>

            <FlatList
                data={data}
                renderItem={renderSongCard}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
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
        paddingTop: hp(2),
        paddingBottom: hp(5),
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
});

export default HistoryDetail;
