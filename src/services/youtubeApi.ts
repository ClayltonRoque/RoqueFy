import Constants from "expo-constants";
import type { Music } from "../types/main";

const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;

if (!youtubeKeyApi) {
  throw new Error("YOUTUBE_API_KEY não configurada");
}

export function getYouTubeId(url: string): string | null {
  // pega o id de um video em varias possibilidades possíveis 
  const regExp =
    /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;

  const match = url.match(regExp);

  return match ? match[1] : null;
}

export function parseYouTubeDurationSeconds(
  duration: unknown
): number | undefined {
  if (typeof duration !== "string") return undefined;

  const match = duration.match(
    /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i
  );
  if (!match) return undefined;

  const seconds =
    Number(match[1] ?? 0) * 3600 +
    Number(match[2] ?? 0) * 60 +
    Number(match[3] ?? 0);
  return Number.isFinite(seconds) && seconds > 0
    ? Math.round(seconds)
    : undefined;
}

export function getYouTubePlaylistId(url: string): string {
  if (!url) throw new Error("URL vazia");

  const playlistId = new URL(url).searchParams.get("list")

  if (!playlistId) {
    throw new Error("Link de playlist inválido")
  }

  return playlistId
}

export function sanitizeYouTubeAuthor(author: string) {
  if (author.endsWith(" - Topic")) {
    return author.replace(/ - Topic$/, "");
  }
  return author;
}

export function sanitizeYouTubeTitle(title: string, author: string) {
  const garbagePatterns = [
    /\(.*?\)/g,
    /\[.*?\]/g,
    /[-\.]/g,
    /official.*$/i,
    /clipe.*$/i,
    /lyrics?.*$/i,
    /ao vivo.*$/i,
    /dvd.*$/i,
    /videoclipe.*$/i,
  ];

  garbagePatterns.forEach((pattern) => {
    title = title.replace(pattern, "");
  });

  // Remove espaços extras que podem ter sobrado após remoções
  title = title.replace(/\s+/g, " ").trim();

  if (title.toLowerCase().includes(author.toLowerCase())) {
    return title
      .replace(new RegExp(author, "gi"), "")
      .replace(/\s+/g, " ")
      .trim();
  }

  return title;
}

type YouTubeThumbnailSet = {
  maxres?: { url?: string };
  standard?: { url?: string };
  high?: { url?: string };
  medium?: { url?: string };
  default?: { url?: string };
};

type YouTubeThumbnailQuality = keyof YouTubeThumbnailSet;
type ThumbnailSize = "small" | "medium" | "large";

const THUMBNAIL_PREFERENCES: Record<ThumbnailSize, YouTubeThumbnailQuality[]> = {
  small: ["default", "medium", "high", "standard", "maxres"],
  medium: ["medium", "high", "default", "standard", "maxres"],
  large: ["high", "standard", "maxres", "medium", "default"],
};

function findThumbnail(
  thumbnails: YouTubeThumbnailSet | undefined,
  preferences: YouTubeThumbnailQuality[],
): string {
  for (const quality of preferences) {
    const url = thumbnails?.[quality]?.url;
    if (url) return url;
  }
  return "";
}

export async function fetchYouTubeData(youtubeLink: string, linkId?: string) {
  const id = linkId || getYouTubeId(youtubeLink);

  const url = `https://www.googleapis.com/youtube/v3/videos?fields=items(id,snippet(channelTitle,title,thumbnails),statistics,contentDetails(duration))&part=snippet,statistics,contentDetails&id=${id}&key=${youtubeKeyApi}`;

  const response = await fetch(url);

  const json = await response.json();

  if (!json.items || json.items.length === 0) {
    throw new Error("Vídeo não encontrado ou API sem permissão");
  }
  const video = json.items[0];
  return {
    ...video,
    durationSeconds: parseYouTubeDurationSeconds(video.contentDetails?.duration),
  };
}

export function getYouTubeThumbnailUrls(
  thumbnails?: YouTubeThumbnailSet,
): Record<ThumbnailSize, string> {
  return {
    small: findThumbnail(thumbnails, THUMBNAIL_PREFERENCES.small),
    medium: findThumbnail(thumbnails, THUMBNAIL_PREFERENCES.medium),
    large: findThumbnail(thumbnails, THUMBNAIL_PREFERENCES.large),
  };
}

export async function getPlaylistItemsIds(playlistId: string, pageToken?: string) {
  const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");

  url.searchParams.set("part", "snippet,contentDetails");
  url.searchParams.set("maxResults", "50");
  url.searchParams.set("playlistId", playlistId);
  url.searchParams.set("key", youtubeKeyApi);

  if (pageToken) {
    url.searchParams.set("pageToken", pageToken);
  }

  const res = await fetch(url.toString());
  const json = await res.json();

  const ids = (json.items || [])
    .map((item: any) => {
      if (!item || !item.snippet || !item.snippet.resourceId) {
        return null;
      }
      return item.snippet.resourceId.videoId;
    })
    .filter((id: string | null) => !!id)
    .join(",");

  const nextPageToken = json.nextPageToken ? json.nextPageToken : null;
  const totalItems = json.pageInfo?.totalResults ?? 0

  return {
    ids,
    nextPageToken,
    totalItems,
  };
}

export async function getPlaylistItems(itemsIds: string) {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${itemsIds}&key=${youtubeKeyApi}`;

  const itemsRes = await fetch(url);

  const itemsJson = await itemsRes.json();

  if (!itemsJson.items || itemsJson.items.length === 0) {
    throw new Error("Não foi possível buscar detalhes dos vídeos");
  }

  const items: Music[] = await Promise.all(
    itemsJson.items.map(async (item: any) => {
      const link = `https://music.youtube.com/watch?v=${item.id}`;

      const author = sanitizeYouTubeAuthor(item.snippet.channelTitle);

      const title = sanitizeYouTubeTitle(item.snippet.title, author);

      const thumbnailUrls = getYouTubeThumbnailUrls(item.snippet.thumbnails);

      return {
        id: item.id,
        link: link,
        author: author,
        title: title,
        likeCount: item.statistics?.likeCount,
        viewCount: item.statistics?.viewCount,
        commentCount: item.statistics?.commentCount,
        thumbnail: thumbnailUrls.medium,
        thumbnailSmall: thumbnailUrls.small,
        thumbnailLarge: thumbnailUrls.large,
        durationSeconds: parseYouTubeDurationSeconds(item.contentDetails?.duration),
        lyrics: "",
      };
    })
  );

  return items
}

export async function fetchYouTubePlaylistData(
  playlistLink: string,
  pageToken?: string
) {
  const playlistId = getYouTubePlaylistId(playlistLink);

  const playlistRes = await fetch(
    `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${playlistId}&key=${youtubeKeyApi}`
  );
  
  const playlistJson = await playlistRes.json();

  if (!playlistJson.items?.length) {
    throw new Error("Playlist não encontrada ou API sem permissão");
  }

  const { ids, nextPageToken, totalItems } = await getPlaylistItemsIds(
    playlistId,
    pageToken
  );

  const items = await getPlaylistItems(ids);

  return {
    title: playlistJson.items[0].snippet.title,
    items,
    nextPageToken,
    totalItems,
  };
}
