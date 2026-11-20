import { useAppDispatch } from "@/src/store/hooks";
import {
    playNext,
    selectQueueTrack,
    setPlaybackDuration,
    setPlaybackPosition,
    setPlaying,
} from "@/src/store/playerSlice";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    PLAYER_STATES,
    type YoutubeIframeRef,
} from "react-native-youtube-iframe";

type UsePlayerPlaybackProps = {
    musicId: string;
    videoId: string | null;
    isPlaying: boolean;
    queueLength: number;
    currentIndex: number;
    shuffleEnabled: boolean;
    seekRequestId: number;
    playbackPositionMs: number;
};

export default function usePlayerPlayback({
    musicId,
    videoId,
    isPlaying,
    queueLength,
    currentIndex,
    shuffleEnabled,
    seekRequestId,
    playbackPositionMs,
}: UsePlayerPlaybackProps) {
    const dispatch = useAppDispatch();
    const playerRef = useRef<YoutubeIframeRef | null>(null);
    const lastSeekRequestId = useRef(0);
    const [playerError, setPlayerError] = useState(false);

    const handleStateChange = useCallback((state: PLAYER_STATES) => {
        if (state === PLAYER_STATES.ENDED) {
            if (shuffleEnabled && queueLength > 1) {
                const nextIndices = Array.from({ length: queueLength }, (_, index) => index)
                    .filter((index) => index !== currentIndex);
                dispatch(selectQueueTrack(nextIndices[Math.floor(Math.random() * nextIndices.length)]));
            } else {
                dispatch(playNext());
            }
        } else if (state === PLAYER_STATES.PLAYING) {
            dispatch(setPlaying(true));
        } else if (state === PLAYER_STATES.PAUSED) {
            dispatch(setPlaying(false));
        }
    }, [currentIndex, dispatch, queueLength, shuffleEnabled]);

    const handleError = useCallback(() => {
        setPlayerError(true);
        dispatch(setPlaying(false));
    }, [dispatch]);

    useEffect(() => {
        setPlayerError(false);
    }, [musicId]);

    useEffect(() => {
        if (
            !videoId ||
            seekRequestId === 0 ||
            seekRequestId === lastSeekRequestId.current
        ) {
            return;
        }
        lastSeekRequestId.current = seekRequestId;
        playerRef.current?.seekTo(playbackPositionMs / 1000, true);
    }, [playbackPositionMs, seekRequestId, videoId]);

    useEffect(() => {
        if (!videoId) return;

        let isActive = true;
        const updatePlaybackDetails = async () => {
            try {
                const player = playerRef.current;
                if (!player) return;

                const duration = await player.getDuration();
                if (isActive && Number.isFinite(duration) && duration > 0) {
                    dispatch(setPlaybackDuration(Math.round(duration * 1000)));
                }

                if (isPlaying) {
                    const currentTime = await player.getCurrentTime();
                    if (isActive && Number.isFinite(currentTime)) {
                        dispatch(setPlaybackPosition(Math.round(currentTime * 1000)));
                    }
                }
            } catch {
                // The iframe may not be ready yet; the next poll will retry.
            }
        };

        void updatePlaybackDetails();
        const intervalId = setInterval(
            () => void updatePlaybackDetails(),
            isPlaying ? 500 : 1500,
        );

        return () => {
            isActive = false;
            clearInterval(intervalId);
        };
    }, [dispatch, isPlaying, videoId]);

    return { playerRef, playerError, handleStateChange, handleError };
}
