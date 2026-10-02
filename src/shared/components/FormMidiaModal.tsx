import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import {
  createPlaylist,
  createPlaylistMusic,
  renamePlaylist,
} from "@/src/store/playlistSlice";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type FormModalProps = {
  visible: boolean;
  onClose: () => void;
} & (
    | {
      mode: "music";
      playlistId: string;
      playlistTitle: string;
    }
    | { mode: "playlist" }
    | {
      mode: "edit-playlist";
      playlistId: string;
      initialTitle: string;
    }
  );

export default function FormMidiaModal(props: FormModalProps) {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.playlists.mutating);
  const [value, setValue] = useState("");
  const isPlaylist = props.mode !== "music";
  const isEditingPlaylist = props.mode === "edit-playlist";
  const disableSave = loading || !value.trim();

  const initialTitle =
    props.mode === "edit-playlist" ? props.initialTitle : "";


  useEffect(() => {
    if (!props.visible) {
      setValue("");
    } else if (props.mode === "edit-playlist") {
      setValue(initialTitle);
    }
  }, [props.visible, props.mode, initialTitle]);

  function close() {
    props.onClose();
  }

  async function save() {
    try {
      if (props.mode === "music") {
        await dispatch(createPlaylistMusic({
          playlistId: props.playlistId,
          playlistTitle: props.playlistTitle,
          link: value.trim(),
        })).unwrap();
      } else if (props.mode === "playlist") {
        await dispatch(createPlaylist(value.trim())).unwrap();
      } else {
        await dispatch(renamePlaylist({
          playlistId: props.playlistId,
          title: value.trim(),
        })).unwrap();
      }
      props.onClose();
    } catch (error) {
      Alert.alert(
        "Erro",
        error instanceof Error ? error.message : "Não foi possível adicionar."
      );
    }
  }

  return (
    <Modal
      visible={props.visible}
      animationType="slide"
      transparent
      onRequestClose={close}
    >
      <View className="flex-1 items-center justify-center bg-black/50">
        <View className="w-[90%] items-center rounded-xl bg-[#22223b] p-6">
          <Text className="mb-4 text-xl font-bold text-white">
            {isEditingPlaylist
              ? "Editar Playlist"
              : isPlaylist
                ? "Adicionar Playlist"
                : "Adicionar Música"}
          </Text>
          <TextInput
            className="mb-3 w-full rounded-lg bg-[#2a2a40] p-3 text-base text-white"
            placeholder={isEditingPlaylist
              ? "Título da playlist"
              : isPlaylist
                ? "Link da playlist"
                : "Link da música"}
            placeholderTextColor="#888"
            value={value}
            onChangeText={setValue}
            autoCapitalize="none"
            autoCorrect={!isEditingPlaylist}
          />
          <View className="mt-4 w-full flex-row justify-center">
            <TouchableOpacity
              onPress={close}
              className="mr-2 rounded-lg bg-[#888] px-5 py-2.5"
              disabled={loading}
            >
              <Text className="text-white">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={save}
              className="rounded-lg bg-[#4f8cff] px-5 py-2.5"
              disabled={disableSave}
            >
              <Text className="text-white">
                {loading ? "Salvando..." : isEditingPlaylist ? "Salvar" : "Adicionar"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
