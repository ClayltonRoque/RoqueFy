import PlaylistAcitonButton from "@/src/components/Playlist/ActionButton";
import { baixarArquivo, fetchDownloadUrl } from "@/src/services/ytdlpApi";
import FormMidiaModal from "@/src/shared/components/FormMidiaModal";
import MusicList from "@/src/shared/components/MusicList";
import PlaylistActionModal from "@/src/shared/components/PlaylistActionModal";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { playQueue } from "@/src/store/playerSlice";
import { loadPlaylists, removePlaylist } from "@/src/store/playlistSlice";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function PlaylistDetailScreen() {
    const params = useLocalSearchParams<{ id: string; title: string }>();
    const dispatch = useAppDispatch();
    const playlists = useAppSelector((state) => state.playlists.items);
    const playlistsLoaded = useAppSelector((state) => state.playlists.loaded);
    const router = useRouter();

    const [modalVisible, setModalVisible] = useState(false);
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [controlsHeight, setControlsHeight] = useState(0);
    const [showFab, setShowFab] = useState(false);

    const playlistId = params.id || "";
    const playlist = playlists.find((item) => item.id === playlistId);
    const title = playlist?.title ?? params.title ?? "";
    const musics = playlist?.items ?? [];
    const thumbnails = musics
        .slice(0, 4)
        .map((music) => getMusicThumbnail(music, "large"))
        .filter(Boolean);

    useEffect(() => {
        if (!playlistsLoaded) {
            void dispatch(loadPlaylists());
        }
    }, [dispatch, playlistsLoaded]);

    function handlePlayAll() {
        if (musics.length) {
            dispatch(playQueue({ tracks: musics, startIndex: 0 }));
        }
    }

    function handleAddToQueue() {
        if (musics.length) {
            dispatch(playQueue({ tracks: musics, startIndex: 0, isQueue: true }));
            Alert.alert("Fila atualizada", "A playlist foi adicionada à fila.");
        }
    }

    function handleShuffle() {
        if (!musics.length) return;

        const shuffledTracks = [...musics];
        for (let index = shuffledTracks.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [shuffledTracks[index], shuffledTracks[randomIndex]] = [
                shuffledTracks[randomIndex],
                shuffledTracks[index],
            ];
        }

        dispatch(playQueue({ tracks: shuffledTracks, startIndex: 0 }));
    }

    async function handleDownloadPlaylist() {
        if (!musics.length) {
            Alert.alert("Playlist vazia", "Não há músicas para baixar.");
            return;
        }

        try {
            for (const music of musics) {
                const downloadUrl = await fetchDownloadUrl(music.link);
                await baixarArquivo(downloadUrl);
            }
            Alert.alert("Sucesso", "Músicas da playlist baixadas com sucesso!");
        } catch (error) {
            Alert.alert(
                "Erro",
                error instanceof Error
                    ? error.message
                    : "Não foi possível baixar as músicas da playlist."
            );
        }
    }

    async function handleDeletePlaylist() {
        try {
            await dispatch(removePlaylist(playlistId)).unwrap();
            setActionModalVisible(false);
            router.back();
        } catch (error) {
            Alert.alert(
                "Erro",
                (error as Error).message || "Não foi possível excluir a playlist"
            );
        }
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={{ flex: 1, width: "100%" }}
                showsVerticalScrollIndicator={false}
                onScroll={(event) => {
                    setShowFab(event.nativeEvent.contentOffset.y >= controlsHeight);
                }}
                scrollEventThrottle={16}
            >
                <View
                    onLayout={(event) => setControlsHeight(event.nativeEvent.layout.height)}
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => router.back()}
                            accessibilityRole="button"
                            accessibilityLabel={`Ações da playlist ${title}`}
                        >
                            <MaterialIcons name="arrow-back" size={28} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => setActionModalVisible(true)}
                        >
                            <MaterialIcons name="more-vert" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.header}>
                        <View style={{ width: '100%', alignItems: 'center' }}>
                            <View style={styles.thumbnailWrapper}>
                                {thumbnails.map((thumbnail, index) => (
                                    <Image
                                        source={{ uri: thumbnail }}
                                        key={index}
                                        style={styles.thumbnail}
                                    />
                                ))}
                            </View>
                        </View>
                        <Text style={styles.title}>{title}</Text>
                        <View>
                            <PlaylistAcitonButton
                                onAdd={() => setModalVisible(true)}
                                onDownload={handleDownloadPlaylist}
                                onAddToQueue={handleAddToQueue}
                                onPlay={handlePlayAll}
                                onShuffle={handleShuffle}
                            />
                        </View>
                    </View>
                </View>
                {musics.length === 0 ? (
                    <TouchableOpacity
                        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
                        onPress={() => setModalVisible(true)}
                    >
                        <Feather name="music" size={56} color="white" />
                        <View style={{ marginTop: 24 }}></View>
                        <Text style={{ color: "#fff", fontSize: 20 }}>
                            Adicione sua primeira música
                        </Text>
                        <Text style={{ color: "#fff", opacity: 0.4 }}>
                            Clique aqui para começar
                        </Text>
                    </TouchableOpacity>
                ) : (
                    <MusicList
                        musics={musics}
                        playlistId={playlistId}
                    />
                )}
                <FormMidiaModal
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                    mode="music"
                    playlistId={playlistId}
                    playlistTitle={String(title)}
                />
            </ScrollView>
            {showFab && (
                <TouchableOpacity
                    style={styles.fab}
                    onPress={handlePlayAll}
                    activeOpacity={0.85}
                >
                    <MaterialIcons name="play-arrow" size={28} color="#fff" />
                </TouchableOpacity>
            )}
            <PlaylistActionModal
                visible={actionModalVisible}
                onClose={() => setActionModalVisible(false)}
                onEdit={() => {
                    setActionModalVisible(false);
                    setEditModalVisible(true);
                }}
                onDelete={handleDeletePlaylist}
            />
            <FormMidiaModal
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                mode="edit-playlist"
                playlistId={playlistId}
                initialTitle={String(title)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#22223b",
        paddingVertical: "5%",
        paddingHorizontal: "5%",
        alignItems: "center",
    },
    backButton: {
        alignSelf: "flex-start",
        marginBottom: 12,
    },
    header: {
        marginBottom: 24,
        width: '100%'
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#fff",
        marginTop: 16,
        marginBottom: 16,
        alignSelf: 'center'

    },
    fab: {
        position: "absolute",
        bottom: 20,
        right: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#9969dbff",
        justifyContent: "center",
        alignItems: "center",
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    thumbnailWrapper: {
        width: 280,
        height: 280,
        borderRadius: 9999,
        overflow: "hidden",
        backgroundColor: "#eee",
        justifyContent: "center",
        alignContent: "center",
        gap: 4,
        flexWrap: "wrap",
        flex: 1
    },
    thumbnail: {
        width: 128,
        height: 128,
    },
});
