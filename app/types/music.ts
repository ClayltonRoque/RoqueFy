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
};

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
};
