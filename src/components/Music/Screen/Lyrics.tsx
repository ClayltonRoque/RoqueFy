import { searchLyrics as searchGeniusLyrics } from "@/src/services/geniusApi";
import { searchLyrics as searchLrcLibLyrics } from "@/src/services/lrclibApi";
import { useAppSelector } from "@/src/store/hooks";
import type { LyricsLanguage, LyricsSet } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { toRomaji } from "wanakana";
import SelectLanguageModal from "../Modal/SelectLanguage";
import UpdateLyricsModal from "../Modal/UpdateLyrics";

type MusicLyricsProps = {
    musicId: string;
    title: string;
    author: string;
};

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";

const formatPlaybackTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
};

const createInitialLyrics = (native: string, romanized: string, syncedLyrics: LyricsSet["syncedLyrics"]) => ({
    native,
    romanized,
    english: "",
    español: "",
    русский: "",
    syncedLyrics,
    syncedLyricsByLanguage: {},
});

const getActiveSyncedLyrics = (
    lyrics: Partial<LyricsSet>,
    language: LyricsLanguage,
    hasGeniusRomanized: boolean,
) => {
    if (language === "native") return lyrics.syncedLyrics ?? [];

    return lyrics.syncedLyricsByLanguage?.[language] ??
        (language === "romanized" && !hasGeniusRomanized ? lyrics.syncedLyrics ?? [] : []);
};

const getActiveLineIndex = (
    lines: NonNullable<LyricsSet["syncedLyrics"]>,
    isCurrentTrack: boolean,
    playbackPositionMs: number,
) => {
    if (!isCurrentTrack || !lines.length) return -1;

    return lines.reduce(
        (activeIndex, line, index) =>
            line.startMs <= playbackPositionMs ? index : activeIndex,
        -1,
    );
};

function MusicLyrics({ musicId, title, author }: MusicLyricsProps) {
    const queue = useAppSelector((state) => state.player.queue);
    const currentIndex = useAppSelector((state) => state.player.currentIndex);
    const playbackPositionMs = useAppSelector((state) => state.player.playbackPositionMs);

    const [lyrics, setLyrics] = useState<Partial<LyricsSet>>({});
    const [lyricsTitle, setLyricsTitle] = useState(title);
    const [lyricsAuthor, setLyricsAuthor] = useState(author);
    const [lyricsLoading, setLyricsLoading] = useState(false);

    const [hasGeniusRomanized, setHasGeniusRomanized] = useState(false);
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
            const { native, romanized, syncedLyrics } = await searchLrcLibLyrics(
                normalizedTitle,
                normalizedAuthor,
            );

            const initialLyrics = createInitialLyrics(native, romanized, syncedLyrics);

            setLyrics({
                ...initialLyrics,
                native: native || LYRICS_NOT_FOUND_MESSAGE,
            });
            setHasGeniusRomanized(false);

            if (native) {
                setActiveLyrics("native");
                setSearchModalVisible(false);
            }
            setLyricsLoading(false);

            const geniusLyrics = await searchGeniusLyrics(
                normalizedTitle,
                normalizedAuthor,
                syncedLyrics ?? [],
            );

            setLyrics((currentLyrics) => ({
                ...currentLyrics,
                romanized: geniusLyrics.romanized || currentLyrics.romanized || "",
                english: geniusLyrics.english || "",
                español: geniusLyrics.español || "",
                русский: geniusLyrics.русский || "",
                syncedLyricsByLanguage: geniusLyrics.syncedLyricsByLanguage,
            }));

            setHasGeniusRomanized(Boolean(geniusLyrics.romanized));
        } catch {
            setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });
            setHasGeniusRomanized(false);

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

    const activeSyncedLyrics = getActiveSyncedLyrics(lyrics, activeLyrics, hasGeniusRomanized);

    const shouldRomanizeSyncedLines = activeLyrics === "romanized" && !hasGeniusRomanized;

    const activeLineIndex = getActiveLineIndex(
        activeSyncedLyrics,
        isCurrentTrack,
        playbackPositionMs,
    );

    useEffect(() => {
        const lineOffset = lyricLineOffsets.current[activeLineIndex];
        if (lineOffset !== undefined) {
            lyricsScrollRef.current?.scrollTo({ y: Math.max(0, lineOffset - 100), animated: true });
        }
    }, [activeLineIndex]);

    return (
        <View className="flex-1 px-4 pt-3">
            <View className="mb-2 w-full flex-row items-center justify-between">
                <Text className="text-xs font-bold uppercase tracking-[2px] text-white/55">
                    Letra
                </Text>
                <TouchableOpacity
                    accessibilityLabel="Selecionar idioma da letra"
                    className="flex-row items-center gap-2 rounded-full bg-[#2a2a40] px-3 py-2"
                    onPress={() => setLanguageModalVisible(true)}
                >
                    <Feather name="globe" size={15} color="#d84bdd" />
                    <Text className="text-xs text-white">{activeLyrics}</Text>
                </TouchableOpacity>
            </View>
            <ScrollView ref={lyricsScrollRef} className="flex-1 w-full">
                <View className="items-center gap-2 px-1 pb-4 pt-2">
                    {lyricsLoading ? (
                        <Text className="px-3 pb-2 text-center text-xl leading-6 text-[#ccc]">
                            Buscando letra...
                        </Text>
                    ) : activeSyncedLyrics.length ? (
                        <View className="w-full items-center">
                            {activeSyncedLyrics.map((line, index) => (
                                <View
                                    key={`${line.startMs}-${index}`}
                                    className={`w-full flex-row items-center justify-center rounded-xl px-2 py-2 ${index === activeLineIndex ? "border-l-2 border-primary bg-primary/15" : ""}`}
                                    style={index === activeLineIndex ? {
                                        position: "relative",
                                        shadowColor: "#c116c8",
                                        shadowOpacity: 0.45,
                                        shadowRadius: 12,
                                        elevation: 5,
                                    } : undefined}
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
                                    <Text
                                        className={`flex-1 text-center text-xl leading-7 ${index === activeLineIndex ? "font-bold text-white" : "text-white/35"}`}
                                        style={index === activeLineIndex ? {
                                            paddingHorizontal: 52,
                                            textShadowColor: "#d84bdd",
                                            textShadowRadius: 12,
                                        } : undefined}
                                    >
                                        {shouldRomanizeSyncedLines ? toRomaji(line.text) : line.text}
                                    </Text>
                                    {index === activeLineIndex ? (
                                        <View
                                            style={{
                                                position: "absolute",
                                                right: 8,
                                                minWidth: 48,
                                                alignItems: "center",
                                                borderRadius: 999,
                                                borderWidth: 1,
                                                borderColor: "#d84bdd",
                                                backgroundColor: "#2b1938",
                                                paddingHorizontal: 8,
                                                paddingVertical: 5,
                                            }}
                                        >
                                            <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>
                                                {formatPlaybackTime(playbackPositionMs)}
                                            </Text>
                                        </View>
                                    ) : null}
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text className="px-3 pb-2 pt-8 text-center text-lg leading-7 text-white/55">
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

            <SelectLanguageModal
                activeLyrics={activeLyrics}
                lyrics={lyrics}
                onClose={() => setLanguageModalVisible(false)}
                onSelect={(language) => {
                    setActiveLyrics(language);
                    setLanguageModalVisible(false);
                }}
                visible={languageModalVisible}
            />
            <UpdateLyricsModal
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

export default memo(MusicLyrics);