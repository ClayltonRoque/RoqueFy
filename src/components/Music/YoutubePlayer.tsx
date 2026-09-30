import { getYouTubeId } from "@/src/services/youtubeApi";
import { useEffect, useState } from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

type MusicYoutubePlayerProps = {
    link: string;
};

export default function MusicYoutubePlayer({ link }: MusicYoutubePlayerProps) {
    const [playerError, setPlayerError] = useState(false);
    const videoId = link ? getYouTubeId(link) : null;

    useEffect(() => {
        setPlayerError(false);
    }, [link]);

    if (videoId && !playerError) {
        return (
            <View className="h-[220px] bg-black">
                <YoutubePlayer
                    height={220}
                    play={false}
                    videoId={videoId}
                    onError={() => setPlayerError(true)}
                />
            </View>
        );
    }

    return (
        <View className="m-4 items-center">
            <Text className="mb-3 text-center text-white">
                Não foi possível carregar o vídeo incorporado.
            </Text>
            {link ? (
                <TouchableOpacity
                    className="rounded-lg bg-blue-500 p-3"
                    onPress={() => Linking.openURL(link)}
                >
                    <Text className="font-bold text-white">Assistir no YouTube</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    );
}