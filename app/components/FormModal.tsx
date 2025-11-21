import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { sharedStyles } from "../styles/shared";
import CustomModal from "./CustomModal";

interface FormModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  inputProps: React.ComponentProps<typeof TextInput>;
  children?: React.ReactNode;
  onSave: () => void;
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
    <CustomModal visible={visible} onClose={onClose} title={title}>
      <TextInput
        {...inputProps}
        style={[sharedStyles.input, inputProps.style]}
      />
      <TextInput
        style={sharedStyles.textArea}
        placeholder="Letra da música"
        placeholderTextColor="#888"
        multiline
        numberOfLines={6}
        textAlignVertical="top"
      />
      {children}
      <View
        style={{
          flexDirection: "row",
          width: "100%",
          justifyContent: "flex-end",
          marginTop: 16,
        }}
      >
        <TouchableOpacity
          onPress={onCancel || onClose}
          style={sharedStyles.cancelButton}
          disabled={loading}
        >
          <Text style={{ color: "#fff" }}>{cancelLabel}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onSave}
          style={sharedStyles.saveButton}
          disabled={loading || disableSave}
        >
          <Text style={{ color: "#fff" }}>
            {loading ? "Salvando..." : saveLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </CustomModal>
  );
}
