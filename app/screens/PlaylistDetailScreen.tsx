import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import FormModal from "../components/FormModal";
import MusicList from "../components/MusicList";
import type { PlaylistStackParamList } from "../navigation/PlaylistStack";
import { sharedStyles } from "../styles/shared";

export default function PlaylistDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<PlaylistStackParamList, "PlaylistDetail">>();
  const [modalVisible, setModalVisible] = useState(false);
  const [musicLink, setMusicLink] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [loading, setLoading] = useState(false);
  const [musics, setMusics] = useState<any[]>([]);

  const title = route.params.title || "Playlist";

  React.useEffect(() => {
    // Carregar músicas salvas ao iniciar
    AsyncStorage.getItem("playlist_" + route.params.playlistId).then(
      (saved) => {
        if (saved) setMusics(JSON.parse(saved));
      }
    );
  }, [route.params.playlistId]);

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
    await AsyncStorage.setItem(
      "playlist_" + route.params.playlistId,
      JSON.stringify(newMusics)
    );
    setModalVisible(false);
    setMusicLink("");
    setLyrics("");
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={28} color="#fff" />
      </TouchableOpacity>
      <View style={styles.header}>
        <Text style={sharedStyles.title}>{title}</Text>
      </View>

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

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <MaterialIcons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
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
