import type { Music } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, {
    interpolate,
    useAnimatedStyle,
    type SharedValue,
} from "react-native-reanimated";

type MusicPlayerCardProps = {
    music: Music;
    expanded: boolean;
    expansion: SharedValue<number>;
    children: ReactNode;
    onOpenDetails: () => void;
    onClose: () => void;
};

export default function MusicPlayerCard({
    music,
    expanded,
    expansion,
    children,
    onOpenDetails,
    onClose,
}: MusicPlayerCardProps) {
    const animatedStyle = useAnimatedStyle(() => ({
        marginHorizontal: interpolate(expansion.value, [0, 1], [0, 16]),
        marginBottom: interpolate(expansion.value, [0, 1], [0, 12]),
        borderRadius: interpolate(expansion.value, [0, 1], [0, 12]),
        borderWidth: interpolate(expansion.value, [0, 1], [0, 1]),
        borderColor: "rgba(255,255,255,0.15)",
        backgroundColor: "#1c1c1c",
    }));

    return (
        <Animated.View className="overflow-hidden" style={animatedStyle}>
            <View className="flex-row items-center px-2 py-2">
                <TouchableOpacity
                    accessibilityLabel={`Abrir detalhes de ${music.title}`}
                    className="mr-2 flex-1"
                    onPress={onOpenDetails}
                    disabled={expanded}
                >
                    <Text className="text-sm font-bold text-white" numberOfLines={1}>
                        {music.title}
                    </Text>
                    <Text className="text-xs text-white/70" numberOfLines={1}>
                        {music.author}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityLabel="Fechar player"
                    className="p-1"
                    onPress={onClose}
                >
                    <Feather name="x" size={18} color="#fff" />
                </TouchableOpacity>
            </View>
            {children}
        </Animated.View>
    );
}
