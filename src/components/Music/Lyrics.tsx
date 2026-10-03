import { searchLyrics } from "@/src/services/lrclibApi";
import { useAppSelector } from "@/src/store/hooks";
import type { LyricsLanguage, LyricsSet } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { toRomaji } from "wanakana";
import MusicSelectLanguageModal from "./SelectLanguageModal";
import MusicUpdateLyricsModal from "./UpdateLyricsModal";

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";

type MusicLyricsProps = {
    musicId: string;
    title: string;
    author: string;
};

export default function MusicLyrics({ musicId, title, author }: MusicLyricsProps) {
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const playbackPositionMs = useAppSelector((state) => state.player.playbackPositionMs);
    const [lyrics, setLyrics] = useState<Partial<LyricsSet>>({});
    const [lyricsTitle, setLyricsTitle] = useState(title);
    const [lyricsAuthor, setLyricsAuthor] = useState(author);
    const [lyricsLoading, setLyricsLoading] = useState(false);
    const [activeLyrics, setActiveLyrics] = useState<LyricsLanguage>("native");
    const [languageModalVisible, setLanguageModalVisible] = useState(false);
    const [searchModalVisible, setSearchModalVisible] = useState(false);
    const lyricsScrollRef = useRef<ScrollView>(null);
    const lyricLineOffsets = useRef<number[]>([]);

    const fetchLyrics = useCallback(async (nextTitle: string, nextAuthor: string) => {
        const normalizedTitle = nextTitle.trim();
        const normalizedAuthor = nextAuthor.trim();
        if (!normalizedTitle || !normalizedAuthor) return;

        setLyricsLoading(true);
        setLyricsTitle(normalizedTitle);
        setLyricsAuthor(normalizedAuthor);
        try {
            const foundLyrics = await searchLyrics(normalizedTitle, normalizedAuthor);

            if (foundLyrics.native) {
                setLyrics(foundLyrics);
                setActiveLyrics("native");
                setSearchModalVisible(false);
            } else {
                setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });
            }
        } catch (error) {
            setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });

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
    const isCurrentTrack = queue[currentIndex]?.id === musicId;
    const syncedLyrics = lyrics.syncedLyrics ?? [];
    const activeLineIndex = isCurrentTrack
        ? syncedLyrics.reduce(
            (activeIndex, line, index) =>
                line.startMs <= playbackPositionMs ? index : activeIndex,
            -1,
        )
        : -1;

    useEffect(() => {
        const lineOffset = lyricLineOffsets.current[activeLineIndex];
        if (lineOffset !== undefined) {
            lyricsScrollRef.current?.scrollTo({ y: Math.max(0, lineOffset - 100), animated: true });
        }
    }, [activeLineIndex]);

    return (
        <View className="flex-1 px-4 py-5">
            <ScrollView ref={lyricsScrollRef} className="flex-1 w-full">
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
                    {lyricsLoading ? (
                        <Text className="px-3 pb-2 text-center text-xl leading-6 text-[#ccc]">
                            Buscando letra...
                        </Text>
                    ) : syncedLyrics.length ? (
                        <View className="w-full items-center px-3 pb-2">
                            {syncedLyrics.map((line, index) => (
                                <Text
                                    key={`${line.startMs}-${index}`}
                                    className={`py-1 text-center text-xl leading-7 ${index === activeLineIndex ? "font-bold text-white" : "text-[#999]"}`}
                                    onLayout={(event) => {
                                        lyricLineOffsets.current[index] = event.nativeEvent.layout.y;
                                        if (index === activeLineIndex) {
                                            lyricsScrollRef.current?.scrollTo({
                                                y: Math.max(0, event.nativeEvent.layout.y - 100),
                                                animated: false,
                                            });
                                        }
                                    }}
                                >
                                    {activeLyrics === "romanized" ? toRomaji(line.text) : line.text}
                                </Text>
                            ))}
                        </View>
                    ) : (
                        <Text className="px-3 pb-2 text-center text-xl leading-6 text-[#ccc]">
                            {currentLyrics || "Letra não disponível."}
                        </Text>
                    )}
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