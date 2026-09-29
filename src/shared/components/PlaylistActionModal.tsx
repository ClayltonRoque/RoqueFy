import React from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface PlaylistActionModalProps {
    visible: boolean;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
}

export default function PlaylistActionModal({
    visible,
    onClose,
    onEdit,
    onDelete,
}: PlaylistActionModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.content}>
                    <TouchableOpacity onPress={onEdit}>
                        <Text style={styles.editText}>Editar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onDelete}>
                        <Text style={styles.deleteText}>Deletar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onClose}>
                        <Text style={styles.cancelText}>Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    content: {
        backgroundColor: "#1c1c1c",
        borderRadius: 12,
        padding: 16,
        width: "80%",
        borderWidth: 1,
        borderColor: "#3c3c3c",
    },
    deleteText: {
        color: "#ff3b30",
        fontSize: 16,
        fontWeight: "bold",
        paddingVertical: 12,
        textAlign: "center",
    },
    editText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
        paddingVertical: 12,
        textAlign: "center",
    },
    cancelText: {
        color: "#fff",
        fontSize: 16,
        paddingVertical: 12,
        fontWeight: "bold",
        textAlign: "center",
    },
});