import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";

export async function fetchDownloadUrl(youtubeUrl: string): Promise<string> {
  const response = await fetch("https://94634a31d180.ngrok-free.app/baixar", {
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

    // Solicita permissão de escrita na galeria (WRITE_EXTERNAL_STORAGE)
    const { status, granted } = await MediaLibrary.requestPermissionsAsync(
      true
    );

    if (status !== "granted" && !granted) {
      throw new Error("Permissão para acessar a galeria negada");
    }

    const asset = await MediaLibrary.createAssetAsync(downloadRes.uri);

    let album = await MediaLibrary.getAlbumAsync("RoqueFY/Musics");

    if (!album) {
      let rootAlbum = await MediaLibrary.getAlbumAsync("RoqueFY");

      if (!rootAlbum) { 
        rootAlbum = await MediaLibrary.createAlbumAsync(
          "RoqueFY",
          asset,
          false
        );
      }
      album = await MediaLibrary.createAlbumAsync(
        "RoqueFY/Musics",
        asset,
        false
      );
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }
  } catch (error) {
    console.log(
      "Erro ao baixar",
      error instanceof Error ? error.message : error
    );
    throw error;
  }
}
