import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { usePlayer } from "../components/PlayerContext";
import PlaylistCard from "../components/PlaylistCard";
import {
  fetchThumbnailsPlaylist,
  fetchYouTubePlaylistData,
} from "../services/youtubeApi";
import { Music, Playlist } from "../types/music";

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
    await AsyncStorage.setItem("playlists", JSON.stringify(filtered));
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

  React.useEffect(() => {
    AsyncStorage.getItem("playlists").then((saved) => {
      if (saved) {
        const loaded = JSON.parse(saved);
        setPlaylists(loaded);
        setPlaylistThumbnails(loaded);
      }
    });
  }, []);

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
      const id = playlistData.id;
      const newPlaylist: Playlist = {
        id: id,
        title: playlistTitle,
        items: playlistData.items,
        createdAt: new Date().toISOString(),
      };

      const updated = [...playlists, newPlaylist];
      setPlaylists(updated);
      await AsyncStorage.setItem("playlists", JSON.stringify(updated));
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
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>Playlists</Text>
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={styles.addButton}
          >
            <MaterialIcons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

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

        <View style={styles.playlistsContainer}>
          {playlists.map((playlist, index) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              thumbnails={thumbnails[index] || []}
              onPress={() => {
                router.push({
                  pathname: "/playlists/[id]",
                  params: {
                    id: playlist.id,
                    title: playlist.title,
                  },
                });
              }}
              onLongPress={() => openActionModal(playlist.id)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  addButton: {
    backgroundColor: "#9969dbff",
    padding: 10,
    borderRadius: 8,
  },
  playlistsContainer: {
    padding: 16,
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
