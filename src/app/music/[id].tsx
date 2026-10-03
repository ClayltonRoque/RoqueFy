import MusicDetails from "@/src/components/Music/Details";
import MusicDownloadButton from "@/src/components/Music/DownloadButton";
import MusicLyrics from "@/src/components/Music/Lyrics";
import { getYouTubeId } from "@/src/services/youtubeApi";
import { useAppDispatch } from "@/src/store/hooks";
import { ensureCurrentMusic } from "@/src/store/playerSlice";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type ActiveTab = "lyrics" | "details";

export default function MusicDetailScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [activeTab, setActiveTab] = useState<ActiveTab>("lyrics");

    const id = String(params.id ?? "");
    const title = String(params.title ?? "");
    const author = String(params.author ?? "");
    const link = String(params.link ?? "");
    const thumbnail = String(params.thumbnail ?? "");
    const viewCount = Number(params.viewCount) || 0;
    const likeCount = Number(params.likeCount) || 0;
    const commentCount = Number(params.commentCount) || 0;
    const musicId = id || getYouTubeId(link) || link;

    useEffect(() => {
        if (!musicId) return;

        dispatch(ensureCurrentMusic({
            id: musicId,
            title,
            author,
            link,
            thumbnail,
            viewCount,
            likeCount,
            commentCount,
            playlists: [],
            playCount: 0,
            lastPlayed: "",
            addedAt: "",
            isDownloaded: false,
        }));
    }, [author, commentCount, dispatch, likeCount, link, musicId, thumbnail, title, viewCount]);

    return (
        <View className="flex-1 bg-[#22223b]">
            <View className="flex-row items-center justify-between px-4 py-3">
                <TouchableOpacity
                    accessibilityLabel="Voltar"
                    className="p-2"
                    onPress={() => router.back()}
                >
                    <Feather name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>
                <Text className="flex-1 text-center text-lg font-bold text-white">
                    Detalhes da Música
                </Text>
                <View className="w-10" />
            </View>

            <View className="flex-1 bg-[#22223b]">
                <View className={activeTab === "lyrics" ? "flex-1" : "hidden"}>
                    <MusicLyrics musicId={musicId} title={title} author={author} />
                </View>
                <View className={activeTab === "details" ? "flex-1" : "hidden"}>
                    <MusicDetails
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
                    onPress={() => setActiveTab("lyrics")}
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
                    onPress={() => setActiveTab("details")}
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
                <MusicDownloadButton link={link} />
            </View>
        </View>
    );
}