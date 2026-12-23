import {
    fetchYouTubeData,
    getYouTubeId,
    getYouTubeThumbnailUrls,
    sanitizeYouTubeAuthor,
    sanitizeYouTubeTitle,
} from "@/src/services/youtubeApi";
import { searchLyrics } from "@/src/services/geniusApi";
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

export async function findMusicInLibrary(
    musicId: string
): Promise<Music | undefined> {
    const library = await readList<Music>(MUSICS_KEY);
    return library.find((music) => music.id === musicId);
}

export async function updateMusicDuration(
    musicId: string,
    durationSeconds: number
): Promise<void> {
    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
        throw new Error("A duração da música é inválida.");
    }

    const library = await readList<Music>(MUSICS_KEY);
    const musicIndex = library.findIndex((music) => music.id === musicId);
    if (musicIndex < 0) {
        throw new Error("A música não foi encontrada na biblioteca.");
    }

    library[musicIndex] = {
        ...library[musicIndex],
        durationSeconds: Math.round(durationSeconds),
    };
    await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(library));
}

export async function updateMusicLyrics(
    musicId: string,
    lyrics: NonNullable<Music["lyrics"]>,
    lyricsSearch?: NonNullable<Music["lyricsSearch"]>,
    lyricsSource?: NonNullable<Music["lyricsSource"]>
): Promise<void> {
    const library = await readList<Music>(MUSICS_KEY);
    const musicIndex = library.findIndex((music) => music.id === musicId);

    if (musicIndex < 0) {
        throw new Error("A música não foi encontrada na biblioteca.");
    }

    if (
        library[musicIndex].lyricsSource === "file" &&
        lyricsSource !== "file"
    ) {
        return;
    }

    library[musicIndex] = {
        ...library[musicIndex],
        lyrics,
        ...(lyricsSearch ? { lyricsSearch } : {}),
        ...(lyricsSource ? { lyricsSource } : {}),
    };
    await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(library));
}

export async function addMusicToLibrary(link: string): Promise<{
    music: Music;
    library: Music[];
}> {
    const videoId = getYouTubeId(link);
    if (!videoId) {
        throw new Error("Informe um link válido de vídeo do YouTube.");
    }

    const video = await fetchYouTubeData(link);
    const author = sanitizeYouTubeAuthor(video.snippet.channelTitle);
    const title = sanitizeYouTubeTitle(video.snippet.title, author);
    const library = await readList<Music>(MUSICS_KEY);

    if (library.some((music) => music.id === video.id)) {
        throw new Error("Esta música já está na biblioteca.");
    }

    const supplementalLyrics = await searchLyrics(
        title,
        author,
        video.durationSeconds
    );
    const thumbnailUrls = getYouTubeThumbnailUrls(video.snippet.thumbnails);
    const music: Music = {
        id: video.id,
        link,
        author,
        title,
        likeCount: Number(video.statistics?.likeCount ?? 0),
        viewCount: Number(video.statistics?.viewCount ?? 0),
        commentCount: Number(video.statistics?.commentCount ?? 0),
        thumbnail: thumbnailUrls.medium,
        thumbnailSmall: thumbnailUrls.small,
        thumbnailLarge: thumbnailUrls.large,
        ...(typeof video.durationSeconds === "number"
            ? { durationSeconds: video.durationSeconds }
            : {}),
        lyrics: {
            native: "",
            ...supplementalLyrics,
        },
        playlists: [],
        playCount: 0,
        lastPlayed: "",
        addedAt: new Date().toISOString(),
        isDownloaded: false,
    };
    const updatedLibrary = [...library, music];

    await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(updatedLibrary));

    return { music, library: updatedLibrary };
}

