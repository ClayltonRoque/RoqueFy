import {
    musicDetailsFromRouteParams,
    musicToRouteParams,
} from "@/src/services/musicNavigation";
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
import { useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import Animated, {
    FadeInDown,
    FadeOutDown,
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";
import { PLAYER_STATES, type YoutubeIframeRef } from "react-native-youtube-iframe";
import MusicDetailPanel, {
    MusicDetailHeader,
    type ActiveTab,
} from "./MusicDetailPanel";
import MusicPlayerCard from "./MusicPlayerCard";
import PlayerControls from "./PlayerControls";
import PlayerQueueModal from "./PlayerQueueModal";
import YoutubePlayerView from "./YoutubePlayer";

export default function GlobalMusicPlayer() {
    const router = useRouter();
    const pathname = usePathname();
    const isDetailsRoute = pathname.startsWith("/music/");
    const params = useGlobalSearchParams();
    const dispatch = useAppDispatch();
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const { width: windowWidth, height: windowHeight } = useWindowDimensions();
    const playerRef = useRef<YoutubeIframeRef | null>(null);
    const [queueVisible, setQueueVisible] = useState(false);
    const [playerError, setPlayerError] = useState(false);
    const [activeTab, setActiveTab] = useState<ActiveTab>("lyrics");
    const expansion = useSharedValue(isDetailsRoute ? 1 : 0);

    const music = musicDetailsFromRouteParams(params);
    const currentMusic = queue[currentIndex];
    const displayMusic = currentMusic;
    const videoId = currentMusic ? getYouTubeId(currentMusic.link) : null;
    const hasPlayerSession = Boolean(currentMusic);
    const detailMusic = currentMusic?.id === music.id ? currentMusic : music;
    const miniPlayerWidth = 216;
    const miniPlayerHeight = 192;
    const miniPlayerLeft = Math.max(0, windowWidth - miniPlayerWidth - 12);
    const miniPlayerTop = Math.max(0, windowHeight - miniPlayerHeight - 76);

    const containerStyle = useAnimatedStyle(() => ({
        position: "absolute",
        left: interpolate(expansion.value, [0, 1], [miniPlayerLeft, 0]),
        top: interpolate(expansion.value, [0, 1], [miniPlayerTop, 0]),
        width: interpolate(expansion.value, [0, 1], [miniPlayerWidth, windowWidth]),
        height: interpolate(expansion.value, [0, 1], [miniPlayerHeight, windowHeight]),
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
        if (isDetailsRoute) setActiveTab("lyrics");
    }, [isDetailsRoute, music.id]);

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
        <Animated.View style={containerStyle}>
            <MusicDetailHeader
                expanded={isDetailsRoute}
                expansion={expansion}
                onBack={() => router.back()}
            />

            <MusicPlayerCard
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
            </MusicPlayerCard>

            {isDetailsRoute ? (
                <Animated.View
                    className="flex-1"
                    entering={FadeInDown.duration(300)}
                    exiting={FadeOutDown.duration(180)}
                >
                    <MusicDetailPanel
                        expanded
                        activeTab={activeTab}
                        musicId={detailMusic.id}
                        title={detailMusic.title}
                        author={detailMusic.author}
                        link={detailMusic.link}
                        thumbnail={detailMusic.thumbnail}
                        viewCount={detailMusic.viewCount}
                        likeCount={detailMusic.likeCount}
                        commentCount={detailMusic.commentCount}
                        onChangeTab={setActiveTab}
                    />
                </Animated.View>
            ) : null}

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
