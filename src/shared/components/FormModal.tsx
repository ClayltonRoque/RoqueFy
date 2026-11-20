import React from "react";
import {
  Modal,
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

interface FormModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  inputProps?: TextInputProps;
  children?: React.ReactNode;
  onSave: () => void | Promise<void>;
  onCancel?: () => void;
  saveLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  disableSave?: boolean;
}

export default function FormModal({
  visible,
  onClose,
  title,
  inputProps,
  children,
  onSave,
  onCancel,
  saveLabel = "Salvar",
  cancelLabel = "Cancelar",
  loading = false,
  disableSave = false,
}: FormModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={onClose}
      >
        <Pressable
          className="w-[90%] items-center rounded-xl bg-[#22223b] p-6"
          onPress={(event) => event.stopPropagation()}
        >
          {title ? (
            <Text className="mb-4 text-xl font-bold text-white">{title}</Text>
          ) : null}
          {inputProps ? (
            <TextInput
              {...inputProps}
              className="w-full rounded-lg bg-[#2a2a40] p-3 text-base text-white"
              style={inputProps.style}
            />
          ) : null}
          {children}
          <View className="mt-4 w-full flex-row justify-center">
            <TouchableOpacity
              onPress={onCancel ?? onClose}
              className="mx-1 rounded-lg bg-[#888] px-5 py-2.5"
              disabled={loading}
            >
              <Text className="text-white">{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void onSave()}
              className="mx-1 rounded-lg bg-[#4f8cff] px-5 py-2.5"
              disabled={loading || disableSave}
            >
              <Text className="text-white">
                {loading ? "Salvando..." : saveLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
