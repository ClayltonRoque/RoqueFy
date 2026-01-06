import React from "react";
import { ScrollView } from "react-native";
import MusicCard from "./MusicCard";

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

  function handleDelete(link?: string) {
    setMusicList((prev) => prev.filter((m) => m.link !== link));
  }

  return (
    <ScrollView style={{ width: "100%" }}>
      {musicList.map((music, idx) => (
        <MusicCard
          key={idx}
          link={music.link}
          author={music.author}
          onPress={() =>
            navigation.navigate("MusicDetail", {
              title: music.title,
              link: music.link,
              author: music.author,
              lyrics: music.lyrics,
              thumbnail: music.thumbnail,
              likeCount: music.likeCount,
              viewCount: music.viewCount,
              commentCount: music.commentCount,
            })
          }
          onDelete={handleDelete}
        />
      ))}
    </ScrollView>
  );
}
