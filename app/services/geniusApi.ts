import Constants from "expo-constants";
import { parseHTML } from "linkedom";
import type { LyricsSet } from "../types/music";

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
): Promise<LyricsSet> {
  const token = Constants.expoConfig?.extra?.GENIUS_API_KEY;

  const query = encodeURIComponent(`${author} ${title}`);

  let res = {} as Response;

  try {
    res = await fetch(`https://api.genius.com/search?q=${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error("Failed to fetch from Genius API:", error);
  }

  const data = await res.json();

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9]/g, "")
      .trim();

  const normTitle = normalize(title);

  const hit = data.response.hits.filter((h: any) => {
    const normResultTitle = normalize(h.result.title);

    console.log(normResultTitle, normTitle);

    if (h.result.lyrics_state !== "complete") return false;

    return (
      normResultTitle.includes(normTitle) || normTitle.includes(normResultTitle)
    );
  });

  console.log(hit);

  let romanizedHit = "";
  let englishHit = "";
  let espanolHit = "";
  let русскийHit = "";
  let nativeHit = "";

  const romanizedHits = hit.filter((h: any) =>
    h.result.title.includes("Romanized")
  );

  const englishHits = hit.filter((h: any) =>
    h.result.title.includes("English")
  );

  const РусскийHits = hit.filter((h: any) =>
    h.result.title.includes("Русский")
  );

  const EspanolHits = hit.filter((h: any) =>
    h.result.title.includes("Español")
  );

  const nativeHits = hit.filter((h: any) => h.result.title === title);

  if (romanizedHits.length > 0) {
    romanizedHit = await getLyricsFromGenius(romanizedHits[0].result.url);
  }

  if (englishHits.length > 0) {
    englishHit = await getLyricsFromGenius(englishHits[0].result.url);
  }

  if (РусскийHits.length > 0) {
    русскийHit = await getLyricsFromGenius(РусскийHits[0].result.url);
  }

  if (EspanolHits.length > 0) {
    espanolHit = await getLyricsFromGenius(EspanolHits[0].result.url);
  }

  if (nativeHits.length > 0) {
    nativeHit = await getLyricsFromGenius(nativeHits[0].result.url);
  } else {
    nativeHit = await getLyricsFromGenius(hit[0].result.url);
  }

  return {
    romanized: romanizedHit,
    english: englishHit,
    русский: русскийHit,
    español: espanolHit,
    native: nativeHit,
  };
}
