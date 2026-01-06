import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import React, { useState } from "react";
import {
  Button,
  FlatList,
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
      const items = (data.items || []).filter((item: any) => {
        const title = item.snippet.title.toLowerCase();
        const channel = item.snippet.channelTitle.toLowerCase();
        return (
          title.includes("music") ||
          channel.includes("music") ||
          channel.includes("vevo") ||
          channel.includes("topic")
        );
      });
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

      const author = sanitizeYouTubeAuthor(item.snippet.channelTitle);

      const music: Music = {
        id: item.id,
        link: `https://music.youtube.com/watch?v=${item.id}`,
        author: author,
        title: item.snippet.title,
        likeCount: item.statistics?.likeCount || 0,
        viewCount: item.statistics?.viewCount || 0,
        commentCount: item.statistics?.commentCount || 0,
        thumbnail:
          item.snippet.thumbnails?.maxres?.url ||
          item.snippet.thumbnails?.default?.url ||
          "",
      };

      console.log("Saving music:", music);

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
        value={query}
        onChangeText={setQuery}
      />
      <Button title="Search" onPress={searchYouTube} />
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultItem}
            onPress={() => saveToAsyncStorage(item)}
          >
            <Text style={styles.title}>{item.snippet.title}</Text>
            <Text style={styles.channel}>{item.snippet.channelTitle}</Text>
            <Text style={{ fontSize: 12, color: "#888" }}>
              Views: {item.statistics?.viewCount} | Likes:{" "}
              {item.statistics?.likeCount}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  resultItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
  channel: {
    fontSize: 14,
    color: "#555",
  },
});

export default SearchScreen;
