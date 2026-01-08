import RNFS from "react-native-fs";

export const MUSICS_DIR = `${RNFS.DocumentDirectoryPath}/Musics`;
export const PLAYLISTS_DIR = `${RNFS.DocumentDirectoryPath}/Playlists`;

export async function ensureMusicsDir() {
  const exists = await RNFS.exists(MUSICS_DIR);

  if (!exists) {
    await RNFS.mkdir(MUSICS_DIR);
  }
}

export async function ensurePlaylistsDir() {
  const exists = await RNFS.exists(PLAYLISTS_DIR);

  if (!exists) {
    await RNFS.mkdir(PLAYLISTS_DIR);
  }
}

export async function ensurePlaylistFolder(
  playlistName: string
): Promise<string> {
  const playlistFolder = `${PLAYLISTS_DIR}/${playlistName}`;
  const exists = await RNFS.exists(playlistFolder);

  if (!exists) {
    await RNFS.mkdir(playlistFolder);
  }

  return playlistFolder;
}

export async function saveMusic(
  fileName: string,
  filePath: string
): Promise<string> {
  await ensureMusicsDir();

  const finalPath = `${MUSICS_DIR}/${fileName}`;

  await RNFS.moveFile(filePath, finalPath);

  return finalPath;
}

export async function saveMusicToPlaylist(
  playlistName: string,
  fileName: string,
  filePath: string
): Promise<string> {
  await ensurePlaylistsDir();

  const playlistFolder = await ensurePlaylistFolder(playlistName);

  const finalPath = `${playlistFolder}/${fileName}`;

  await RNFS.moveFile(filePath, finalPath);

  return finalPath;
}
