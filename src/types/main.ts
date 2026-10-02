export type Music = {
  id: string;
  link: string;
  author: string;
  title: string;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  thumbnail: string;
  lyrics?: LyricsSet;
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
 
export type LyricsSet = {
  romanized: string;
  english: string;
  español: string;
  русский: string;
  native: string;
  syncedLyrics?: SyncedLyricLine[];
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







