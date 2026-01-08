import { Feather } from "@expo/vector-icons";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface MiniPlayerProps {
  title: string;
  author: string;
  thumbnail: string;
  isPlaying: boolean;
  onPlayPause: () => void;
  onPress: () => void;
}

const MiniPlayer: React.FC<MiniPlayerProps> = ({
  title,
  author,
  thumbnail,
  isPlaying,
  onPlayPause,
  onPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image source={{ uri: thumbnail }} style={styles.thumbnail} />
      <View style={styles.infoContainer}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Text numberOfLines={1} style={styles.author}>
          {author}
        </Text>
      </View>
      <TouchableOpacity onPress={onPlayPause} style={styles.playPauseButton}>
        <Feather name={isPlaying ? "pause" : "play"} size={24} color="#fff" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#22223b",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#333",
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 10,
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: 6,
    marginRight: 10,
    backgroundColor: "#444",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  author: {
    color: "#ccc",
    fontSize: 14,
  },
  playPauseButton: {
    marginLeft: 12,
    padding: 8,
  },
});

export default MiniPlayer;
