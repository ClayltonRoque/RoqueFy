import Jukebox from "@/src/components/Home/Jukebox";
import MusicCarousel from "@/src/components/Home/MusicCarousel";
import { musicToRouteParams } from "@/src/services/musicNavigation";
import { addMusicToLibrary } from "@/src/services/musicService";
import Header from "@/src/shared/components/Header";
import FormModal from "@/src/shared/components/FormModal";
import { useAppDispatch } from "@/src/store/hooks";
import { playQueue } from "@/src/store/playerSlice";
import type { LyricsSet, Music, SyncedLyricLine } from "@/src/types/main";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) return false;

  return true;
}

function isSyncedLyricLine(value: unknown): value is SyncedLyricLine {
  if (!isRecord(value)) return false;

  return (
    typeof value.startMs === "number" &&
    (value.endMs === undefined || typeof value.endMs === "number") &&
    typeof value.text === "string"
  );
}

function isLyricsSet(value: unknown): value is LyricsSet {
  if (!isRecord(value)) return false;
  const optionalLanguages = ["english", "español", "русский"];

  return (
    typeof value.native === "string" &&
    typeof value.romanized === "string" &&
    optionalLanguages.every(
      (language) => value[language] === undefined || typeof value[language] === "string"
    ) &&
    (value.syncedLyrics === undefined ||
      (Array.isArray(value.syncedLyrics) && value.syncedLyrics.every(isSyncedLyricLine)))
  );
}

function toCount(value: unknown): number {
  const count = typeof value === "number" || typeof value === "string"
    ? Number(value)
    : 0;
  return Number.isFinite(count) ? count : 0;
}

function normalizeMusic(value: unknown): Music | null {
  if (!isRecord(value)) return null;

  const { id, link, author, title } = value;
  if (
    typeof id !== "string" ||
    typeof link !== "string" ||
    typeof author !== "string" ||
    typeof title !== "string"
  ) {
    return null;
  }

  const playlists = Array.isArray(value.playlists)
    ? value.playlists.flatMap((playlist) =>
        isRecord(playlist) &&
        typeof playlist.id === "string" &&
        typeof playlist.title === "string"
          ? [{ id: playlist.id, title: playlist.title }]
          : []
      )
    : [];
  const lyrics = isLyricsSet(value.lyrics) ? value.lyrics : undefined;
  const lyricsSource =
    value.lyricsSource === "file" || value.lyricsSource === "search"
      ? value.lyricsSource
      : undefined;
  const lyricsSearch =
    isRecord(value.lyricsSearch) &&
    typeof value.lyricsSearch.title === "string" &&
    typeof value.lyricsSearch.author === "string"
      ? {
          title: value.lyricsSearch.title,
          author: value.lyricsSearch.author,
        }
      : undefined;
  const durationSeconds =
    typeof value.durationSeconds === "number" &&
    Number.isFinite(value.durationSeconds) &&
    value.durationSeconds > 0
        ? value.durationSeconds
        : undefined;

  return {
    id,
    link,
    author,
    title,
    likeCount: toCount(value.likeCount),
    viewCount: toCount(value.viewCount),
    commentCount: toCount(value.commentCount),
    thumbnail: typeof value.thumbnail === "string" ? value.thumbnail : "",
    ...(typeof value.thumbnailSmall === "string"
      ? { thumbnailSmall: value.thumbnailSmall }
      : {}),
    ...(typeof value.thumbnailLarge === "string"
      ? { thumbnailLarge: value.thumbnailLarge }
      : {}),
    ...(durationSeconds ? { durationSeconds } : {}),
    ...(lyrics ? { lyrics } : {}),
    ...(lyricsSource ? { lyricsSource } : {}),
    ...(lyricsSearch ? { lyricsSearch } : {}),
    playlists,
    playCount: toCount(value.playCount),
    lastPlayed: typeof value.lastPlayed === "string" ? value.lastPlayed : "",
    addedAt: typeof value.addedAt === "string" ? value.addedAt : "",
    isDownloaded: typeof value.isDownloaded === "boolean" ? value.isDownloaded : false,
  };
}

function getRandomMusics(musics: Music[], count: number): Music[] {
  const shuffled = [...musics];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled.slice(0, count);
}

function sameLibrary(current: Music[], next: Music[]): boolean {
  return (
    current.length === next.length &&
    current.every((music, index) => {
      const nextMusic = next[index];
      return (
        music.id === nextMusic.id &&
        music.title === nextMusic.title &&
        music.author === nextMusic.author &&
        music.thumbnail === nextMusic.thumbnail &&
        music.playCount === nextMusic.playCount &&
        music.lastPlayed === nextMusic.lastPlayed &&
        music.link === nextMusic.link &&
        music.durationSeconds === nextMusic.durationSeconds &&
        music.lyricsSource === nextMusic.lyricsSource &&
        music.lyricsSearch?.title === nextMusic.lyricsSearch?.title &&
        music.lyricsSearch?.author === nextMusic.lyricsSearch?.author &&
        JSON.stringify(music.lyrics) === JSON.stringify(nextMusic.lyrics)
      );
    })
  );
}

