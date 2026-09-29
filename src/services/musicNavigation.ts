import type { Music } from "@/src/types/main";

export function musicToRouteParams(music: Music) {
  return {
    id: music.id,
    title: music.title,
    link: music.link,
    thumbnail: music.thumbnail,
    author: music.author,
    viewCount: String(music.viewCount),
    likeCount: String(music.likeCount),
    commentCount: String(music.commentCount),
  };
}
