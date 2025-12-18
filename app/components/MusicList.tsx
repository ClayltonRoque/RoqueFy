import React from "react";
import { ScrollView } from "react-native";
import MusicCard from "./MusicCard";

export default function MusicList({
  musics,
  navigation,
  lyrics,
}: {
  musics: any[];
  lyrics: string;
  navigation: any;
}) {
  return (
    <ScrollView style={{ width: "100%" }}>
      {musics.map((music, idx) => (
        <MusicCard
          key={idx}
          link={music.link}
          author={music.author}
          onPress={() =>
            navigation.navigate("MusicDetail", {
              title: music.title || "Música",
              link: music.link,
              author: music.author || "Desconhecido",
              lyrics: music.lyrics || "",
              thumbnail: music.thumbnail,
              likeCount: music.likeCount,
              viewCount: music.viewCount,
              commentCount: music.commentCount,
            })
          }
        />
      ))}
    </ScrollView>
  );
}
