import { musicToRouteParams } from "@/src/services/musicNavigation";
import { getYouTubeId } from "@/src/services/youtubeApi";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import {
    playNext,
    playPrevious,
    selectQueueTrack,
    setPlaybackPosition,
    setPlaying,
    stopPlayback,
    togglePlayback,
} from "@/src/store/playerSlice";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { PLAYER_STATES, type YoutubeIframeRef } from "react-native-youtube-iframe";
import YoutubePlayerView from "./YoutubePlayer";

export default function GlobalMusicPlayer() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const [queueVisible, setQueueVisible] = useState(false);
    const [playerError, setPlayerError] = useState(false);
    const playerRef = useRef<YoutubeIframeRef | null>(null);
    const currentMusic = queue[currentIndex];
    const videoId = currentMusic ? getYouTubeId(currentMusic.link) : null;

    useEffect(() => {
        setPlayerError(false);
    }, [currentMusic?.id]);

    useEffect(() => {
        if (!isPlaying || !videoId) return;

        let isActive = true;
        const updatePlaybackPosition = async () => {
            try {
                const currentTime = await playerRef.current?.getCurrentTime();
                if (isActive && Number.isFinite(currentTime)) {
                    dispatch(setPlaybackPosition(Math.round((currentTime ?? 0) * 1000)));
                }
            } catch {
                // The iframe may not be ready yet; the next poll will retry.
            }
        };

        void updatePlaybackPosition();
        const intervalId = setInterval(() => void updatePlaybackPosition(), 500);

        return () => {
            isActive = false;
            clearInterval(intervalId);
        };
    }, [dispatch, isPlaying, videoId]);

    if (!currentMusic) return null;

    function handlePlayerStateChange(state: PLAYER_STATES) {
        if (state === PLAYER_STATES.ENDED) {
            dispatch(playNext());
        } else if (state === PLAYER_STATES.PLAYING) {
            dispatch(setPlaying(true));
        } else if (state === PLAYER_STATES.PAUSED) {
            dispatch(setPlaying(false));
        }
    }

    return (
        <>
            <View className="absolute bottom-[76px] right-3 z-50 w-[216px] overflow-hidden rounded-xl border border-white/15 bg-[#1c1c1c] shadow-xl">
                <View className="flex-row items-center px-2 py-2">
                    <TouchableOpacity
                        accessibilityLabel={`Abrir detalhes de ${currentMusic.title}`}
                        className="mr-2 flex-1"
                        onPress={() =>
                            router.push({
                                pathname: "/music/[id]",
                                params: musicToRouteParams(currentMusic),
                            })
                        }
                    >
                        <Text className="text-sm font-bold text-white" numberOfLines={1}>
                            {currentMusic.title}
                        </Text>
                        <Text className="text-xs text-white/70" numberOfLines={1}>
                            {currentMusic.author}
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityLabel="Fechar player"
                        className="p-1"
                        onPress={() => dispatch(stopPlayback())}
                    >
                        <Feather name="x" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>

                {videoId && !playerError ? (
                    <View className="items-center">
                        <YoutubePlayerView
                            videoId={videoId}
                            play={isPlaying}
                            playerRef={playerRef}
                            onChangeState={handlePlayerStateChange}
                            onError={() => {
                                setPlayerError(true);
                                dispatch(setPlaying(false));
                            }}
                        />
                    </View>

                ) : (
                    <View className="h-[200px] w-[200px] items-center justify-center bg-black px-4">
                        <Text className="text-center text-sm text-white">
                            {playerError
                                ? "Não foi possível carregar este vídeo."
                                : "Link de vídeo inválido."}
                        </Text>
                    </View>
                )}

                <View className="h-11 flex-row items-center justify-around">
                    <TouchableOpacity
                        accessibilityLabel="Faixa anterior"
                        className="p-2"
                        disabled={currentIndex === 0}
                        onPress={() => dispatch(playPrevious())}
                    >
                        <Feather
                            name="skip-back"
                            size={18}
                            color={currentIndex === 0 ? "#777" : "#fff"}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityLabel={isPlaying ? "Pausar" : "Reproduzir"}
                        className="p-2"
                        onPress={() => dispatch(togglePlayback())}
                    >
                        <Feather name={isPlaying ? "pause" : "play"} size={20} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityLabel="Próxima faixa"
                        className="p-2"
                        disabled={currentIndex >= queue.length - 1}
                        onPress={() => dispatch(playNext())}
                    >
                        <Feather
                            name="skip-forward"
                            size={18}
                            color={currentIndex >= queue.length - 1 ? "#777" : "#fff"}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityLabel="Abrir fila de reprodução"
                        className="p-2"
                        onPress={() => setQueueVisible(true)}
                    >
                        <Feather name="list" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            <Modal
                visible={queueVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setQueueVisible(false)}
            >
                <View className="flex-1 justify-end bg-black/60">
                    <Pressable
                        accessibilityLabel="Fechar fila de reprodução"
                        className="absolute inset-0"
                        onPress={() => setQueueVisible(false)}
                    />
                    <View className="max-h-[70%] rounded-t-2xl bg-[#22223b] px-4 pb-8 pt-4">
                        <View className="mb-3 flex-row items-center justify-between">
                            <Text className="text-lg font-bold text-white">
                                Fila de reprodução
                            </Text>
                            <TouchableOpacity
                                accessibilityLabel="Fechar fila"
                                className="p-2"
                                onPress={() => setQueueVisible(false)}
                            >
                                <Feather name="x" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={queue}
                            keyExtractor={(music, index) => `${music.id}-${index}`}
                            renderItem={({ item, index }) => (
                                <TouchableOpacity
                                    className={`flex-row items-center border-b border-white/10 px-2 py-3 ${index === currentIndex ? "bg-white/10" : ""}`}
                                    onPress={() => {
                                        dispatch(selectQueueTrack(index));
                                        setQueueVisible(false);
                                    }}
                                >
                                    <View className="mr-3 w-6 items-center">
                                        {index === currentIndex ? (
                                            <Feather name="volume-2" size={16} color="#c116c8" />
                                        ) : (
                                            <Text className="text-sm text-white/60">{index + 1}</Text>
                                        )}
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-sm font-semibold text-white" numberOfLines={1}>
                                            {item.title}
                                        </Text>
                                        <Text className="text-xs text-white/60" numberOfLines={1}>
                                            {item.author}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </>
    );
}