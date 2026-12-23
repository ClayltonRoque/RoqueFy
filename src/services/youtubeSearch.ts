import Constants from "expo-constants";
import { fetchYouTubeData } from "@/src/services/youtubeApi";

export type YouTubeSearchVideo = {
  id: string;
  durationSeconds?: number;
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails?: {
      default?: { url: string };
      medium?: { url: string };
      high?: { url: string };
      maxres?: { url: string };
    };
  };
  statistics?: {
    likeCount?: number | string;
    viewCount?: number | string;
    commentCount?: number | string;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function searchYouTubeVideos(
  query: string
): Promise<YouTubeSearchVideo[]> {
  const apiKey = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("YOUTUBE_API_KEY não está configurada.");
  }

  const normalizedQuery = query.trim();
  if (!normalizedQuery) return [];

  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("q", normalizedQuery);
  searchUrl.searchParams.set("type", "video");
  searchUrl.searchParams.set("maxResults", "10");
  searchUrl.searchParams.set("key", apiKey);

  const response = await fetch(searchUrl.toString());
  if (!response.ok) {
    throw new Error(`A busca no YouTube falhou (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.items)) {
    throw new Error("O YouTube retornou uma resposta de busca inválida.");
  }

  const videoIds = payload.items.flatMap((item) => {
    if (!isRecord(item) || !isRecord(item.id)) return [];
    return typeof item.id.videoId === "string" ? [item.id.videoId] : [];
  });

  const details = await Promise.allSettled(
    videoIds.map((videoId) => fetchYouTubeData("", videoId))
  );

  return details.flatMap((result) => {
    if (result.status !== "fulfilled") return [];
    const video = result.value;
    if (
      typeof video.id !== "string" ||
      typeof video.snippet?.title !== "string" ||
      typeof video.snippet?.channelTitle !== "string"
    ) {
      return [];
    }

    return [video as YouTubeSearchVideo];
  });
}
