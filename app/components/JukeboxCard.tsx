import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity } from "react-native";
import { Music } from "../types/music";

interface JukeboxCardProps {
  music: Music;
  onLongPress?: () => void;
}

const JukeboxCard: React.FC<JukeboxCardProps> = ({ music, onLongPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: music.thumbnail }} style={styles.thumbnail} />
      <Text style={styles.titleOnThumb} numberOfLines={1} ellipsizeMode="tail">
        {music.title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    width: 120,
  },
  thumbnail: {
    width: 105,
    height: 105,
    marginBottom: 8,
  },
  titleOnThumb: {
    position: "absolute",
    bottom: 8,
    left: 8,
    right: 8,
    color: "#fff",
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 4,
    borderRadius: 4,
    overflow: "hidden",
  },
  author: {
    color: "#bbb",
    fontSize: 11,
    textAlign: "center",
  },
});

export default JukeboxCard;
