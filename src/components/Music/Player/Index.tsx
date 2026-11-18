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

export default function MusicPlayerHost() {
    const router = useRouter();
    const isDetailsRoute = usePathname().startsWith("/music/");
    const dispatch = useAppDispatch();
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const isPlaying = useAppSelector((state) => state.player.isPlaying);
    const currentMusic = queue[currentIndex];
    const videoId = currentMusic ? getYouTubeId(currentMusic.link) : null;

    const { expansion, containerStyle } = usePlayerLayout(isDetailsRoute);

    const {
        playerRef,
        playerError,
        handleStateChange,
        handleError,
    } = usePlayerPlayback({
        musicId: currentMusic?.id ?? "",
        videoId,
        isPlaying,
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

    return (
        <Animated.View pointerEvents="box-none" style={containerStyle}>
            <PlayerCard
                music={currentMusic}
                expanded={isDetailsRoute}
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
