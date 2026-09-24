import Constants from "expo-constants";
import type { Music } from "../types/main";

export async function fetchYouTubePlaylistData(playlistId: string) {
  const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;

  const playlistUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${playlistId}&key=${youtubeKeyApi}`;

  console.log(playlistUrl)

  const playlistRes = await fetch(playlistUrl);

  const playlistJson = await playlistRes.json();

  if (!playlistJson.items || playlistJson.items.length === 0) {
    throw new Error("Playlist não encontrada ou API sem permissão");
  }

  const playlistTitle = playlistJson.items[0].snippet.title;

  const itemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&fields=items(snippet(resourceId,channelTitle,title,thumbnails))&maxResults=50&playlistId=${playlistId}&key=${youtubeKeyApi}`;

  const itemsRes = await fetch(itemsUrl);

  const itemsJson = await itemsRes.json();

  if (!itemsJson.items || itemsJson.items.length === 0) {
    throw new Error("Nenhum item encontrado na playlist");
  }

  const videoIds = itemsJson.items
    .map((item: any) => item.snippet.resourceId?.videoId)
    .filter(Boolean);

  if (videoIds.length === 0) {
    throw new Error("Nenhum vídeo válido encontrado na playlist");
  }

  const allIds = videoIds.join(",");

  const videosUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${allIds}&key=${youtubeKeyApi}`;
  const videosRes = await fetch(videosUrl);

  const videosJson = await videosRes.json();

  if (!videosJson.items || videosJson.items.length === 0) {
    throw new Error("Não foi possível buscar detalhes dos vídeos");
  }

  const items: Music[] = await Promise.all(
    videosJson.items.map(async (item: any) => {
      const link = `https://music.youtube.com/watch?v=${item.id}`;

      const author = sanitizeYouTubeAuthor(item.snippet.channelTitle);
      const title = sanitizeYouTubeTitle(item.snippet.title, author);

      console.log("Playlist item:", title);

      return {
        id: item.id,
        link: link,
        author: author,
        title: title,
        likeCount: item.statistics?.likeCount,
        viewCount: item.statistics?.viewCount,
        commentCount: item.statistics?.commentCount,
        thumbnail:
          item.snippet.thumbnails.maxres?.url ||
          item.snippet.thumbnails.default?.url,
        lyrics: "",
      };
    })
  );

  return {
    title: playlistTitle,
    items,
  };
}

export function getYouTubeId(url: string): string | null {
  const regExp =
    /(?:youtube[.]com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu[.]be\/)([\w-]{11})/;

  const match = url.match(regExp);

  return match ? match[1] : null;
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

export async function fetchThumbnailsPlaylist(playlist: Music[]) {
  const firstFourPlaylist = playlist.slice(0, 4);

  const thumbs = await Promise.all(
    firstFourPlaylist.map(async (item) => {
      try {
        const youtubeLinkData = await fetchYouTubeData("", item.id);
        if (
          youtubeLinkData &&
          youtubeLinkData.snippet?.thumbnails?.default?.url
        ) {
          return youtubeLinkData.snippet.thumbnails.default.url;
        }
      } catch (e) {
        console.log("Erro ao buscar thumbnail do vídeo:", e);
      }
      return "";
    })
  );
  return thumbs.filter(Boolean);
}

export async function fetchYouTubeData(youtubeLink: string, linkId?: string) {
  const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;

  const id = linkId || getYouTubeId(youtubeLink);

  const url = `https://www.googleapis.com/youtube/v3/videos?fields=items(id,snippet(channelTitle,title,thumbnails),statistics)&part=snippet,statistics&id=${id}&key=${youtubeKeyApi}`;

  const response = await fetch(url);

  const json = await response.json();

  if (!json.items || json.items.length === 0) {
    throw new Error("Vídeo não encontrado ou API sem permissão");
  }
  return json.items[0];
}
