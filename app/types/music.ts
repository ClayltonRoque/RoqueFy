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

// mais escutadas, mais recentes, 

export type LyricsSet = {
  romanized: string;
  english: string;
  español: string;
  русский: string;
  native: string;
};

export type Playlist = {
  id: string;
  title: string;
  items: Music[];
  playCount: number;
  lastPlayed: number;
  addedAt: number;
  isDownloaded: boolean;
};
