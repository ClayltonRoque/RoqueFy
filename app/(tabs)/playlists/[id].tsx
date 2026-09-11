import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import FormModal from "../../components/FormModal";
import MusicList from "../../components/MusicList";
import { sharedStyles } from "../../styles/shared";
import type { Music } from "../../types/music";

export default function PlaylistDetailScreen() {
  const params = useLocalSearchParams<{ id: string; title: string }>();
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [musics, setMusics] = useState<Music[]>([]);

  const title = params.title || "Playlist";
  const playlistId = params.id || "";

  React.useEffect(() => {
    if (playlistId) {
      AsyncStorage.getItem("playlist_" + playlistId).then((saved) => {
        if (saved) {
          setMusics(JSON.parse(saved));
        }
      });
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
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <View style={styles.header}>
          <Text style={sharedStyles.title}>{title}</Text>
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
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  header: {
    marginBottom: 24,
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
});
