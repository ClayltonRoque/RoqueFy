import MusicDetails from "@/src/components/Music/Details";
import MusicDownloadButton from "@/src/components/Music/DownloadButton";
import MusicLyrics from "@/src/components/Music/Lyrics";
import { Feather } from "@expo/vector-icons";
import Animated, {
    interpolate,
    useAnimatedStyle,
    type SharedValue,
} from "react-native-reanimated";
import { Text, TouchableOpacity, View } from "react-native";

type ActiveTab = "lyrics" | "details";

type MusicDetailPanelProps = {
    expanded: boolean;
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
};

export type { ActiveTab };

export function MusicDetailHeader({
    expanded,
    expansion,
    onBack,
}: {
    expanded: boolean;
    expansion: SharedValue<number>;
    onBack: () => void;
}) {
    const animatedStyle = useAnimatedStyle(() => ({
        height: interpolate(expansion.value, [0, 1], [0, 48]),
        opacity: expansion.value,
        overflow: "hidden",
    }));

    return (
        <Animated.View
            className="flex-row items-center justify-between px-4"
            pointerEvents={expanded ? "auto" : "none"}
            style={animatedStyle}
        >
            <TouchableOpacity
                accessibilityLabel="Voltar"
                className="p-2"
                onPress={onBack}
            >
                <Feather name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <Text className="flex-1 text-center text-lg font-bold text-white">
                Detalhes da Música
            </Text>
            <View className="w-10" />
        </Animated.View>
    );
}

export default function MusicDetailPanel({
    expanded,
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
}: MusicDetailPanelProps) {
    if (!expanded) return null;

    return (
        <>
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
                <MusicDownloadButton link={link} />
            </View>
        </>
    );
}
