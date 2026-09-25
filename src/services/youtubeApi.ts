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

export async function fetchYouTubeData(youtubeLink: string, linkId?: string) {


  const id = linkId || getYouTubeId(youtubeLink);

  const url = `https://www.googleapis.com/youtube/v3/videos?fields=items(id,snippet(channelTitle,title,thumbnails),statistics)&part=snippet,statistics&id=${id}&key=${youtubeKeyApi}`;

  const response = await fetch(url);

  const json = await response.json();

  if (!json.items || json.items.length === 0) {
    throw new Error("Vídeo não encontrado ou API sem permissão");
  }
  return json.items[0];
}

export async function fetchThumbnailsPlaylist(playlist: Music[]) {
  const firstFourPlaylist = playlist.slice(0, 4);

  const getThumbs = await Promise.all(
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

  const thumbs = getThumbs.filter((id: string) => !!id)
  
  return thumbs;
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
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${itemsIds}&key=${youtubeKeyApi}`;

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


