import { useAppDispatch } from "@/src/store/hooks";
import {
    playNext,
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
};

export default function usePlayerPlayback({
    musicId,
    videoId,
    isPlaying,
}: UsePlayerPlaybackProps) {
    const dispatch = useAppDispatch();
    const playerRef = useRef<YoutubeIframeRef | null>(null);
    const [playerError, setPlayerError] = useState(false);

    const handleStateChange = useCallback((state: PLAYER_STATES) => {
        if (state === PLAYER_STATES.ENDED) {
            dispatch(playNext());
        } else if (state === PLAYER_STATES.PLAYING) {
            dispatch(setPlaying(true));
        } else if (state === PLAYER_STATES.PAUSED) {
            dispatch(setPlaying(false));
        }
    }, [dispatch]);

    const handleError = useCallback(() => {
        setPlayerError(true);
        dispatch(setPlaying(false));
    }, [dispatch]);

    useEffect(() => {
        setPlayerError(false);
    }, [musicId]);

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

    return { playerRef, playerError, handleStateChange, handleError };
}
