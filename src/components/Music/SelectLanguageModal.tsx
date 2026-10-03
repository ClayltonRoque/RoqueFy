import type { LyricsLanguage, LyricsSet } from "@/src/types/main";
import { Modal, Pressable, Text, TouchableOpacity, View } from "react-native";

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";
const LANGUAGE_LABELS: Record<LyricsLanguage, string> = {
    native: "Native",
    romanized: "Romaji",
    english: "English",
    español: "Español",
    русский: "Русский",
};

type MusicSelectLanguageModalProps = {
    activeLyrics: LyricsLanguage;
    lyrics: Partial<LyricsSet>;
    visible: boolean;
    onClose: () => void;
    onSelect: (language: LyricsLanguage) => void;
};

export default function MusicSelectLanguageModal({
    activeLyrics,
    lyrics,
    visible,
    onClose,
    onSelect,
}: MusicSelectLanguageModalProps) {
    const availableLanguages: LyricsLanguage[] = (["native", "romanized"] as const).filter(
        (language) => {
            const value = lyrics[language];
            return !!value && value !== LYRICS_NOT_FOUND_MESSAGE;
        },
    );

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View className="flex-1 items-center justify-center">
                <Pressable
                    accessibilityLabel="Fechar seleção de idioma"
                    className="absolute inset-0 bg-black/40"
                    onPress={onClose}
                />
                <View className="min-w-[200px] rounded-lg bg-[#1c1c1c] p-3">
                    {availableLanguages.map((language) => (
                        <TouchableOpacity
                            key={language}
                            className="border-b border-[#3c3c3c] px-4 py-3"
                            onPress={() => onSelect(language)}
                        >
                            <Text
                                className={`text-base ${activeLyrics === language ? "text-primary" : "text-white"}`}
                            >
                                {LANGUAGE_LABELS[language]}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </Modal>
    );
}