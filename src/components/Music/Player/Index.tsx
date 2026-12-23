import { musicToRouteParams } from "@/src/services/musicNavigation";
import { getYouTubeId } from "@/src/services/youtubeApi";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import {
    playNext,
    playPrevious,
    selectQueueTrack,
    stopPlayback,
    togglePlayback,
} from "@/src/store/playerSlice";
import { usePathname, useRouter } from "expo-router";
import { useState } from "react";
import Animated from "react-native-reanimated";
import PlayerQueueModal from "../Modal/PlayerQueue";
import PlayerCard from "./Card";
import PlayerControls from "./Controls";
import usePlayerLayout from "./usePlayerLayout";
import usePlayerPlayback from "./usePlayerPlayback";
import PlayerVideo from "./Video";

const HIDDEN_PLAYER_STYLE = {
    position: "absolute" as const,
    left: -1000,
    top: 0,
    width: 216,
    height: 192,
    opacity: 0,
};

export default function MusicPlayerHost() {
    const router = useRouter();
    const isDetailsRoute = usePathname().startsWith("/music/");
    const dispatch = useAppDispatch();
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const playbackRate = useAppSelector((state) => state.player.playbackRate);
    const shuffleEnabled = useAppSelector((state) => state.player.shuffleEnabled);
    const seekRequestId = useAppSelector((state) => state.player.seekRequestId);
    const playbackPositionMs = useAppSelector((state) => state.player.playbackPositionMs);
    const currentMusic = queue[currentIndex];
    const videoId = currentMusic ? getYouTubeId(currentMusic.link) : null;

    const { expansion, containerStyle, dragPanHandlers } =
        usePlayerLayout(isDetailsRoute);

    const {
        playerRef,
        playerError,
        handleStateChange,
        handleError,
    } = usePlayerPlayback({
        musicId: currentMusic?.id ?? "",
        videoId,
        isPlaying,
        queueLength: queue.length,
        currentIndex,
        shuffleEnabled,
        seekRequestId,
        playbackPositionMs,
    });

    const [queueVisible, setQueueVisible] = useState(false);

    if (!currentMusic) return null;

    function handleClosePlayer() {
        dispatch(stopPlayback());
        if (isDetailsRoute) router.back();
    }

    function handleSelectTrack(index: number) {
        dispatch(selectQueueTrack(index));
        setQueueVisible(false);
    }

    function handleNextTrack() {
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
        <Animated.View
            {...dragPanHandlers}
            pointerEvents={isDetailsRoute ? "none" : "auto"}
            style={isDetailsRoute ? HIDDEN_PLAYER_STYLE : containerStyle}
        >
            <PlayerCard
                music={currentMusic}
                expanded={false}
                expansion={expansion}
                onOpenDetails={() =>
                    router.push({
                        pathname: "/music/[id]",
                        params: musicToRouteParams(currentMusic),
                    })
                }
                onClose={handleClosePlayer}
            >
                <PlayerVideo
                    videoId={videoId}
                    isPlaying={isPlaying}
                    playbackRate={playbackRate}
                    playerError={playerError}
                    playerRef={playerRef}
                    onChangeState={handleStateChange}
                    onError={handleError}
                />
                <PlayerControls
                    currentIndex={currentIndex}
                    isPlaying={isPlaying}
                    queueLength={queue.length}
                    onPrevious={() => dispatch(playPrevious())}
                    onTogglePlayback={() => dispatch(togglePlayback())}
                    onNext={handleNextTrack}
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
