import type { Music } from "@/src/types/main";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Pressable,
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
    <View className="w-full items-center">
      <Text className="mb-5 ml-1 self-start text-xl font-bold text-white">
        JukeBox
      </Text>
      {pages.length === 0 ? (
        <View
          className="min-h-[380px] items-center justify-center"
          style={{ width: pageWidth }}
        >
          <Text className="text-center text-[15px] text-[#b3b3d1]">
            Adicione músicas para montar sua jukebox.
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            ref={listRef}
            data={pages}
            keyExtractor={(_, index) => `jukebox-page-${index}`}
            renderItem={({ item }) => (
              <View
                className="h-[380px] flex-row flex-wrap content-center items-center justify-center"
                style={{ width: pageWidth, height: PAGE_HEIGHT }}
              >
                {item.map((music) => (
                  <View
                    className="m-[2px] w-[31%] max-w-[110px] items-center justify-center"
                    key={music.id}
                  >
                    <JukeboxCard music={music} onPress={() => onMusicPress(music)} />
                  </View>
                ))}
              </View>
            )}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            className="w-full"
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
            <View className="mt-2 flex-row items-center justify-center">
              {pages.map((_, pageIndex) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ir para página ${pageIndex + 1}`}
                  key={`dot-${pageIndex}`}
                  onPress={() => scrollToPage(pageIndex)}
                  className={`mx-1 h-[10px] w-[10px] rounded-full ${
                    pageIndex === activePage ? "bg-white" : "bg-[#888]"
                  }`}
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}
