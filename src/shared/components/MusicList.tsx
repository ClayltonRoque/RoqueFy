import { musicToRouteParams } from "@/src/services/musicNavigation";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
import { useAppDispatch } from "@/src/store/hooks";
import { playQueue } from "@/src/store/playerSlice";
import { removePlaylistMusic } from "@/src/store/playlistSlice";
import type { Music } from "@/src/types/main";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
import { Alert, ScrollView } from "react-native";
import MusicCard from "./MusicCard";
// import { usePlayer } from "./PlayerContext";

export default function MusicList({
  musics,
  playlistId,
}: {
  musics: Music[];
  playlistId?: string;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  // const { setCurrentMusic, setIsPlaying } = usePlayer();

  async function handleDelete(music: Music) {
    try {
      await dispatch(removePlaylistMusic({ musicId: music.id, playlistId })).unwrap();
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
      {musics.map((music, idx) => (
        <MusicCard
          key={music.id || idx}
          title={music.title}
          link={music.link}
          author={music.author}
          thumbnail={getMusicThumbnail(music, "medium")}
          onPress={async () => {
            dispatch(playQueue({ tracks: musics, startIndex: idx }));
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
