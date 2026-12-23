import { searchLyrics as searchGeniusLyrics } from "@/src/services/geniusApi";
import { searchLyrics as searchLrcLibLyrics } from "@/src/services/lrclibApi";
import {
    isLyricaSearchEnabled,
    searchLyricaLyrics,
} from "@/src/services/lyricaApi";
import {
    MAX_LYRICS_FILE_SIZE_BYTES,
    parseLyricsFileContent,
} from "@/src/services/lyricsFileService";
import {
    findMusicInLibrary,
    updateMusicDuration,
    updateMusicLyrics,
} from "@/src/services/musicService";
import { fetchYouTubeData } from "@/src/services/youtubeApi";
import * as DocumentPicker from "expo-document-picker";
import { File as ExpoFile } from "expo-file-system";
import { useAppSelector } from "@/src/store/hooks";
import type { LyricsLanguage, LyricsSet, Music } from "@/src/types/main";
import { Feather } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { toRomaji } from "wanakana";
import SelectLanguageModal from "../Modal/SelectLanguage";
import UpdateLyricsModal from "../Modal/UpdateLyrics";

type MusicLyricsProps = {
    musicId: string;
    title: string;
    author: string;
};

const LYRICS_NOT_FOUND_MESSAGE = "Letra não encontrada.";

function hasLyricsContent(lyrics?: Partial<LyricsSet>) {
    const hasText = [
        lyrics?.native,
        lyrics?.romanized,
        lyrics?.english,
        lyrics?.español,
        lyrics?.русский,
    ].some((text) =>
        Boolean(text?.trim() && text !== LYRICS_NOT_FOUND_MESSAGE)
    );

    return (
        hasText ||
        Boolean(lyrics?.syncedLyrics?.length) ||
        Object.values(lyrics?.syncedLyricsByLanguage ?? {}).some(
            (lines) => Boolean(lines?.length)
        )
    );
}

