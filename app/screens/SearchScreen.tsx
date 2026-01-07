import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  fetchYouTubeData,
  sanitizeYouTubeAuthor,
} from "../services/youtubeApi";
import { Music } from "../types/music";

const SearchScreen = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  const searchYouTube = async () => {
    const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
      query
    )}&type=video&maxResults=10&key=${youtubeKeyApi}`;

    try {
      const response = await fetch(searchUrl);
      const data = await response.json();
      // Filtra apenas vídeos de música pelo título ou canal
      const items = data.items || [];
      const videoIds = items
        .map((item: any) => item.id.videoId)
        .filter(Boolean);
      if (videoIds.length === 0) {
        setResults([]);
        return;
      }
      // Buscar dados completos dos vídeos usando o serviço
      const videoDetails = await Promise.all(
        videoIds.map(async (id: string) => {
          try {
            return await fetchYouTubeData("", id);
          } catch (e) {
            return null;
          }
        })
      );
      setResults(videoDetails.filter(Boolean));
    } catch (error) {
      console.error("Error fetching YouTube data:", error);
    }
  };

  const saveToAsyncStorage = async (item: any) => {
    try {
      const storedMusics = await AsyncStorage.getItem("musics");
      const musics = storedMusics ? JSON.parse(storedMusics) : [];
      const originalTitle = item.snippet.title;
      // Extrai o autor do início do título até o primeiro ' - '
      let author = originalTitle;
      let title = originalTitle;

      if (item.snippet.channelTitle.includes("Topic")) {
        author = sanitizeYouTubeAuthor(item.snippet.channelTitle);
      } else {
        if (originalTitle.includes(" - ")) {
          const parts = originalTitle.split(" - ");
          author = parts[0].trim();
          // Extrai o título do trecho após o primeiro ' - ' até o próximo caractere especial ou fim da string
          let rest = parts.slice(1).join(" - ").trim();
          // Regex para encontrar o primeiro caractere especial () [] {} # /
          const match = rest.match(/^[^()\[\]{}#\/]+/);
          if (match) {
            title = match[0].trim();
          } else {
            title = rest;
          }
        }
        // Remove qualquer traço residual do autor
        author = author.replace(/-+$/, "").trim();
      }

      const music: Music = {
        id: item.id,
        link: `https://music.youtube.com/watch?v=${item.id}`,
        author: author,
        title: title,
        likeCount: item.statistics?.likeCount || 0,
        viewCount: item.statistics?.viewCount || 0,
        commentCount: item.statistics?.commentCount || 0,
        thumbnail:
          item.snippet.thumbnails?.maxres?.url ||
          item.snippet.thumbnails?.default?.url ||
          "",
      };

      musics.push(music);
      await AsyncStorage.setItem("musics", JSON.stringify(musics));
      alert("Music saved successfully!");
    } catch (error) {
      console.error("Error saving music:", error);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search YouTube"
        placeholderTextColor="#fff"
        value={query}
        onChangeText={setQuery}
      />
      <TouchableOpacity style={styles.searchButton} onPress={searchYouTube}>
        <Text style={styles.searchButtonText}>Search</Text>
      </TouchableOpacity>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultItem}
            onPress={() => saveToAsyncStorage(item)}
          >
            {item.snippet.thumbnails?.default?.url && (
              <Image
                source={{
                  uri:
                    item.snippet.thumbnails?.maxres?.url ||
                    item.snippet.thumbnails?.default?.url,
                }}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 8,
                  marginBottom: 8,
                }}
                resizeMode="cover"
              />
            )}
            <View>
              <Text style={styles.title}>{item.snippet.title}</Text>
              <Text style={styles.channel}>{item.snippet.channelTitle}</Text>
              <Text style={{ fontSize: 12, color: "#fff" }}>
                Views: {item.statistics?.viewCount} | Likes:{" "}
                {item.statistics?.likeCount}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
    backgroundColor: "#22223b",
    color: "#fff",
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    color: "#fff",
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  resultItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    width: 270,
    color: "#fff",
  },
  channel: {
    fontSize: 14,
    color: "#fff",
  },
  searchButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default SearchScreen;
