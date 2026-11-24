import type { Music } from "@/src/types/main";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import {
  FlatList,
  Pressable,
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
    <View className="mb-2 w-full">
      <View className="mb-1 min-h-9 flex-row items-center justify-between px-1">
        <Text className="flex-1 text-xl font-bold text-white">{title}</Text>
        {onPlayAll && musics.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onPlayAll}
            className="ml-2 rounded-2xl bg-[#333] px-4 py-1.5"
          >
            <Text className="font-bold text-white">Tocar tudo</Text>
          </Pressable>
        ) : null}
      </View>
      {musics.length === 0 ? (
        <Text className="px-1 py-3 text-sm text-[#b3b3d1]">
          Nenhuma música nesta seção ainda.
        </Text>
      ) : (
        <FlatList
          data={pages}
          horizontal
          renderItem={({ item: page }) => (
            <View
              className="mr-3 justify-center"
              style={{ width: pageWidth }}
            >
              {page.map((music) => {
                const thumbnail = getMusicThumbnail(music, "medium");

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Tocar ${music.title}`}
                    key={music.id}
                    onPress={() => onPress(music)}
                    className="mb-2.5 min-h-[88px] flex-row items-center rounded-xl bg-[#2d2d44] p-3 active:opacity-80"
                  >
                    {thumbnail ? (
                      <Image
                        source={{ uri: thumbnail }}
                        style={{
                          width: 64,
                          height: 64,
                          borderRadius: 8,
                          backgroundColor: "#444",
                        }}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                        transition={200}
                      />
                    ) : (
                      <View className="h-16 w-16 items-center justify-center rounded-lg bg-[#444]">
                        <Text className="text-[30px] text-white">♪</Text>
                      </View>
                    )}
                    <View className="ml-3 flex-1">
                      <Text className="text-[15px] font-semibold text-white" numberOfLines={2}>
                        {music.title}
                      </Text>
                      <Text className="mt-1 text-xs text-[#b3b3d1]" numberOfLines={1}>
                        {music.author}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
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
          contentContainerStyle={{ alignItems: "flex-start", paddingRight: 20 }}
          className="my-3 overflow-visible"
        />
      )}
    </View>
  );
}
