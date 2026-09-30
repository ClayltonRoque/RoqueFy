import { baixarArquivo, fetchDownloadUrl } from "@/src/services/ytdlpApi";
import { Feather } from "@expo/vector-icons";
import { Alert, Text, TouchableOpacity } from "react-native";

type DownloadButtonProps = {
    link: string;
};

export default function MusicDownloadButton({ link }: DownloadButtonProps) {
    async function handleDownload() {
        try {
            if (!link) throw new Error("Link não disponível");
            const downloadUrl = await fetchDownloadUrl(link);
            await baixarArquivo(downloadUrl);
            Alert.alert("Sucesso", "Música baixada com sucesso!");
        } catch (error) {
            const message =
                error instanceof Error ? error.message : "Falha ao conectar ao servidor.";
            Alert.alert("Erro", message);
        }
    }

    return (
        <TouchableOpacity
            className="flex-1 items-center justify-center gap-1 py-3"
            onPress={handleDownload}
        >
            <Feather name="download" size={22} color="#fff" />
            <Text className="text-xs text-white">Baixar</Text>
        </TouchableOpacity>
    );
}