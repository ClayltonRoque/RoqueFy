import { Linking, ScrollView, Text, View } from "react-native";

type MusicDetailsProps = {
    title: string;
    author: string;
    viewCount: string | number;
    likeCount: string | number;
    commentCount: string | number;
    thumbnail: string;
    link: string;
};

function formatNumber(value: string | number) {
    if (!value) return "-";
    const number = Number(value);
    return Number.isNaN(number) ? value : number.toLocaleString("pt-BR");
}

export default function MusicDetails({
    title,
    author,
    viewCount,
    likeCount,
    commentCount,
    thumbnail,
    link,
}: MusicDetailsProps) {
    return (
        <View className="flex-1 px-4 py-5">
            <ScrollView className="flex-1 w-full p-2">
                <Text className="mt-3 text-sm font-bold text-white">Título: {title}</Text>
                <Text className="mt-3 text-sm font-bold text-white">Autor: {author}</Text>
                <Text className="mt-3 text-sm font-bold text-white">
                    Visualizações: {formatNumber(viewCount)}
                </Text>
                <Text className="mt-3 text-sm font-bold text-white">
                    Curtidas: {formatNumber(likeCount)}
                </Text>
                <Text className="mt-3 text-sm font-bold text-white">
                    Comentários: {formatNumber(commentCount)}
                </Text>

                {thumbnail ? (
                    <View>
                        <Text className="mt-3 text-sm font-bold text-white">Link do thumbnail:</Text>
                        <Text
                            className="mt-1 text-xs text-blue-400 underline"
                            onPress={() => Linking.openURL(thumbnail)}
                        >
                            {thumbnail}
                        </Text>
                    </View>
                ) : null}
                {link ? (
                    <View>
                        <Text className="mt-3 text-sm font-bold text-white">Link do vídeo:</Text>
                        <Text
                            className="mt-1 text-xs text-blue-400 underline"
                            onPress={() => Linking.openURL(link)}
                        >
                            {link}
                        </Text>
                    </View>
                ) : null}
            </ScrollView>
        </View>
    );
}