import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export type PlaylistViewMode = "default" | "artist" | "album";

interface PlaylistFiltersProps {
    query: string;
    onQueryChange: (query: string) => void;
    mode: PlaylistViewMode;
    onModeChange: (mode: PlaylistViewMode) => void;
}

const modes: { id: PlaylistViewMode; label: string; icon: "playlist-play" | "person-outline" | "album" }[] = [
    { id: "default", label: "Playlists", icon: "playlist-play" },
    { id: "artist", label: "Artistas", icon: "person-outline" },
    { id: "album", label: "Álbuns", icon: "album" },
];

export default function PlaylistFilters({
    query,
    onQueryChange,
    mode,
    onModeChange,
}: PlaylistFiltersProps) {
    return (
        <View style={styles.container}>
            <View style={styles.searchField}>
                <MaterialIcons name="search" size={22} color="#b3b3d1" />
                <TextInput
                    accessibilityLabel="Buscar playlists"
                    placeholder="Buscar playlists..."
                    placeholderTextColor="#8E8E93"
                    value={query}
                    onChangeText={onQueryChange}
                    style={styles.searchInput}
                    returnKeyType="search"
                    autoCorrect={false}
                />
                {query.length > 0 && (
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Limpar busca"
                        onPress={() => onQueryChange("")}
                        hitSlop={8}
                    >
                        <MaterialIcons name="close" size={20} color="#b3b3d1" />
                    </Pressable>
                )}
            </View>

            <View style={styles.modes}>
                {modes.map((item) => {
                    const isSelected = mode === item.id;

                    return (
                        <Pressable
                            key={item.id}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isSelected }}
                            onPress={() => onModeChange(item.id)}
                            style={[
                                styles.modeButton,
                                isSelected && styles.selectedModeButton,
                            ]}
                        >
                            <MaterialIcons
                                name={item.icon}
                                size={18}
                                color={isSelected ? "#fff" : "#b3b3d1"}
                            />
                            <Text
                                numberOfLines={1}
                                style={[
                                    styles.modeLabel,
                                    isSelected && styles.selectedModeLabel,
                                ]}
                            >
                                {item.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        gap: 12,
        marginBottom: 20,
    },
    searchField: {
        height: 48,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#41415a",
        backgroundColor: "#2d2d44",
        paddingHorizontal: 12,
    },
    searchInput: {
        flex: 1,
        height: "100%",
        color: "#fff",
        fontSize: 15,
        paddingHorizontal: 10,
    },
    modes: {
        flexDirection: "row",
        gap: 8,
    },
    modeButton: {
        flex: 1,
        minHeight: 40,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#41415a",
        backgroundColor: "#2d2d44",
        paddingHorizontal: 6,
    },
    selectedModeButton: {
        borderColor: "#C116C8",
        backgroundColor: "#C116C8",
    },
    modeLabel: {
        color: "#b3b3d1",
        fontSize: 13,
        fontWeight: "600",
    },
    selectedModeLabel: {
        color: "#fff",
    },
});
