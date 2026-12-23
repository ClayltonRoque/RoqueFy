import { Playlist } from "@/src/types/main";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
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
    onMenuPress: (playlistId: string) => void;
}

export default function PlaylistList({
    playlists,
    onMenuPress,
}: PlaylistListProps) {
    return (
        <FlatList
            data={playlists}
            keyExtractor={(playlist) => playlist.id}
            renderItem={({ item: playlist }) => (
                <View style={styles.item}>
                    <PlaylistCard
                        playlist={playlist}
                        thumbs={playlist.items
                            .slice(0, 4)
                            .map((music) => getMusicThumbnail(music, "small"))
                            .filter(Boolean)}
                        onPress={() => router.push({
                            pathname: "/playlist/[id]",
                            params: {
                                id: playlist.id,
                                title: playlist.title,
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
        flex: 1,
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