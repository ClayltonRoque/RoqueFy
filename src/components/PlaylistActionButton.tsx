
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";

export default function PlaylistActionButton() {
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={{ flexDirection: "row", gap: 15, alignItems: 'center' }}>
            <TouchableOpacity
                style={styles.button}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="add" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="download" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.button, styles.large]}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="play-arrow" size={40} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="edit" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <MaterialIcons name="shuffle" size={28} color="#fff" />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    button: {
        width: 56,
        height: 56,
        borderRadius: 9999,
        backgroundColor: "#9969dbff",
        justifyContent: "center",
        alignItems: "center",
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    large: {
        width: 72,
        height: 72
    }
})
