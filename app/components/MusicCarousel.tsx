import React from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";
import type { Music } from "../types/music";
import MusicCard from "./MusicCard";

interface MusicCarouselProps {
  musics: Music[];
  onPress?: (music: Music) => void;
  title?: string;
  onPlayAll?: () => void;
}

const { width } = Dimensions.get("window");

const MusicCarousel: React.FC<MusicCarouselProps> = ({
  musics,
  onPress,
  title = "Escolha a dedo",
  onPlayAll,
}) => {
  // Agrupa os itens em páginas de 4
  const pageSize = 4;
  const pages = Array.from(
    { length: Math.ceil(musics.length / pageSize) },
    (_, i) => musics.slice(i * pageSize, i * pageSize + pageSize)
  );
  const CARD_WIDTH = width * 0.8;
  const SIDE_SPACE = width * 0.1;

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
      <View style={styles.container}>
        <Carousel
          width={CARD_WIDTH}
          height={pageSize * 70 + 10}
          data={pages}
          style={{ width: width }}
          loop={false}
          pagingEnabled
          mode="horizontal-stack"
          modeConfig={{
            snapDirection: "left",
            stackInterval: SIDE_SPACE * 2,
          }}
          renderItem={({ item }) => (
            <View
              style={{
                width: CARD_WIDTH,
                paddingVertical: 8,
                justifyContent: "center",
              }}
            >
              {item.map((music, idx) => (
                <View
                  key={music.id}
                  style={{ marginBottom: idx < item.length - 1 ? 12 : 0 }}
                >
                  <MusicCard {...music} onPress={() => onPress?.(music)} />
                </View>
              ))}
            </View>
          )}
        />
      </View>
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
  container: {
    width: "100%",
    alignItems: "flex-start",
    justifyContent: "center",
    marginVertical: 16,
  },
});

export default MusicCarousel;
