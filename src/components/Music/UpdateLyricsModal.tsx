import { useEffect, useState } from "react";
import {
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

type MusicUpdateLyricsModalProps = {
    title: string;
    author: string;
    loading: boolean;
    visible: boolean;
    onClose: () => void;
    onSearch: (title: string, author: string) => Promise<void>;
};

export default function MusicUpdateLyricsModal({
    title,
    author,
    loading,
    visible,
    onClose,
    onSearch,
}: MusicUpdateLyricsModalProps) {
    const [formTitle, setFormTitle] = useState(title);
    const [formAuthor, setFormAuthor] = useState(author);
    const disableSearch = loading || !formTitle.trim() || !formAuthor.trim();

    useEffect(() => {
        if (visible) {
            setFormTitle(title);
            setFormAuthor(author);
        }
    }, [author, title, visible]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-end bg-black/50">
                <View className="rounded-t-2xl bg-[#1c1c1c] p-4 pb-8">
                    <Text className="mb-4 text-lg font-bold text-white">Buscar letra</Text>
                    <TextInput
                        className="mb-3 rounded-lg border border-[#3c3c3c] bg-[#2c2c2c] p-3 text-base text-white"
                        placeholder="Título da música"
                        placeholderTextColor="#8E8E93"
                        value={formTitle}
                        onChangeText={setFormTitle}
                    />
                    <TextInput
                        className="mb-3 rounded-lg border border-[#3c3c3c] bg-[#2c2c2c] p-3 text-base text-white"
                        placeholder="Autor/Artista"
                        placeholderTextColor="#8E8E93"
                        value={formAuthor}
                        onChangeText={setFormAuthor}
                    />
                    <View className="mt-4 flex-row gap-3">
                        <Pressable
                            className="flex-1 items-center rounded-lg bg-[#3c3c3c] px-4 py-3"
                            onPress={onClose}
                        >
                            <Text className="font-bold text-white">Cancelar</Text>
                        </Pressable>
                        <Pressable
                            className={`flex-1 items-center rounded-lg bg-primary px-4 py-3 ${disableSearch ? "opacity-50" : ""}`}
                            onPress={() => void onSearch(formTitle, formAuthor)}
                            disabled={disableSearch}
                        >
                            <Text className="font-bold text-white">
                                {loading ? "Buscando..." : "Buscar"}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}