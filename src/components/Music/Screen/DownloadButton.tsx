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
            accessibilityLabel="Baixar música"
            className="flex-1 items-center justify-center gap-1 py-2"
            onPress={handleDownload}
        >
            <Feather name="download" size={20} color="#b8b8c7" />
            <Text className="text-xs text-white/65">Baixar</Text>
        </TouchableOpacity>
    );
}