import { useAppSelector } from "@/src/store/hooks";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "@/src/components/Music/musicLayout";

export default function MusicDetailScreen() {
    const router = useRouter();
    const hasCurrentMusic = useAppSelector(
        (state) => Boolean(state.player.queue[state.player.currentIndex])
    );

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
        </View>
    );
}
