import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SAMPLE_TRACKS } from '../data/sampleData';
import { useAppContext } from '../context/AppContext';
import TrackCard from '../components/TrackCard';

export default function HomeScreen() {
    const router = useRouter();
    const {
        username,
        favorites,
        toggleFavorite,
        remoteTracks,
        isLoadingRemote,
        remoteError,
        statusMessage,
        fetchRemoteTracks,
    } = useAppContext();

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.scrollContent}>
            <View style={styles.container}>
                {/* Welcome Header */}
                <View style={styles.heroCard}>
                    <Text style={styles.welcomeLabel}>WELCOME BACK, {username.toUpperCase()}</Text>
                    <Text style={styles.header}>SoundVault Music</Text>
                    <Text style={styles.subHeader}>High-Fidelity Rock & Alternative Vault</Text>

                    {/* Styled Navigation Bar */}
                    <View style={styles.navBar}>
                        <TouchableOpacity style={styles.navPillPrimary} onPress={() => router.push('/search')}>
                            <Text style={styles.navPillPrimaryText}>🔍 Search</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.navPill} onPress={() => router.push('/library')}>
                            <Text style={styles.navPillText}>♥ Library ({favorites.length})</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.navPill} onPress={() => router.push('/profile')}>
                            <Text style={styles.navPillText}>👤 Profile</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Success Feedback Banner */}
                {statusMessage ? (
                    <View style={styles.statusBanner}>
                        <Text style={styles.statusBannerText}>✓ {statusMessage}</Text>
                    </View>
                ) : null}

                {/* Featured Vault Tracks */}
                <Text style={styles.sectionTitle}>Featured Vault Tracks</Text>
                {SAMPLE_TRACKS.map((item) => {
                    const isFav = favorites.includes(item.id);
                    return (
                        <TrackCard
                            key={item.id}
                            item={item}
                            isFav={isFav}
                            onToggleFav={toggleFavorite}
                            onPressTrack={() =>
                                router.push({
                                    pathname: '/details',
                                    params: { title: item.title, artist: item.artist },
                                })
                            }
                        />
                    );
                })}

                {/* Remote Cloud Catalog Section (Loading / Success / Error States) */}
                <View style={styles.cloudHeaderRow}>
                    <Text style={styles.sectionTitle}>Cloud Catalog (iTunes API)</Text>
                    <View style={styles.cloudActions}>
                        <TouchableOpacity
                            style={styles.smallBtn}
                            onPress={() => fetchRemoteTracks('Heavy metal', false)}
                        >
                            <Text style={styles.smallBtnText}>↻ Sync</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.smallBtn, styles.smallBtnWarn]}
                            onPress={() => fetchRemoteTracks('Papa Roach', true)}
                        >
                            <Text style={styles.smallBtnWarnText}>Test Error</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {isLoadingRemote ? (
                    <View style={styles.stateBox}>
                        <ActivityIndicator size="small" color="#1db954" />
                        <Text style={styles.stateText}>Loading cloud tracks from remote API...</Text>
                    </View>
                ) : remoteError ? (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorTitle}>Error Loading Remote Data</Text>
                        <Text style={styles.errorText}>{remoteError}</Text>
                        <TouchableOpacity
                            style={styles.retryBtn}
                            onPress={() => fetchRemoteTracks('Papa Roach', false)}
                        >
                            <Text style={styles.retryBtnText}>Retry Connection</Text>
                        </TouchableOpacity>
                    </View>
                ) : remoteTracks.length === 0 ? (
                    <View style={styles.stateBox}>
                        <Text style={styles.stateText}>No remote tracks available right now.</Text>
                    </View>
                ) : (
                    remoteTracks.map((item) => {
                        const isFav = favorites.includes(item.id);
                        return (
                            <TrackCard
                                key={item.id}
                                item={item}
                                isFav={isFav}
                                onToggleFav={toggleFavorite}
                                onPressTrack={() =>
                                    router.push({
                                        pathname: '/details',
                                        params: { title: item.title, artist: item.artist },
                                    })
                                }
                            />
                        );
                    })
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#121212' },
    scrollContent: { padding: 20, alignItems: 'center' },
    container: { width: '100%', maxWidth: 560 },

    heroCard: {
        backgroundColor: '#1a1a1a',
        padding: 20,
        borderRadius: 14,
        marginBottom: 18,
        borderWidth: 1,
        borderColor: '#2a2a2a',
    },
    welcomeLabel: { color: '#1db954', fontSize: 11, fontWeight: 'bold', letterSpacing: 1.2 },
    header: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 4 },
    subHeader: { color: '#999', fontSize: 14, marginTop: 2, marginBottom: 18 },

    navBar: { flexDirection: 'row', gap: 8 },
    navPillPrimary: {
        flex: 1,
        backgroundColor: '#1db954',
        paddingVertical: 11,
        borderRadius: 20,
        alignItems: 'center',
    },
    navPillPrimaryText: { color: '#121212', fontWeight: 'bold', fontSize: 13 },
    navPill: {
        flex: 1,
        backgroundColor: '#262626',
        paddingVertical: 11,
        borderRadius: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#383838',
    },
    navPillText: { color: '#fff', fontWeight: '600', fontSize: 13 },

    statusBanner: {
        backgroundColor: '#163522',
        borderColor: '#1db954',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginBottom: 14,
        alignItems: 'center',
    },
    statusBannerText: { color: '#1db954', fontWeight: '700', fontSize: 13 },

    sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },

    cloudHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 14,
        marginBottom: 4,
    },
    cloudActions: { flexDirection: 'row', gap: 8, marginBottom: 10 },
    smallBtn: {
        backgroundColor: '#242424',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#383838',
    },
    smallBtnText: { color: '#1db954', fontSize: 12, fontWeight: '700' },
    smallBtnWarn: { borderColor: '#663333', backgroundColor: '#2b1818' },
    smallBtnWarnText: { color: '#ff8a80', fontSize: 12, fontWeight: '700' },

    stateBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: '#1e1e1e',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#2a2a2a',
        marginBottom: 16,
    },
    stateText: { color: '#ccc', fontSize: 14 },

    errorBox: {
        backgroundColor: '#2b1616',
        borderColor: '#ff5252',
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    errorTitle: { color: '#ff8a80', fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
    errorText: { color: '#e0b4b4', fontSize: 13, marginBottom: 12 },
    retryBtn: {
        backgroundColor: '#1db954',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    retryBtnText: { color: '#121212', fontWeight: 'bold', fontSize: 13 },
});