export async function addMusicToPlaylist(
  playlistId: string,
  playlistTitle: string,
  link: string
): Promise<Music> {
    const video = await fetchYouTubeData(link);
    const author = sanitizeYouTubeAuthor(video.snippet.channelTitle);
    const thumbnailUrls = getYouTubeThumbnailUrls(video.snippet.thumbnails);
    
    const music: Music = {
        id: video.id,
        link,
        author,
        title: sanitizeYouTubeTitle(video.snippet.title, author),
        likeCount: Number(video.statistics?.likeCount ?? 0),
        viewCount: Number(video.statistics?.viewCount ?? 0),
        commentCount: Number(video.statistics?.commentCount ?? 0),
        thumbnail: thumbnailUrls.medium,
        thumbnailSmall: thumbnailUrls.small,
        thumbnailLarge: thumbnailUrls.large,
        ...(typeof video.durationSeconds === "number"
            ? { durationSeconds: video.durationSeconds }
            : {}),
        playlists: [{ id: playlistId, title: playlistTitle }],
        playCount: 0,
        lastPlayed: "",
        addedAt: new Date().toISOString(),
        isDownloaded: false,
    };

    const playlists = await readList<Playlist>(PLAYLISTS_KEY);

    const playlistIndex = playlists.findIndex((playlist) => playlist.id === playlistId);

    if (playlistIndex < 0) {
        throw new Error("A playlist não foi encontrada.");
    }

    const playlist = playlists[playlistIndex];

    if (playlist.items.some((item) => item.id === music.id)) {
        throw new Error("Esta música já está na playlist.");
    }

    const items = [...(playlist.items ?? []), music];

    playlists[playlistIndex] = {
        ...playlist,
        items,
        totalItems: (playlist.totalItems ?? playlist.items.length) + 1,
    };

    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));

    const library = await readList<Music>(MUSICS_KEY);

    const libraryIndex = library.findIndex((item) => item.id === music.id);

    if (libraryIndex < 0) {
        library.push(music);
    } else {
        const existingMusic = library[libraryIndex];

        const references = existingMusic.playlists ?? [];
        library[libraryIndex] = {
        ...existingMusic,
        playlists: references.some((item) => item.id === playlistId)
            ? references
            : [...references, { id: playlistId, title: playlistTitle }],
        };
    }
    await AsyncStorage.setItem(MUSICS_KEY, JSON.stringify(library));

    return music;
}

export async function deleteMusic(
  musicId: string,
  playlistId?: string
): Promise<void> {
    if (playlistId) {
        const playlists = await readList<Playlist>(PLAYLISTS_KEY);

        const playlistIndex = playlists.findIndex((playlist) => playlist.id === playlistId);

        if (playlistIndex < 0) {
        throw new Error("A playlist não foi encontrada.");
        }

        const playlist = playlists[playlistIndex];

        const items = playlist.items.filter((item) => item.id !== musicId);

        if (items.length === playlist.items.length) {
        throw new Error("A música não foi encontrada na playlist.");
        }

        playlists[playlistIndex] = {
        ...playlist,
        items,
        totalItems: Math.max(
            items.length,
            (playlist.totalItems ?? playlist.items.length) - 1
            ),
        
        };
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
    } else {
        const playlists = await readList<Playlist>(PLAYLISTS_KEY);

        const updated = playlists.map((playlist) => {
            const items = playlist.items.filter((item) => item.id !== musicId);
            
            return items.length === playlist.items.length
                ? playlist
                : {
                    ...playlist,
                    items,
                    totalItems: Math.max(
                    items.length,
                    (playlist.totalItems ?? playlist.items.length) - 1
                    ),
                };
            });
        await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(updated));
    }

    const library = await readList<Music>(MUSICS_KEY);

    const updatedLibrary = playlistId
    ? library.flatMap((music) => {
        if (music.id !== musicId) return [music];

        const references = (music.playlists ?? []).filter(
          (playlist) => playlist.id !== playlistId
        );

        return references.length ? [{ ...music, playlists: references }] : [];
      })
        : library.filter((music) => music.id !== musicId);
    
        await AsyncStorage.setItem(
            MUSICS_KEY,
            JSON.stringify(updatedLibrary)
    );
}