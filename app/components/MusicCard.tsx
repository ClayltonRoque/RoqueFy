import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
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
  onLongPress?: () => void;
  containerStyle?: ViewStyle;
  onDelete?: (link?: string) => void;
}

const MusicCard = React.memo(function MusicCard({
  title: propTitle,
  link,
  thumbnail: propThumbnail,
  author: propAuthor,
  onPress,
  onLongPress,
  containerStyle,
  onDelete,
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

  const [actionModalVisible, setActionModalVisible] = useState(false);

  async function handleDeleteMusic() {
    // @ts-ignore
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    try {
      const musicsJson = await AsyncStorage.getItem("musics");
      let musics = musicsJson ? JSON.parse(musicsJson) : [];
      musics = musics.filter((music: any) => music.link !== link);
      await AsyncStorage.setItem("musics", JSON.stringify(musics));
      if (onDelete) onDelete(link);
    } catch (e) {}
    setActionModalVisible(false);
  }

  return (
    <View style={[styles.card, containerStyle]}>
      {thumbnail && (
        <View style={styles.thumbnailWrapper}>
          <Image
            source={{ uri: thumbnail }}
            style={styles.thumbnail}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        </View>
      )}
      <View style={{ marginLeft: thumbnail ? 16 : 0, flex: 1 }}>
        <TouchableOpacity
          activeOpacity={onPress ? 0.8 : 1}
          onPress={onPress}
          onLongPress={onLongPress}
          disabled={!onPress && !onLongPress}
        >
          <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {title}
          </Text>
          {link && (
            <Text style={styles.link} numberOfLines={1} ellipsizeMode="tail">
              {propAuthor}
            </Text>
          )}
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        onPress={() => setActionModalVisible(true)}
        style={{ justifyContent: "center", alignItems: "center" }}
      >
        <Text style={styles.menuIcon}>⋮</Text>
      </TouchableOpacity>
      {/* Modal de ações da música */}
      <Modal
        visible={actionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionModalVisible(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => setActionModalVisible(false)}
        >
          <View
            style={{
              backgroundColor: "#22223b",
              borderRadius: 12,
              padding: 24,
              minWidth: 220,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: "bold",
                marginBottom: 16,
              }}
            >
              Ações
            </Text>
            <TouchableOpacity
              style={{ paddingVertical: 12 }}
              onPress={handleDeleteMusic}
            >
              <Text style={{ color: "#ff5555", fontSize: 16 }}>
                Excluir música
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ paddingVertical: 12 }}
              onPress={() => setActionModalVisible(false)}
            >
              <Text style={{ color: "#fff", fontSize: 16 }}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  menuIcon: {
    fontSize: 24,
    color: "#fff",
    paddingHorizontal: 12,
  },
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
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
  link: {
    fontSize: 12,
    color: "#b3b3d1",
    marginTop: 4,
  },
});

export default MusicCard;
