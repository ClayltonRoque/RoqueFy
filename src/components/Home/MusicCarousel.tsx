import type { Music } from "@/src/types/main";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

interface MusicCarouselProps {
  musics: Music[];
  onPress: (music: Music) => void;
  title: string;
  onPlayAll?: () => void;
}

const PAGE_SIZE = 4;
const CARD_SPACING = 12;

export default function MusicCarousel({
  musics,
  onPress,
  title,
  onPlayAll,
}: MusicCarouselProps) {
  const { width: windowWidth } = useWindowDimensions();
  const pageWidth = Math.min(windowWidth * 0.8, 400);
  const pages = useMemo(
    () =>
      Array.from({ length: Math.ceil(musics.length / PAGE_SIZE) }, (_, index) =>
        musics.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE)
      ),
    [musics]
  );

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {onPlayAll && musics.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onPlayAll}
            style={styles.playAllButton}
          >
            <Text style={styles.playAllText}>Tocar tudo</Text>
          </Pressable>
        ) : null}
      </View>
      {musics.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma música nesta seção ainda.</Text>
      ) : (
        <FlatList
          data={pages}
          horizontal
          renderItem={({ item: page }) => (
            <View style={[styles.page, { width: pageWidth }]}>
              {page.map((music) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Tocar ${music.title}`}
                  key={music.id}
                  onPress={() => onPress(music)}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                  ]}
                >
                  {music.thumbnail ? (
                    <Image
                      source={{ uri: music.thumbnail }}
                      style={styles.thumbnail}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                      transition={200}
                    />
                  ) : (
                    <View style={styles.thumbnailFallback}>
                      <Text style={styles.fallbackText}>♪</Text>
                    </View>
                  )}
                  <View style={styles.details}>
                    <Text style={styles.trackTitle} numberOfLines={2}>
                      {music.title}
                    </Text>
                    <Text style={styles.author} numberOfLines={1}>
                      {music.author}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
          keyExtractor={(_, index) => `page-${index}`}
          showsHorizontalScrollIndicator={false}
          snapToInterval={pageWidth + CARD_SPACING}
          decelerationRate="fast"
          getItemLayout={(_, index) => ({
            length: pageWidth + CARD_SPACING,
            offset: (pageWidth + CARD_SPACING) * index,
            index,
          })}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews
          contentContainerStyle={styles.listContent}
          style={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    marginBottom: 8,
  },
  header: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    flex: 1,
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  playAllButton: {
    marginLeft: 8,
    borderRadius: 16,
    backgroundColor: "#333",
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  playAllText: {
    color: "#fff",
    fontWeight: "bold",
  },
  list: {
    overflow: "visible",
    marginVertical: 12,
  },
  listContent: {
    alignItems: "flex-start",
    paddingRight: 20,
  },
  page: {
    justifyContent: "center",
    marginRight: CARD_SPACING,
  },
  card: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    borderRadius: 12,
    backgroundColor: "#2d2d44",
    padding: 12,
  },
  cardPressed: {
    opacity: 0.8,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: "#444",
  },
  thumbnailFallback: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#444",
  },
  fallbackText: {
    color: "#fff",
    fontSize: 30,
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  trackTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  author: {
    marginTop: 4,
    color: "#b3b3d1",
    fontSize: 12,
  },
  emptyText: {
    paddingHorizontal: 4,
    paddingVertical: 12,
    color: "#b3b3d1",
    fontSize: 14,
  },
});
