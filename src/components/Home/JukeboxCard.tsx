import type { Music } from "@/src/types/main";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

interface JukeboxCardProps {
  music: Music;
  onPress: () => void;
}

export default React.memo(function JukeboxCard({
  music,
  onPress,
}: JukeboxCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tocar ${music.title}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      {music.thumbnail ? (
        <Image
          source={{ uri: music.thumbnail }}
          style={styles.thumbnail}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <Text style={styles.fallback}>Sem imagem</Text>
      )}
      <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
        {music.title}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: "100%",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  thumbnail: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: 8,
    borderRadius: 8,
  },
  fallback: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: 8,
    backgroundColor: "#444",
    color: "#fff",
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: 8,
    fontSize: 13,
  },
  title: {
    position: "absolute",
    bottom: 8,
    left: 4,
    right: 4,
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 4,
    borderRadius: 4,
    overflow: "hidden",
  },
});
