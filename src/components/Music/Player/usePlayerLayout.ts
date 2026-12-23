import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "@/src/components/Music/musicLayout";
import { useEffect, useMemo, useRef } from "react";
import { PanResponder, useWindowDimensions } from "react-native";
import {
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

const MINI_PLAYER_WIDTH = 216;
const MINI_PLAYER_HEIGHT = 192;

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

export default function usePlayerLayout(isExpanded: boolean) {
    const { width, height } = useWindowDimensions();
    const expansion = useSharedValue(isExpanded ? 1 : 0);
    const miniPlayerLeft = Math.max(0, width - MINI_PLAYER_WIDTH - 12);
    const miniPlayerTop = Math.max(0, height - MINI_PLAYER_HEIGHT - 76);
    const dragOffset = useSharedValue({ x: 0, y: 0 });
    const dragOffsetRef = useRef({ x: 0, y: 0 });
    const dragStartRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        expansion.value = withSpring(isExpanded ? 1 : 0, {
            damping: 25,
            stiffness: 180,
            mass: 0.9,
        });
    }, [expansion, isExpanded]);

    const dragResponder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => false,
                onMoveShouldSetPanResponderCapture: (_, gestureState) =>
                    !isExpanded &&
                    (Math.abs(gestureState.dx) > 6 ||
                        Math.abs(gestureState.dy) > 6),
                onPanResponderGrant: () => {
                    dragStartRef.current = dragOffsetRef.current;
                },
                onPanResponderMove: (_, gestureState) => {
                    const minX = -miniPlayerLeft;
                    const maxX = Math.max(
                        minX,
                        width - MINI_PLAYER_WIDTH - miniPlayerLeft
                    );
                    const minY = -miniPlayerTop;
                    const maxY = Math.max(
                        minY,
                        height - MINI_PLAYER_HEIGHT - miniPlayerTop
                    );
                    const nextOffset = {
                        x: clamp(
                            dragStartRef.current.x + gestureState.dx,
                            minX,
                            maxX
                        ),
                        y: clamp(
                            dragStartRef.current.y + gestureState.dy,
                            minY,
                            maxY
                        ),
                    };
                    dragOffsetRef.current = nextOffset;
                    dragOffset.value = nextOffset;
                },
            }),
        [
            dragOffset,
            height,
            isExpanded,
            miniPlayerLeft,
            miniPlayerTop,
            width,
        ]
    );

    useEffect(() => {
        const minX = -miniPlayerLeft;
        const maxX = Math.max(minX, width - MINI_PLAYER_WIDTH - miniPlayerLeft);
        const minY = -miniPlayerTop;
        const maxY = Math.max(minY, height - MINI_PLAYER_HEIGHT - miniPlayerTop);
        const nextOffset = {
            x: clamp(dragOffsetRef.current.x, minX, maxX),
            y: clamp(dragOffsetRef.current.y, minY, maxY),
        };
        dragOffsetRef.current = nextOffset;
        dragOffset.value = nextOffset;
    }, [dragOffset, height, miniPlayerLeft, miniPlayerTop, width]);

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
        transform: [
            { translateX: dragOffset.value.x },
            { translateY: dragOffset.value.y },
        ],
        overflow: "hidden" as const,
        zIndex: 50,
        shadowOpacity: interpolate(expansion.value, [0, 1], [0.3, 0]),
        elevation: interpolate(expansion.value, [0, 1], [12, 0]),
    }));

    return {
        expansion,
        containerStyle,
        dragPanHandlers: dragResponder.panHandlers,
    };
}
