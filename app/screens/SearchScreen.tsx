import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import dayjs from "dayjs";
import Constants from "expo-constants";
import React, { useEffect, useRef, useState } from "react";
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
  sanitizeYouTubeTitle,
} from "../services/youtubeApi";
import { Music } from "../types/music";

type YouTubeItem = {
  id: string;
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails?: {
      maxres?: { url: string };
      default?: { url: string };
    };
  };
  statistics?: {
    likeCount?: number;
    viewCount?: number;
    commentCount?: number;
  };
};

type TabParamList = {
  app: {
    screen: string;
    params: {
      screen: string;
      params: Music;
    };
  };
};

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YouTubeItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<YouTubeItem[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRequestId = useRef(0);
  const suggestionDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  // Carrega buscas recentes ao montar
  useEffect(() => {
    AsyncStorage.getItem("recentSearches").then((saved) => {
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    });
  }, []);

  const navigation = useNavigation<NativeStackNavigationProp<TabParamList>>();

  const fetchYouTubeSuggestions = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const requestId = ++suggestionRequestId.current;
    try {
      const response = await fetch(
        `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(
          trimmed
        )}`
      );
      if (!response.ok) {
        throw new Error(`YouTube suggest failed: ${response.status}`);
      }
      const data = await response.json();
      if (requestId !== suggestionRequestId.current) {
        return;
      }
      setSuggestions(Array.isArray(data?.[1]) ? data[1] : []);
      setShowSuggestions(true);
    } catch (error) {
      if (requestId !== suggestionRequestId.current) {
        return;
      }
      console.error("Error fetching YouTube suggestions:", error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const searchYouTube = async (searchText?: string) => {
    const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;
    if (!youtubeKeyApi) {
      console.error("Missing YOUTUBE_API_KEY in Expo config");
      setResults([]);
      return;
    }
    const searchQ = searchText !== undefined ? searchText : query;
    if (!searchQ.trim()) {
      setResults([]);
      return;
    }
    setShowSuggestions(false);
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
      searchQ
    )}&type=video&maxResults=10&key=${youtubeKeyApi}`;
    try {
      const response = await fetch(searchUrl);
      if (!response.ok) {
        throw new Error(`YouTube search failed: ${response.status}`);
      }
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
      const filteredDetails = videoDetails.filter((item): item is YouTubeItem =>
        Boolean(item)
      );
      setResults(filteredDetails);

      // Guardar o primeiro item da busca em buscas recentes
      if (filteredDetails.length > 0) {
        const firstItem = filteredDetails[0];
        setRecentSearches((previous) => {
          let updatedRecent = previous.filter(
            (item) => item.id !== firstItem.id
          );
          updatedRecent.unshift(firstItem);
          if (updatedRecent.length > 10)
            updatedRecent = updatedRecent.slice(0, 10);
          AsyncStorage.setItem(
            "recentSearches",
            JSON.stringify(updatedRecent)
          ).catch(() => undefined);
          return updatedRecent;
        });
      }
    } catch (error) {
      console.error("Error fetching YouTube data:", error);
    }
  };

  const handleChangeText = (text: string) => {
    setQuery(text);
    if (suggestionDebounceRef.current) {
      clearTimeout(suggestionDebounceRef.current);
    }
    if (!text.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    suggestionDebounceRef.current = setTimeout(() => {
      fetchYouTubeSuggestions(text);
    }, 250);
  };

  const saveToAsyncStorage = async (item: YouTubeItem) => {
    try {
      const storedMusics = await AsyncStorage.getItem("musics");
      const musics: Music[] = storedMusics ? JSON.parse(storedMusics) : [];
      const originalTitle = item.snippet.title;
      // Extrai o autor do início do título até o primeiro ' - '
      let author = originalTitle;
      let title = originalTitle;

      if (item.snippet.channelTitle.includes("Topic")) {
        author = sanitizeYouTubeAuthor(item.snippet.channelTitle);
        title = sanitizeYouTubeTitle(originalTitle, author);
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
        title = sanitizeYouTubeTitle(title, author);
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
        playlists: [],
        playCount: 0,
        lastPlayed: "",
        addedAt: dayjs().toISOString(),
        isDownloaded: false,
      };
      const deduped = musics.filter((stored) => stored.id !== music.id);
      const nextMusics = [music, ...deduped];
      await AsyncStorage.setItem("musics", JSON.stringify(nextMusics));

      navigation.navigate("app", {
        screen: "Home",
        params: {
          screen: "MusicDetail",
          params: {
            id: music.id,
            title: music.title,
            link: music.link,
            author: music.author,
            lyrics: music.lyrics,
            thumbnail: music.thumbnail,
            likeCount: music.likeCount,
            viewCount: music.viewCount,
            commentCount: music.commentCount,
            playlists: music.playlists,
            playCount: music.playCount,
            lastPlayed: music.lastPlayed,
            addedAt: music.addedAt,
            isDownloaded: music.isDownloaded,
          },
        },
      });
    } catch (error) {
      console.error("Error saving music:", error);
    }
  };

  const showRecentSearches = !query.trim();
  const listData = showRecentSearches ? recentSearches : results;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Search YouTube"
        placeholderTextColor="#fff"
        value={query}
        onChangeText={handleChangeText}
        onSubmitEditing={() => searchYouTube()}
        returnKeyType="search"
      />
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          {suggestions.slice(0, 6).map((suggestion) => (
            <TouchableOpacity
              key={suggestion}
              style={styles.suggestionItem}
              onPress={() => {
                setQuery(suggestion);
                setShowSuggestions(false);
                searchYouTube(suggestion);
              }}
            >
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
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
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 72,
    backgroundColor: "#22223b",
    color: "#fff",
  },
  input: {
    height: 40,
    borderColor: "#ccc",
    color: "#fff",
    borderWidth: 1,
    marginBottom: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  suggestionsContainer: {
    borderColor: "#444",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: "#1c1c2b",
  },
  suggestionItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomColor: "#333",
    borderBottomWidth: 1,
  },
  suggestionText: {
    color: "#fff",
    fontSize: 14,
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
