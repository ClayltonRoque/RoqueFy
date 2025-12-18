import Constants from "expo-constants";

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

export async function fetchYouTubeData(youtubeLink: string) {
  const youtubeKeyApi = Constants.expoConfig?.extra?.YOUTUBE_API_KEY;

  const youtubeLinkId = getYouTubeId(youtubeLink);

  const url = `https://www.googleapis.com/youtube/v3/videos?fields=items(id,snippet(channelTitle,title,thumbnails),statistics)&part=snippet,statistics&id=${youtubeLinkId}&key=${youtubeKeyApi}`;

  const response = await fetch(url);

  const json = await response.json();

  if (!json.items || json.items.length === 0) {
    throw new Error("Vídeo não encontrado ou API sem permissão");
  }
  return json.items[0];
}
