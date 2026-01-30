import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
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
  const scrollRef = useRef<Animated.ScrollView>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollXOffset = useRef(new Animated.Value(0)).current;

  // Agrupa os itens em páginas de 4
  const pageSize = 4;
  const pages = Array.from(
    { length: Math.ceil(musics.length / pageSize) },
    (_, i) => musics.slice(i * pageSize, i * pageSize + pageSize)
  );

  const CARD_WIDTH = width * 0.8; // Card ocupa 80% da largura
  const CARD_SPACING = 16;

  const isFirstCard = currentIndex === 0;
  const isLastCard = currentIndex === pages.length - 1;

  const scrollHandler = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollXOffset } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / CARD_WIDTH);
        setCurrentIndex(index);
      },
    }
  );

  const goToPrevious = () => {
    if (currentIndex > 0 && scrollRef.current) {
      const newIndex = currentIndex - 1;
      scrollRef.current.scrollTo({
        x: newIndex * CARD_WIDTH,
        animated: true,
      });
    }
  };

  const goToNext = () => {
    if (currentIndex < pages.length - 1 && scrollRef.current) {
      const newIndex = currentIndex + 1;
      scrollRef.current.scrollTo({
        x: newIndex * CARD_WIDTH,
        animated: true,
      });
    }
  };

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
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          onScroll={scrollHandler}
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH}
          scrollEventThrottle={16}
          decelerationRate={0}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingRight: width * 0.2 }, // Espaço para mostrar parte do próximo card
          ]}
        >
          {pages.map((page, pageIndex) => (
            <View
              key={pageIndex}
              style={[styles.pageContainer, { width: CARD_WIDTH }]}
            >
              {page.map((music, musicIndex) => (
                <View
                  key={music.id}
                  style={[
                    styles.musicItemContainer,
                    { marginBottom: musicIndex < page.length - 1 ? 12 : 0 },
                  ]}
                >
                  <MusicCard {...music} onPress={() => onPress?.(music)} />
                </View>
              ))}
            </View>
          ))}
        </Animated.ScrollView>

        {/* Botões de navegação */}
        <View style={styles.navigationContainer}>
          <Pressable
            disabled={isFirstCard}
            onPress={goToPrevious}
            style={[styles.navButton, { opacity: isFirstCard ? 0.4 : 1 }]}
          >
            <Text style={styles.navButtonText}>‹</Text>
          </Pressable>

          <Pressable
            disabled={isLastCard}
            onPress={goToNext}
            style={[styles.navButton, { opacity: isLastCard ? 0.4 : 1 }]}
          >
            <Text style={styles.navButtonText}>›</Text>
          </Pressable>
        </View>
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
    marginVertical: 16,
  },
  scrollView: {
    overflow: "visible",
  },
  contentContainer: {
    paddingLeft: 16,
    alignItems: "flex-start",
  },
  pageContainer: {
    paddingVertical: 8,
    justifyContent: "center",
    marginRight: 16,
  },
  musicItemContainer: {
    width: "100%",
  },
  navigationContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
  },
  navButton: {
    backgroundColor: "#333",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  navButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
});

export default MusicCarousel;
