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

// TODO: Replace with your actual stack param list
type PlaylistStackParamList = {
  PlaylistDetail: {
    playlistId: string;
    title: string;
    items: PlaylistItem[];
  };
};

type PlaylistItem = {
  id: string;
  title: string;
};

type Playlist = {
  id: string;
  title: string;
  items: PlaylistItem[];
};

export default function MusicsScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const navigation =
    useNavigation<NativeStackNavigationProp<PlaylistStackParamList>>();

  React.useEffect(() => {
    // Carregar playlists salvas ao iniciar
    AsyncStorage.getItem("playlists").then((saved) => {
      if (saved) setPlaylists(JSON.parse(saved));
    });
  }, []);

  const openModal = () => setModalVisible(true);
  const closeModal = () => {
    setModalVisible(false);
    setPlaylistTitle("");
  };
  const handleSave = async () => {
    if (!playlistTitle.trim()) return;
    const newPlaylist = {
      id: Date.now().toString(),
      title: playlistTitle,
      items: [],
    };
    const newPlaylists = [...playlists, newPlaylist];
    setPlaylists(newPlaylists);
    await AsyncStorage.setItem("playlists", JSON.stringify(newPlaylists));
    closeModal();
  };

  const renderPlaylistCard = (playlist: Playlist) => {
    const thumbnails = playlist.items.slice(0, 4);
    return (
      <TouchableOpacity
        key={playlist.id}
        style={styles.cardRow}
        onPress={() =>
          navigation.navigate("PlaylistDetail", {
            playlistId: playlist.id,
            title: playlist.title,
            items: [],
          })
        }
        activeOpacity={0.8}
      >
        <View style={styles.thumbGridWrapperRow}>
          {thumbnails.length > 0 ? (
            <View style={styles.thumbGrid}>
              {[0, 1].map((row) => (
                <View key={row} style={styles.thumbGridRow}>
                  {[0, 1].map((col) => {
                    const idx = row * 2 + col;
                    const item = thumbnails[idx];
                    if (!item)
                      return <View key={col} style={styles.thumbGridCell} />;
                    return (
                      <View key={item.id} style={styles.thumbGridCell}>
                        <View style={styles.thumbnailPlaceholder} />
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.thumbGrid}>
              <View style={styles.thumbGridCell} />
            </View>
          )}
        </View>
        <View style={styles.cardInfoCol}>
          <Text style={styles.cardTitle}>{playlist.title}</Text>
          <Text style={styles.cardSubtitle}>
            {playlist.items.length === 0
              ? "nenhum item encontrado"
              : `${playlist.items.length} item${
                  playlist.items.length > 1 ? "s" : ""
                }`}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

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
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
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
              {playlists.map(renderPlaylistCard)}
            </ScrollView>
            {/* Floating Action Button - only if there are playlists */}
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
              placeholder="Título da playlist"
              placeholderTextColor="#aaa"
              value={playlistTitle}
              onChangeText={setPlaylistTitle}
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
}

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
    backgroundColor: "#fff",
    borderRadius: 9,
    padding: 9,
    marginBottom: 12,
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
    justifyContent: "center",
  },
  thumbGridWrapperRow: {
    width: 45,
    height: 45,
    borderRadius: 6,
    padding: 3,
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
    borderRadius: 3,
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
    color: "#22223b",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  cardSubtitle: {
    color: "#888",
    fontSize: 14,
    textAlign: "center",
  },
  addPlaylistButton: {
    // Deprecated: replaced by floating action button (fab)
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
