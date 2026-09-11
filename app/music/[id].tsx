import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    Alert,
    Linking,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { searchGenius } from "../services/geniusApi";
import { getYouTubeId } from "../services/youtubeApi";
import { baixarArquivo, fetchDownloadUrl } from "../services/ytdlpApi";
import type { LyricsSet } from "../types/music";

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";

export default function MusicDetailScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const title = String(params.title || "");
  const author = String(params.author || "");
  const link = String(params.link || "");
  const thumbnail = String(params.thumbnail || "");
  const viewCount = String(params.viewCount || "");
  const likeCount = String(params.likeCount || "");
  const commentCount = String(params.commentCount || "");
  const [lyrics, setLyrics] = useState<Partial<LyricsSet>>({});
  const [lyricsTitle, setLyricsTitle] = useState(title || "");
  const [lyricsAuthor, setLyricsAuthor] = useState(author || "");
  const [lyricsFormTitle, setLyricsFormTitle] = useState(title || "");
  const [lyricsFormAuthor, setLyricsFormAuthor] = useState(author || "");
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsSearchModalVisible, setLyricsSearchModalVisible] =
    useState(false);
  const [activeLyrics, setActiveLyrics] = useState<keyof LyricsSet>("native");

  const fetchLyrics = useCallback(
    async (nextTitle: string, nextAuthor: string) => {
      const normalizedTitle = nextTitle.trim();
      const normalizedAuthor = nextAuthor.trim();

      if (!normalizedTitle || !normalizedAuthor) return;

      setLyricsLoading(true);
      setLyricsTitle(normalizedTitle);
      setLyricsAuthor(normalizedAuthor);
      try {
        const foundLyrics = await searchGenius(normalizedTitle, normalizedAuthor);

        if (foundLyrics.native) {
          setLyrics(foundLyrics);
          setActiveLyrics("native");
          setLyricsSearchModalVisible(false);
        } else {
          setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE });
        }
      } catch (e) {
        setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE });
        console.log("Error fetching lyrics:", e);
      } finally {
        setLyricsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!lyrics.native && title && author) {
      fetchLyrics(title, author);
    }
  }, [author, fetchLyrics, lyrics.native, title]);

  const [playerError, setPlayerError] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"lyrics" | "details">("lyrics");
  const [menuVisible, setMenuVisible] = useState(false);
  const isLyricsNotFound = lyrics.native === LYRICS_NOT_FOUND_MESSAGE;
  const currentLyrics = lyrics[activeLyrics];
  const disableLyricsSearch =
    lyricsLoading || !lyricsFormTitle.trim() || !lyricsFormAuthor.trim();

  useEffect(() => {
    if (link) {
      setVideoId(getYouTubeId(link));
    }
  }, [link]);

  async function handleDownload() {
    try {
      if (!link) throw new Error("Link não disponível");
      const downloadUrl = await fetchDownloadUrl(link);
      await baixarArquivo(downloadUrl);
      Alert.alert("Sucesso", "Música baixada com sucesso!");
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Falha ao conectar ao servidor.");
    }
  }

  function formatNumber(num?: string | number) {
    if (!num) return "-";
    return Number(num).toLocaleString("pt-BR");
  }

  function openMenu() {
    setMenuVisible(true);
  }

  function closeMenu() {
    setMenuVisible(false);
  }

  function openLyricsSearchModal() {
    setLyricsFormTitle(lyricsTitle);
    setLyricsFormAuthor(lyricsAuthor);
    setLyricsSearchModalVisible(true);
  }

  function changeLyrics(type: keyof LyricsSet) {
    setActiveLyrics(type);
    closeMenu();
  }

  async function handleSearchNewLyrics() {
    await fetchLyrics(lyricsFormTitle, lyricsFormAuthor);
  }

  return (
    <View style={{ height: "100%", backgroundColor: "#22223b" }}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes da Música</Text>
        <TouchableOpacity onPress={openMenu} style={styles.menuButton}>
          <Feather name="more-vertical" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
      {videoId && !playerError ? (
        <View style={styles.videoContainer}>
          <YoutubePlayer
            height={220}
            play={false}
            videoId={videoId}
            onError={() => setPlayerError(true)}
          />
        </View>
      ) : (
        <View style={{ alignItems: "center", margin: 16 }}>
          <Text
            style={{ color: "#fff", textAlign: "center", marginBottom: 12 }}
          >
            Não foi possível carregar o vídeo incorporado.
          </Text>
          {link && (
            <TouchableOpacity
              style={{ backgroundColor: "#4f8cff", padding: 12, borderRadius: 8 }}
              onPress={() => Linking.openURL(link)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                Assistir no YouTube
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <View style={styles.detailsContainer}>
        {activeTab === "lyrics" ? (
          <ScrollView style={{ flex: 1, width: "100%" }}>
            <View style={styles.contentLyrics}>
              <Text
                style={{
                  color: "#fff",
                  fontSize: 22,
                  fontWeight: "bold",
                  marginVertical: 16,
                  textAlign: "center",
                }}
              >
                {lyricsTitle}
              </Text>
              <Text
                style={{
                  color: "#ccc",
                  fontSize: 20,
                  lineHeight: 24,
                  paddingBottom: 8,
                  paddingHorizontal: 14,
                  textAlign: "center",
                }}
              >
                {lyricsLoading
                  ? "Buscando letra..."
                  : currentLyrics || "Letra não disponível."}
              </Text>
              {isLyricsNotFound && !lyricsLoading && (
                <TouchableOpacity
                  style={styles.retryLyricsButton}
                  onPress={openLyricsSearchModal}
                >
                  <Feather name="edit-3" size={18} color="#fff" />
                  <Text style={styles.retryLyricsButtonText}>
                    Atualizar busca da letra
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        ) : (
          <View style={styles.contentLyrics}>
            <ScrollView style={{ flex: 1, width: "100%", padding: 8 }}>
              <Text style={styles.label}>Título: {title}</Text>
              <Text style={styles.label}>Autor: {author}</Text>
              <Text style={styles.label}>
                Visualizações: {formatNumber(viewCount)}
              </Text>
              <Text style={styles.label}>
                Curtidas: {formatNumber(likeCount)}
              </Text>
              <Text style={styles.label}>
                Comentários: {formatNumber(commentCount)}
              </Text>

              {thumbnail && (
                <>
                  <Text style={styles.label}>Link do thumbnail:</Text>
                  <Text
                    style={[
                      styles.value,
                      { color: "#4f8cff", textDecorationLine: "underline" },
                    ]}
                    onPress={() => Linking.openURL(thumbnail)}
                  >
                    {thumbnail}
                  </Text>
                </>
              )}
              {link && (
                <>
                  <Text style={styles.label}>Link do vídeo:</Text>
                  <Text
                    style={[
                      styles.value,
                      { color: "#4f8cff", textDecorationLine: "underline" },
                    ]}
                    onPress={() => Linking.openURL(link)}
                  >
                    {link}
                  </Text>
                </>
              )}
            </ScrollView>
          </View>
        )}
      </View>
      <View style={styles.footerTabs}>
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => setActiveTab("lyrics")}
        >
          <Feather
            name="music"
            size={22}
            color={activeTab === "lyrics" ? "#9969dbff" : "#fff"}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === "lyrics" && { color: "#9969dbff" },
            ]}
          >
            Letra
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tabButton}
          onPress={() => setActiveTab("details")}
        >
          <Feather
            name="info"
            size={22}
            color={activeTab === "details" ? "#9969dbff" : "#fff"}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === "details" && { color: "#9969dbff" },
            ]}
          >
            Detalhes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabButton} onPress={handleDownload}>
          <Feather name="download" size={22} color="#fff" />
          <Text style={styles.tabLabel}>Baixar</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={closeMenu}
        >
          <View style={styles.menu}>
            {(Object.keys(lyrics) as (keyof LyricsSet)[])
              .filter(
                (key) =>
                  lyrics[key] &&
                  lyrics[key] !== LYRICS_NOT_FOUND_MESSAGE
              )
              .map((key) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => changeLyrics(key)}
                  style={styles.menuItem}
                >
                  <Text
                    style={[
                      styles.menuItemText,
                      activeLyrics === key && { color: "#9969dbff" },
                    ]}
                  >
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={lyricsSearchModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLyricsSearchModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View style={styles.searchModalContent}>
            <Text style={styles.modalTitle}>Buscar Letra</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Título da música"
              placeholderTextColor="#8E8E93"
              value={lyricsFormTitle}
              onChangeText={setLyricsFormTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Autor/Artista"
              placeholderTextColor="#8E8E93"
              value={lyricsFormAuthor}
              onChangeText={setLyricsFormAuthor}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setLyricsSearchModalVisible(false)}
              >
                <Text style={styles.buttonText}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalButton,
                  styles.searchButton,
                  disableLyricsSearch && { opacity: 0.5 },
                ]}
                onPress={handleSearchNewLyrics}
                disabled={disableLyricsSearch}
              >
                <Text style={styles.buttonText}>
                  {lyricsLoading ? "Buscando..." : "Buscar"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  menuButton: {
    padding: 8,
  },
  videoContainer: {
    height: 220,
    backgroundColor: "#000",
  },
  detailsContainer: {
    flex: 1,
    backgroundColor: "#22223b",
  },
  contentLyrics: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  retryLyricsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#9969dbff",
    borderRadius: 8,
    gap: 8,
  },
  retryLyricsButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  label: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 12,
  },
  value: {
    color: "#ccc",
    fontSize: 12,
    marginTop: 4,
  },
  footerTabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#3c3c3c",
    backgroundColor: "#1c1c1c",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 4,
  },
  tabLabel: {
    color: "#fff",
    fontSize: 12,
  },
  menu: {
    backgroundColor: "#1c1c1c",
    borderRadius: 8,
    padding: 12,
    minWidth: 200,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#3c3c3c",
  },
  menuItemText: {
    color: "#fff",
    fontSize: 16,
  },
  searchModalContent: {
    backgroundColor: "#1c1c1c",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: 32,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: "#2c2c2c",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#3c3c3c",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#3c3c3c",
  },
  searchButton: {
    backgroundColor: "#9969dbff",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
