import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function MusicsScreen() {
  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <View
        style={{
          width: "100%",
          height: "15%",
          backgroundColor: "#1c1c1eff",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <Text style={styles.title}>Playlists</Text>
      </View>
      <View style={styles.container}>
        <TouchableOpacity
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          onPress={() => alert("Adicione sua primeira música!")}
        >
          <MaterialIcons name="playlist-add" size={56} color="white" />
          <View style={{ marginTop: 24 }}></View>
          <Text style={{ color: "#fff", fontSize: 20 }}>
            Adicione sua primeira playlist
          </Text>
          <Text style={{ color: "#fff", opacity: 0.4 }}>
            Clique aqui para começar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#22223b",
    paddingVertical: "15%",
    paddingHorizontal: "5%",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
});
