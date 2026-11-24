import type { YouTubeSearchVideo } from "@/src/services/youtubeSearch";
import { Image } from "expo-image";
import React from "react";
import { Text, View } from "react-native";

interface SearchResultCardProps {
  video: YouTubeSearchVideo;
}

export default React.memo(function SearchResultCard({
  video,
}: SearchResultCardProps) {
  const thumbnail =
    video.snippet.thumbnails?.medium?.url ??
    video.snippet.thumbnails?.default?.url;

  return (
    <View className="mb-3 flex-row overflow-hidden rounded-xl border border-[#3c3c4c] bg-[#22223b]">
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
    </View>
  );
});
