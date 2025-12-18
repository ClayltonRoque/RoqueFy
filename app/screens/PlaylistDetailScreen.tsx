import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import Constants from "expo-constants";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FormModal from "../components/FormModal";
import { sharedStyles } from "../styles/shared";

type PlaylistItem = {
  id: string;
  title: string;
};

type PlaylistStackParamList = {
  params: {
    id: string;
    title: string;
    items: PlaylistItem[];
  };
};

export default function PlaylistDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<PlaylistStackParamList, "params">>();
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [loading, setLoading] = useState(false);
  const [musics, setMusics] = useState<any[]>([]);

  const title = route.params.title || "Playlist";

  React.useEffect(() => {
    // Carregar músicas salvas ao iniciar
    AsyncStorage.getItem("playlist_" + route.params.id).then(async (saved) => {
      if (saved) {
        setMusics(JSON.parse(saved));
      } else if (route.params.items && route.params.items.length > 0) {
        // Buscar dados de todos os vídeos da playlist e salvar
        const apiKey = Constants.expoConfig?.extra?.YOUTUBE_API_KEY; // Troque para sua chave
        const itemsWithData = [];
        for (const item of route.params.items) {
          try {
            const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${item.id}&key=${apiKey}`;
            const res = await fetch(url);
            const data = await res.json();

            console.log("YouTube data for", item.id, data);
            if (data.items && data.items.length > 0) {
              const video = data.items[0];
              itemsWithData.push({
                id: item.id,
                title: video.snippet.title,
                author: video.snippet.channelTitle,
                thumbnail: video.snippet.thumbnails.default.url,
                viewCount: video.statistics?.viewCount,
                likeCount: video.statistics?.likeCount,
                commentCount: video.statistics?.commentCount,
                link: `https://www.youtube.com/watch?v=${item.id}`,
              });
            }
          } catch (error) {
            // ignora erro individual
          }
        }
        setMusics(itemsWithData);
        await AsyncStorage.setItem(
          "playlist_" + route.params.id,
          JSON.stringify(itemsWithData)
        );
      }
    });
  }, [route.params.id, JSON.stringify(route.params.items)]);

  async function handleSave() {
    setLoading(true);
    const newMusics = [
      ...musics,
      {
        link: musicLink,
        lyrics,
      },
    ];
    setMusics(newMusics);
    await AsyncStorage.setItem(
      "playlist_" + route.params.id,
      JSON.stringify(newMusics)
    );
    setModalVisible(false);
    setMusicLink("");
    setLyrics("");
    setLoading(false);
  }

  async function handleMusicPress(music: any) {
    navigation.navigate("MusicDetail", {
      title: music.title,
      link: music.link,
      thumbnail: music.thumbnail,
      author: music.author,
      lyrics: music.lyrics || "",
      likeCount: music.likeCount,
      viewCount: music.viewCount,
      commentCount: music.commentCount,
    });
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
        <View style={{ flex: 1, width: "100%" }}>
          {musics.map((music, idx) => (
            <TouchableOpacity
              key={music.id || idx}
              onPress={() => handleMusicPress(music)}
              style={{ marginBottom: 12 }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    backgroundColor: "#444",
                    marginRight: 12,
                    overflow: "hidden",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {music.thumbnail && (
                    <img
                      src={music.thumbnail}
                      style={{ width: 48, height: 48, borderRadius: 8 }}
                    />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    {music.title}
                  </Text>
                  <Text style={{ color: "#aaa", fontSize: 12 }}>
                    {music.author}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
        disableSave={!musicLink}
      ></FormModal>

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
    alignItems: "center",
    marginBottom: 24,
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
