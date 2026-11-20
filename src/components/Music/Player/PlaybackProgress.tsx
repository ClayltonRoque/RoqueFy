import { PanResponder, Text, View } from "react-native";
import { useCallback, useMemo, useState } from "react";

type PlaybackProgressProps = {
    positionMs: number;
    durationMs: number;
    onSeek: (positionMs: number) => void;
};

function formatTime(milliseconds: number) {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function PlaybackProgress({
    positionMs,
    durationMs,
    onSeek,
}: PlaybackProgressProps) {
    const [width, setWidth] = useState(0);
    const progress = durationMs > 0 ? Math.min(positionMs / durationMs, 1) : 0;
    const seekAt = useCallback((x: number) => {
        if (!width || !durationMs) return;
        const ratio = Math.max(0, Math.min(x / width, 1));
        onSeek(Math.round(ratio * durationMs));
    }, [durationMs, onSeek, width]);

    const responder = useMemo(
        () =>
            PanResponder.create({
                onStartShouldSetPanResponder: () => durationMs > 0,
                onMoveShouldSetPanResponder: () => durationMs > 0,
                onPanResponderGrant: (event) => seekAt(event.nativeEvent.locationX),
                onPanResponderMove: (event) => seekAt(event.nativeEvent.locationX),
            }),
        [durationMs, seekAt],
    );

    return (
        <View className="mt-5">
            <View
                {...responder.panHandlers}
                accessibilityLabel="Progresso da reprodução"
                accessibilityRole="adjustable"
                className="justify-center py-2"
                onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
            >
                <View className="h-1 overflow-hidden rounded-full bg-white/20">
                    <View
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${progress * 100}%` }}
                    />
                </View>
                <View
                    className="absolute h-3 w-3 rounded-full bg-white"
                    style={{ left: `${progress * 100}%`, marginLeft: -6 }}
                />
            </View>
            <View className="mt-1 flex-row justify-between">
                <Text className="text-xs text-white/65">{formatTime(positionMs)}</Text>
                <Text className="text-xs text-white/65">{formatTime(durationMs)}</Text>
            </View>
        </View>
    );
}
