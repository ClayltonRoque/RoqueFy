import Feather from "@expo/vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import FormModal from "../components/FormModal";
import Jukebox from "../components/Jukebox";
import MusicCarousel from "../components/MusicCarousel";
import { usePlayer } from "../components/PlayerContext";
import { searchGenius } from "../services/geniusApi";
import { musicToRouteParams } from "../services/musicNavigation";
import {
    fetchYouTubeData,
    sanitizeYouTubeAuthor,
    sanitizeYouTubeTitle,
} from "../services/youtubeApi";
import { sharedStyles } from "../styles/shared";
import type { Music } from "../types/music";

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [musics, setMusics] = useState<Music[]>([]);
  const [jukeboxMusics, setJukeboxMusics] = useState<Music[]>([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  function getRandomMusics(arr: Music[], n: number): Music[] {
    if (arr.length <= n) return arr;
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
  }

  const getLastPlayedMusics = useCallback(
    (arr: Music[], n: number): Music[] => {
      const filtered = arr.filter((m) => m.lastPlayed);
      const sorted = [...filtered].sort(
        (a, b) => dayjs(b.lastPlayed).valueOf() - dayjs(a.lastPlayed).valueOf()
      );
      return sorted.slice(0, n);
    },
    []
  );

  const getMostPlayedMusics = useCallback(
    (arr: Music[], n: number): Music[] => {
      const sorted = [...arr].sort(
        (a, b) => (b.playCount || 0) - (a.playCount || 0)
      );
      return sorted.slice(0, n);
    },
    []
  );

  React.useEffect(() => {
    // Carrega na montagem também
    AsyncStorage.getItem("musics").then((saved) => {
      if (saved) {
        const allMusics = JSON.parse(saved) as Music[];
        setMusics(allMusics);
        setJukeboxMusics(getRandomMusics(allMusics, 27));
      }
    });
  }, []);

  const mostPlayedMusics = useMemo(
    () => getMostPlayedMusics(musics, 20),
    [musics, getMostPlayedMusics]
  );

  const lastPlayedMusics = useMemo(
    () => getLastPlayedMusics(musics, 20),
    [musics, getLastPlayedMusics]
  );

  const lastAddedMusics = useMemo(() => musics.slice(-20).reverse(), [musics]);

  const { currentMusic } = usePlayer();

  React.useEffect(() => {
    if (currentMusic) {
      router.push({
        pathname: "/music/[id]",
        params: musicToRouteParams(currentMusic),
      });
    }
  }, [currentMusic, router]);

  async function handleSave() {
    setLoading(true);

    try {
      const youtubeLinkData = await fetchYouTubeData(musicLink);

      const author = sanitizeYouTubeAuthor(
        youtubeLinkData.snippet.channelTitle
      );

      const title = sanitizeYouTubeTitle(youtubeLinkData.snippet.title, author);

      const lyrics = await searchGenius(title, author);

      // Verifica se a música já existe
      const exists = musics.some((m) => m.id === youtubeLinkData.id);
      if (exists) {
        setLoading(false);
        setModalVisible(false);
        alert("Música já existe");
        return;
      }

      const newMusics: Music[] = [
        ...musics,
        {
          id: youtubeLinkData.id,
          link: musicLink,
          author: author,
          title: title,
          likeCount: youtubeLinkData.statistics.likeCount,
          viewCount: youtubeLinkData.statistics.viewCount,
          commentCount: youtubeLinkData.statistics.commentCount,
          thumbnail:
            youtubeLinkData.snippet.thumbnails.maxres?.url ||
            youtubeLinkData.snippet.thumbnails.default?.url,
          lyrics: lyrics,
          addedAt: dayjs().toISOString(),
          playlists: [],
          playCount: 0,
          lastPlayed: "",
          isDownloaded: false,
        },
      ];

      setMusics(newMusics);
      await AsyncStorage.setItem("musics", JSON.stringify(newMusics));
      setModalVisible(false);
      setMusicLink("");
    } catch (error) {
      alert("Erro ao buscar música: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={sharedStyles.title}>Minhas músicas</Text>
      </View>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#9969dbff" />
            <Text style={styles.loadingText}>Salvando música...</Text>
          </View>
        ) : (
          <>
            <ScrollView
              style={{ width: "100%" }}
              contentContainerStyle={styles.scrollContent}
            >
              <Jukebox musics={jukeboxMusics} />

              {musics.length > 0 && (
                <MusicCarousel title="Mais Tocadas" musics={mostPlayedMusics} />
              )}

              <MusicCarousel
                title="Escutadas Recentemente"
                musics={lastPlayedMusics}
              />

              <MusicCarousel
                title="Ultimas Adicionadas"
                musics={lastAddedMusics}
              />
            </ScrollView>
            <TouchableOpacity
              style={styles.fab}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.85}
              disabled={loading}
            >
              <Feather name="plus" size={28} color="#fff" />
            </TouchableOpacity>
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
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    height: "15%",
    backgroundColor: "#1c1c1eff",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#22223b",
    paddingVertical: "15%",
    paddingHorizontal: "5%",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 16,
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 120,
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