function getFirstLyricsLanguage(lyrics: LyricsSet): LyricsLanguage {
    const languages: LyricsLanguage[] = [
        "native",
        "romanized",
        "english",
        "español",
        "русский",
    ];

    return languages.find((language) => {
        const text = lyrics[language];
        return Boolean(text?.trim() && text !== LYRICS_NOT_FOUND_MESSAGE);
    }) ?? "native";
}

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
    const [trackDurationSeconds, setTrackDurationSeconds] = useState<number>();
    const [lyricsTitle, setLyricsTitle] = useState(title);
    const [lyricsAuthor, setLyricsAuthor] = useState(author);
    const [lyricsLoading, setLyricsLoading] = useState(false);
    const [importingLyrics, setImportingLyrics] = useState(false);

    const [hasGeniusRomanized, setHasGeniusRomanized] = useState(false);
    const [activeLyrics, setActiveLyrics] = useState<LyricsLanguage>("native");
    const [languageModalVisible, setLanguageModalVisible] = useState(false);
    const [searchModalVisible, setSearchModalVisible] = useState(false);

    const lyricsScrollRef = useRef<ScrollView>(null);
    const lyricLineOffsets = useRef<number[]>([]);
    const lyricsRequestIdRef = useRef(0);
    const currentMusic = queue[currentIndex];
    const currentMusicDurationSeconds = currentMusic?.durationSeconds;
    const currentMusicLink = currentMusic?.link;
    const isCurrentTrack = currentMusic?.id === musicId;

    const fetchLyrics = useCallback(async (
        nextTitle: string,
        nextAuthor: string,
        durationSeconds?: number,
        preserveExisting = false,
        requestId?: number,
    ): Promise<LyricsSet | null> => {
        const normalizedTitle = nextTitle.trim();
        const normalizedAuthor = nextAuthor.trim();
        const isCurrentRequest = () =>
            requestId === undefined || requestId === lyricsRequestIdRef.current;

        if (!normalizedTitle || !normalizedAuthor) return null;

        if (isCurrentRequest()) {
            setLyricsLoading(true);
            setLyricsTitle(normalizedTitle);
            setLyricsAuthor(normalizedAuthor);
        }

        try {
            const { native, romanized, syncedLyrics } = await searchLrcLibLyrics(
                normalizedTitle,
                normalizedAuthor,
                durationSeconds,
            );
            if (!isCurrentRequest()) return null;

            let lyricaLyrics: LyricsSet | null = null;
            if (
                isLyricaSearchEnabled &&
                (!native.trim() || !syncedLyrics?.length)
            ) {
                try {
                    lyricaLyrics = await searchLyricaLyrics(
                        normalizedTitle,
                        normalizedAuthor,
                        durationSeconds,
                    );
                } catch (error) {
                    if (isCurrentRequest()) {
                        console.warn("Lyrica lyrics fallback failed.", error);
                    }
                }
            }
            if (!isCurrentRequest()) return null;

            const resolvedNative =
                native.trim() ? native : lyricaLyrics?.native || "";
            const resolvedRomanized =
                romanized.trim() ? romanized : lyricaLyrics?.romanized || "";
            const resolvedSyncedLyrics =
                syncedLyrics?.length
                    ? syncedLyrics
                    : lyricaLyrics?.syncedLyrics ?? [];
            const initialLyrics = createInitialLyrics(
                resolvedNative,
                resolvedRomanized,
                resolvedSyncedLyrics,
            );

            if (!preserveExisting && isCurrentRequest()) {
                setLyrics({
                    ...initialLyrics,
                    native: resolvedNative || LYRICS_NOT_FOUND_MESSAGE,
                });
                setHasGeniusRomanized(false);
            }

            if (resolvedNative && isCurrentRequest()) {
                setActiveLyrics("native");
                setSearchModalVisible(false);
            }

            const geniusLyrics = await searchGeniusLyrics(
                normalizedTitle,
                normalizedAuthor,
                resolvedSyncedLyrics,
            );
            if (!isCurrentRequest()) return null;

            const updatedLyrics: LyricsSet = {
                ...initialLyrics,
                native: resolvedNative || LYRICS_NOT_FOUND_MESSAGE,
                romanized:
                    geniusLyrics.romanized || initialLyrics.romanized || "",
                english: geniusLyrics.english || "",
                español: geniusLyrics.español || "",
                русский: geniusLyrics.русский || "",
                syncedLyricsByLanguage: geniusLyrics.syncedLyricsByLanguage,
            };
            const hasLyrics = hasLyricsContent(updatedLyrics);
            if ((hasLyrics || !preserveExisting) && isCurrentRequest()) {
                setLyrics(updatedLyrics);
                setHasGeniusRomanized(Boolean(geniusLyrics.romanized));
            }
            if (hasLyrics && isCurrentRequest()) {
                setActiveLyrics(getFirstLyricsLanguage(updatedLyrics));
            }
            return hasLyrics ? updatedLyrics : null;
        } catch {
            if (!preserveExisting && isCurrentRequest()) {
                setLyrics({ native: LYRICS_NOT_FOUND_MESSAGE, romanized: "" });
                setHasGeniusRomanized(false);
            }
            return null;
        } finally {
            if (isCurrentRequest()) setLyricsLoading(false);
        }
    }, []);

    const updateLyrics = useCallback(async (nextTitle: string, nextAuthor: string) => {
        const requestId = ++lyricsRequestIdRef.current;
        const durationSeconds =
            trackDurationSeconds ??
            (isCurrentTrack && currentMusicDurationSeconds
                ? currentMusicDurationSeconds
                : undefined);
        const updatedLyrics = await fetchLyrics(
            nextTitle,
            nextAuthor,
            durationSeconds,
            false,
            requestId
        );
        if (!updatedLyrics || requestId !== lyricsRequestIdRef.current) return;

        try {
            await updateMusicLyrics(musicId, updatedLyrics, {
                title: nextTitle.trim(),
                author: nextAuthor.trim(),
            }, "search");
        } catch (error) {
            Alert.alert(
                "Erro",
                error instanceof Error
                    ? `A letra foi encontrada, mas não foi possível salvá-la: ${error.message}`
                    : "A letra foi encontrada, mas não foi possível salvá-la."
            );
        }
    }, [currentMusicDurationSeconds, fetchLyrics, isCurrentTrack, musicId, trackDurationSeconds]);

    async function importLyricsFromFile() {
        if (importingLyrics) return;

        let invalidatedRequest = false;
        setImportingLyrics(true);
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: "*/*",
                copyToCacheDirectory: true,
                multiple: false,
            });
            if (result.canceled) return;

            const asset = result.assets[0];
            if (!asset) {
                throw new Error("Nenhum arquivo foi selecionado.");
            }
            if (asset.size !== undefined && asset.size > MAX_LYRICS_FILE_SIZE_BYTES) {
                throw new Error("O arquivo de letra excede o limite de 1 MB.");
            }

            const contents = await new ExpoFile(asset.uri).text();
            const importedLyrics = parseLyricsFileContent(asset.name, contents);
            ++lyricsRequestIdRef.current;
            invalidatedRequest = true;
            await updateMusicLyrics(musicId, importedLyrics, undefined, "file");

            setLyrics(importedLyrics);
            setLyricsLoading(false);
            setHasGeniusRomanized(false);
            setActiveLyrics("native");
            setSearchModalVisible(false);
        } catch (error) {
            if (invalidatedRequest) setLyricsLoading(false);
            Alert.alert(
                "Não foi possível importar a letra",
                error instanceof Error
                    ? error.message
                    : "Verifique o arquivo e tente novamente."
            );
        } finally {
            setImportingLyrics(false);
        }
    }

    useEffect(() => {
        let isActive = true;
        const requestId = ++lyricsRequestIdRef.current;

        async function loadLyrics() {
            setLyricsLoading(true);
            setTrackDurationSeconds(undefined);
            let savedMusic: Music | undefined;
            try {
                savedMusic = await findMusicInLibrary(musicId);
            } catch (error) {
                if (isActive) {
                    Alert.alert(
                        "Erro",
                        error instanceof Error
                            ? `Não foi possível carregar a letra salva: ${error.message}`
                            : "Não foi possível carregar a letra salva."
                    );
                }
            }
            if (!isActive || requestId !== lyricsRequestIdRef.current) return;

            const savedSearchTitle = savedMusic?.lyricsSearch?.title;
            const savedSearchAuthor = savedMusic?.lyricsSearch?.author;
            const searchTitle =
                typeof savedSearchTitle === "string" && savedSearchTitle.trim()
                    ? savedSearchTitle.trim()
                    : title;
            const searchAuthor =
                typeof savedSearchAuthor === "string" && savedSearchAuthor.trim()
                    ? savedSearchAuthor.trim()
                    : author;
            const savedLyrics = savedMusic?.lyrics;
            const preserveSavedLyrics = hasLyricsContent(savedLyrics);
            if (
                savedMusic?.lyricsSource === "file" &&
                preserveSavedLyrics &&
                savedLyrics
            ) {
                setTrackDurationSeconds(savedMusic.durationSeconds);
                setLyrics(savedLyrics);
                setHasGeniusRomanized(
                    Boolean(savedLyrics.syncedLyricsByLanguage?.romanized?.length)
                );
                setActiveLyrics(getFirstLyricsLanguage(savedLyrics));
                setLyricsLoading(false);
                return;
            }

            let durationSeconds =
                savedMusic?.durationSeconds ??
                (isCurrentTrack ? currentMusicDurationSeconds : undefined);

            if (!durationSeconds) {
                const musicLink =
                    savedMusic?.link ?? (isCurrentTrack ? currentMusicLink : undefined);
                if (musicLink) {
                    try {
                        const video = await fetchYouTubeData(musicLink);
                        durationSeconds = video.durationSeconds;
                        if (durationSeconds && savedMusic) {
                            try {
                                await updateMusicDuration(musicId, durationSeconds);
                            } catch (error) {
                                Alert.alert(
                                    "Aviso",
                                    error instanceof Error
                                        ? `Duração encontrada, mas não foi possível salvá-la: ${error.message}`
                                        : "Duração encontrada, mas não foi possível salvá-la."
                                );
                            }
                        }
                    } catch (error) {
                        Alert.alert(
                            "Aviso",
                            error instanceof Error
                                ? `Não foi possível obter a duração da música: ${error.message}`
                                : "Não foi possível obter a duração da música."
                        );
                    }
                }
            }
            if (!isActive || requestId !== lyricsRequestIdRef.current) return;
            setTrackDurationSeconds(durationSeconds);

            setLyricsTitle(searchTitle);
            setLyricsAuthor(searchAuthor);
            if (preserveSavedLyrics && savedLyrics) {
                setLyrics(savedLyrics);
                setHasGeniusRomanized(
                    Boolean(savedLyrics.syncedLyricsByLanguage?.romanized?.length)
                );
                setActiveLyrics(getFirstLyricsLanguage(savedLyrics));
            }

            const updatedLyrics = await fetchLyrics(
                searchTitle,
                searchAuthor,
                durationSeconds,
                preserveSavedLyrics,
                requestId
            );
            if (
                !isActive ||
                requestId !== lyricsRequestIdRef.current ||
                !savedMusic ||
                !updatedLyrics
            ) return;

            try {
                await updateMusicLyrics(musicId, updatedLyrics, {
                    title: searchTitle.trim(),
                    author: searchAuthor.trim(),
                }, "search");
            } catch (error) {
                if (isActive) {
                    Alert.alert(
                        "Erro",
                        error instanceof Error
                            ? `A letra foi encontrada, mas não foi possível salvá-la: ${error.message}`
                            : "A letra foi encontrada, mas não foi possível salvá-la."
                    );
                }
            }
        }

        void loadLyrics();
        return () => {
            isActive = false;
        };
    }, [
        author,
        currentMusicDurationSeconds,
        currentMusicLink,
        fetchLyrics,
        isCurrentTrack,
        musicId,
        title,
    ]);

    const currentLyrics = lyrics[activeLyrics];
    const hasCurrentLyrics = hasLyricsContent(lyrics);

    const isLyricsNotFound = lyrics.native === LYRICS_NOT_FOUND_MESSAGE;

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
                <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="Importar letra de arquivo"
                        accessibilityHint="Aceita arquivos LRC, SRT ou TXT."
                        className="flex-row items-center gap-2 rounded-full bg-[#2a2a40] px-3 py-2"
                        disabled={importingLyrics}
                        onPress={() => void importLyricsFromFile()}
                    >
                        {importingLyrics ? (
                            <ActivityIndicator size="small" color="#d84bdd" />
                        ) : (
                            <Feather name="upload" size={15} color="#d84bdd" />
                        )}
                        <Text className="text-xs text-white">Importar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        accessibilityLabel="Selecionar idioma da letra"
                        className="flex-row items-center gap-2 rounded-full bg-[#2a2a40] px-3 py-2"
                        onPress={() => setLanguageModalVisible(true)}
                    >
                        <Feather name="globe" size={15} color="#d84bdd" />
                        <Text className="text-xs text-white">{activeLyrics}</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <ScrollView ref={lyricsScrollRef} className="flex-1 w-full">
                <View className="items-center gap-2 px-1 pb-4 pt-2">
                    {lyricsLoading ? (
                        hasCurrentLyrics ? (
                            <Text className="pb-2 text-center text-xs text-white/45">
                                Atualizando letra...
                            </Text>
                        ) : (
                            <Text className="px-3 pb-2 text-center text-xl leading-6 text-[#ccc]">
                                Buscando letra...
                            </Text>
                        )
                    ) : null}
                    {(!lyricsLoading || hasCurrentLyrics) && activeSyncedLyrics.length ? (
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
                    ) : null}
                    {(!lyricsLoading || hasCurrentLyrics) && !activeSyncedLyrics.length ? (
                        <Text className="px-3 pb-2 pt-8 text-center text-lg leading-7 text-white/55">
                            {currentLyrics || "Letra não disponível."}
                        </Text>
                    ) : null}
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
                onSearch={updateLyrics}
                title={lyricsTitle}
                visible={searchModalVisible}
            />
        </View>
    );
}

export default memo(MusicLyrics);