import { Feather } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { fetch } from "expo/fetch";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

export type MusicDetailParams = {
  title: string;
  link: string;
  thumbnail?: string;
  author?: string;
  lyrics: string;
};

type MusicDetailRouteProp = RouteProp<{ params: MusicDetailParams }, "params">;

export default function MusicDetailScreen() {
  const route = useRoute<MusicDetailRouteProp>();
  const navigation = useNavigation();
  const { link, lyrics } = route.params;
  const [playerError, setPlayerError] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [youtubeInfo, setYouTubeInfo] = useState<{
    title: string;
    author: string;
    thumbnail: string;
  } | null>(null);

  async function getYouTubeInfo(url: string) {
    try {
      const response = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          url
        )}&format=json`
      );

      if (!response.ok) throw new Error("Vídeo não encontrado");

      const data = await response.json();

      setYouTubeInfo({
        title: data.title,
        author: data.author_name,
        thumbnail: data.thumbnail_url,
      });
    } catch (error) {
      console.log("Erro:", error);
      return null;
    }
  }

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
        getYouTubeInfo(link);
        getYouTubeId(link);
        baixarArquivo(downloadUrl);
      } else {
        Alert.alert("Erro", "Não foi possível iniciar o download.");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha ao conectar ao servidor.");
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#22223b" }}>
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
        {/* <Text style={styles.label}>Título:</Text>
        <Text style={styles.value}>{youtubeInfo?.title}</Text>
        <Text style={styles.label}>Autor:</Text>
        <Text style={styles.value}>{youtubeInfo?.author}</Text>
        <Text style={styles.label}>Link do vídeo:</Text>
        <Text
          style={[
            styles.value,
            { color: "#4f8cff", textDecorationLine: "underline" },
          ]}
          onPress={() => Linking.openURL(link)}
        >
          {link}
        </Text> */}

        <Text style={styles.value}>{lyrics}</Text>
        <TouchableOpacity
          style={styles.downloadButton}
          onPress={handleDownload}
        >
          <Feather
            name="download"
            size={20}
            color="#fff"
            style={{ marginRight: 8 }}
          />
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            Baixar Música
          </Text>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  videoContainer: {
    margin: 16,
  },
  detailsContainer: {
    padding: 16,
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
});
