import Constants from "expo-constants";
import { parseHTML } from "linkedom";

export async function getLyricsFromGenius(url: string): Promise<string> {
  const res = await fetch(url);
  const html = await res.text();

  let lyrics = "";

  const { document } = parseHTML(html);

  document
    .querySelectorAll('[data-lyrics-container="true"]')
    .forEach((element) => {
      element.childNodes.forEach((node) => {
        if (node.nodeName === "BR") {
          lyrics += "\n";
        } else {
          lyrics += node.textContent;
        }
      });
      lyrics += "\n";
    });

  lyrics = lyrics.replace(/^.*?\n/, "");

  return lyrics.trim();
}

export async function searchGenius(
  title: string,
  author: string
): Promise<string> {
  const token = Constants.expoConfig?.extra?.GENIUS_API_KEY;
  const query = encodeURIComponent(`${author} ${title}`);

  const res = await fetch(`https://api.genius.com/search?q=${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const data = await res.json();
  const normalize = (str: string) => str.toLowerCase().replace(/\s+/g, "");

  const normTitle = normalize(title);

  const hit = data.response.hits.filter((h: any) => {
    const normResultTitle = normalize(h.result.title);

    if (h.result.lyrics_state !== "complete") return false;

    return (
      normResultTitle.includes(normTitle) || normTitle.includes(normResultTitle)
    );
  });

  const romanizedHits = hit.filter((h: any) =>
    h.result.title.includes("Romanized")
  );

  if (romanizedHits.length > 0) {
    return await getLyricsFromGenius(romanizedHits[0].result.url);
  } else {
    return await getLyricsFromGenius(hit[0].result.url);
  }
}
