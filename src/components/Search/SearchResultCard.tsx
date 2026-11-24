import type { YouTubeSearchVideo } from "@/src/services/youtubeSearch";
import { Image } from "expo-image";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface SearchResultCardProps {
  video: YouTubeSearchVideo;
  onPress: (video: YouTubeSearchVideo) => void;
  loading?: boolean;
  disabled?: boolean;
}

export default React.memo(function SearchResultCard({
  video,
  onPress,
  loading = false,
  disabled = false,
}: SearchResultCardProps) {
  const thumbnail =
    video.snippet.thumbnails?.medium?.url ??
    video.snippet.thumbnails?.default?.url;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Adicionar ${video.snippet.title} à biblioteca`}
      disabled={disabled || loading}
      onPress={() => onPress(video)}
      className={`mb-3 flex-row overflow-hidden rounded-xl border border-[#3c3c4c] bg-[#22223b] ${
        loading ? "opacity-60" : "active:opacity-80"
      }`}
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
        <Text className="mt-1 text-xs font-semibold text-primary">
          {loading ? "Adicionando..." : "Toque para adicionar"}
        </Text>
      </View>
    </Pressable>
  );
});
