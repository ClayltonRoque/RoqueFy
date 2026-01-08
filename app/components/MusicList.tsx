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

  function handlePlay(music: any) {
    setCurrentMusic(music);
    setIsPlaying(true);
  }

  return (
    <ScrollView style={{ width: "100%" }}>
      {musicList.map((music, idx) => (
        <MusicCard
          key={idx}
          link={music.link}
          author={music.author}
          onPress={() => {
            handlePlay(music);
            navigation.navigate("MusicDetail", {
              title: music.title,
              link: music.link,
              author: music.author,
              lyrics: music.lyrics,
              thumbnail: music.thumbnail,
              likeCount: music.likeCount,
              viewCount: music.viewCount,
              commentCount: music.commentCount,
            });
          }}
          onDelete={handleDelete}
        />
      ))}
    </ScrollView>
  );
}
