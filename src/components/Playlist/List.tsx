import { Playlist } from "@/src/types/main";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import React from "react";
import {
    FlatList,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import PlaylistCard from "../Playlist/Card";

interface PlaylistListProps {
    playlists: Playlist[];
    thumbnails: string[][];
    onMenuPress: (playlistId: string) => void;
}

export default function PlaylistList({
    playlists,
    thumbnails,
    onMenuPress,
}: PlaylistListProps) {
    return (
        <FlatList
            data={playlists}
            keyExtractor={(playlist) => playlist.id}
            renderItem={({ item: playlist, index }) => (
                <View style={styles.item}>
                    <PlaylistCard
                        playlist={playlist}
                        thumbs={thumbnails[index] || []}
                        onPress={() => router.push({
                            pathname: "/playlist/[id]",
                            params: {
                                id: playlist.id,
                                title: playlist.title,
                                thumbnails: JSON.stringify(thumbnails[index])
                            },
                        })}
                    />
                    <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => onMenuPress(playlist.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Ações da playlist ${playlist.title}`}
                    >
                        <MaterialIcons name="more-vert" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            )}
            style={styles.list}
            contentContainerStyle={styles.content}
        />
    );
}

const styles = StyleSheet.create({
    list: {
        width: "100%",
    },
    content: {
        paddingBottom: 120,
    },
    item: {
        position: "relative",
    },
    menuButton: {
        position: "absolute",
        top: 8,
        right: 8,
        zIndex: 2,
        elevation: 4,
        width: 40,
        height: 40,
        alignItems: "center",
        justifyContent: "center",
    },
});