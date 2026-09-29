import PlaylistAcitonButton from "@/src/components/PlaylistActionButton";
import FormModal from "@/src/shared/components/FormModal";
import MusicList from "@/src/shared/components/MusicList";
import type { Music, Playlist } from "@/src/types/main";
import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

export default function PlaylistDetailScreen() {
    const params = useLocalSearchParams<{ id: string; title: string, thumbnails: string }>();

    const router = useRouter();

    const [modalVisible, setModalVisible] = useState(false);
    const [musicLink, setMusicLink] = useState("");
    const [loading, setLoading] = useState(false);
    const [musics, setMusics] = useState<Music[]>([]);

    const title = params.title || "";
    const playlistId = params.id || "";
    const thumbnails = JSON.parse(params.thumbnails)

    useEffect(() => {
        let cancelled = false;

        async function loadPlaylist() {


            try {
                const data = await AsyncStorage.getItem("playlists")
                const playlists: Playlist[] = data ? JSON.parse(data) : []
                const playlist = playlists.find((item) => item.id === playlistId)

                if (!cancelled) {
                    setMusics(playlist?.items ?? [])
                }
            } catch (error: any) {
                if (!cancelled) {
                    alert("Erro ao carregar playlist: " + error);
                }
            }
        }

        if (playlistId) {
            loadPlaylist()
        }

        return () => {
            cancelled = true;
        }
    }, [playlistId]);

    async function handleSave() {
        setLoading(true);
        try {
            const newMusic: Music = {
                id: String(Date.now()),
                link: musicLink,
                author: "",
                title: musicLink,
                likeCount: 0,
                viewCount: 0,
                commentCount: 0,
                thumbnail: "",
                playlists: [{ id: playlistId, title: String(title) }],
                playCount: 0,
                lastPlayed: "",
                addedAt: new Date().toISOString(),
                isDownloaded: false,
            };

            const newMusics = [
                ...musics,
                newMusic,
            ];

            setMusics(newMusics);

            await AsyncStorage.setItem(
                "playlist_" + playlistId,
                JSON.stringify(newMusics)
            );

            setModalVisible(false);
            setMusicLink("");
        } catch (error) {
            alert("Erro ao adicionar música: " + (error as Error).message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <ScrollView
                style={{ flex: 1, width: "100%" }}
            >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <MaterialIcons name="arrow-back" size={28} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <MaterialIcons name="more-vert" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
                <View style={styles.header}>
                    <View style={{ width: '100%', alignItems: 'center' }}>
                        <View style={styles.thumbnailWrapper}>
                            {thumbnails.map((thumbnail: string, index: number) => (
                                <Image
                                    source={{ uri: thumbnail }}
                                    key={index}
                                    style={styles.thumbnail}

                                />
                            ))}
                        </View>
                    </View>
                    <Text style={styles.title}>{title}</Text>
                    <View style={{ flexDirection: "row", gap: 15, alignItems: 'center' }}>
                        <PlaylistAcitonButton />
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
                    <MusicList musics={musics} />
                )}
                <FormModal
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                    title="Adicionar Música"
                    inputProps={{
                        placeholder: "Link da música",
                        placeholderTextColor: "#888",
                        value: musicLink,
                        onChangeText: setMusicLink,
                        autoCapitalize: "none",
                        autoCorrect: false,
                    }}
                    onSave={handleSave}
                    loading={loading}
                    disableSave={!musicLink || loading}
                />
            </ScrollView>
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="play-arrow" size={28} color="#fff" />
            </TouchableOpacity>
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
