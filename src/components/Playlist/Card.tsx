import { Playlist } from "@/src/types/main";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface PlaylistCardProps {
  playlist: Playlist;
  thumbs: string[];
  onPress: () => void;
  onLongPress?: () => void;
}

function getValidThumbnails(thumbs: string[]) {
  return thumbs.filter(Boolean).slice(0, 4);
}

const PlaylistCard: React.FC<PlaylistCardProps> = ({
  playlist,
  thumbs,
  onPress,
  onLongPress,
}) => {
  const validThumbnails = getValidThumbnails(thumbs);

  return (
    <TouchableOpacity
      style={styles.cardRow}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <View style={styles.thumbGridWrapperRow}>
        <View style={styles.thumbGrid}>
          {validThumbnails.length > 0 ? (
            validThumbnails.map((thumb, index) => (
              <View key={index} style={styles.thumbGridCell}>
                <View style={styles.thumbnailPlaceholder}>
                  <Image
                    source={{ uri: thumb }}
                    style={{ width: 40, height: 40, borderRadius: 3 }}
                  />
                </View>
              </View>
            ))
          ) : (
            <View style={styles.thumbGridCell} />
          )}
        </View>
      </View>
      <View style={styles.cardInfoCol}>
        <Text style={styles.cardTitle}>{playlist.title}</Text>
        <Text style={styles.cardSubtitle}>
          {playlist.totalItems === 0
            ? "nenhum item encontrado"
            : `${playlist.totalItems} ${playlist.totalItems > 1 ? "items" : "item"}`}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardRow: {
    flexDirection: "row",
    backgroundColor: "#2d2d44",
    borderRadius: 9,
    padding: 9,
    marginBottom: 12,
    justifyContent: "flex-start",
    alignItems: "center",
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
    minHeight: 55,
  },
  cardInfoCol: {
    flex: 1,
    marginLeft: 9,
    justifyContent: "flex-start",
  },
  thumbGridWrapperRow: {
    width: 80,
    height: 80,
    borderRadius: 12,
    padding: 4,
    backgroundColor: "#22223b",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  thumbGrid: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbGridCell: {
    width: "50%",
    height: "50%",
    padding: 1,
    backgroundColor: "#444",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  thumbnailPlaceholder: {
    borderRadius: 8,
    backgroundColor: "#666",
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  cardSubtitle: {
    color: "#b3b3d1",
    fontSize: 14,
    textAlign: "center",
  },
});

export default PlaylistCard;
