import Feather from "@expo/vector-icons/Feather";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/HomeStack";

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [musics, setMusics] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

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

  async function handleSave() {
    setLoading(true);
    const videoId = getYouTubeId(musicLink);
    let title = "Título não encontrado";
    let thumbnail = "";
    if (videoId) {
      title = await fetchYouTubeTitle(videoId);
      thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
    setMusics([
      ...musics,
      {
        link: musicLink,
        lyrics,
        title,
        thumbnail,
      },
    ]);
    setModalVisible(false);
    setMusicLink("");
    setLyrics("");
    setLoading(false);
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
        <Text style={styles.title}>Minhas músicas</Text>
      </View>
      <View style={styles.container}>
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
          <>
            <ScrollView style={{ width: "100%" }}>
              {musics.map((music, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.musicCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("MusicDetail", {
                      title: music.title,
                      link: music.link,
                      thumbnail: music.thumbnail,
                      author: music.author || "Desconhecido",
                    })
                  }
                >
                  {music.thumbnail ? (
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <View style={styles.thumbnailWrapper}>
                        <Image
                          source={{ uri: music.thumbnail }}
                          style={{ width: 64, height: 64, borderRadius: 8 }}
                          resizeMode="cover"
                        />
                      </View>
                      <View style={{ marginLeft: 16 }}>
                        <Text style={styles.musicTitle}>{music.title}</Text>
                        <Text style={styles.musicLink}>{music.link}</Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.musicTitle}>{music.title}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* Floating Action Button */}
            <TouchableOpacity
              style={styles.fab}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.85}
            >
              <Feather name="plus" size={28} color="#fff" />
            </TouchableOpacity>
          </>
        )}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Adicionar Música</Text>
              <TextInput
                style={styles.input}
                placeholder="Link da música"
                placeholderTextColor="#888"
                value={musicLink}
                onChangeText={setMusicLink}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <ScrollView style={{ width: "100%" }}>
                <TextInput
                  style={styles.textArea}
                  placeholder="Letra da música"
                  placeholderTextColor="#888"
                  value={lyrics}
                  onChangeText={setLyrics}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </ScrollView>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  marginTop: 16,
                }}
              >
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.cancelButton}
                  disabled={loading}
                >
                  <Text style={{ color: "#fff" }}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  style={styles.saveButton}
                  disabled={loading || !musicLink}
                >
                  <Text style={{ color: "#fff" }}>
                    {loading ? "Salvando..." : "Salvar"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
  input: {
    width: "100%",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    padding: 12,
    color: "#22223b",
    marginBottom: 12,
  },
  textArea: {
    width: "100%",
    minHeight: 100,
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    padding: 12,
    color: "#22223b",
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "flex-start",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#22223b",
  },
  cancelButton: {
    backgroundColor: "#888",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: "#1c1c1e",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  musicCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnailWrapper: {
    width: 64,
    height: 64,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  musicTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#22223b",
  },
  musicLink: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
  addMusicButton: {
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
});
