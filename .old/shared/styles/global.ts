import { StyleSheet } from "react-native";

export const sharedStyles = StyleSheet.create({
  emptyText: {
    color: "#aaa",
    textAlign: "center",
    marginTop: 24,
  },
  input: {
    width: "100%",
    backgroundColor: "#2a2a40",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    marginBottom: 12,
    fontSize: 16,
  },
  textArea: {
    width: "100%",
    minHeight: 100,
    backgroundColor: "#2a2a40",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    marginBottom: 12,
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: "#888",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: "#4f8cff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 16,
  },
});
