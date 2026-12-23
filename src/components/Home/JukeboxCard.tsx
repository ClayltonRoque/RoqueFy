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
      className="w-full overflow-hidden rounded-xl active:opacity-80"
      onPress={onPress}
    >
      {thumbnail ? (
        <Image
          source={{ uri: thumbnail }}
          style={{
            width: "100%",
            aspectRatio: 1,
            borderRadius: 12,
            backgroundColor: "#41415a",
          }}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <View className="aspect-square w-full items-center justify-center rounded-xl bg-[#41415a]">
          <Text className="text-[28px] text-white">♪</Text>
        </View>
      )}
      <Text
        className="absolute bottom-1 left-1 right-1 overflow-hidden rounded-md bg-black/70 px-1.5 py-1 text-center text-[11px] font-semibold text-white"
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {music.title}
      </Text>
    </Pressable>
  );
});
