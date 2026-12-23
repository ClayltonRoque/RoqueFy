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

function normalizePlaylistMusic(
    value: unknown,
    playlistId: string,
    playlistTitle: string
): Music {
    if (typeof value !== "object" || value === null) {
        throw new Error("A playlist contém uma música inválida.");
    }

    const music = value as Partial<Music>;
    if (
        typeof music.id !== "string" ||
        typeof music.link !== "string" ||
        typeof music.author !== "string" ||
        typeof music.title !== "string"
    ) {
        throw new Error("A playlist contém uma música sem dados obrigatórios.");
    }

    const playlists = Array.isArray(music.playlists)
        ? music.playlists.filter(
            (item): item is { id: string; title: string } =>
                typeof item?.id === "string" && typeof item.title === "string"
        )
        : [];
    const playlistReference = playlists.find((item) => item.id === playlistId);
    const updatedPlaylists = playlistReference
        ? playlists.map((item) =>
            item.id === playlistId ? { ...item, title: playlistTitle } : item
        )
        : [...playlists, { id: playlistId, title: playlistTitle }];
    const lyrics =
        typeof music.lyrics === "object" && music.lyrics !== null
            ? music.lyrics
            : undefined;
    const lyricsSource =
        music.lyricsSource === "file" || music.lyricsSource === "search"
            ? music.lyricsSource
            : undefined;
    const savedLyricsSearch = music.lyricsSearch;
    const lyricsSearch =
        savedLyricsSearch &&
        typeof savedLyricsSearch.title === "string" &&
        typeof savedLyricsSearch.author === "string"
            ? {
                title: savedLyricsSearch.title,
                author: savedLyricsSearch.author,
            }
            : undefined;
    const thumbnailSmall =
        typeof music.thumbnailSmall === "string" ? music.thumbnailSmall : undefined;
    const thumbnailLarge =
        typeof music.thumbnailLarge === "string" ? music.thumbnailLarge : undefined;
    const durationSeconds =
        typeof music.durationSeconds === "number" &&
        Number.isFinite(music.durationSeconds) &&
        music.durationSeconds > 0
            ? music.durationSeconds
            : undefined;

    return {
        id: music.id,
        link: music.link,
        author: music.author,
        title: music.title,
        likeCount: Number(music.likeCount) || 0,
        viewCount: Number(music.viewCount) || 0,
        commentCount: Number(music.commentCount) || 0,
        thumbnail: typeof music.thumbnail === "string" ? music.thumbnail : "",
        thumbnailSmall,
        thumbnailLarge,
        ...(durationSeconds ? { durationSeconds } : {}),
        ...(lyrics ? { lyrics } : {}),
        ...(lyricsSource ? { lyricsSource } : {}),
        ...(lyricsSearch ? { lyricsSearch } : {}),
        playlists: updatedPlaylists,
        playCount: Number(music.playCount) || 0,
        lastPlayed: typeof music.lastPlayed === "string" ? music.lastPlayed : "",
        addedAt:
            typeof music.addedAt === "string" ? music.addedAt : new Date().toISOString(),
        isDownloaded: music.isDownloaded === true,
    };
}

function mergePlaylistItemsIntoLibrary(
    library: Music[],
    playlists: Playlist[]
): Music[] {
    const merged = [...library];

    for (const playlist of playlists) {
        for (const item of playlist.items ?? []) {
            const playlistMusic = normalizePlaylistMusic(
                item,
                playlist.id,
                playlist.title
            );
            const existingIndex = merged.findIndex(
                (music) => music.id === playlistMusic.id
            );

            if (existingIndex < 0) {
                merged.push(playlistMusic);
                continue;
            }

            const existingMusic = normalizePlaylistMusic(
                merged[existingIndex],
                playlist.id,
                playlist.title
            );
            merged[existingIndex] = {
                ...playlistMusic,
                ...existingMusic,
                playlists: existingMusic.playlists,
            };
        }
    }

    return merged;
}

export function getPlaylists(): Promise<Playlist[]> {
    return readList<Playlist>(PLAYLISTS_KEY).then(async (playlists) => {
        if (playlists.length === 0) return playlists;

        const library = await readList<Music>(MUSICS_KEY);
        const mergedLibrary = mergePlaylistItemsIntoLibrary(library, playlists);
        if (JSON.stringify(mergedLibrary) !== JSON.stringify(library)) {
            await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(mergedLibrary));
        }

        return playlists;
    });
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

    let items = [...data.items];

    let nextPageToken = data.nextPageToken;

    while (nextPageToken) {
        data = await fetchYouTubePlaylistData(link, nextPageToken);
        items.push(...data.items);
        nextPageToken = data.nextPageToken;
    }

    items = items.map((item) =>
        normalizePlaylistMusic(item, link, data.title)
    );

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

    const updatedPlaylists = [...playlists, playlist];
    const library = await readList<Music>(MUSICS_KEY);
    const updatedLibrary = mergePlaylistItemsIntoLibrary(library, [playlist]);

    await AsyncStorage.multiSet([
        [PLAYLISTS_KEY, JSON.stringify(updatedPlaylists)],
        [MUSICS_KEY, JSON.stringify(updatedLibrary)],
    ]);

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