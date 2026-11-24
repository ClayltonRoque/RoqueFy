import type { Music } from "@/src/types/main";
import { getYouTubeId } from "@/src/services/youtubeApi";
import { getMusicThumbnail } from "@/src/utils/musicThumbnail";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import PlaybackProgress from "./PlaybackProgress";

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

type NowPlayingProps = {
    music: Pick<
        Music,
        "id" | "title" | "author" | "thumbnail" | "thumbnailLarge" | "link"
    >;
    positionMs: number;
    durationMs: number;
    playbackRate: number;
    isPlaying: boolean;
    shuffleEnabled: boolean;
    repeatEnabled: boolean;
    canGoPrevious: boolean;
    canGoNext: boolean;
    controlsEnabled: boolean;
    onSeek: (positionMs: number) => void;
    onPlaybackRateChange: (rate: number) => void;
    onTogglePlayback: () => void;
    onToggleShuffle: () => void;
    onToggleRepeat: () => void;
    onPrevious: () => void;
    onNext: () => void;
};

export default function NowPlaying({
    music,
    positionMs,
    durationMs,
    playbackRate,
    isPlaying,
    shuffleEnabled,
    repeatEnabled,
    canGoPrevious,
    canGoNext,
    controlsEnabled,
    onSeek,
    onPlaybackRateChange,
    onTogglePlayback,
    onToggleShuffle,
    onToggleRepeat,
    onPrevious,
    onNext,
}: NowPlayingProps) {
    const [liked, setLiked] = useState(false);
    const videoId = getYouTubeId(music.link) ?? music.id;
    const largeThumbnail = getMusicThumbnail(music, "large");
    const thumbnailCandidates = [
        largeThumbnail,
        `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    ].filter((uri, index, sources) => uri && sources.indexOf(uri) === index);
    const [thumbnailIndex, setThumbnailIndex] = useState(0);

    useEffect(() => {
        setLiked(false);
    }, [music.id]);

    useEffect(() => {
        setThumbnailIndex(0);
    }, [music.id, music.link, music.thumbnail, music.thumbnailLarge]);

    function cyclePlaybackRate() {
        const currentRateIndex = PLAYBACK_RATES.indexOf(playbackRate);
        onPlaybackRateChange(
            PLAYBACK_RATES[(currentRateIndex + 1) % PLAYBACK_RATES.length],
        );
    }
    const formattedRate = Number.isInteger(playbackRate)
        ? `${playbackRate}.0`
        : String(playbackRate);

    return (
        <View className="px-6 pb-3 pt-2">
            <View className="flex-row items-center">
                {thumbnailIndex >= thumbnailCandidates.length ? (
                    <View
                        style={styles.thumbnailFallback}
                        accessibilityLabel={`Capa de ${music.title} indisponível`}
                    >
                        <Feather name="music" size={34} color="#b8b8c7" />
                    </View>
                ) : (
                    <Image
                        key={thumbnailCandidates[thumbnailIndex]}
                        source={{ uri: thumbnailCandidates[thumbnailIndex] }}
                        contentFit="cover"
                        style={styles.thumbnail}
                        cachePolicy="memory-disk"
                        accessibilityLabel={`Capa de ${music.title}`}
                        onError={() => setThumbnailIndex((index) => index + 1)}
                    />
                )}
                <View className="ml-4 flex-1">
                    <View className="mb-3 self-end">
                        <TouchableOpacity
                            accessibilityLabel={`Velocidade ${playbackRate}x`}
                            className="rounded-full border border-primary/70 px-3 py-1.5"
                            onPress={cyclePlaybackRate}
                            disabled={!controlsEnabled}
                        >
                            <View className="flex-row items-center gap-1">
                                <Text className="text-xs font-semibold text-white">
                                    {formattedRate}x
                                </Text>
                                <Feather name="chevron-down" size={13} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View className="flex-row items-center">
                        <View className="flex-1">
                            <Text
                                className="text-lg font-bold text-white"
                                numberOfLines={2}
                            >
                                {music.title}
                            </Text>
                            <Text className="mt-1 text-sm text-white/65" numberOfLines={1}>
                                {music.author}
                            </Text>
                        </View>
                        <TouchableOpacity
                            accessibilityLabel={liked ? "Descurtir música" : "Curtir música"}
                            className="ml-2 p-2"
                            onPress={() => setLiked((value) => !value)}
                        >
                            <Feather
                                name="heart"
                                size={22}
                                color={liked ? "#d84bdd" : "#b8b8c7"}
                                fill={liked ? "#d84bdd" : "transparent"}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <PlaybackProgress
                positionMs={positionMs}
                durationMs={durationMs}
                onSeek={onSeek}
            />

            <View className="mt-4 flex-row items-center justify-between px-1">
                <TouchableOpacity
                    accessibilityLabel="Alternar modo aleatório"
                    accessibilityState={{ selected: shuffleEnabled }}
                    className="p-2"
                    disabled={!controlsEnabled}
                    onPress={onToggleShuffle}
                >
                    <Feather
                        name="shuffle"
                        size={20}
                        color={shuffleEnabled ? "#d84bdd" : "#fff"}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityLabel="Faixa anterior"
                    className="p-2"
                    disabled={!controlsEnabled || !canGoPrevious}
                    onPress={onPrevious}
                >
                    <Feather
                        name="skip-back"
                        size={23}
                        color={canGoPrevious ? "#fff" : "#777"}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityLabel={isPlaying ? "Pausar" : "Reproduzir"}
                    className="h-14 w-14 items-center justify-center rounded-full bg-primary"
                    onPress={onTogglePlayback}
                    disabled={!controlsEnabled}
                >
                    <Feather
                        name={isPlaying ? "pause" : "play"}
                        size={25}
                        color="#fff"
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityLabel="Próxima faixa"
                    className="p-2"
                    disabled={!controlsEnabled || !canGoNext}
                    onPress={onNext}
                >
                    <Feather
                        name="skip-forward"
                        size={23}
                        color={canGoNext ? "#fff" : "#777"}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityLabel="Alternar repetição"
                    accessibilityState={{ selected: repeatEnabled }}
                    className="p-2"
                    onPress={onToggleRepeat}
                    disabled={!controlsEnabled}
                >
                    <Feather
                        name="repeat"
                        size={20}
                        color={repeatEnabled ? "#d84bdd" : "#fff"}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    thumbnail: {
        width: 128,
        height: 128,
        borderRadius: 16,
        backgroundColor: "#2a2a40",
    },
    thumbnailFallback: {
        width: 128,
        height: 128,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 16,
        backgroundColor: "#2a2a40",
    },
});
