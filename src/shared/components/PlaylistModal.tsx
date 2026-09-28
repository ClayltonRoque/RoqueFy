import {
    fetchYouTubePlaylistData,
} from "@/src/services/youtubeApi";
import { Playlist } from "@/src/types/main";
import React, { useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export type PlaylistData = Awaited<ReturnType<typeof fetchYouTubePlaylistData>>;

interface PlaylistModalProps {
    visible: boolean;
    onClose: () => void;
    onPlaylistAdded: (playlist: Playlist) => void | Promise<void>;
    onPlaylistPageLoaded: (playlistId: string, data: PlaylistData) => void | Promise<void>;
}

export default function PlaylistModal({
    visible,
    onClose,
    onPlaylistAdded,
    onPlaylistPageLoaded,
}: PlaylistModalProps) {
    const [title, setTitle] = useState("");
    const [link, setLink] = useState("");
    const [loading, setLoading] = useState(false);
    const [nextPageToken, setNextPageToken] = useState<string | null>(null);

    function reset() {
        setTitle("");
        setLink("");
        setNextPageToken(null);
    }

    function close() {
        reset();
        onClose();
    }

    async function loadPlaylist(pageToken?: string) {
        if (!title.trim() || !link.trim()) {
            Alert.alert("Erro", "Preencha o título e o link da playlist");
            return;
        }

        setLoading(true);

        try {
            const data = await fetchYouTubePlaylistData(link, pageToken);

            if (pageToken) {
                await onPlaylistPageLoaded(link, data);
            } else {
                await onPlaylistAdded({
                    id: link,
                    title,
                    items: data.items,
                    totalItems: data.totalItems,
                    addedAt: Date.now(),
                    playCount: 0,
                    lastPlayed: 0,
                    isDownloaded: false,
                });
                close();
            }
            setNextPageToken(data.nextPageToken ?? null);
        } catch (error) {
            Alert.alert("Erro", (error as Error).message || "Erro ao carregar playlist");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Modal visible={visible} transparent>
            <View style={styles.overlay}>
                <FlatList
                    data={[{ id: "form" }]}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.content}
                    renderItem={() => (
                        <View style={{
                            width: "85%",
                            alignSelf: "center",
                            alignItems: "center",
                            backgroundColor: "#1c1c1c",
                            borderRadius: 24,
                            padding: 24,
                        }}>
                            <Text
                                style={styles.title}>
                                Adicionar Playlist
                            </Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Título da playlist"
                                placeholderTextColor="#8E8E93"
                                value={title}
                                onChangeText={setTitle}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Link da playlist do YouTube"
                                placeholderTextColor="#8E8E93"
                                value={link}
                                onChangeText={setLink}
                            />
                            <View style={styles.buttons}>
                                <Pressable
                                    style={[styles.button, styles.cancel]} onPress={close}>
                                    <Text
                                        style={styles.buttonText}>
                                        Cancelar
                                    </Text>
                                </Pressable>
                                <Pressable
                                    style={[styles.button, styles.save]}
                                    onPress={() => loadPlaylist()}
                                    disabled={loading}
                                >
                                    <Text style={styles.buttonText}>
                                        {loading ? "Carregando..." : "Adicionar"}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    )}
                    onEndReached={() => {
                        if (nextPageToken && !loading) {
                            loadPlaylist(nextPageToken);
                        }
                    }}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        nextPageToken && loading ? (
                            <Text style={styles.loading}>Carregando...</Text>
                        ) : null
                    }
                />
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
    },
    content: {
        flex: 1,
        justifyContent: "center",
    },
    title: {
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
        width: "100%"
    },
    buttons: {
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
    cancel: {
        backgroundColor: "#3c3c3c",
    },
    save: {
        backgroundColor: "#9969dbff",
    },
    buttonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    loading: {
        color: "#fff",
        textAlign: "center",
        marginTop: 12,
    },
});