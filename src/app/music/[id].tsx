import {
    MUSIC_DETAIL_HEADER_HEIGHT,
} from "@/src/components/Music/musicLayout";
import NowPlaying from "@/src/components/Music/Player/NowPlaying";
import DetailsScreen from "@/src/components/Music/Screen/Details";
import DownloadScreen from "@/src/components/Music/Screen/DownloadButton";
import LyricsScreen from "@/src/components/Music/Screen/Lyrics";
import { musicDetailsFromRouteParams } from "@/src/services/musicNavigation";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import {
    playNext,
    playPrevious,
    requestSeek,
    selectQueueTrack,
    setPlaybackRate,
    togglePlayback,
    toggleRepeat,
    toggleShuffle,
} from "@/src/store/playerSlice";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type MusicTab = "lyrics" | "details";

export default function MusicDetailScreen() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const params = useLocalSearchParams();
    const routeMusic = musicDetailsFromRouteParams(params);
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const playbackPositionMs = useAppSelector((state) => state.player.playbackPositionMs);
    const playbackDurationMs = useAppSelector((state) => state.player.playbackDurationMs);
    const playbackRate = useAppSelector((state) => state.player.playbackRate);
    const shuffleEnabled = useAppSelector((state) => state.player.shuffleEnabled);
    const repeatEnabled = useAppSelector((state) => state.player.repeatEnabled);
    const currentMusic = queue[currentIndex];
    const music = currentMusic ?? routeMusic;
    const isCurrentTrack = Boolean(currentMusic);
    const [activeTab, setActiveTab] = useState<MusicTab>("lyrics");

    function handleNext() {
        if (shuffleEnabled && queue.length > 1) {
            const candidates = queue
                .map((_, index) => index)
                .filter((index) => index !== currentIndex);
            const nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
            if (nextIndex !== undefined) dispatch(selectQueueTrack(nextIndex));
            return;
        }
        dispatch(playNext());
    }

    return (
        <LinearGradient
            colors={["#11111e", "#221a38", "#151522"]}
            locations={[0, 0.52, 1]}
            style={{ flex: 1 }}
        >
            <View
                className="flex-row items-center justify-between px-4"
                style={{ height: MUSIC_DETAIL_HEADER_HEIGHT }}
            >
                <TouchableOpacity
                    accessibilityLabel="Voltar"
                    className="p-2"
                    onPress={() => router.back()}
                >
                    <Feather name="arrow-left" size={22} color="#fff" />
                </TouchableOpacity>
                <Text className="flex-1 text-center text-base font-bold text-white">
                    Detalhes da Música
                </Text>
                <View className="w-10" />
            </View>

            <NowPlaying
                music={music}
                positionMs={isCurrentTrack ? playbackPositionMs : 0}
                durationMs={isCurrentTrack ? playbackDurationMs : 0}
                playbackRate={playbackRate}
                isPlaying={isCurrentTrack && isPlaying}
                shuffleEnabled={shuffleEnabled}
                repeatEnabled={repeatEnabled}
                canGoPrevious={isCurrentTrack && currentIndex > 0}
                canGoNext={isCurrentTrack && (
                    shuffleEnabled
                        ? queue.length > 1
                        : currentIndex < queue.length - 1 || repeatEnabled
                )}
                controlsEnabled={isCurrentTrack}
                onSeek={(positionMs) => {
                    if (isCurrentTrack) dispatch(requestSeek(positionMs));
                }}
                onPlaybackRateChange={(rate) => dispatch(setPlaybackRate(rate))}
                onTogglePlayback={() => {
                    if (isCurrentTrack) dispatch(togglePlayback());
                }}
                onToggleShuffle={() => dispatch(toggleShuffle())}
                onToggleRepeat={() => dispatch(toggleRepeat())}
                onPrevious={() => dispatch(playPrevious())}
                onNext={handleNext}
            />

            <View className="flex-1 rounded-t-3xl bg-[#1c1c2d]/90 pt-1">
                <View className="flex-1">
                    {activeTab === "lyrics" ? (
                        <LyricsScreen
                            musicId={music.id}
                            title={music.title}
                            author={music.author}
                        />
                    ) : (
                        <DetailsScreen
                            author={music.author}
                            commentCount={music.commentCount}
                            likeCount={music.likeCount}
                            link={music.link}
                            thumbnail={music.thumbnail}
                            title={music.title}
                            viewCount={music.viewCount}
                        />
                    )}
                </View>

                <View className="mx-5 mb-3 flex-row items-center rounded-2xl border border-white/5 bg-[#24243a] px-2 py-1">
                    <MusicTabButton
                        label="Letra"
                        icon="music"
                        active={activeTab === "lyrics"}
                        onPress={() => setActiveTab("lyrics")}
                    />
                    <MusicTabButton
                        label="Detalhes"
                        icon="info"
                        active={activeTab === "details"}
                        onPress={() => setActiveTab("details")}
                    />
                    <DownloadScreen link={music.link} />
                </View>
            </View>
        </LinearGradient>
    );
}

function MusicTabButton({
    label,
    icon,
    active,
    onPress,
}: {
    label: string;
    icon: "music" | "info";
    active: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className={`flex-1 items-center justify-center gap-1 rounded-xl py-2 ${active ? "bg-primary/20" : ""}`}
            onPress={onPress}
        >
            <Feather name={icon} size={19} color={active ? "#d84bdd" : "#b8b8c7"} />
            <Text className={`text-xs ${active ? "font-semibold text-white" : "text-white/65"}`}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}
