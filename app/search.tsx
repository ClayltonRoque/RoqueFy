import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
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
} from "./services/youtubeApi";
import { searchGenius } from "./services/geniusApi";
import { Music } from "./types/music";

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
  const router = useRouter();

  useEffect(() => {
    AsyncStorage.getItem("recentSearches").then((saved) => {
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    });
  }, []);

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
      const items = data.items || [];
      const videoIds = items
        .map((item: any) => item.id.videoId)
        .filter(Boolean);
      if (videoIds.length === 0) {
        setResults([]);
        return;
      }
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
      let author = originalTitle;
      let title = originalTitle;

      if (item.snippet.channelTitle.includes("Topic")) {
        author = sanitizeYouTubeAuthor(item.snippet.channelTitle);
        title = sanitizeYouTubeTitle(originalTitle, author);
      } else {
        if (originalTitle.includes(" - ")) {
          [author, title] = originalTitle.split(" - ", 2);
          author = author.trim();
          title = title.trim();
        }
      }

      const exists = musics.some((m) => m.id === item.id);
      if (exists) {
        alert("Música já existe");
        return;
      }

      const lyrics = await searchGenius(title, author);

      const newMusic: Music = {
        id: item.id,
        link: `https://www.youtube.com/watch?v=${item.id}`,
        author: author,
        title: title,
        likeCount: item.statistics?.likeCount,
        viewCount: item.statistics?.viewCount,
        commentCount: item.statistics?.commentCount,
        thumbnail:
          item.snippet.thumbnails?.maxres?.url ||
          item.snippet.thumbnails?.default?.url,
        lyrics: lyrics,
        addedAt: dayjs().toISOString(),
        playlists: [],
        playCount: 0,
        lastPlayed: "",
        isDownloaded: false,
      };

      musics.push(newMusic);
      await AsyncStorage.setItem("musics", JSON.stringify(musics));
      alert("Música adicionada com sucesso!");

      router.push({
        pathname: "/music/[id]",
        params: {
          id: newMusic.id,
          title: newMusic.title,
          link: newMusic.link,
          thumbnail: newMusic.thumbnail,
          author: newMusic.author,
        },
      });
    } catch (error) {
      alert("Erro ao adicionar música: " + (error as Error).message);
    }
  };

  const renderResultItem = ({
    item,
  }: {
    item: YouTubeItem;
  }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => saveToAsyncStorage(item)}
    >
      <Image
        source={{
          uri:
            item.snippet.thumbnails?.default?.url ||
            "https://via.placeholder.com/120x90",
        }}
        style={styles.thumbnail}
      />
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle} numberOfLines={2}>
          {item.snippet.title}
        </Text>
        <Text style={styles.resultChannel} numberOfLines={1}>
          {item.snippet.channelTitle}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar músicas..."
        placeholderTextColor="#8E8E93"
        value={query}
        onChangeText={handleChangeText}
        onSubmitEditing={() => searchYouTube()}
      />

      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          {suggestions.slice(0, 5).map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                setQuery(suggestion);
                searchYouTube(suggestion);
              }}
            >
              <Text style={styles.suggestionItem}>{suggestion}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {results.length > 0 && (
        <FlatList
          data={results}
          renderItem={renderResultItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
        />
      )}

      {recentSearches.length > 0 && results.length === 0 && (
        <View style={styles.recentContainer}>
          <Text style={styles.recentTitle}>Buscas Recentes</Text>
          <FlatList
            data={recentSearches}
            renderItem={renderResultItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchInput: {
    backgroundColor: "#1c1c1c",
    color: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  suggestionsContainer: {
    backgroundColor: "#1c1c1c",
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
  suggestionItem: {
    color: "#fff",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  resultsList: {
    paddingBottom: 20,
  },
  recentContainer: {
    flex: 1,
  },
  recentTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  resultItem: {
    flexDirection: "row",
    marginBottom: 12,
    backgroundColor: "#1c1c1c",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#333",
  },
  thumbnail: {
    width: 120,
    height: 90,
  },
  resultInfo: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },
  resultTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
  },
  resultChannel: {
    color: "#8E8E93",
    fontSize: 12,
  },
});
