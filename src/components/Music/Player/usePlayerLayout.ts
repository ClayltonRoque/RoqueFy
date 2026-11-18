import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "@/src/components/Music/musicLayout";
import { useEffect } from "react";
import { useWindowDimensions } from "react-native";
import {
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

const MINI_PLAYER_WIDTH = 216;
const MINI_PLAYER_HEIGHT = 192;

export default function usePlayerLayout(isExpanded: boolean) {
    const { width, height } = useWindowDimensions();
    const expansion = useSharedValue(isExpanded ? 1 : 0);
    const miniPlayerLeft = Math.max(0, width - MINI_PLAYER_WIDTH - 12);
    const miniPlayerTop = Math.max(0, height - MINI_PLAYER_HEIGHT - 76);

    useEffect(() => {
        expansion.value = withSpring(isExpanded ? 1 : 0, {
            damping: 25,
            stiffness: 180,
            mass: 0.9,
        });
    }, [expansion, isExpanded]);

    const containerStyle = useAnimatedStyle(() => ({
        position: "absolute",
        left: interpolate(expansion.value, [0, 1], [miniPlayerLeft, 0]),
        top: interpolate(
            expansion.value,
            [0, 1],
            [miniPlayerTop, MUSIC_DETAIL_HEADER_HEIGHT]
        ),
        width: interpolate(expansion.value, [0, 1], [MINI_PLAYER_WIDTH, width]),
        height: interpolate(
            expansion.value,
            [0, 1],
            [MINI_PLAYER_HEIGHT, MUSIC_EXPANDED_PLAYER_HEIGHT]
        ),
        borderRadius: interpolate(expansion.value, [0, 1], [12, 0]),
        borderWidth: interpolate(expansion.value, [0, 1], [1, 0]),
        borderColor: "rgba(255,255,255,0.15)",
        backgroundColor: interpolateColor(
            expansion.value,
            [0, 1],
            ["#1c1c1c", "#22223b"]
        ),
        overflow: "hidden" as const,
        zIndex: 50,
        shadowOpacity: interpolate(expansion.value, [0, 1], [0.3, 0]),
        elevation: interpolate(expansion.value, [0, 1], [12, 0]),
    }));

    return { expansion, containerStyle };
}
