import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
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
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.content} onPress={(event) => event.stopPropagation()}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {inputProps ? (
            <TextInput
              {...inputProps}
              style={[styles.input, inputProps.style]}
            />
          ) : null}
          {children}
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onCancel ?? onClose}
              style={[styles.button, styles.cancelButton]}
              disabled={loading}
            >
              <Text style={styles.buttonText}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => void onSave()}
              style={[styles.button, styles.saveButton]}
              disabled={loading || disableSave}
            >
              <Text style={styles.buttonText}>
                {loading ? "Salvando..." : saveLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  content: {
    width: "90%",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#22223b",
    padding: 24,
  },
  title: {
    marginBottom: 16,
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    borderRadius: 8,
    backgroundColor: "#2a2a40",
    padding: 12,
    color: "#fff",
    fontSize: 16,
  },
  actions: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  button: {
    marginHorizontal: 4,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  cancelButton: {
    backgroundColor: "#888",
  },
  saveButton: {
    backgroundColor: "#4f8cff",
  },
  buttonText: {
    color: "#fff",
  },
});
