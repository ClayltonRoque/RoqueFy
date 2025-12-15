import React, { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface MusicCardProps {
  title?: string;
  link?: string;
  author?: string;
  thumbnail?: string;
  onPress?: () => void;
  containerStyle?: ViewStyle;
}

export default function MusicCard({
  title: propTitle,
  link,
  thumbnail: propThumbnail,
  author: propAuthor,
  onPress,
  containerStyle,
}: MusicCardProps) {
  const [title, setTitle] = useState<string | undefined>(propTitle);
  const [thumbnail, setThumbnail] = useState<string | undefined>(propThumbnail);

  useEffect(() => {
    async function fetchYouTubeData(videoId: string) {
      try {
        const response = await fetch(
          `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
        );
        if (!response.ok) throw new Error();
        const data = await response.json();
        setTitle(data.title);
        setThumbnail(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
      } catch {
        setTitle(propTitle || "Título não encontrado");
      }
    }

    if (link && (!propTitle || !propThumbnail)) {
      // Extrai o ID do vídeo do YouTube
      const regExp =
        /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;
      const match = link.match(regExp);
      const videoId = match ? match[1] : null;
      if (videoId) {
        fetchYouTubeData(videoId);
      }
    } else {
      setTitle(propTitle);
      setThumbnail(propThumbnail);
    }
  }, [link, propTitle, propThumbnail]);

  return (
    <TouchableOpacity
      style={[styles.card, containerStyle]}
      activeOpacity={onPress ? 0.8 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      {thumbnail && (
        <View style={styles.thumbnailWrapper}>
          <Image
            source={{ uri: thumbnail }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        </View>
      )}
      <View style={{ marginLeft: thumbnail ? 16 : 0, flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {link && (
          <Text style={styles.link} numberOfLines={1} ellipsizeMode="tail">
            {propAuthor}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#2d2d44",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnailWrapper: {
    width: 64,
    height: 64,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  link: {
    fontSize: 12,
    color: "#b3b3d1",
    marginTop: 4,
  },
});
