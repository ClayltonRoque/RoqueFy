import { File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";
import { Alert } from "react-native";

export async function fetchDownloadUrl(youtubeUrl: string): Promise<string> {
  const response = await fetch("https://1812bb20327e.ngrok-free.app/baixar", {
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
    const response = await fetch(downloadUrl);
    const src = new File(Paths.cache, fileName);
    src.write(await response.bytes());
    await saveFile(src.uri);
  } catch (e: any) {
    Alert.alert("Erro ao baixar", e.message);
  }
}

export async function saveFile(uri: string) {
  await shareAsync(uri);
}
