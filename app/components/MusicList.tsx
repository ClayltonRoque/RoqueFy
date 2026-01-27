import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import React from "react";
import { ScrollView } from "react-native";
import MusicCard from "./MusicCard";
import { usePlayer } from "./PlayerContext";

export default function MusicList({
  musics,
  navigation,
}: {
  musics: any[];
  navigation: any;
}) {
  const [musicList, setMusicList] = React.useState(musics);

  React.useEffect(() => {
    setMusicList(musics);
  }, [musics]);

  const { setCurrentMusic, setIsPlaying } = usePlayer();

  function handleDelete(link?: string) {
    setMusicList((prev) => prev.filter((m) => m.link !== link));
  }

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
    <ScrollView style={{ width: "100%" }}>
      {musicList.map((music, idx) => (
        <MusicCard
          key={idx}
          link={music.link}
          author={music.author}
          onPress={async () => {
            await handlePlayAndCount(music);
            navigation.navigate("MusicDetail", {
              ...music,
            });
          }}
          onDelete={handleDelete}
        />
      ))}
    </ScrollView>
  );
}
