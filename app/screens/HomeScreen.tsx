import Feather from "@expo/vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import Constants from "expo-constants";
import { parseHTML } from "linkedom";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FormModal from "../components/FormModal";
import MusicList from "../components/MusicList";
import { sharedStyles } from "../styles/shared";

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

  React.useEffect(() => {
    AsyncStorage.getItem("musics").then((saved) => {
      if (saved) setMusics(JSON.parse(saved));
    });
  }, []);

  async function getLyricsFromGenius(url: string) {
    const res = await fetch(url);
    const html = await res.text();

    let lyrics = "";

    const { document } = parseHTML(html);
    document
      .querySelectorAll('[data-lyrics-container="true"]')
      .forEach((element) => {
        element.childNodes.forEach((node) => {
          if (node.nodeName === "BR") {
            lyrics += "\n";
          } else {
            lyrics += node.textContent;
          }
        });
        lyrics += "\n";
      });

    lyrics = lyrics.replace(/^.*?\n/, "");

    console.log("Found lyrics:", lyrics);

    return lyrics.trim();
  }

  async function searchGenius(title: string, author: string) {
    console.log("Searching Genius for:", author, "-", title);

    const token = Constants.expoConfig?.extra?.GENIUS_API_KEY;

    const query = encodeURIComponent(`${author} ${title}`);

    const res = await fetch(`https://api.genius.com/search?q=${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    const normalize = (str: string) => str.toLowerCase().replace(/\s+/g, "");

    const normTitle = normalize(title);

    const hit = data.response.hits.filter((h: any) => {
      const normResultTitle = normalize(h.result.title);
      if (h.result.lyrics_state !== "complete") return false;
      return (
        normResultTitle.includes(normTitle) ||
        normTitle.includes(normResultTitle)
      );
    });

    const romanizedHits = hit.filter((h: any) =>
      h.result.title.includes("Romanized")
    );
    if (romanizedHits.length > 0) {
      return await getLyricsFromGenius(romanizedHits[0].result.url);
    } else {
      return await getLyricsFromGenius(hit[0].result.url);
    }
  }

  function getYouTubeId(url: string): string | null {
    const regExp =
      /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
  }

  async function handleSave() {
    setLoading(true);

    const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;
    const videoId = getYouTubeId(musicLink);

    const url = `https://www.googleapis.com/youtube/v3/videos?fields=items(id,snippet(channelTitle,title,thumbnails),statistics)&part=snippet,statistics&id=${videoId}&key=${youtubeKeyApi}`;

    const response = await fetch(url);

    const json = await response.json();

    console.log(
      "YouTube API response:",
      json.items[0].snippet,
      json.items[0].statistics
    );

    if (!json.items || json.items.length === 0) {
      throw new Error("Vídeo não encontrado ou API sem permissão");
    }

    let author = json.items[0].snippet.channelTitle;
    if (author.endsWith(" - Topic")) {
      author = author.replace(/ - Topic$/, "");
    }

    const lyrics = await searchGenius(json.items[0].snippet.title, author);

    const newMusics = [
      ...musics,
      {
        link: musicLink,
        author: author,
        title: json.items[0].snippet.title,
        likeCount: json.items[0].statistics.likeCount,
        viewCount: json.items[0].statistics.viewCount,
        commentCount: json.items[0].statistics.commentCount,
        thumbnail: json.items[0].snippet.thumbnails.maxres.url,
        lyrics,
      },
    ];
    setMusics(newMusics);
    await AsyncStorage.setItem("musics", JSON.stringify(newMusics));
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
        <Text style={sharedStyles.title}>Minhas músicas</Text>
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
          <MusicList musics={musics} lyrics={lyrics} navigation={navigation} />
        )}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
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
          disableSave={!musicLink}
        ></FormModal>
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
