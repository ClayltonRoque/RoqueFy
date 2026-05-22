import Feather from "@expo/vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import dayjs from "dayjs";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import FormModal from "./components/FormModal";
import Jukebox from "./components/Jukebox";
import MusicCarousel from "./components/MusicCarousel";
import { usePlayer } from "./components/PlayerContext";
import { searchGenius } from "./services/geniusApi";
import {
  fetchYouTubeData,
  sanitizeYouTubeAuthor,
  sanitizeYouTubeTitle,
} from "./services/youtubeApi";
import { sharedStyles } from "./styles/shared";
import type { Music } from "./types/music";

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
        params: {
          id: currentMusic.id,
          title: currentMusic.title,
          link: currentMusic.link,
          thumbnail: currentMusic.thumbnail,
          author: currentMusic.author,
        },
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lyrics Lib</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.addButton}
        >
          <Feather name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        musicLink={musicLink}
        setMusicLink={setMusicLink}
        loading={loading}
      />

      {jukeboxMusics.length > 0 && (
        <Jukebox musics={jukeboxMusics} style={styles.jukebox} />
      )}

      {lastPlayedMusics.length > 0 && (
        <MusicCarousel
          title="Reproduzidas Recentemente"
          musics={lastPlayedMusics}
        />
      )}

      {mostPlayedMusics.length > 0 && (
        <MusicCarousel title="Mais Tocadas" musics={mostPlayedMusics} />
      )}

      {lastAddedMusics.length > 0 && (
        <MusicCarousel title="Adicionadas Recentemente" musics={lastAddedMusics} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  addButton: {
    padding: 10,
    backgroundColor: "#9969dbff",
    borderRadius: 8,
  },
  jukebox: {
    marginVertical: 20,
  },
});
