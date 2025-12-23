export type Music = {
  link: string;
  author: string;
  title: string;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  thumbnail: string;
  lyrics: string;
};

export type PlaylistItem = {
  id: string;
  title: string;
};

export type Playlist = {
  id: string;
  title: string;
  items: PlaylistItem[];
};
