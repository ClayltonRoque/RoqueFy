import React, { useRef, useState } from "react";
import {
  Animated,
  FlatList,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Music } from "../types/music";
import JukeboxCard from "./JukeboxCard";

interface JukeboxProps {
  musics: Music[];
}

const PAGE_SIZE = 9;

const Jukebox: React.FC<JukeboxProps> = ({ musics }) => {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(musics.length / PAGE_SIZE);
  const pan = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    setPage(0); // sempre volta para a primeira página ao atualizar
  }, [musics]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Só ativa se o movimento for horizontal e significativo
        return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 30;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50 && page < totalPages - 1) {
          setPage(page + 1);
        } else if (gestureState.dx > 50 && page > 0) {
          setPage(page - 1);
        }
        Animated.spring(pan, {
          toValue: 0,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan }], {
        useNativeDriver: false,
      }),
    })
  ).current;

  const startIdx = page * PAGE_SIZE;
  const endIdx = startIdx + PAGE_SIZE;
  const pageData = musics.slice(startIdx, endIdx);

  const renderItem = ({ item }: { item: Music }) => (
    <View style={styles.cardWrapper}>
      <JukeboxCard music={item} />
    </View>
  );

  return (
    <View style={styles.section}>
      <Animated.View style={styles.container} {...panResponder.panHandlers}>
        <FlatList
          data={pageData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={3}
          scrollEnabled={false}
        />
      </Animated.View>
      <View style={styles.pagination}>
        <TouchableOpacity
          onPress={() => setPage((prev) => Math.max(prev - 1, 0))}
          disabled={page === 0}
          style={{ marginHorizontal: 8, opacity: page === 0 ? 0.3 : 1 }}
        >
          <Text style={{ fontSize: 22, color: "#fff" }}>{"‹"}</Text>
        </TouchableOpacity>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {Array.from({ length: totalPages }).map((_, idx) => (
            <Text
              key={idx}
              style={[styles.dot, idx === page ? styles.dotActive : null]}
              onPress={() => setPage(idx)}
            >
              ●
            </Text>
          ))}
        </View>
        <TouchableOpacity
          onPress={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
          disabled={page === totalPages - 1}
          style={{
            marginHorizontal: 8,
            opacity: page === totalPages - 1 ? 0.3 : 1,
          }}
        >
          <Text style={{ fontSize: 22, color: "#fff" }}>{"›"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    width: "100%",
    backgroundColor: "#2a2a40",
    borderRadius: 16,
    marginBottom: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  cardWrapper: {
    flexBasis: "32%",
    maxWidth: "32%",
    alignItems: "center",
    justifyContent: "center",
  },
  pagination: {
    marginTop: 8,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    fontSize: 14,
    color: "#888",
    marginHorizontal: 4,
    padding: 2,
  },
  dotActive: {
    color: "#fff",
    fontSize: 18,
  },
});

export default Jukebox;
