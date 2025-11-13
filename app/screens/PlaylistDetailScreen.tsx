import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface MusicItem {
  id: string;
  title: string;
  thumbnail?: string;
}

interface PlaylistDetailRouteParams {
  playlistId: string;
  title: string;
  items: MusicItem[];
}

export default function PlaylistDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { playlistId, title, items } =
    route.params as PlaylistDetailRouteParams;
  const [showAddInput, setShowAddInput] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [playlistItems, setPlaylistItems] = useState<MusicItem[]>(
    items.slice(-3).reverse()
  );

  // Função para extrair o ID do vídeo do YouTube
  function getYouTubeId(url: string): string | null {
    const regExp =
      /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  }

  // Função para buscar título do vídeo do YouTube
  async function fetchYouTubeTitle(videoId: string): Promise<string> {
    try {
      const response = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
      );
      if (!response.ok) throw new Error("Erro ao buscar título");
      const data = await response.json();
      return data.title;
    } catch {
      return "Título não encontrado";
    }
  }

  async function handleAddMusic() {
    const videoId = getYouTubeId(musicLink);
    if (!videoId) return;
    const title = await fetchYouTubeTitle(videoId);
    setPlaylistItems((prev) => [{ id: videoId, title }, ...prev].slice(0, 3));
    setMusicLink("");
    setShowAddInput(false);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={28} color="#fff" />
      </TouchableOpacity>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
      </View>
      {showAddInput ? (
        <View style={{ width: "100%", flexDirection: "row", marginBottom: 16 }}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Cole o link do YouTube"
            placeholderTextColor="#aaa"
            value={musicLink}
            onChangeText={setMusicLink}
          />
          <TouchableOpacity
            onPress={handleAddMusic}
            style={{
              marginLeft: 8,
              backgroundColor: "#4f8cff",
              borderRadius: 8,
              padding: 12,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialIcons name="check" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={{
            backgroundColor: "#4f8cff",
            borderRadius: 8,
            padding: 12,
            marginBottom: 16,
            flexDirection: "row",
            alignItems: "center",
          }}
          onPress={() => setShowAddInput(true)}
        >
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={{ color: "#fff", marginLeft: 8 }}>Adicionar música</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={playlistItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.musicCard}>
            <Text style={styles.musicTitle}>{item.title}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma música encontrada</Text>
        }
        style={{ width: "100%" }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#22223b",
    padding: 16,
    alignItems: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: "#444",
    marginBottom: 12,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  input: {
    width: "100%",
    backgroundColor: "#2a2a40",
    color: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  musicCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2a2a40",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  musicThumbnail: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#666",
    marginRight: 12,
  },
  musicTitle: {
    color: "#fff",
    fontSize: 16,
  },
  emptyText: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 24,
  },
});
