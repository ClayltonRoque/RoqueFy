import { searchLyrics } from "@/src/services/lrclibApi";
import type { LyricsLanguage, LyricsSet } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import MusicSelectLanguageModal from "./SelectLanguageModal";
import MusicUpdateLyricsModal from "./UpdateLyricsModal";

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";

type MusicLyricsProps = {
    title: string;
    author: string;
};

export default function MusicLyrics({ title, author }: MusicLyricsProps) {
    const [lyrics, setLyrics] = useState<Partial<LyricsSet>>({});
    const [lyricsTitle, setLyricsTitle] = useState(title);
    const [lyricsAuthor, setLyricsAuthor] = useState(author);
    const [lyricsLoading, setLyricsLoading] = useState(false);
    const [activeLyrics, setActiveLyrics] = useState<LyricsLanguage>("native");
    const [languageModalVisible, setLanguageModalVisible] = useState(false);
    const [searchModalVisible, setSearchModalVisible] = useState(false);

    const fetchLyrics = useCallback(async (nextTitle: string, nextAuthor: string) => {
        const normalizedTitle = nextTitle.trim();
        const normalizedAuthor = nextAuthor.trim();
        if (!normalizedTitle || !normalizedAuthor) return;

        console.log("[MusicDetails] fetchLyrics start", {
            title: normalizedTitle,
            author: normalizedAuthor,
        });

        setLyricsLoading(true);
        setLyricsTitle(normalizedTitle);
        setLyricsAuthor(normalizedAuthor);
        try {
            const foundLyrics = await searchLyrics(normalizedTitle, normalizedAuthor);
            console.log("[MusicDetails] lyrics received", foundLyrics);

            if (foundLyrics.native) {
                setLyrics(foundLyrics);
                setActiveLyrics("native");
                setSearchModalVisible(false);
            } else {
                setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });
            }
        } catch (error) {
            setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });
            console.log("[MusicDetails] Error fetching lyrics:", error);
        } finally {
            setLyricsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (title && author) {
            void fetchLyrics(title, author);
        }
    }, [author, fetchLyrics, title]);

    const currentLyrics = lyrics[activeLyrics];
    const isLyricsNotFound = lyrics.native === LYRICS_NOT_FOUND_MESSAGE;

    return (
        <View className="flex-1 px-4 py-5">
            <ScrollView className="flex-1 w-full">
                <View className="items-center px-2">
                    <View className="w-full flex-row items-center justify-end">
                        <TouchableOpacity
                            accessibilityLabel="Selecionar idioma da letra"
                            className="flex-row items-center gap-2 rounded-md bg-[#2a2a40] px-3 py-2"
                            onPress={() => setLanguageModalVisible(true)}
                        >
                            <Feather name="globe" size={16} color="#fff" />
                            <Text className="text-sm text-white">{activeLyrics}</Text>
                        </TouchableOpacity>
                    </View>
                    <Text className="my-4 text-center text-[22px] font-bold text-white">
                        {lyricsTitle}
                    </Text>
                    <Text className="px-3 pb-2 text-center text-xl leading-6 text-[#ccc]">
                        {lyricsLoading
                            ? "Buscando letra..."
                            : currentLyrics || "Letra não disponível."}
                    </Text>
                    {isLyricsNotFound && !lyricsLoading ? (
                        <TouchableOpacity
                            className="mt-6 flex-row items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3"
                            onPress={() => setSearchModalVisible(true)}
                        >
                            <Feather name="edit-3" size={18} color="#fff" />
                            <Text className="font-bold text-white">Atualizar busca da letra</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            </ScrollView>

            <MusicSelectLanguageModal
                activeLyrics={activeLyrics}
                lyrics={lyrics}
                onClose={() => setLanguageModalVisible(false)}
                onSelect={(language) => {
                    setActiveLyrics(language);
                    setLanguageModalVisible(false);
                }}
                visible={languageModalVisible}
            />
            <MusicUpdateLyricsModal
                author={lyricsAuthor}
                loading={lyricsLoading}
                onClose={() => setSearchModalVisible(false)}
                onSearch={fetchLyrics}
                title={lyricsTitle}
                visible={searchModalVisible}
            />
        </View>
    );
}