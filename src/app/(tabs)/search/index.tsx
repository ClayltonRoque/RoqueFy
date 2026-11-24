import SearchBar from "@/src/components/Search/SearchBar";
import SearchResultCard from "@/src/components/Search/SearchResultCard";
import { musicToRouteParams } from "@/src/services/musicNavigation";
import { addMusicToLibrary } from "@/src/services/musicService";
import { searchYouTubeVideos, type YouTubeSearchVideo } from "@/src/services/youtubeSearch";
import Header from "@/src/shared/components/Header";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, View } from "react-native";

const RECENT_SEARCHES_KEY = "recentSearches";

function isYouTubeSearchVideo(value: unknown): value is YouTubeSearchVideo {
  if (typeof value !== "object" || value === null) return false;
  const video = value as Partial<YouTubeSearchVideo>;
  return (
    typeof video.id === "string" &&
    typeof video.snippet?.title === "string" &&
    typeof video.snippet.channelTitle === "string"
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const [results, setResults] = useState<YouTubeSearchVideo[]>([]);
  const [recentSearches, setRecentSearches] = useState<YouTubeSearchVideo[]>([]);
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [savingVideoId, setSavingVideoId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const searchRequestId = useRef(0);

  useEffect(() => {
    let isActive = true;

    async function loadRecentSearches() {
      try {
        const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
        const parsed: unknown = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(parsed)) {
          throw new Error("O histórico de buscas salvo está inválido.");
        }
        if (isActive) {
          setRecentSearches(parsed.filter(isYouTubeSearchVideo).slice(0, 10));
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar as buscas recentes."
          );
        }
      }
    }

    void loadRecentSearches();
    return () => {
      isActive = false;
      searchRequestId.current += 1;
    };
  }, []);

  async function handleSearch(query: string) {
    const requestId = ++searchRequestId.current;
    setSubmittedQuery(query);
    setSearching(true);
    setErrorMessage(null);

    try {
      const videos = await searchYouTubeVideos(query);
      if (requestId !== searchRequestId.current) return;

      setResults(videos);
      if (videos.length > 0) {
        const updatedRecents = [
          videos[0],
          ...recentSearches.filter((video) => video.id !== videos[0].id),
        ].slice(0, 10);
        setRecentSearches(updatedRecents);
        try {
          await AsyncStorage.setItem(
            RECENT_SEARCHES_KEY,
            JSON.stringify(updatedRecents)
          );
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? `Busca concluída, mas não foi possível salvar o histórico: ${error.message}`
              : "Busca concluída, mas não foi possível salvar o histórico."
          );
        }
      }
    } catch (error) {
      if (requestId !== searchRequestId.current) return;
      setResults([]);
      setErrorMessage(
        error instanceof Error ? error.message : "Não foi possível buscar vídeos."
      );
    } finally {
      if (requestId === searchRequestId.current) setSearching(false);
    }
  }

  async function handleAddVideo(video: YouTubeSearchVideo) {
    setSavingVideoId(video.id);
    try {
      const { music } = await addMusicToLibrary(
        `https://www.youtube.com/watch?v=${video.id}`
      );
      router.push({
        pathname: "/music/[id]",
        params: musicToRouteParams(music),
      });
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Não foi possível adicionar a música."
      );
    } finally {
      setSavingVideoId(null);
    }
  }

  const displayedVideos = results.length > 0
    ? results
    : !submittedQuery
      ? recentSearches
      : [];
  const showRecents = !submittedQuery && recentSearches.length > 0;

  return (
    <View className="flex-1 bg-[#2a2a40]">
      <Header />
      <View className="flex-1 px-4 pt-4">
        <SearchBar onSearch={handleSearch} loading={searching} />
        {errorMessage ? (
          <Text className="mb-3 text-sm text-amber-300">{errorMessage}</Text>
        ) : null}
        {searching ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#C116C8" />
          </View>
        ) : (
          <>
            <Text className="mb-3 text-lg font-bold text-white">
              {results.length > 0
                ? "Resultados"
                : showRecents
                  ? "Buscas Recentes"
                  : submittedQuery
                    ? "Nenhum resultado"
                    : "Busque músicas no YouTube"}
            </Text>
            {submittedQuery && results.length === 0 && !errorMessage ? (
              <Text className="text-sm text-[#b3b3d1]">
                Não encontramos vídeos para “{submittedQuery}”.
              </Text>
            ) : null}
            <FlatList
              className="flex-1"
              data={displayedVideos}
              keyExtractor={(video) => video.id}
              renderItem={({ item }) => (
                <SearchResultCard
                  video={item}
                  onPress={handleAddVideo}
                  loading={savingVideoId === item.id}
                  disabled={savingVideoId !== null}
                />
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
            />
          </>
        )}
      </View>
    </View>
  );
}
