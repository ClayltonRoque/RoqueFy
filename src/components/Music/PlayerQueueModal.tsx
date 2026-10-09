import type { Music } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import { FlatList, Modal, Pressable, Text, TouchableOpacity, View } from "react-native";

type PlayerQueueModalProps = {
    queue: Music[];
    currentIndex: number;
    visible: boolean;
    onClose: () => void;
    onSelectTrack: (index: number) => void;
};

export default function PlayerQueueModal({
    queue,
    currentIndex,
    visible,
    onClose,
    onSelectTrack,
}: PlayerQueueModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-end bg-black/60">
                <Pressable
                    accessibilityLabel="Fechar fila de reprodução"
                    className="absolute inset-0"
                    onPress={onClose}
                />
                <View className="max-h-[70%] rounded-t-2xl bg-[#22223b] px-4 pb-8 pt-4">
                    <View className="mb-3 flex-row items-center justify-between">
                        <Text className="text-lg font-bold text-white">
                            Fila de reprodução
                        </Text>
                        <TouchableOpacity
                            accessibilityLabel="Fechar fila"
                            className="p-2"
                            onPress={onClose}
                        >
                            <Feather name="x" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={queue}
                        keyExtractor={(music, index) => `${music.id}-${index}`}
                        renderItem={({ item, index }) => (
                            <TouchableOpacity
                                className={`flex-row items-center border-b border-white/10 px-2 py-3 ${index === currentIndex ? "bg-white/10" : ""}`}
                                onPress={() => onSelectTrack(index)}
                            >
                                <View className="mr-3 w-6 items-center">
                                    {index === currentIndex ? (
                                        <Feather name="volume-2" size={16} color="#c116c8" />
                                    ) : (
                                        <Text className="text-sm text-white/60">{index + 1}</Text>
                                    )}
                                </View>
                                <View className="flex-1">
                                    <Text
                                        className="text-sm font-semibold text-white"
                                        numberOfLines={1}
                                    >
                                        {item.title}
                                    </Text>
                                    <Text className="text-xs text-white/60" numberOfLines={1}>
                                        {item.author}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            </View>
        </Modal>
    );
}
