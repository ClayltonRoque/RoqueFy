import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import PlaylistCard from "../components/PlaylistCard";
import {
  fetchThumbnailsPlaylist,
  fetchYouTubeData,
} from "../services/youtubeApi";
import { Playlist, PlaylistItem } from "../types/music";

type PlaylistStackParamList = {
  PlaylistDetail: {
    playlistId: string;
    title: string;
    items: PlaylistItem[];
  };
};

export default function MusicsScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [playlistLink, setPlaylistLink] = useState("");
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  const navigation =
    useNavigation<NativeStackNavigationProp<PlaylistStackParamList>>();

  React.useEffect(() => {
    AsyncStorage.getItem("playlists").then((saved) => {
      if (saved) setPlaylists(JSON.parse(saved));
    });

    async function setPlaylistThumbnails() {
      const thumbs: string[] = [];

      for (const playlist of playlists) {
        const data = await fetchThumbnailsPlaylist(playlist.items);
        thumbs.push(...data);
      }

      setThumbnails(thumbs);
    }

    if (playlists.length > 0) {
      setPlaylistThumbnails();
    }

    // eslint-disable-next-line
  }, [JSON.stringify(playlists)]);

  const openModal = () => setModalVisible(true);

  const closeModal = () => {
    setModalVisible(false);
    setPlaylistTitle("");
  };

  const handleSave = async () => {
    let title = playlistTitle;
    let items: PlaylistItem[] = [];

    if (playlistLink.trim()) {
      const match = playlistLink.match(/[?&]list=([a-zA-Z0-9_-]+)/);
      const playlistId = match ? match[1] : null;

      if (playlistId) {
        try {
          const youtubeLinkData = await fetchYouTubeData(playlistId);

          if (youtubeLinkData.items.length) {
            title = youtubeLinkData.items[0].snippet.title;
          }

          items = youtubeLinkData.items.map((item: any) => ({
            id: item.snippet.resourceId.videoId,
            title: item.snippet.title,
          }));
        } catch (e) {
          console.log("Erro ao buscar playlist do YouTube:", e);
          return e;
        }
      }

      const newPlaylist = {
        id: Date.now().toString(),
        title,
        items,
      };

      const newPlaylists = [...playlists, newPlaylist];

      setPlaylists(newPlaylists);

      await AsyncStorage.setItem("playlists", JSON.stringify(newPlaylists));

      closeModal();

      setPlaylistLink("");
    }

    return (
      <View style={{ flex: 1 }}>
        <View
          style={{
            width: "100%",
            height: "15%",
            backgroundColor: "#1c1c1eff",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <Text style={styles.title}>Playlists</Text>
        </View>
        <View style={styles.container}>
          {playlists.length === 0 ? (
            <TouchableOpacity
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
              onPress={openModal}
            >
              <MaterialIcons name="playlist-add" size={56} color="white" />
              <View style={{ marginTop: 24 }}></View>
              <Text style={{ color: "#fff", fontSize: 20 }}>
                Adicione sua primeira playlist
              </Text>
              <Text style={{ color: "#fff", opacity: 0.4 }}>
                Clique aqui para começar
              </Text>
            </TouchableOpacity>
          ) : (
            <>
              <ScrollView
                style={{ width: "100%" }}
                contentContainerStyle={{ paddingBottom: 32 }}
              >
                {playlists.map((playlist, id) => (
                  <PlaylistCard
                    key={playlist.id}
                    playlist={playlist}
                    thumbs={thumbnails[id]}
                    onPress={() =>
                      navigation.navigate("PlaylistDetail", {
                        playlistId: playlist.id,
                        title: playlist.title,
                        items: playlist.items,
                      })
                    }
                  />
                ))}
              </ScrollView>
              {playlists.length > 0 && (
                <TouchableOpacity
                  style={styles.fab}
                  onPress={openModal}
                  activeOpacity={0.85}
                >
                  <MaterialIcons name="playlist-add" size={32} color="white" />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={closeModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Nova Playlist</Text>
              <TextInput
                style={styles.input}
                placeholder="Título da playlist ou link do YouTube"
                placeholderTextColor="#aaa"
                value={playlistTitle}
                onChangeText={setPlaylistTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Link da playlist do YouTube"
                placeholderTextColor="#aaa"
                value={playlistLink}
                onChangeText={setPlaylistLink}
              />
              <View style={styles.modalActions}>
                <Pressable style={styles.cancelButton} onPress={closeModal}>
                  <Text style={{ color: "#fff" }}>Cancelar</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={handleSave}>
                  <Text style={{ color: "#fff" }}>Salvar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#22223b",
      paddingVertical: "15%",
      paddingHorizontal: "5%",
      alignItems: "center",
      width: "100%",
    },
    title: {
      fontSize: 24,
      fontWeight: "bold",
      color: "#fff",
      marginBottom: 16,
    },
    cardRow: {
      flexDirection: "row",
      backgroundColor: "#2d2d44",
      borderRadius: 9,
      padding: 9,
      marginBottom: 12,
      justifyContent: "flex-start",
      alignItems: "center",
      width: "100%",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 3,
      elevation: 1,
      minHeight: 55,
    },
    cardInfoCol: {
      flex: 1,
      marginLeft: 9,
      justifyContent: "flex-start",
    },
    thumbGridWrapperRow: {
      width: 60,
      height: 60,
      borderRadius: 4,
      padding: 4,
      backgroundColor: "#22223b",
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },
    thumbGrid: {
      flex: 1,
      flexDirection: "column",
      width: "100%",
      height: "100%",
      justifyContent: "center",
      alignItems: "center",
    },
    thumbGridRow: {
      flex: 1,
      flexDirection: "row",
      width: "100%",
    },
    thumbGridCell: {
      flex: 1,
      aspectRatio: 1,
      margin: 1,
      backgroundColor: "#444",
      borderRadius: 4,
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },
    thumbnailPlaceholder: {
      width: 20,
      height: 20,
      borderRadius: 3,
      backgroundColor: "#666",
    },
    cardTitle: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "bold",
      marginBottom: 4,
      textAlign: "center",
    },
    cardSubtitle: {
      color: "#b3b3d1",
      fontSize: 14,
      textAlign: "center",
    },
    addPlaylistButton: {
      display: "none",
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
      backgroundColor: "rgba(0,0,0,0.5)",
      justifyContent: "center",
      alignItems: "center",
    },
    modalContent: {
      width: "85%",
      backgroundColor: "#22223b",
      borderRadius: 12,
      padding: 24,
      alignItems: "center",
    },
    modalTitle: {
      fontSize: 20,
      color: "#fff",
      fontWeight: "bold",
      marginBottom: 16,
    },
    input: {
      width: "100%",
      backgroundColor: "#2a2a40",
      color: "#fff",
      borderRadius: 8,
      padding: 12,
      marginBottom: 20,
      fontSize: 16,
    },
    modalActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      width: "100%",
    },
    cancelButton: {
      flex: 1,
      backgroundColor: "#888",
      padding: 12,
      borderRadius: 8,
      alignItems: "center",
      marginRight: 8,
    },
    saveButton: {
      flex: 1,
      backgroundColor: "#4f8cff",
      padding: 12,
      borderRadius: 8,
      alignItems: "center",
      marginLeft: 8,
    },
  });
}
