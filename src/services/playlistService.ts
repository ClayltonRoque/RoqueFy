import { fetchYouTubePlaylistData } from "@/src/services/youtubeApi";
import type { Music, Playlist } from "@/src/types/main";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PLAYLISTS_KEY = "playlists";
const MUSICS_KEY = "musics";

async function readList<T>(key: string): Promise<T[]> {
    const stored = await AsyncStorage.getItem(key);
    if (!stored) return [];

    const parsed: any = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
        throw new Error(`Os dados salvos em ${key} são inválidos.`);
    }

    return parsed as T[];
}

export function getPlaylists(): Promise<Playlist[]> {
    return readList<Playlist>(PLAYLISTS_KEY);
}

function updateMusicPlaylistReference(
  music: Music,
  playlistId: string,
  title?: string
): Music {
    const playlists = (music.playlists ?? []).flatMap((playlist) => {
        if (playlist.id !== playlistId) {
            return [playlist];
        }
        
        return title === undefined ? [] : [{ ...playlist, title }];
    });

  return { ...music, playlists };
}

export async function addPlaylist(link: string): Promise<Playlist> {
    const playlists = await readList<Playlist>(PLAYLISTS_KEY);
    
    const existing = playlists.find((playlist) => playlist.id === link);

    if (existing) {
        throw new Error("Esta playlist já foi adicionada.");
    }

    let data = await fetchYouTubePlaylistData(link);

    const items = [...data.items];

    let nextPageToken = data.nextPageToken;

    while (nextPageToken) {
        data = await fetchYouTubePlaylistData(link, nextPageToken);
        items.push(...data.items);
        nextPageToken = data.nextPageToken;
    }

    const playlist: Playlist = {
        id: link,
        title: data.title,
        items,
        totalItems: data.totalItems,
        playCount: 0,
        lastPlayed: 0,
        addedAt: Date.now(),
        isDownloaded: false,
    };

    await AsyncStorage.setItem(
        PLAYLISTS_KEY,
        JSON.stringify([...playlists, playlist])
    );

    return playlist;
}

export async function deletePlaylist(playlistId: string): Promise<Playlist[]> {
    const playlists = await readList<Playlist>(PLAYLISTS_KEY);
    
    const updated = playlists
        .filter((playlist) => playlist.id !== playlistId)
        .map((playlist) => ({
        ...playlist,
        items: (playlist.items ?? []).map((music) =>
            updateMusicPlaylistReference(music, playlistId)
        ),
        }));
    
    if (updated.length === playlists.length) {
        throw new Error("A playlist não foi encontrada.");
    }

    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));

    const storedMusics = await AsyncStorage.getItem(MUSICS_KEY);

    if (storedMusics) {
        const musics: Music[] = await readList(MUSICS_KEY);
        const updatedMusics = musics.map((music) =>
        updateMusicPlaylistReference(music, playlistId)
        );
        await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(updatedMusics));
    }

    return updated;
}

export async function updatePlaylistTitle(
  playlistId: string,
  title: string
): Promise<Playlist> {
    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
        throw new Error("O título da playlist não pode ficar vazio.");
    }

    const playlists = await readList<Playlist>(PLAYLISTS_KEY);

    const playlistIndex = playlists.findIndex((item) => item.id === playlistId);

    if (playlistIndex < 0) {
        throw new Error("A playlist não foi encontrada.");
    }

    const playlist = playlists[playlistIndex];

    const updatedPlaylist = {
        ...playlist,
        title: normalizedTitle,
        items: (playlist.items ?? []).map((music) =>
        updateMusicPlaylistReference(music, playlistId, normalizedTitle)
        ),
    };

    playlists[playlistIndex] = updatedPlaylist;

    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));

    const storedMusics = await AsyncStorage.getItem(MUSICS_KEY);

    if (storedMusics) {
        const musics: Music[] = await readList(MUSICS_KEY);

        const updatedMusics = musics.map((music) =>
        updateMusicPlaylistReference(music, playlistId, normalizedTitle)
        );

        await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(updatedMusics));
    }

    return updatedPlaylist;
}