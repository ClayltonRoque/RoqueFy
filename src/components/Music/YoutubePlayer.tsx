import YoutubePlayer, {
    type PLAYER_STATES,
    type YoutubeIframeRef,
} from "react-native-youtube-iframe";

type YoutubePlayerViewProps = {
    videoId: string;
    play: boolean;
    onChangeState: (state: PLAYER_STATES) => void;
    onError: () => void;
    playerRef: React.MutableRefObject<YoutubeIframeRef | null>;
};

export default function YoutubePlayerView({
    videoId,
    play,
    onChangeState,
    onError,
    playerRef,
}: YoutubePlayerViewProps) {
    return (
        <YoutubePlayer
            height={100}
            width={200}
            videoId={videoId}
            ref={playerRef}
            play={play}
            initialPlayerParams={{ controls: false, preventFullScreen: true }}
            onChangeState={onChangeState}
            onError={onError}
        />
    );
}