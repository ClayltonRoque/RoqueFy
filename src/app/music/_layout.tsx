import {
    MUSIC_DETAIL_HEADER_HEIGHT,
    MUSIC_EXPANDED_PLAYER_HEIGHT,
} from "@/src/components/Music/musicLayout";
import DetailsScreen from "@/src/components/Music/Screen/Details";
import DownloadScreen from "@/src/components/Music/Screen/DownloadButton";
import LyricsScreen from "@/src/components/Music/Screen/Lyrics";
import { musicDetailsFromRouteParams } from "@/src/services/musicNavigation";
import { useAppSelector } from "@/src/store/hooks";
import { Feather } from "@expo/vector-icons";
import { Stack, useGlobalSearchParams, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type ActiveTab = "lyrics" | "details";

export default function MusicLayout() {
    const pathname = usePathname();
    const params = useGlobalSearchParams();

    const currentMusic = useAppSelector(
        (state) => state.player.queue[state.player.currentIndex]
    );
    const [activeTab, setActiveTab] = useState<ActiveTab>("lyrics");
    const routeMusic = musicDetailsFromRouteParams(params);

    const music =
        currentMusic?.id === routeMusic.id ? currentMusic : routeMusic;

    useEffect(() => {
        setActiveTab("lyrics");
    }, [music.id]);

    const isDetailsRoute = pathname.startsWith("/music/");

    const panelTop =
        MUSIC_DETAIL_HEADER_HEIGHT +
        (currentMusic ? MUSIC_EXPANDED_PLAYER_HEIGHT : 0);

    return (
        <View className="flex-1">
            <Stack screenOptions={{ headerShown: false }} />
            {isDetailsRoute ? (
                <View
                    className="absolute bottom-0 left-0 right-0"
                    style={{ top: panelTop }}
                >
                    <MusicDetailPanel
                        activeTab={activeTab}
                        musicId={music.id}
                        title={music.title}
                        author={music.author}
                        link={music.link}
                        thumbnail={music.thumbnail}
                        viewCount={music.viewCount}
                        likeCount={music.likeCount}
                        commentCount={music.commentCount}
                        onChangeTab={setActiveTab}
                    />
                </View>
            ) : null}
        </View>
    );
}

function MusicDetailPanel({
    activeTab,
    musicId,
    title,
    author,
    link,
    thumbnail,
    viewCount,
    likeCount,
    commentCount,
    onChangeTab,
}: {
    activeTab: ActiveTab;
    musicId: string;
    title: string;
    author: string;
    link: string;
    thumbnail: string;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    onChangeTab: (tab: ActiveTab) => void;
}) {
    return (
        <>
            <View className="flex-1 bg-[#22223b]">
                <View className={activeTab === "lyrics" ? "flex-1" : "hidden"}>
                    <LyricsScreen musicId={musicId} title={title} author={author} />
                </View>
                <View className={activeTab === "details" ? "flex-1" : "hidden"}>
                    <DetailsScreen
                        author={author}
                        commentCount={commentCount}
                        likeCount={likeCount}
                        link={link}
                        thumbnail={thumbnail}
                        title={title}
                        viewCount={viewCount}
                    />
                </View>
            </View>

            <View className="flex-row border-t border-[#3c3c3c] bg-[#1c1c1c]">
                <TouchableOpacity
                    accessibilityRole="tab"
                    accessibilityState={{ selected: activeTab === "lyrics" }}
                    className="flex-1 items-center justify-center gap-1 py-3"
                    onPress={() => onChangeTab("lyrics")}
                >
                    <Feather
                        name="music"
                        size={22}
                        color={activeTab === "lyrics" ? "#c116c8" : "#fff"}
                    />
                    <Text
                        className={`text-xs ${activeTab === "lyrics" ? "text-primary" : "text-white"}`}
                    >
                        Letra
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    accessibilityRole="tab"
                    accessibilityState={{ selected: activeTab === "details" }}
                    className="flex-1 items-center justify-center gap-1 py-3"
                    onPress={() => onChangeTab("details")}
                >
                    <Feather
                        name="info"
                        size={22}
                        color={activeTab === "details" ? "#c116c8" : "#fff"}
                    />
                    <Text
                        className={`text-xs ${activeTab === "details" ? "text-primary" : "text-white"}`}
                    >
                        Detalhes
                    </Text>
                </TouchableOpacity>
                <DownloadScreen link={link} />
            </View>
        </>
    );
}