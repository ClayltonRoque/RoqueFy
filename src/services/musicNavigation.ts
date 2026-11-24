import type { Music } from "@/src/types/main";
import { getYouTubeId } from "./youtubeApi";

export type MusicRouteParams = Record<string, string | string[] | undefined>;
export type MusicRouteDetails = Pick<
  Music,
  | "id"
  | "title"
  | "author"
  | "link"
  | "thumbnail"
  | "thumbnailLarge"
  | "viewCount"
  | "likeCount"
  | "commentCount"
>;

function getStringParam(params: MusicRouteParams, key: string): string {
  const value = params[key];
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function getCountParam(params: MusicRouteParams, key: string): number {
  const value = Number(getStringParam(params, key));
  return Number.isFinite(value) ? value : 0;
}

export function musicToRouteParams(music: Music) {
  return {
    id: music.id,
    title: music.title,
    link: music.link,
    thumbnail: music.thumbnail,
    thumbnailLarge: music.thumbnailLarge ?? "",
    author: music.author,
    viewCount: String(music.viewCount),
    likeCount: String(music.likeCount),
    commentCount: String(music.commentCount),
  };
}

export function musicDetailsFromRouteParams(
  params: MusicRouteParams,
): MusicRouteDetails {
  const link = getStringParam(params, "link");
  const id = getStringParam(params, "id");

  return {
    id: id || getYouTubeId(link) || link,
    title: getStringParam(params, "title"),
    author: getStringParam(params, "author"),
    link,
    thumbnail: getStringParam(params, "thumbnail"),
    thumbnailLarge: getStringParam(params, "thumbnailLarge"),
    viewCount: getCountParam(params, "viewCount"),
    likeCount: getCountParam(params, "likeCount"),
    commentCount: getCountParam(params, "commentCount"),
  };
}
