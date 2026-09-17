import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { Music } from "../../types/music";
import { musicToRouteParams } from "../services/musicNavigation";
import MusicCard from "./MusicCard";
import { usePlayer } from "./PlayerContext";

interface MusicCarouselProps {
  musics: Music[];
  onPress?: (music: Music) => void;
  title?: string;
  onPlayAll?: () => void;
}

const { width } = Dimensions.get("window");

const CARD_WIDTH = width * 0.8;
const CARD_SPACING = 12;
const PAGE_SIZE = 4;

const MusicCarousel: React.FC<MusicCarouselProps> = ({
  musics,
  onPress,
  title = "Escolha a dedo",
  onPlayAll,
}) => {
  const flatListRef = useRef<FlatList>(null);
  const router = useRouter();
  const { setCurrentMusic, setIsPlaying } = usePlayer();

  // Agrupa os itens em páginas de 4
  const pages = useMemo(
    () =>
      Array.from({ length: Math.ceil(musics.length / PAGE_SIZE) }, (_, i) =>
        musics.slice(i * PAGE_SIZE, i * PAGE_SIZE + PAGE_SIZE)
      ),
    [musics]
  );

  const handlePlayAndCount = useCallback(
    async (music: Music) => {
      setCurrentMusic(music);
      setIsPlaying(true);
      try {
        const musicsStr = await AsyncStorage.getItem("musics");
        let allMusics = musicsStr ? JSON.parse(musicsStr) : [];
        const idx = allMusics.findIndex((m: any) => m.id === music.id);
        if (idx !== -1) {
          allMusics[idx].playCount = (allMusics[idx].playCount || 0) + 1;
          allMusics[idx].lastPlayed = dayjs().toISOString();
          await AsyncStorage.setItem("musics", JSON.stringify(allMusics));
        }
      } catch (e) {
        console.log("Erro ao atualizar playCount/lastPlayed:", e);
      }
    },
    [setCurrentMusic, setIsPlaying]
  );

  const renderPage = useCallback(
    ({ item: page, index: pageIndex }: { item: Music[]; index: number }) => (
      <View style={[styles.pageContainer, { width: CARD_WIDTH }]}>
        {page.map((music, musicIndex) => (
          <MusicCard
            key={`${music.id}-${pageIndex}-${musicIndex}`}
            {...music}
            onPress={async () => {
              await handlePlayAndCount(music);
              if (onPress) {
                onPress(music);
                return;
              }

              router.push({
                pathname: "/music/[id]",
                params: musicToRouteParams(music),
              });
            }}
          />
        ))}
      </View>
    ),
    [handlePlayAndCount, onPress, router]
  );

  const keyExtractor = useCallback(
    (_: Music[], index: number) => String(index),
    []
  );

  const getItemLayout = useCallback(
    (_: any, index: number) => ({
      length: CARD_WIDTH + CARD_SPACING,
      offset: (CARD_WIDTH + CARD_SPACING) * index,
      index,
    }),
    []
  );

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {onPlayAll && (
          <TouchableOpacity style={styles.playAllButton} onPress={onPlayAll}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              Tocar tudo
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={pages}
        renderItem={renderPage}
        keyExtractor={keyExtractor}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_SPACING}
        decelerationRate="fast"
        getItemLayout={getItemLayout}
        maxToRenderPerBatch={2}
        windowSize={3}
        initialNumToRender={1}
        removeClippedSubviews
        style={styles.scrollView}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingRight: width * 0.2 },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  sectionWrapper: {
    width: "100%",
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingHorizontal: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  playAllButton: {
    backgroundColor: "#333",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginLeft: 8,
  },
  scrollView: {
    overflow: "visible",
    marginVertical: 16,
  },
  contentContainer: {
    alignItems: "flex-start",
  },
  pageContainer: {
    justifyContent: "center",
    marginRight: CARD_SPACING,
  },
});

export default MusicCarousel;
