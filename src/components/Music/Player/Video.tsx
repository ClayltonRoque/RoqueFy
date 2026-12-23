import type { PLAYER_STATES, YoutubeIframeRef } from "react-native-youtube-iframe";
import { Text, View } from "react-native";
import YoutubePlayerView from "../YoutubePlayer";

type PlayerVideoProps = {
    videoId: string | null;
    isPlaying: boolean;
    playbackRate: number;
    playerError: boolean;
    playerRef: React.MutableRefObject<YoutubeIframeRef | null>;
    onChangeState: (state: PLAYER_STATES) => void;
    onError: () => void;
};

export default function PlayerVideo({
    videoId,
    isPlaying,
    playbackRate,
    playerError,
    playerRef,
    onChangeState,
    onError,
}: PlayerVideoProps) {
    return (
        <View pointerEvents="none" className="items-center justify-center">
            {videoId ? (
                <YoutubePlayerView
                    videoId={videoId}
                    play={isPlaying}
                    playbackRate={playbackRate}
                    playerRef={playerRef}
                    onChangeState={onChangeState}
                    onError={onError}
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
    );
}
