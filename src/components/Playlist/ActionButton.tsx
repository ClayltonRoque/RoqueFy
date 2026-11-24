
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, TouchableOpacity, View } from "react-native";

type PlaylistActionButtonProps = {
    onAdd: () => void;
    onDownload: () => void;
    onAddToQueue: () => void;
    onPlay: () => void;
    onShuffle: () => void;
};

export default function PlaylistActionButton({
    onAdd,
    onDownload,
    onAddToQueue,
    onPlay,
    onShuffle,
}: PlaylistActionButtonProps) {
    return (
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: 'center', width: '100%' }}>
            <TouchableOpacity
                style={styles.button}
                onPress={onAdd}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Adicionar música à playlist"
            >
                <MaterialIcons name="add" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={onDownload}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Baixar músicas da playlist"
            >
                <MaterialIcons name="download" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.button, styles.large]}
                onPress={onPlay}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Reproduzir playlist"
            >
                <MaterialIcons name="play-arrow" size={40} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={onAddToQueue}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Adicionar playlist à fila"
            >
                <MaterialIcons name="playlist-add" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.button}
                onPress={onShuffle}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Reproduzir playlist em ordem aleatória"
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
    },
})
