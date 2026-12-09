import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

const STORAGE_KEYS = {
    USERNAME: '@soundvault_username',
    FAVORITES: '@soundvault_favorites',
    AVATAR: '@soundvault_avatar',
};

export function AppProvider({ children }) {
    const [username, setUsernameState] = useState('SoundVault Explorer');
    const [favorites, setFavorites] = useState(['1', '2', '3']);
    const [avatarUri, setAvatarUriState] = useState(null);

    // Remote API tracks & states (loading, success, error)
    const [remoteTracks, setRemoteTracks] = useState([]);
    const [isLoadingRemote, setIsLoadingRemote] = useState(false);
    const [remoteError, setRemoteError] = useState(null);
    const [statusMessage, setStatusMessage] = useState('');

    // 1. Load persisted data on app startup
    useEffect(() => {
        const loadPersistedData = async () => {
            try {
                const [savedName, savedFavs, savedAvatar] = await Promise.all([
                    AsyncStorage.getItem(STORAGE_KEYS.USERNAME),
                    AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
                    AsyncStorage.getItem(STORAGE_KEYS.AVATAR),
                ]);

                if (savedName) setUsernameState(savedName);
                if (savedFavs) setFavorites(JSON.parse(savedFavs));
                if (savedAvatar) setAvatarUriState(savedAvatar);
            } catch (err) {
                console.warn('Error loading local storage:', err);
            }
        };

        loadPersistedData();
        fetchRemoteTracks('random');
    }, []);

    // 2. Persist username updates
    const setUsername = async (newName) => {
        setUsernameState(newName);
        try {
            await AsyncStorage.setItem(STORAGE_KEYS.USERNAME, newName);
            setStatusMessage('Profile saved locally!');
            setTimeout(() => setStatusMessage(''), 2500);
        } catch (err) {
            console.warn('Error saving username:', err);
        }
    };

    // 3. Persist avatar updates (for expo-image-picker)
    const setAvatarUri = async (uri) => {
        setAvatarUriState(uri);
        try {
            if (uri) {
                await AsyncStorage.setItem(STORAGE_KEYS.AVATAR, uri);
            } else {
                await AsyncStorage.removeItem(STORAGE_KEYS.AVATAR);
            }
            setStatusMessage('Avatar updated!');
            setTimeout(() => setStatusMessage(''), 2500);
        } catch (err) {
            console.warn('Error saving avatar:', err);
        }
    };

    // 4. Persist favorite toggles
    const toggleFavorite = async (trackId) => {
        setFavorites((prev) => {
            const updated = prev.includes(trackId)
                ? prev.filter((id) => id !== trackId)
                : [...prev, trackId];

            AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated)).catch((err) =>
                console.warn('Error saving favorites:', err)
            );
            return updated;
        });
    };

    // 5. Fetch randomized rock tracks from iTunes Search API (with loading, success, error states)
    const fetchRemoteTracks = async (query = 'rock hits', simulateError = false) => {
        setIsLoadingRemote(true);
        setRemoteError(null);
        setStatusMessage('');

        try {
            if (simulateError) {
                throw new Error('Simulated network failure while contacting remote catalog.');
            }

            const rockQueries = ['rock hits', 'alternative rock', 'hard rock', 'classic rock', 'modern rock'];
            const chosenQuery =
                query === 'random'
                    ? rockQueries[Math.floor(Math.random() * rockQueries.length)]
                    : query;

            const response = await fetch(
                `https://itunes.apple.com/search?term=${encodeURIComponent(chosenQuery)}&entity=song&limit=40`
            );
            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            const json = await response.json();
            const rawResults = json.results || [];

            // Shuffle results so every load/sync gives a fresh mix of bands
            const shuffled = [...rawResults].sort(() => Math.random() - 0.5).slice(0, 6);

            const mapped = shuffled.map((item) => ({
                id: `remote_${item.trackId}`,
                title: item.trackName,
                artist: item.artistName,
                album: item.collectionName,
                genre: item.primaryGenreName || 'Rock',
                duration: `${Math.floor((item.trackTimeMillis || 180000) / 60000)}:${String(
                    Math.floor(((item.trackTimeMillis || 180000) % 60000) / 1000)
                ).padStart(2, '0')}`,
                artwork: item.artworkUrl100?.replace('100x100', '300x300'),
                previewUrl: item.previewUrl,
                isRemote: true,
            }));

            setRemoteTracks(mapped);
            setStatusMessage(`Loaded ${mapped.length} random rock tracks!`);
            setTimeout(() => setStatusMessage(''), 2500);
        } catch (err) {
            setRemoteError(err.message || 'Failed to load remote tracks.');
        } finally {
            setIsLoadingRemote(false);
        }
    };

    return (
        <AppContext.Provider
            value={{
                username,
                setUsername,
                favorites,
                toggleFavorite,
                avatarUri,
                setAvatarUri,
                remoteTracks,
                isLoadingRemote,
                remoteError,
                statusMessage,
                fetchRemoteTracks,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export const useAppContext = () => useContext(AppContext);