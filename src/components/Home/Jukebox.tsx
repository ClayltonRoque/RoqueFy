import type { Music } from "@/src/types/main";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import JukeboxCard from "./JukeboxCard";

interface JukeboxProps {
  musics: Music[];
  onMusicPress: (music: Music) => void;
}

const PAGE_SIZE = 9;
const PAGE_HEIGHT = 380;

export default function Jukebox({ musics, onMusicPress }: JukeboxProps) {
  const { width: windowWidth } = useWindowDimensions();
  const pageWidth = windowWidth - 40;
  const listRef = useRef<FlatList<Music[]>>(null);
  const [activePage, setActivePage] = useState(0);
  const pages = useMemo(
    () =>
      Array.from({ length: Math.ceil(musics.length / PAGE_SIZE) }, (_, index) =>
        musics.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE)
      ),
    [musics]
  );

  useEffect(() => {
    const lastPage = Math.max(0, pages.length - 1);
    if (activePage > lastPage) {
      setActivePage(lastPage);
      if (pages.length > 0) {
        listRef.current?.scrollToIndex({ index: lastPage, animated: false });
      }
    }
  }, [activePage, pages.length]);

  function scrollToPage(page: number) {
    listRef.current?.scrollToIndex({ index: page, animated: true });
    setActivePage(page);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>JukeBox</Text>
      {pages.length === 0 ? (
        <View style={[styles.emptyState, { width: pageWidth }]}>
          <Text style={styles.emptyText}>Adicione músicas para montar sua jukebox.</Text>
        </View>
      ) : (
        <>
          <FlatList
            ref={listRef}
            data={pages}
            keyExtractor={(_, index) => `jukebox-page-${index}`}
            renderItem={({ item }) => (
              <View
                style={[styles.page, { width: pageWidth, height: PAGE_HEIGHT }]}
              >
                {item.map((music) => (
                  <View style={styles.cardWrapper} key={music.id}>
                    <JukeboxCard music={music} onPress={() => onMusicPress(music)} />
                  </View>
                ))}
              </View>
            )}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{ width: pageWidth }}
            getItemLayout={(_, index) => ({
              length: pageWidth,
              offset: pageWidth * index,
              index,
            })}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={2}
            removeClippedSubviews
            onMomentumScrollEnd={(event) => {
              setActivePage(Math.round(event.nativeEvent.contentOffset.x / pageWidth));
            }}
          />
          {pages.length > 1 && (
            <View style={styles.pagination}>
              {pages.map((_, pageIndex) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ir para página ${pageIndex + 1}`}
                  key={`dot-${pageIndex}`}
                  onPress={() => scrollToPage(pageIndex)}
                  style={[styles.dot, pageIndex === activePage && styles.activeDot]}
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
  title: {
    alignSelf: "flex-start",
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    marginLeft: 4,
  },
  page: {
    alignContent: "center",
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  cardWrapper: {
    width: "31%",
    maxWidth: 110,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
    marginVertical: 2,
  },
  emptyState: {
    minHeight: PAGE_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#b3b3d1",
    fontSize: 15,
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#888",
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#fff",
  },
});
