import { Feather } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { fetch } from "expo/fetch";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

export type MusicDetailParams = {
  title: string;
  link: string;
  thumbnail: string;
  author?: string;
  lyrics: string;
  likeCount?: string;
  viewCount?: string;
  commentCount?: string;
};

type MusicDetailRouteProp = RouteProp<{ params: MusicDetailParams }, "params">;

export default function MusicDetailScreen() {
  const route = useRoute<MusicDetailRouteProp>();
  const navigation = useNavigation();
  const { link, lyrics } = route.params;
  const [playerError, setPlayerError] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"lyrics" | "details">("lyrics");

  function getYouTubeId(url: string) {
    const regExp =
      /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;
    const match = url.match(regExp);

    if (match) {
      setVideoId(match[1]);
    } else {
      setVideoId(null);
    }
  }

  async function baixarArquivo(downloadUrl: string) {
    const fileName = downloadUrl.split("/").pop() || "musica.mp3";
    try {
      const response = await fetch(downloadUrl);
      const src = new File(Paths.cache, fileName);
      src.write(await response.bytes());
      await saveFile(src.uri);
    } catch (e: any) {
      Alert.alert("Erro ao baixar", e.message);
    }
  }

  async function saveFile(uri: string) {
    await shareAsync(uri);
  }

  async function handleDownload() {
    try {
      const response = await fetch(
        "https://f66f3275c28d.ngrok-free.app/baixar",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: link }),
        }
      );
      const data = await response.json();
      const downloadUrl = data.download_url;
      console.log("/baixar preview:", downloadUrl);

      if (response.ok && downloadUrl) {
        getYouTubeId(link);
        baixarArquivo(downloadUrl);
      } else {
        Alert.alert("Erro", "Não foi possível iniciar o download.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha ao conectar ao servidor.");
    }
  }

  function formatNumber(num?: string) {
    if (!num) return "-";
    return Number(num).toLocaleString("pt-BR");
  }

  return (
    <View style={{ height: "100%", backgroundColor: "#22223b" }}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes da Música</Text>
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
          <TouchableOpacity
            style={{ backgroundColor: "#4f8cff", padding: 12, borderRadius: 8 }}
            onPress={() => Linking.openURL(link)}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Assistir no YouTube
            </Text>
          </TouchableOpacity>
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
                {route.params.title}
              </Text>
              <Text
                style={{
                  color: "#ccc",
                  fontSize: 18,
                  lineHeight: 24,
                  padding: 8,
                  textAlign: "center",
                }}
              >
                {lyrics}
              </Text>
            </View>
          </ScrollView>
        ) : (
          <View style={styles.contentLyrics}>
            <ScrollView style={{ flex: 1, width: "100%", padding: 8 }}>
              <Text style={styles.label}>Título: {route.params.title}</Text>
              <Text style={styles.label}>Autor: {route.params.author}</Text>
              <Text style={styles.label}>
                Visualizações: {formatNumber(route.params.viewCount)}
              </Text>
              <Text style={styles.label}>
                Curtidas: {formatNumber(route.params.likeCount)}
              </Text>
              <Text style={styles.label}>
                Comentários: {formatNumber(route.params.commentCount)}
              </Text>

              <Text style={styles.label}>Link do thumbnail:</Text>
              <Text
                style={[
                  styles.value,
                  { color: "#4f8cff", textDecorationLine: "underline" },
                ]}
                onPress={() => Linking.openURL(route.params.thumbnail)}
              >
                {route.params.thumbnail}
              </Text>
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
            </ScrollView>
          </View>
        )}
        {/* Garante que o videoId seja extraído ao montar o componente */}
        {videoId === null && getYouTubeId(link)}
      </View>
      {/* Footer Tabs */}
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
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: "#22223b",
  },
  backButton: {
    marginRight: 16,
  },
  contentLyrics: {
    flex: 1,
    fontSize: 18,
    textAlign: "center",
    color: "#ccc",
    backgroundColor: "#2d2d44",
    marginBottom: 32,
    width: "100%",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  videoContainer: {
    margin: 8,
  },
  detailsContainer: {
    flex: 1,
    marginBottom: 32,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 16,
    marginBottom: 4,
  },
  value: {
    fontSize: 14,
    color: "#ccc",
    marginBottom: 8,
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#28a745",
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    justifyContent: "center",
  },
  footerTabs: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#2d2d44",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: "#333",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    color: "#fff",
    fontSize: 12,
    marginTop: 2,
  },
});
