import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "@/src/components/Music/musicLayout";
import LyricsScreen from "@/src/components/Music/Screen/Lyrics";
import { musicDetailsFromRouteParams } from "@/src/services/musicNavigation";
import { useAppSelector } from "@/src/store/hooks";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

export default function MusicDetailScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const routeMusic = musicDetailsFromRouteParams(params);
    const currentMusic = useAppSelector(
        (state) => state.player.queue[state.player.currentIndex]
    );
    const hasCurrentMusic = useAppSelector(
        (state) => Boolean(state.player.queue[state.player.currentIndex])
    );
    const music =
        currentMusic?.id === routeMusic.id ? currentMusic : routeMusic;

    return (
        <View className="flex-1 bg-[#22223b]">
            <View
                className="flex-row items-center justify-between px-4"
                style={{ height: MUSIC_DETAIL_HEADER_HEIGHT }}
            >
                <TouchableOpacity
                    accessibilityLabel="Voltar"
                    className="p-2"
                    onPress={() => router.back()}
                >
                    <Feather name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>
                <Text className="flex-1 text-center text-lg font-bold text-white">
                    Detalhes da Música
                </Text>
                <View className="w-10" />
            </View>

            <View
                style={{
                    height: hasCurrentMusic ? MUSIC_EXPANDED_PLAYER_HEIGHT : 0,
                }}
            />
            <LyricsScreen
                musicId={music.id}
                title={music.title}
                author={music.author}
            />
        </View>
    );
}
