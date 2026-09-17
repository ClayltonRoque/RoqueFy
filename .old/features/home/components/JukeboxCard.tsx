import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { Music } from "../../types/music";
import { musicToRouteParams } from "../services/musicNavigation";
import { usePlayer } from "./PlayerContext";

interface JukeboxCardProps {
  music: Music;
  onLongPress?: () => void;
}

const JukeboxCard: React.FC<JukeboxCardProps> = React.memo(
  function JukeboxCard({ music, onLongPress }) {
    const router = useRouter();
    const { setCurrentMusic, setIsPlaying } = usePlayer();

    async function handlePlayAndCount(music: any) {
      setCurrentMusic(music);
      setIsPlaying(true);
      try {
        const musicsStr = await AsyncStorage.getItem("musics");
        let musics = musicsStr ? JSON.parse(musicsStr) : [];
        const idx = musics.findIndex((m: any) => m.id === music.id);
        if (idx !== -1) {
          musics[idx].playCount = (musics[idx].playCount || 0) + 1;
          musics[idx].lastPlayed = dayjs().toISOString();
          await AsyncStorage.setItem("musics", JSON.stringify(musics));
          console.log(
            `Music '${musics[idx].title}' playCount:`,
            musics[idx].playCount,
            "| lastPlayed:",
            musics[idx].lastPlayed
          );
        }
      } catch (e) {
        console.log("Erro ao atualizar playCount/lastPlayed:", e);
      }
    }

    return (
      <TouchableOpacity
        style={styles.card}
        onLongPress={onLongPress}
        activeOpacity={0.8}
        onPress={async () => {
          await handlePlayAndCount(music);
          router.push({
            pathname: "/music/[id]",
            params: musicToRouteParams(music),
          });
        }}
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
        <Text
          style={styles.titleOnThumb}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {music.title}
        </Text>
      </TouchableOpacity>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    width: 110,
  },
  thumbnail: {
    width: 105,
    height: 105,
    marginBottom: 8,
  },
  fallback: {
    width: 105,
    height: 105,
    marginBottom: 8,
    backgroundColor: "#444",
    color: "#fff",
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: 8,
    fontSize: 13,
    paddingTop: 45,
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
