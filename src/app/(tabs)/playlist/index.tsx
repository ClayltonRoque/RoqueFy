import PlaylistCard from "@/src/components/PlaylistCard";
import {
    fetchThumbnailsPlaylist,
    fetchYouTubePlaylistData,
} from "@/src/services/youtubeApi";
import { Playlist } from "@/src/types/main";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function PlaylistsScreen() {
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
        null
    );
    const [modalVisible, setModalVisible] = useState(false);
    const [playlistTitle, setPlaylistTitle] = useState("");
    const [playlistLink, setPlaylistLink] = useState("");
    const [playlists, setPlaylists] = useState<Playlist[]>([]);
    const [thumbnails, setThumbnails] = useState<string[][]>([]);
    const [loading, setLoading] = useState(false);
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

    async function handleAddPlaylist() {
        setLoading(true);
        try {
            if (!playlistTitle.trim()) {
                Alert.alert("Erro", "Digite um título para a playlist");
                setLoading(false);
                return;
            }

            if (!playlistLink.trim()) {
                Alert.alert("Erro", "Digite um link para a playlist");
                setLoading(false);
                return;
            }

            const playlistData = await fetchYouTubePlaylistData(playlistLink);
            const newPlaylist: Playlist = {
                id: playlistLink,
                title: playlistTitle,
                items: playlistData.items,
                addedAt: Date.now(),
                playCount: 0,
                lastPlayed: 0,
                isDownloaded: false,
            };

            const updated = [...playlists, newPlaylist];
            setPlaylists(updated);
            // await AsyncStorage.setItem("playlists", JSON.stringify(updated));
            setPlaylistThumbnails(updated);
            setModalVisible(false);
            setPlaylistTitle("");
            setPlaylistLink("");
        } catch (error) {
            Alert.alert(
                "Erro",
                (error as Error).message || "Erro ao adicionar playlist"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.header}>
                <Text style={styles.title}>Playlists</Text>
            </View>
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
                        <ScrollView
                            style={{ width: "100%" }}
                            contentContainerStyle={styles.playlistsContainer}
                        >
                            {playlists.map((playlist, index) => (
                                <View key={playlist.id} style={{ position: "relative" }}>
                                    <PlaylistCard
                                        playlist={playlist}
                                        thumbs={thumbnails[index] || []}
                                        onPress={() => {
                                            router.push({
                                                pathname: "/(tabs)/playlists/[id]",
                                                params: {
                                                    id: playlist.id,
                                                    title: playlist.title,
                                                },
                                            });
                                        }}
                                    />
                                    <TouchableOpacity
                                        style={styles.playlistMenuButton}
                                        onPress={() => openActionModal(playlist.id)}
                                    >
                                        <MaterialIcons name="more-vert" size={24} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                        <TouchableOpacity
                            style={styles.fab}
                            onPress={() => setModalVisible(true)}
                            activeOpacity={0.85}
                        >
                            <MaterialIcons name="playlist-add" size={32} color="white" />
                        </TouchableOpacity>
                    </>
                )}

                <Modal
                    visible={actionModalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={closeActionModal}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.actionModal}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (selectedPlaylistId) {
                                        handleDeletePlaylist(selectedPlaylistId);
                                    }
                                }}
                            >
                                <Text style={styles.actionText}>Deletar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={closeActionModal}>
                                <Text style={styles.actionCancel}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                <Modal visible={modalVisible} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Adicionar Playlist</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Título da playlist"
                                placeholderTextColor="#8E8E93"
                                value={playlistTitle}
                                onChangeText={setPlaylistTitle}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Link da playlist do YouTube"
                                placeholderTextColor="#8E8E93"
                                value={playlistLink}
                                onChangeText={setPlaylistLink}
                            />
                            <View style={styles.buttonGroup}>
                                <Pressable
                                    style={[styles.button, styles.cancelButton]}
                                    onPress={() => {
                                        setModalVisible(false);
                                        setPlaylistTitle("");
                                        setPlaylistLink("");
                                    }}
                                >
                                    <Text style={styles.buttonText}>Cancelar</Text>
                                </Pressable>
                                <Pressable
                                    style={[styles.button, styles.saveButton]}
                                    onPress={handleAddPlaylist}
                                    disabled={loading}
                                >
                                    <Text style={styles.buttonText}>
                                        {loading ? "Carregando..." : "Adicionar"}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </Modal>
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
    playlistsContainer: {
        paddingBottom: 120,
    },
    playlistMenuButton: {
        position: "absolute",
        top: 8,
        right: 8,
        zIndex: 2,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        backgroundColor: "#1c1c1c",
        borderRadius: 12,
        padding: 20,
        width: "85%",
    },
    modalTitle: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 16,
    },
    input: {
        backgroundColor: "#2c2c2c",
        color: "#fff",
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#3c3c3c",
    },
    buttonGroup: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 20,
    },
    button: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
        marginHorizontal: 6,
    },
    cancelButton: {
        backgroundColor: "#3c3c3c",
    },
    saveButton: {
        backgroundColor: "#9969dbff",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    actionModal: {
        backgroundColor: "#1c1c1c",
        borderRadius: 12,
        padding: 16,
        width: "80%",
        borderWidth: 1,
        borderColor: "#3c3c3c",
    },
    actionText: {
        color: "#ff3b30",
        fontSize: 16,
        fontWeight: "bold",
        paddingVertical: 12,
    },
    actionCancel: {
        color: "#fff",
        fontSize: 16,
        paddingVertical: 12,
        fontWeight: "bold",
        textAlign: "center",
    },
});
