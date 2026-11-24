import type { Music } from "@/src/types/main";

type ThumbnailSize = "small" | "medium" | "large";

const YOUTUBE_THUMBNAIL_RANK: Record<string, number> = {
  default: 0,
  mqdefault: 1,
  hqdefault: 2,
  sddefault: 3,
  maxresdefault: 4,
};

const YOUTUBE_THUMBNAIL_FOR_SIZE: Record<ThumbnailSize, string> = {
  small: "default",
  medium: "mqdefault",
  large: "hqdefault",
};

export function getMusicThumbnail(
  music: Pick<Music, "thumbnail" | "thumbnailSmall" | "thumbnailLarge">,
  size: ThumbnailSize,
): string {
  const thumbnail =
    size === "small"
      ? music.thumbnailSmall
      : size === "large"
        ? music.thumbnailLarge
        : music.thumbnail;

  if (thumbnail) return thumbnail;
  if (!music.thumbnail) return "";

  const match = music.thumbnail.match(
    /\/(default|mqdefault|hqdefault|sddefault|maxresdefault)\.(jpg|webp)(?=\?|$)/,
  );
  if (!match) return music.thumbnail;

  const currentRank = YOUTUBE_THUMBNAIL_RANK[match[1]];
  const requestedName = YOUTUBE_THUMBNAIL_FOR_SIZE[size];
  if (currentRank <= YOUTUBE_THUMBNAIL_RANK[requestedName]) {
    return music.thumbnail;
  }

  return music.thumbnail.replace(
    `/${match[1]}.${match[2]}`,
    `/${requestedName}.${match[2]}`,
  );
}
