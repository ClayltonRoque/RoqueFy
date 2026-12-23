export type Music = {
  id: string;
  link: string;
  author: string;
  title: string;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  thumbnail: string;
  durationSeconds?: number;
  thumbnailSmall?: string;
  thumbnailLarge?: string;
  lyrics?: LyricsSet;
  lyricsSource?: "file" | "search";
  lyricsSearch?: {
    title: string;
    author: string;
  };
  playlists: { id: string; title: string }[];
  playCount: number;
  lastPlayed: string;
  addedAt: string;
  isDownloaded: boolean;
};

export type SyncedLyricLine = {
  startMs: number;
  endMs?: number;
  text: string;
};

export type LyricsLanguage = "native" | "romanized" | "english" | "español" | "русский";
export type SupplementalLyricsLanguage = Exclude<LyricsLanguage, "native">;
 
export type LyricsSet = {
  native: string;
  romanized: string;
  english?: string;
  español?: string;
  русский?: string;
  syncedLyrics?: SyncedLyricLine[];
  syncedLyricsByLanguage?: Partial<Record<SupplementalLyricsLanguage, SyncedLyricLine[]>>;
};

export type Playlist = {
  id: string;
  title: string;
  items: Music[];
  totalItems: number;
  playCount: number;
  lastPlayed: number;
  addedAt: number;
  isDownloaded: boolean;
};






