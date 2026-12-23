import SearchBar from "@/src/components/Search/SearchBar";
import SearchResultCard from "@/src/components/Search/SearchResultCard";
import {
  addMusicToLibrary,
  findMusicInLibrary,
} from "@/src/services/musicService";
import { musicToRouteParams } from "@/src/services/musicNavigation";
import { searchYouTubeVideos, type YouTubeSearchVideo } from "@/src/services/youtubeSearch";
import Header from "@/src/shared/components/Header";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, View } from "react-native";

const RECENT_SEARCHES_KEY = "recentSearches";
const MAX_RECENT_SEARCHES = 10;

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const searchRequestId = useRef(0);
  const recentSearchesRef = useRef<YouTubeSearchVideo[]>([]);
  const openingVideoIds = useRef(new Set<string>());

  async function saveRecentVideo(video: YouTubeSearchVideo) {
    const updatedRecents = [
      video,
      ...recentSearchesRef.current.filter((recent) => recent.id !== video.id),
    ].slice(0, MAX_RECENT_SEARCHES);
    recentSearchesRef.current = updatedRecents;
    setRecentSearches(updatedRecents);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updatedRecents));
  }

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
          const loadedRecents = [
            ...recentSearchesRef.current,
            ...parsed.filter(isYouTubeSearchVideo),
          ].filter(
            (video, index, videos) =>
              videos.findIndex((candidate) => candidate.id === video.id) === index
          ).slice(0, MAX_RECENT_SEARCHES);
          recentSearchesRef.current = loadedRecents;
          setRecentSearches(loadedRecents);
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
        try {
          await saveRecentVideo(videos[0]);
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

  function handleQueryChange(query: string) {
    if (query.trim()) return;
    searchRequestId.current += 1;
    setSubmittedQuery("");
    setResults([]);
    setSearching(false);
    setErrorMessage(null);
  }

  async function handleRemoveRecent(videoId: string) {
    const updatedRecents = recentSearchesRef.current.filter(
      (video) => video.id !== videoId
    );

    try {
      await AsyncStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(updatedRecents)
      );
      recentSearchesRef.current = updatedRecents;
      setRecentSearches(updatedRecents);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error
          ? `Não foi possível remover a busca recente: ${error.message}`
          : "Não foi possível remover a busca recente."
      );
    }
  }

  async function handleVideoPress(video: YouTubeSearchVideo) {
    if (openingVideoIds.current.has(video.id)) return;
    openingVideoIds.current.add(video.id);

    try {
      const music =
        (await findMusicInLibrary(video.id)) ??
        (
          await addMusicToLibrary(
            `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`
          )
        ).music;

      try {
        await saveRecentVideo(video);
      } catch (error) {
        Alert.alert(
          "Aviso",
          error instanceof Error
            ? `Música pronta, mas não foi possível salvar o histórico: ${error.message}`
            : "Música pronta, mas não foi possível salvar o histórico."
        );
      }

      router.push({
        pathname: "/music/[id]",
        params: musicToRouteParams(music),
      });
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error
          ? error.message
          : "Não foi possível abrir os detalhes da música."
      );
    } finally {
      openingVideoIds.current.delete(video.id);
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
        <SearchBar
          onSearch={handleSearch}
          onQueryChange={handleQueryChange}
          loading={searching}
        />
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
                  onPress={() => void handleVideoPress(item)}
                  onRemove={
                    showRecents
                      ? () => void handleRemoveRecent(item.id)
                      : undefined
                  }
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