export default function App() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [musics, setMusics] = useState<Music[]>([]);
  const [jukeboxMusics, setJukeboxMusics] = useState<Music[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [savingMusic, setSavingMusic] = useState(false);
  const libraryIdsRef = useRef<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadMusics() {
        try {
          const storedMusics = await AsyncStorage.getItem("musics");
          const parsedMusics: unknown = storedMusics ? JSON.parse(storedMusics) : [];
          if (!Array.isArray(parsedMusics)) {
            throw new Error("A biblioteca de músicas salva está inválida.");
          }
          const normalizedMusics = parsedMusics.flatMap((music) => {
            const normalized = normalizeMusic(music);
            return normalized ? [normalized] : [];
          });
          if (isActive) {
            const ids = normalizedMusics.map((music) => music.id).join("|");
            const membershipChanged = libraryIdsRef.current !== ids;
            libraryIdsRef.current = ids;

            setMusics((current) =>
              sameLibrary(current, normalizedMusics) ? current : normalizedMusics
            );
            if (membershipChanged) {
              setJukeboxMusics(getRandomMusics(normalizedMusics, 27));
            } else {
              const musicById = new Map(
                normalizedMusics.map((music) => [music.id, music])
              );
              setJukeboxMusics((current) => {
                const refreshed = current.flatMap((music) => {
                  const updated = musicById.get(music.id);
                  return updated ? [updated] : [];
                });
                return sameLibrary(current, refreshed) ? current : refreshed;
              });
            }
            if (normalizedMusics.length < parsedMusics.length) {
              setLoadError("Algumas músicas salvas tinham dados inválidos e foram ignoradas.");
            } else {
              setLoadError(null);
            }
          }
        } catch (error) {
          if (isActive) {
            libraryIdsRef.current = null;
            setMusics([]);
            setJukeboxMusics([]);
            setLoadError(
              error instanceof Error ? error.message : "Não foi possível carregar as músicas."
            );
          }
        } finally {
          if (isActive) setLoading(false);
        }
      }

      void loadMusics();
      return () => {
        isActive = false;
      };
    }, [])
  );

  const mostPlayedMusics = useMemo(
    () => [...musics].sort((a, b) => b.playCount - a.playCount).slice(0, 20),
    [musics]
  );
  const lastPlayedMusics = useMemo(
    () =>
      musics
        .filter((music) => music.lastPlayed)
        .sort(
          (a, b) =>
            new Date(b.lastPlayed).getTime() - new Date(a.lastPlayed).getTime()
        )
        .slice(0, 20),
    [musics]
  );
  const lastAddedMusics = useMemo(() => musics.slice(-20).reverse(), [musics]);

  async function handleMusicPress(music: Music, queueTracks: Music[] = musics) {
    const musicIndex = queueTracks.findIndex((item) => item.id === music.id);
    if (musicIndex < 0) return;

    const updatedMusics = musics.map((item) =>
      item.id === music.id
        ? { ...item, playCount: item.playCount + 1, lastPlayed: new Date().toISOString() }
        : item
    );
    setMusics(updatedMusics);
    libraryIdsRef.current = updatedMusics.map((item) => item.id).join("|");
    dispatch(playQueue({ tracks: queueTracks, startIndex: musicIndex }));
    router.push({
      pathname: "/music/[id]",
      params: musicToRouteParams(music),
    });
    try {
      await AsyncStorage.setItem("musics", JSON.stringify(updatedMusics));
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Não foi possível atualizar o histórico."
      );
    }
  }

  async function handleSaveMusic() {
    setSavingMusic(true);
    try {
      const { library } = await addMusicToLibrary(musicLink.trim());
      setMusics(library);
      setJukeboxMusics(getRandomMusics(library, 27));
      libraryIdsRef.current = library.map((music) => music.id).join("|");
      setMusicLink("");
      setFormVisible(false);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Não foi possível adicionar a música."
      );
    } finally {
      setSavingMusic(false);
    }
  }

  return (
    <View className='flex-1 bg-[#2a2a40]'>
      <Header />
      <View className='flex-1 bg-[#22223b] px-5 pt-8'>
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#9969db" />
          </View>
        ) : (
          <>
            {loadError ? (
              <Text className="mb-4 text-center text-amber-300">{loadError}</Text>
            ) : null}
            <ScrollView
              style={{ flex: 1, width: "100%" }}
              contentContainerStyle={{ alignItems: "center", paddingBottom: 112 }}
              showsVerticalScrollIndicator={false}
            >
              <Jukebox musics={jukeboxMusics} onMusicPress={handleMusicPress} />
              {musics.length > 0 ? (
                <MusicCarousel
                  title="Mais Tocadas"
                  musics={mostPlayedMusics}
                  onPress={handleMusicPress}
                  onPlayAll={() => void handleMusicPress(mostPlayedMusics[0], mostPlayedMusics)}
                />
              ) : null}
              <MusicCarousel
                title="Escutadas Recentemente"
                musics={lastPlayedMusics}
                onPress={handleMusicPress}
                onPlayAll={
                  lastPlayedMusics.length
                    ? () => void handleMusicPress(lastPlayedMusics[0], lastPlayedMusics)
                    : undefined
                }
              />
              <MusicCarousel
                title="Últimas Adicionadas"
                musics={lastAddedMusics}
                onPress={handleMusicPress}
                onPlayAll={
                  lastAddedMusics.length
                    ? () => void handleMusicPress(lastAddedMusics[0], lastAddedMusics)
                    : undefined
                }
              />
            </ScrollView>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Adicionar música"
              className="absolute bottom-5 right-5 h-14 w-14 items-center justify-center rounded-full bg-[#1c1c1e]"
              onPress={() => setFormVisible(true)}
              activeOpacity={0.85}
            >
              <MaterialDesignIcons name="plus" size={30} color="#fff" />
            </TouchableOpacity>
            <FormModal
              visible={formVisible}
              onClose={() => {
                if (!savingMusic) setFormVisible(false);
              }}
              title="Adicionar Música"
              inputProps={{
                placeholder: "Link da música",
                placeholderTextColor: "#888",
                value: musicLink,
                onChangeText: setMusicLink,
                autoCapitalize: "none",
                autoCorrect: false,
                keyboardType: "url",
              }}
              onSave={handleSaveMusic}
              loading={savingMusic}
              disableSave={!musicLink.trim()}
            />
          </>
        )}
      </View>
    </View>
  )
}