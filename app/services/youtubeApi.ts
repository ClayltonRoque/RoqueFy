// Busca dados de uma playlist do YouTube (título e itens)
import Constants from "expo-constants";
import { PlaylistItem } from "../types/music";

export async function fetchYouTubePlaylistData(playlistId: string) {
  const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;
  // Busca metadados da playlist
  const playlistUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${playlistId}&key=${youtubeKeyApi}`;
  const playlistRes = await fetch(playlistUrl);
  const playlistJson = await playlistRes.json();
  if (!playlistJson.items || playlistJson.items.length === 0) {
    throw new Error("Playlist não encontrada ou API sem permissão");
  }
  console.log("Playlist JSON:", playlistJson.items[0].snippet.title);

  const playlistTitle = playlistJson.items[0].snippet.title;

  // Busca até 50 itens da playlist
  const itemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}&key=${youtubeKeyApi}`;
  const itemsRes = await fetch(itemsUrl);
  const itemsJson = await itemsRes.json();
  if (!itemsJson.items || itemsJson.items.length === 0) {
    throw new Error("Nenhum item encontrado na playlist");
  }
  // Mapeia para PlaylistItem
  const items = itemsJson.items.map((item: any) => ({
    id: item.snippet.resourceId.videoId,
    title: item.snippet.title,
  }));

  console.log(items);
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

export async function fetchThumbnailsPlaylist(playlist: PlaylistItem[]) {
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
        // ignora erro individual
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
