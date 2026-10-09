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
import { usePathname, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import Animated, {
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";
import { PLAYER_STATES, type YoutubeIframeRef } from "react-native-youtube-iframe";
import PlayerQueueModal from "../Modal/PlayerQueue";
import YoutubePlayerView from "../YoutubePlayer";
import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "../musicLayout";
import PlayerCard from "./Card";
import PlayerControls from "./Controls";

export default function MusicPlayerHost() {
    const router = useRouter();
    const pathname = usePathname();
    const isDetailsRoute = pathname.startsWith("/music/");
    const dispatch = useAppDispatch();
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const playerRef = useRef<YoutubeIframeRef | null>(null);
    const [queueVisible, setQueueVisible] = useState(false);
    const [playerError, setPlayerError] = useState(false);
    const expansion = useSharedValue(isDetailsRoute ? 1 : 0);

    const currentMusic = queue[currentIndex];
    const displayMusic = currentMusic;
    const videoId = currentMusic ? getYouTubeId(currentMusic.link) : null;
    const hasPlayerSession = Boolean(currentMusic);
    const miniPlayerWidth = 216;
    const miniPlayerHeight = 192;
    const miniPlayerLeft = Math.max(0, windowWidth - miniPlayerWidth - 12);
    const miniPlayerTop = Math.max(0, windowHeight - miniPlayerHeight - 76);

    const containerStyle = useAnimatedStyle(() => ({
        position: "absolute",
        left: interpolate(expansion.value, [0, 1], [miniPlayerLeft, 0]),
        top: interpolate(
            expansion.value,
            [0, 1],
            [miniPlayerTop, MUSIC_DETAIL_HEADER_HEIGHT]
        ),
        width: interpolate(expansion.value, [0, 1], [miniPlayerWidth, windowWidth]),
        height: interpolate(
            expansion.value,
            [0, 1],
            [miniPlayerHeight, MUSIC_EXPANDED_PLAYER_HEIGHT]
        ),
        borderRadius: interpolate(expansion.value, [0, 1], [12, 0]),
        borderWidth: interpolate(expansion.value, [0, 1], [1, 0]),
        borderColor: "rgba(255,255,255,0.15)",
        backgroundColor: interpolateColor(
            expansion.value,
            [0, 1],
            ["#1c1c1c", "#22223b"]
        ),
        overflow: "hidden" as const,
        zIndex: 50,
        shadowOpacity: interpolate(expansion.value, [0, 1], [0.3, 0]),
        elevation: interpolate(expansion.value, [0, 1], [12, 0]),
    }));

    useEffect(() => {
        expansion.value = withSpring(isDetailsRoute ? 1 : 0, {
            damping: 25,
            stiffness: 180,
            mass: 0.9,
        });
    }, [expansion, isDetailsRoute]);

    const handlePlayerStateChange = useCallback((state: PLAYER_STATES) => {
        if (state === PLAYER_STATES.ENDED) {
            dispatch(playNext());
        } else if (state === PLAYER_STATES.PLAYING) {
            dispatch(setPlaying(true));
        } else if (state === PLAYER_STATES.PAUSED) {
            dispatch(setPlaying(false));
        }
    }, [dispatch]);

    const handlePlayerError = useCallback(() => {
        setPlayerError(true);
        dispatch(setPlaying(false));
    }, [dispatch]);

    useEffect(() => {
        setPlayerError(false);
    }, [displayMusic?.id]);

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

    if (!hasPlayerSession || !displayMusic) return null;

    function handleClosePlayer() {
        dispatch(stopPlayback());
        if (isDetailsRoute) router.back();
    }

    function handleSelectTrack(index: number) {
        dispatch(selectQueueTrack(index));
        setQueueVisible(false);
    }

    return (
        <Animated.View pointerEvents="box-none" style={containerStyle}>
            <PlayerCard
                music={displayMusic}
                expanded={isDetailsRoute}
                expansion={expansion}
                onOpenDetails={() =>
                    router.push({
                        pathname: "/music/[id]",
                        params: musicToRouteParams(displayMusic),
                    })
                }
                onClose={handleClosePlayer}
            >
                <View className="items-center justify-center">
                    {videoId ? (
                        <YoutubePlayerView
                            videoId={videoId}
                            play={isPlaying}
                            playerRef={playerRef}
                            onChangeState={handlePlayerStateChange}
                            onError={handlePlayerError}
                        />
                    ) : null}
                    {!videoId || playerError ? (
                        <View className="absolute h-[100px] w-[100px] items-center justify-center bg-black px-4">
                            <Text className="text-center text-sm text-white">
                                {playerError
                                    ? "Não foi possível carregar este vídeo."
                                    : "Link de vídeo inválido."}
                            </Text>
                        </View>
                    ) : null}
                </View>
                <PlayerControls
                    currentIndex={currentIndex}
                    isPlaying={isPlaying}
                    queueLength={queue.length}
                    onPrevious={() => dispatch(playPrevious())}
                    onTogglePlayback={() => dispatch(togglePlayback())}
                    onNext={() => dispatch(playNext())}
                    onOpenQueue={() => setQueueVisible(true)}
                />
            </PlayerCard>

            <PlayerQueueModal
                queue={queue}
                currentIndex={currentIndex}
                visible={queueVisible}
                onClose={() => setQueueVisible(false)}
                onSelectTrack={handleSelectTrack}
            />
        </Animated.View>
    );
}
