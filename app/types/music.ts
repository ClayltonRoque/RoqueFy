export type Music = {
  id: string;
  link: string;
  author: string;
  title: string;
  likeCount: number;
  viewCount: number;
  commentCount: number;
  thumbnail: string;
  lyrics: string;
};

export type Playlist = {
  id: string;
  title: string;
  items: Music[];
};
