import React from "react";
import { Dimensions, StyleSheet, Text, View, ViewStyle } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import Carousel, { Pagination } from "react-native-reanimated-carousel";
import { Music } from "../../types/music";
import JukeboxCard from "./JukeboxCard";

interface JukeboxProps {
  musics: Music[];
  style?: ViewStyle;
}

const PAGE_SIZE = 9;
const { width } = Dimensions.get("window");

const Jukebox: React.FC<JukeboxProps> = ({ musics, style }) => {
  // Divide as músicas em páginas de 9
  const totalPages = Math.ceil(musics.length / PAGE_SIZE);
  const pages = Array.from({ length: totalPages }, (_, i) =>
    musics.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE)
  );
  const progress = useSharedValue(0);

  return (
    <View style={style}>
      <Text style={styles.title}>JukeBox</Text>
      <View style={styles.section}>
        <Carousel
          width={width}
          height={380}
          data={pages}
          style={styles.container}
          loop={false}
          pagingEnabled
          onProgressChange={(_, abs) => {
            progress.value = abs;
          }}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {item.map((music: Music, index: number) => (
                <View style={styles.cardWrapper} key={`${music.id}-${index}`}>
                  <JukeboxCard music={music} />
                </View>
              ))}
            </View>
          )}
        />
        <Pagination.Basic
          progress={progress}
          data={pages}
          dotStyle={styles.dot}
          activeDotStyle={styles.dotActive}
          containerStyle={styles.pagination}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginLeft: 24,
    marginBottom: 20,
  },
  section: {
    width: "100%",
    backgroundColor: "#2a2a40",
    borderRadius: 16,
    marginBottom: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  cardWrapper: {
    width: 110,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
    marginVertical: 2,
  },
  pagination: {
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#888",
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: "#fff",
    width: 10,
    height: 10,
    borderRadius: 7,
  },
});

export default Jukebox;
