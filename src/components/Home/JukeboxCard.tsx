import type { Music } from "@/src/types/main";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
import { Image } from "expo-image";
import React from "react";
import { Pressable, Text, View } from "react-native";

interface JukeboxCardProps {
  music: Music;
  onPress: () => void;
}

export default React.memo(function JukeboxCard({
  music,
  onPress,
}: JukeboxCardProps) {
  const thumbnail = getMusicThumbnail(music, "large");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tocar ${music.title}`}
      className="w-full items-center active:opacity-80"
      onPress={onPress}
    >
      {thumbnail ? (
        <Image
          source={{ uri: thumbnail }}
          style={{
            width: "100%",
            aspectRatio: 1,
            marginBottom: 8,
            borderRadius: 8,
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <View className="mb-2 aspect-square w-full items-center justify-center rounded-lg bg-[#444]">
          <Text className="text-center text-[13px] text-white">Sem imagem</Text>
        </View>
      )}
      <Text
        className="absolute bottom-2 left-1 right-1 overflow-hidden rounded bg-black/60 px-1 text-center text-xs font-bold text-white"
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {music.title}
      </Text>
    </Pressable>
  );
});
