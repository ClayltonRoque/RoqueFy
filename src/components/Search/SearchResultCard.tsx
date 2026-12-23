import type { YouTubeSearchVideo } from "@/src/services/youtubeSearch";
import Feather from "@expo/vector-icons/Feather";
import { Image } from "expo-image";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface SearchResultCardProps {
  video: YouTubeSearchVideo;
  onPress: () => void;
  onRemove?: () => void;
}

export default React.memo(function SearchResultCard({
  video,
  onPress,
  onRemove,
}: SearchResultCardProps) {
  const thumbnail =
    video.snippet.thumbnails?.medium?.url ??
    video.snippet.thumbnails?.default?.url;

  return (
    <View className="mb-3 flex-row overflow-hidden rounded-xl border border-[#3c3c4c] bg-[#22223b]">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir ${video.snippet.title}`}
        className="flex-1 flex-row active:opacity-80"
        onPress={onPress}
      >
        {thumbnail ? (
          <Image
            source={{ uri: thumbnail }}
            style={{ width: 120, height: 90, backgroundColor: "#333" }}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        ) : (
          <View className="h-[90px] w-[120px] items-center justify-center bg-[#333]">
            <Text className="text-2xl text-white">♪</Text>
          </View>
        )}
        <View className="flex-1 justify-center p-3">
          <Text className="mb-1 text-sm font-bold text-white" numberOfLines={2}>
            {video.snippet.title}
          </Text>
          <Text className="text-xs text-[#8E8E93]" numberOfLines={1}>
            {video.snippet.channelTitle}
          </Text>
        </View>
      </Pressable>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover ${video.snippet.title} dos recentes`}
          className="h-[90px] w-11 items-center justify-center border-l border-[#3c3c4c]"
          onPress={onRemove}
          hitSlop={4}
        >
          <Feather name="trash-2" size={18} color="#b3b3d1" />
        </Pressable>
      ) : null}
    </View>
  );
});
