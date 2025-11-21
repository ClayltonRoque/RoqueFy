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
  return (
    <ScrollView style={{ width: "100%" }}>
      {musics.map((music, idx) => (
        <MusicCard
          key={idx}
          link={music.link}
          onPress={() =>
            navigation.navigate("MusicDetail", {
              title: music.lyrics?.slice(0, 20) || "Música",
              link: music.link,
              author: music.author || "Desconhecido",
            })
          }
        />
      ))}
    </ScrollView>
  );
}
