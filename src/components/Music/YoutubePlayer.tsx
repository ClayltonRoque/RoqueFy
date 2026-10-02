import YoutubePlayer, {
    type PLAYER_STATES,
} from "react-native-youtube-iframe";

type YoutubePlayerViewProps = {
    videoId: string;
    play: boolean;
    onChangeState: (state: PLAYER_STATES) => void;
    onError: () => void;
};

export default function YoutubePlayerView({
    videoId,
    play,
    onChangeState,
    onError,
}: YoutubePlayerViewProps) {
    return (
        <YoutubePlayer
            height={100}
            width={200}
            videoId={videoId}
            play={play}
            initialPlayerParams={{ controls: false, preventFullScreen: true }}
            onChangeState={onChangeState}
            onError={onError}
        />
    );
}