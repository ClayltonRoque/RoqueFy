import { Feather } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import {
  Linking,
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1c1c1e",
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  videoContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#000",
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 16,
  },
  detailsContainer: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  label: {
    color: "#aaa",
    fontSize: 14,
    marginTop: 12,
    fontWeight: "bold",
  },
  value: {
    color: "#fff",
    fontSize: 16,
    marginTop: 2,
  },
});
