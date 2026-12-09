import React, { useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';

export default function TrackCard({ item, isFav, onToggleFav, onPressTrack }) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handleHeartPress = () => {
        Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1.35,
                friction: 3,
                useNativeDriver: false,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                useNativeDriver: false,
            }),
        ]).start();
        onToggleFav(item.id);
    };

    return (
        <View style={styles.trackCard}>
            <TouchableOpacity
                style={styles.trackMain}
                onPress={onPressTrack}
                onLongPress={handleHeartPress}
                delayLongPress={400}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.title} by ${item.artist}. Long press to toggle favorite.`}
            >
                <View style={styles.playBadge}>
                    <Text style={styles.playIcon}>▶</Text>
                </View>
                <View style={styles.trackInfo}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.artist}>
                        {item.artist} {item.album ? `• ${item.album}` : ''}
                    </Text>
                    <Text style={styles.gestureHint}>Tap for details • Long-press to favorite</Text>
                </View>
                <Text style={styles.duration}>{item.duration}</Text>
            </TouchableOpacity>

            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <TouchableOpacity
                    style={[styles.favBtn, isFav && styles.favBtnActive]}
                    onPress={handleHeartPress}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isFav }}
                    accessibilityLabel={
                        isFav ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`
                    }
                >
                    <Text style={[styles.favIcon, isFav && styles.favIconActive]}>
                        {isFav ? '♥' : '♡'}
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    trackCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e1e1e',
        borderRadius: 12,
        marginBottom: 10,
        paddingRight: 12,
        borderWidth: 1,
        borderColor: '#282828',
    },
    trackMain: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14 },
    playBadge: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#1e2e23',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#1db954',
    },
    playIcon: { color: '#1db954', fontSize: 12, marginLeft: 2 },
    trackInfo: { flex: 1 },
    title: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    artist: { color: '#b3b3b3', fontSize: 13, marginTop: 3 },
    gestureHint: { color: '#6f6f6f', fontSize: 11, marginTop: 4 },
    duration: { color: '#888', fontSize: 13, marginLeft: 8 },
    favBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#262626',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#363636',
    },
    favBtnActive: { backgroundColor: '#1e2e23', borderColor: '#1db954' },
    favIcon: { color: '#888', fontSize: 18 },
    favIconActive: { color: '#1db954' },
});