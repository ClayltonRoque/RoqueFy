import * as FileSystem from "expo-file-system/legacy";

export const MUSICS_DIR = FileSystem.documentDirectory + "Musics/";
export const PLAYLISTS_DIR = FileSystem.documentDirectory + "Playlists/";

export async function ensureDir(dirUri: string) {
  const dirInfo = await FileSystem.getInfoAsync(dirUri);

  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dirUri, {
      intermediates: true,
    });
  }

  return dirUri;
}

export async function saveMusic(
  filePath: string,
  fileName: string
): Promise<string> {
  // Caminho público para Download (Android)
  const downloadDir = FileSystem.documentDirectory;
  const finalPath = `${downloadDir}Download/${fileName}`;

  // Garante que a pasta Download existe
  try {
    await FileSystem.makeDirectoryAsync(`${downloadDir}Download/`, {
      intermediates: true,
    });
  } catch (e) {
    console.log("Erro ao criar diretório Download:", e);
  }

  console.log("Moving file from", filePath, "to", finalPath);
  await FileSystem.copyAsync({
    from: filePath,
    to: finalPath,
  });
  return finalPath;
}

export async function saveMusicToPlaylist(
  playlistName: string,
  fileName: string
): Promise<string> {
  await ensureDir(PLAYLISTS_DIR);

  const sourcePath = `${MUSICS_DIR}${fileName}`;

  const playlistDir = await ensureDir(`${PLAYLISTS_DIR}${playlistName}/`);

  const finalPath = `${playlistDir}${fileName}`;

  await FileSystem.moveAsync({
    from: sourcePath,
    to: finalPath,
  });

  return finalPath;
}
