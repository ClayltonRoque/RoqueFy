import { Feather } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";

type PlayerControlsProps = {
    currentIndex: number;
    isPlaying: boolean;
    queueLength: number;
    onPrevious: () => void;
    onTogglePlayback: () => void;
    onNext: () => void;
    onOpenQueue: () => void;
};

export default function PlayerControls({
    currentIndex,
    isPlaying,
    queueLength,
    onPrevious,
    onTogglePlayback,
    onNext,
    onOpenQueue,
}: PlayerControlsProps) {
    return (
        <View className="h-11 flex-row items-center justify-around">
            <TouchableOpacity
                accessibilityLabel="Faixa anterior"
                className="p-2"
                disabled={currentIndex === 0}
                onPress={onPrevious}
            >
                <Feather
                    name="skip-back"
                    size={18}
                    color={currentIndex === 0 ? "#777" : "#fff"}
                />
            </TouchableOpacity>
            <TouchableOpacity
                accessibilityLabel={isPlaying ? "Pausar" : "Reproduzir"}
                className="p-2"
                onPress={onTogglePlayback}
            >
                <Feather name={isPlaying ? "pause" : "play"} size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
                accessibilityLabel="Próxima faixa"
                className="p-2"
                disabled={currentIndex >= queueLength - 1}
                onPress={onNext}
            >
                <Feather
                    name="skip-forward"
                    size={18}
                    color={currentIndex >= queueLength - 1 ? "#777" : "#fff"}
                />
            </TouchableOpacity>
            <TouchableOpacity
                accessibilityLabel="Abrir fila de reprodução"
                className="p-2"
                onPress={onOpenQueue}
            >
                <Feather name="list" size={18} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}
