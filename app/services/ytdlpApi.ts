import * as FileSystem from "expo-file-system/legacy";
import { saveMusic } from "./fileManager";

export async function fetchDownloadUrl(youtubeUrl: string): Promise<string> {
  const response = await fetch("https://3dd9ff76c411.ngrok-free.app/baixar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: youtubeUrl }),
  });

  if (!response.ok) throw new Error("Erro ao requisitar download");

  const data = await response.json();

  if (!data.download_url) throw new Error("URL de download não encontrada");

  return data.download_url;
}

export async function baixarArquivo(downloadUrl: string) {
  const fileName = downloadUrl.split("/").pop() || "musica.mp3";
  try {
    const downloadRes = await FileSystem.downloadAsync(
      downloadUrl,
      FileSystem.cacheDirectory + fileName
    );

    console.log("Arquivo baixado para:", downloadRes.uri);

    await saveMusic(downloadRes.uri, fileName);
  } catch (e: any) {
    console.log("Erro ao baixar", e.message);
  }
}
