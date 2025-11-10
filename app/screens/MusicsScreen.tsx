import React from "react";
import { Text, View } from "react-native";

export default function MusicsScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#22223b",
        paddingVertical: "15%",
        paddingHorizontal: "5%",
      }}
    >
      <Text style={{ color: "#fff" }}>Playlists</Text>
    </View>
  );
}
