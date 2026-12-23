import type { Music } from "@/src/types/main";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
const PAGE_HEIGHT = 360;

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
    <View className="mb-5 w-full">
      <View className="mb-3 flex-row items-center justify-between px-1">
        <Text className="text-xl font-bold text-white">JukeBox</Text>
        <Text className="rounded-full bg-[#2d2d44] px-3 py-1 text-xs font-semibold text-[#b3b3d1]">
          {musics.length} músicas
        </Text>
      </View>
      {pages.length === 0 ? (
        <View
          className="h-[360px] items-center justify-center rounded-2xl border border-[#3c3c4c] bg-[#2d2d44] px-6"
          style={{ width: pageWidth, height: PAGE_HEIGHT }}
        >
          <MaterialIcons name="library-music" size={42} color="#8E8E93" />
          <Text className="mt-3 text-center text-sm font-semibold text-white">
            Sua JukeBox está vazia
          </Text>
          <Text className="mt-1 text-center text-sm text-[#b3b3d1]">
            Adicione músicas à biblioteca para começar.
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
                className="h-[360px] flex-row flex-wrap content-center items-center justify-center gap-x-2 gap-y-2 rounded-2xl border border-[#3c3c4c] bg-[#2d2d44] p-3"
                style={{ width: pageWidth, height: PAGE_HEIGHT }}
              >
                {item.map((music) => (
                  <View
                    className="w-[31%] max-w-[106px]"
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
            <View className="mt-3 flex-row items-center justify-center">
              {pages.map((_, pageIndex) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ir para página ${pageIndex + 1}`}
                  key={`dot-${pageIndex}`}
                  onPress={() => scrollToPage(pageIndex)}
                  className={`mx-1 h-2 w-2 rounded-full ${
                    pageIndex === activePage ? "bg-[#C116C8]" : "bg-[#5c5c70]"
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
