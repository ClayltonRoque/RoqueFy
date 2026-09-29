import { musicToRouteParams } from "@/src/services/musicNavigation";
import { deleteMusic } from "@/src/services/musicService";
import type { Music } from "@/src/types/main";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, ScrollView } from "react-native";
import MusicCard from "./MusicCard";
// import { usePlayer } from "./PlayerContext";

export default function MusicList({
  musics,
  playlistId,
  onMusicDeleted,
}: {
  musics: Music[];
  playlistId?: string;
  onMusicDeleted?: (musicId: string) => void;
}) {
  const [musicList, setMusicList] = React.useState(musics);
  const router = useRouter();

  React.useEffect(() => {
    setMusicList(musics);
  }, [musics]);

  // const { setCurrentMusic, setIsPlaying } = usePlayer();

  async function handleDelete(music: Music) {
    try {
      await deleteMusic(music.id, playlistId);
      setMusicList((previous) => previous.filter((item) => item.id !== music.id));
      onMusicDeleted?.(music.id);
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Não foi possível excluir a música."
      );
    }
  }

  async function handlePlayAndCount(music: any) {
    // setCurrentMusic(music);
    // setIsPlaying(true);
    try {
      const musicsStr = await AsyncStorage.getItem("musics");
      let musics = musicsStr ? JSON.parse(musicsStr) : [];
      const idx = musics.findIndex((m: any) => m.id === music.id);
      if (idx !== -1) {
        musics[idx].playCount = (musics[idx].playCount || 0) + 1;
        musics[idx].lastPlayed = dayjs().toISOString();
        await AsyncStorage.setItem("musics", JSON.stringify(musics));
      }
    } catch (e) {
      console.log("Erro ao atualizar playCount/lastPlayed:", e);
    }
  }

  return (
    <ScrollView style={{ width: "100%" }}>
      {musicList.map((music, idx) => (
        <MusicCard
          key={music.id || idx}
          title={music.title}
          link={music.link}
          author={music.author}
          thumbnail={music.thumbnail}
          onPress={async () => {
            await handlePlayAndCount(music);
            router.push({
              pathname: "/music/[id]",
              params: musicToRouteParams(music),
            });
          }}
          onDelete={() => handleDelete(music)}
        />
      ))}
    </ScrollView>
  );
}
