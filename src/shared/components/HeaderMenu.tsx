import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import React, { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type MenuIconName = React.ComponentProps<typeof MaterialIcons>["name"];

export default function HeaderMenu() {
    const [visible, setVisible] = useState(false);
    const insets = useSafeAreaInsets();

    return (
        <>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Abrir menu"
                className="h-12 w-12 items-center justify-center rounded-full active:bg-white/10"
                onPress={() => setVisible(true)}
            >
                <MaterialIcons name="menu" size={30} color="#fff" />
            </Pressable>

            <Modal
                visible={visible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() => setVisible(false)}
            >
                <View className="flex-1">
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Fechar menu"
                        className="absolute inset-0 bg-black/50"
                        onPress={() => setVisible(false)}
                    />
                    <View
                        className="absolute right-4 w-72 rounded-2xl border border-[#41415a] bg-[#22223b] p-4"
                        style={{ top: insets.top + 8 }}
                    >
                        <View className="mb-4 flex-row items-center justify-between">
                            <Text className="text-lg font-bold text-white">Menu</Text>
                            <Pressable
                                accessibilityRole="button"
                                accessibilityLabel="Fechar menu"
                                className="h-9 w-9 items-center justify-center rounded-full active:bg-white/10"
                                onPress={() => setVisible(false)}
                            >
                                <MaterialIcons name="close" size={22} color="#b3b3d1" />
                            </Pressable>
                        </View>

                        <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#b3b3d1]">
                            Biblioteca
                        </Text>
                        <View className="mb-4 flex-row rounded-xl bg-[#2a2a40] p-1">
                            <View className="flex-1 flex-row items-center justify-center gap-1 rounded-lg bg-[#C116C8] px-1 py-2">
                                <MaterialIcons name="library-music" size={16} color="#fff" />
                                <Text className="text-center text-xs font-semibold text-white">
                                    Todas as músicas
                                </Text>
                            </View>
                            <View className="flex-1 flex-row items-center justify-center gap-1 rounded-lg px-1 py-2">
                                <MaterialIcons name="download" size={16} color="#b3b3d1" />
                                <Text className="text-center text-xs text-[#b3b3d1]">
                                    Somente baixadas
                                </Text>
                            </View>
                        </View>

                        <View className="mb-2 h-px bg-[#41415a]" />
                        <MenuItem icon="verified" label="Selo" />
                        <MenuItem icon="tune" label="Personalizar página inicial" />
                        <View className="my-2 h-px bg-[#41415a]" />
                        <MenuItem icon="playlist-add" label="Criar playlist" />
                        <MenuItem icon="shuffle" label="Criar playlist aleatória" />
                        <MenuItem icon="play-circle-outline" label="Tocar música aleatória" />
                    </View>
                </View>
            </Modal>
        </>
    );
}

function MenuItem({ icon, label }: { icon: MenuIconName; label: string }) {
    return (
        <View className="min-h-11 flex-row items-center gap-3 rounded-lg px-2 py-2">
            <MaterialIcons name={icon} size={21} color="#b3b3d1" />
            <Text className="flex-1 text-sm text-white">{label}</Text>
        </View>
    );
}
