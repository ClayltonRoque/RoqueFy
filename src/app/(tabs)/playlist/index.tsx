import PlaylistList from "@/src/components/Playlist/List";
import PlaylistFilters, {
    type PlaylistViewMode,
} from "@/src/components/Playlist/Filters";
import FormMidiaModal from "@/src/shared/components/FormMidiaModal";
import Header from "@/src/shared/components/Header";
import PlaylistActionModal from "@/src/shared/components/PlaylistActionModal";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { loadPlaylists, removePlaylist } from "@/src/store/playlistSlice";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useEffect, useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";


export default function PlaylistsScreen() {
    const dispatch = useAppDispatch();
    const playlists = useAppSelector((state) => state.playlists.items);
    const loaded = useAppSelector((state) => state.playlists.loaded);
    const [actionModalVisible, setActionModalVisible] = useState(false);
    const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(
        null
    );
    const [modalVisible, setModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState<PlaylistViewMode>("default");

    function openActionModal(playlistId: string) {
        setSelectedPlaylistId(playlistId);
        setActionModalVisible(true);
    }

    function closeActionModal() {
        setActionModalVisible(false);
        setSelectedPlaylistId(null);
    }

    async function handleDeletePlaylist(playlistId: string) {
        try {
            await dispatch(removePlaylist(playlistId)).unwrap();
            closeActionModal();
        } catch (error) {
            Alert.alert("Erro", (error as Error).message || "Não foi possível excluir a playlist");
        }
    }

    useEffect(() => {
        if (!loaded) {
            void dispatch(loadPlaylists());
        }
    }, [dispatch, loaded]);

    const selectedPlaylist = playlists.find(
        (playlist) => playlist.id === selectedPlaylistId
    );
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredPlaylists = playlists.filter((playlist) =>
        playlist.title.toLowerCase().includes(normalizedQuery)
    );

    return (
        <View style={{ flex: 1 }}>
            <Header />
            <View style={styles.container}>
                <PlaylistFilters
                    query={searchQuery}
                    onQueryChange={setSearchQuery}
                    mode={viewMode}
                    onModeChange={setViewMode}
                />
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
                ) : filteredPlaylists.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialIcons name="search-off" size={48} color="#b3b3d1" />
                        <Text style={styles.emptyTitle}>Nenhuma playlist encontrada</Text>
                        <Text style={styles.emptySubtitle}>Tente buscar por outro nome</Text>
                    </View>
                ) : (
                    <PlaylistList
                        playlists={filteredPlaylists}
                        onMenuPress={openActionModal}
                    />
                )}
                {playlists.length > 0 && (
                    <TouchableOpacity
                        style={styles.fab}
                        onPress={() => setModalVisible(true)}
                        activeOpacity={0.85}
                    >
                        <MaterialIcons name="playlist-add" size={32} color="white" />
                    </TouchableOpacity>
                )}
                <PlaylistActionModal
                    visible={actionModalVisible}
                    onClose={closeActionModal}
                    onEdit={() => {
                        setActionModalVisible(false);
                        setEditModalVisible(true);
                    }}
                    onDelete={() => {
                        if (selectedPlaylistId) {
                            handleDeletePlaylist(selectedPlaylistId);
                        }
                    }}
                />
                <FormMidiaModal
                    visible={modalVisible}
                    onClose={() => setModalVisible(false)}
                    mode="playlist"
                />
                {selectedPlaylist && (
                    <FormMidiaModal
                        visible={editModalVisible}
                        onClose={() => {
                            setEditModalVisible(false);
                            setSelectedPlaylistId(null);
                        }}
                        mode="edit-playlist"
                        playlistId={selectedPlaylist.id}
                        initialTitle={selectedPlaylist.title}
                    />
                )}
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
        paddingTop: "10%",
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
