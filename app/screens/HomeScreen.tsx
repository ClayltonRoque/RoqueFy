import Feather from "@expo/vector-icons/Feather";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          width: "100%",
          height: "15%",
          backgroundColor: "#1c1c1eff",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <Text style={styles.title}>Minhas músicas</Text>
      </View>
      <View style={styles.container}>
        <TouchableOpacity
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          onPress={() => alert("Adicione sua primeira música!")}
        >
          <Feather name="music" size={56} color="white" />
          <View style={{ marginTop: 24 }}></View>
          <Text style={{ color: "#fff", fontSize: 20 }}>
            Adicione sua primeira música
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
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 24,
    width: "100%",
  },
  input: {
    flex: 1,
    padding: 12,
    color: "#22223b",
  },
});
