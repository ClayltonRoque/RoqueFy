import Feather from "@expo/vector-icons/Feather";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FormModal from "../components/FormModal";
import MusicList from "../components/MusicList";
import { sharedStyles } from "../styles/shared";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/HomeStack";

export default function HomeScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [musics, setMusics] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  React.useEffect(() => {
    // Carregar músicas salvas ao iniciar
    AsyncStorage.getItem("musics").then((saved) => {
      if (saved) setMusics(JSON.parse(saved));
    });
  }, []);

  async function handleSave() {
    setLoading(true);
    const newMusics = [
      ...musics,
      {
        link: musicLink,
        lyrics,
      },
    ];
    setMusics(newMusics);
    await AsyncStorage.setItem("musics", JSON.stringify(newMusics));
    setModalVisible(false);
    setMusicLink("");
    setLyrics("");
    setLoading(false);
  }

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
        <Text style={sharedStyles.title}>Minhas músicas</Text>
      </View>
      <View style={styles.container}>
        {musics.length === 0 ? (
          <TouchableOpacity
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
            onPress={() => setModalVisible(true)}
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
        ) : (
          <MusicList musics={musics} navigation={navigation} />
        )}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={28} color="#fff" />
        </TouchableOpacity>
        <FormModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          title="Adicionar Música"
          inputProps={{
            placeholder: "Link da música",
            placeholderTextColor: "#888",
            value: musicLink,
            onChangeText: setMusicLink,
            autoCapitalize: "none",
            autoCorrect: false,
          }}
          onSave={handleSave}
          loading={loading}
          disableSave={!musicLink}
        ></FormModal>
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
  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    backgroundColor: "#1c1c1e",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});
