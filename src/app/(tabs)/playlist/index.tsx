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
// import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

    async function handleDeletePlaylist(playlistId: string) {
        const filtered = playlists.filter((p) => p.id !== playlistId);
        setPlaylists(filtered);
        // await AsyncStorage.setItem("playlists", JSON.stringify(filtered));
        closeActionModal();
    }

    async function setPlaylistThumbnails(playlistsArr: Playlist[]) {
        const thumbsArr: string[][] = [];
        for (const playlist of playlistsArr) {
            if (playlist.items.length) {
                const data = await fetchThumbnailsPlaylist(playlist.items);
                thumbsArr.push(data);
            } else {
                thumbsArr.push([]);
            }
        }
        setThumbnails(thumbsArr);
    }

    // React.useEffect(() => {
    //     AsyncStorage.getItem("playlists").then((saved) => {
    //         if (saved) {
    //             const loaded = JSON.parse(saved);
    //             setPlaylists(loaded);
    //             setPlaylistThumbnails(loaded);
    //         }
    //     });
    // }, []);

    function handlePlaylistAdded(playlist: Playlist) {
        const updated = [...playlists, playlist];
        setPlaylists(updated);
        setPlaylistThumbnails(updated);
    }

    function handlePlaylistPageLoaded(playlistId: string, playlistData: PlaylistData) {
        const updated = playlists.map((playlist) =>
            playlist.id === playlistId
                ? {
                    ...playlist,
                    items: [...playlist.items, ...playlistData.items],
                    totalItems: playlistData.totalItems,
                }
                : playlist
        );

        setPlaylists(updated);
        setPlaylistThumbnails(updated);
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
