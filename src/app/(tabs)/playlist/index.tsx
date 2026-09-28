import PlaylistList from "@/src/components/PlaylistList";
import {
    fetchThumbnailsPlaylist,
} from "@/src/services/youtubeApi";
import PlaylistActionModal from "@/src/shared/components/PlaylistActionModal";
import PlaylistModal, {
    PlaylistData,
} from "@/src/shared/components/PlaylistModal";
import { Playlist } from "@/src/types/main";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function PlaylistsScreen() {
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
        null
    );
    const [modalVisible, setModalVisible] = useState(false);
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [thumbnails, setThumbnails] = useState<string[][]>([]);
    const router = useRouter();

    function openActionModal(playlistId: string) {
        setSelectedPlaylistId(playlistId);
        setActionModalVisible(true);
    }

    function closeActionModal() {
        setActionModalVisible(false);
        setSelectedPlaylistId(null);
    }

    async function savePlaylists(updated: Playlist[]) {
        await AsyncStorage.setItem("playlists", JSON.stringify(updated));
        setPlaylists(updated);
        await setPlaylistThumbnails(updated);
    }

    async function handleDeletePlaylist(playlistId: string) {
        try {
            const filtered = playlists.filter((playlist) => playlist.id !== playlistId);
            await savePlaylists(filtered);
            closeActionModal();
        } catch (error) {
            Alert.alert("Erro", (error as Error).message || "Não foi possível excluir a playlist");
        }
    }

    async function setPlaylistThumbnails(playlistsArr: Playlist[]) {
        const thumbsArr = await Promise.all(
            playlistsArr.map(async (playlist) => {
                if (!playlist.items.length) return [];
                try {
                    return await fetchThumbnailsPlaylist(playlist.items);
                } catch {
                    return [];
                }
            })
        );
        setThumbnails(thumbsArr);
    }

    React.useEffect(() => {
        let isMounted = true;

        async function loadPlaylists() {
            try {
                const saved = await AsyncStorage.getItem("playlists");
                if (!saved) return;

                const loaded: unknown = JSON.parse(saved);
                if (!Array.isArray(loaded)) {
                    throw new Error("Os dados de playlists salvos são inválidos.");
                }

                if (isMounted) {
                    const savedPlaylists = loaded as Playlist[];
                    setPlaylists(savedPlaylists);
                    await setPlaylistThumbnails(savedPlaylists);
                }
            } catch (error) {
                if (isMounted) {
                    Alert.alert("Erro", (error as Error).message || "Não foi possível carregar as playlists");
                }
            }
        }

        void loadPlaylists();
        return () => {
            isMounted = false;
        };
    }, []);

    async function handlePlaylistAdded(playlist: Playlist) {
        const updated = [...playlists, playlist];
        await savePlaylists(updated);
    }

    async function handlePlaylistPageLoaded(playlistId: string, playlistData: PlaylistData) {
        const updated = playlists.map((playlist) =>
            playlist.id === playlistId
                ? {
                    ...playlist,
                    items: [...playlist.items, ...playlistData.items],
                    totalItems: playlistData.totalItems,
                }
                : playlist
        );

        await savePlaylists(updated);
    }

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.container}>
                {playlists.length === 0 ? (
                    <TouchableOpacity
                        style={styles.emptyState}
                        onPress={() => setModalVisible(true)}
                    >
                        <MaterialIcons name="playlist-add" size={56} color="white" />
                        <View style={{ marginTop: 24 }} />
                        <Text style={styles.emptyTitle}>Adicione sua primeira playlist</Text>
                        <Text style={styles.emptySubtitle}>Clique aqui para começar</Text>
                    </TouchableOpacity>
                ) : (
                    <>
                        <PlaylistList
                            playlists={playlists}
                            thumbnails={thumbnails}
                            onPlaylistPress={(playlist: any) => {
                                router.push({
                                    pathname: "/(tabs)/playlists/[id]",
                                    params: {
                                        id: playlist.id,
                                        title: playlist.title,
                                    },
                                });
                            }}
                            onMenuPress={openActionModal}
                        />
                        <TouchableOpacity
                            style={styles.fab}
                            onPress={() => setModalVisible(true)}
                            activeOpacity={0.85}
                        >
                            <MaterialIcons name="playlist-add" size={32} color="white" />
                        </TouchableOpacity>
                    </>
                )}
                <PlaylistActionModal
                    visible={actionModalVisible}
                    onClose={closeActionModal}
                    onDelete={() => {
                        if (selectedPlaylistId) {
                            handleDeletePlaylist(selectedPlaylistId);
                        }
                    }}
                />
                <PlaylistModal
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                    onPlaylistAdded={handlePlaylistAdded}
                    onPlaylistPageLoaded={handlePlaylistPageLoaded}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        width: "100%",
        height: "15%",
        backgroundColor: "#1c1c1eff",
        justifyContent: "flex-end",
        alignItems: "center",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#fff",
        marginBottom: 16,
    },
    container: {
        flex: 1,
        backgroundColor: "#22223b",
        paddingVertical: "15%",
        paddingHorizontal: "5%",
        alignItems: "center",
        width: "100%",
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    emptyTitle: {
        color: "#fff",
        fontSize: 20,
    },
    emptySubtitle: {
        color: "#fff",
        opacity: 0.4,
    },
    fab: {
        position: "absolute",
        right: 24,
        bottom: 24,
        backgroundColor: "#1c1c1e",
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
});
