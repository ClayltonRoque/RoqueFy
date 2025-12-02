import { Feather } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { Directory, File, Paths } from "expo-file-system";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

// Ajuste o tipo conforme necessário para o seu app
export type MusicDetailParams = {
  title: string;
  link: string;
  thumbnail?: string;
  author?: string;
};

type MusicDetailRouteProp = RouteProp<{ params: MusicDetailParams }, "params">;

export default function MusicDetailScreen() {
  const route = useRoute<MusicDetailRouteProp>();
  const navigation = useNavigation();
  const { title, link, author } = route.params;
  const [playerError, setPlayerError] = useState(false);

  // Extrai o ID do vídeo do YouTube
  function getYouTubeId(url: string): string | null {
    const regExp =
      /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  }

  const videoId = getYouTubeId(link);
  // videoId já extraído

  // Função para baixar arquivo usando expo-file-system (nova API)
  async function baixarArquivo(downloadUrl: string) {
    // Extrai apenas o nome sanitizado da URL
    const fileName =
      downloadUrl.substring(downloadUrl.lastIndexOf("/") + 1) || "musica.mp3";
    if (Platform.OS === "web") {
      // Download via link no navegador
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Download via expo-file-system no mobile
      const destination = new Directory(Paths.cache, "musicas");
      try {
        try {
          await destination.create();
        } catch (err: any) {
          if (!err.message?.includes("already exists")) {
            throw err;
          }
        }
        const output = await File.downloadFileAsync(
          downloadUrl,
          destination,
          fileName
        );
        console.log("Arquivo existe:", output.exists);
        console.log("URI do arquivo:", output.uri);
        Alert.alert("Download concluído", output.uri);
      } catch (error: any) {
        Alert.alert("Erro ao baixar", error.message);
      }
    }
  }

  // Função para chamar o backend e baixar a música
  async function handleDownload() {
    try {
      const response = await fetch(
        "https://af61c7cc9e25.ngrok-free.app/baixar",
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
        <Text style={styles.label}>Título:</Text>
        <Text style={styles.value}>{title}</Text>
        <Text style={styles.label}>Autor:</Text>
        <Text style={styles.value}>{author || "Desconhecido"}</Text>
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

        {/* Botão para baixar a música */}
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
