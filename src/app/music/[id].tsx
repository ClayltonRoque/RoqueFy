import MusicDetails from "@/src/components/Music/Details";
import MusicDownloadButton from "@/src/components/Music/DownloadButton";
import MusicLyrics from "@/src/components/Music/Lyrics";
import MusicYoutubePlayer from "@/src/components/Music/YoutubePlayer";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

type ActiveTab = "lyrics" | "details";

export default function MusicDetailScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<ActiveTab>("lyrics");

    const title = String(params.title ?? "");
    const author = String(params.author ?? "");
    const link = String(params.link ?? "");
    const thumbnail = String(params.thumbnail ?? "");
    const viewCount = String(params.viewCount ?? "");
    const likeCount = String(params.likeCount ?? "");
    const commentCount = String(params.commentCount ?? "");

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

            <MusicYoutubePlayer link={link} />

            <View className="flex-1 bg-[#22223b]">
                <View className={activeTab === "lyrics" ? "flex-1" : "hidden"}>
                    <MusicLyrics title={title} author={author} />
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