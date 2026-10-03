import Constants from "expo-constants";
import { parseHTML } from "linkedom";
import type {
  LyricsSet,
  SupplementalLyricsLanguage,
  SyncedLyricLine,
} from "../types/main";

type GeniusSupplementalLyrics = Pick<
  LyricsSet,
  "romanized" | "english" | "español" | "русский"
> & {
  syncedLyricsByLanguage: Partial<
    Record<SupplementalLyricsLanguage, SyncedLyricLine[]>
  >;
};

type GeniusHit = {
  result: {
    title: string;
    url: string;
    lyrics_state: string;
  };
};

const emptyLyrics: GeniusSupplementalLyrics = {
  romanized: "",
  english: "",
  español: "",
  русский: "",
  syncedLyricsByLanguage: {},
};

const attachTimestamps = (
  lyrics: string,
  timestamps: SyncedLyricLine[],
): SyncedLyricLine[] => {
  const lines = lyrics
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^\[.*\]$/.test(line));

  if (!lines.length || !timestamps.length) return [];

  return lines.map((text, index) => {
    const timeIndex =
      lines.length === timestamps.length
        ? index
        : Math.round((index * (timestamps.length - 1)) / Math.max(lines.length - 1, 1));

    return { ...timestamps[timeIndex], text };
  });
};

export async function getLyricsPage(url: string): Promise<string> {
  const res = await fetch(url);
  const html = await res.text();

  let lyrics = "";

  const { document } = parseHTML(html);

  function extractText(node: any): string {
    let result = "";

    if (node.nodeName === "BR") {
      return "\n";
    }

    if (node.childNodes && node.childNodes.length > 0) {
      node.childNodes.forEach((child: any) => {
        result += extractText(child);
      });
    } else if (node.textContent) {
      result += node.textContent;
    }

    return result;
  }

  document
    .querySelectorAll('[data-lyrics-container="true"]')
    .forEach((element) => {
      lyrics += extractText(element) + "\n";
    });

  let lines = lyrics.split("\n").map((l) => l.trim());

  let cleaned: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (lines[i] === "" && cleaned[cleaned.length - 1] === "") continue;
    cleaned.push(lines[i]);
  }

  lyrics = cleaned.join("\n");

  lyrics = lyrics.replace(/^.*?\n/, "").trim();

  return lyrics.trim();
}

export async function searchLyrics(
  title: string,
  author: string,
  timestamps: SyncedLyricLine[] = [],
): Promise<GeniusSupplementalLyrics> {
  const token = Constants.expoConfig?.extra?.GENIUS_API_KEY;
  if (!token) return emptyLyrics;

  try {
    const url = new URL("https://api.genius.com/search");
    url.searchParams.set("q", `${author} ${title}`);

    const response = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return emptyLyrics;

    const data = (await response.json()) as {
      response?: { hits?: GeniusHit[] };
    };
    const normalize = (value: string) =>
      value.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
    const normalizedTitle = normalize(title);

    if (!normalizedTitle) return emptyLyrics;

    const hits = (data.response?.hits ?? []).filter(({ result }) => {
      if (result.lyrics_state !== "complete") return false;
      const normalizedResultTitle = normalize(result.title);
      return (
        normalizedResultTitle.length > 0 &&
        (normalizedResultTitle.includes(normalizedTitle) ||
          normalizedTitle.includes(normalizedResultTitle))
      );
    });

    const getTranslation = async (language: string) => {
      const match = hits.find(({ result }) =>
        result.title.toLocaleLowerCase().includes(language.toLocaleLowerCase()),
      );
      if (!match) return "";

      try {
        return await getLyricsPage(match.result.url);
      } catch {
        return "";
      }
    };

    const [romanized, english, español, русский] = await Promise.all([
      getTranslation("Romanized"),
      getTranslation("English"),
      getTranslation("Español"),
      getTranslation("Русский"),
    ]);

    return {
      romanized,
      english,
      español,
      русский,
      syncedLyricsByLanguage: {
        romanized: attachTimestamps(romanized, timestamps),
        english: attachTimestamps(english, timestamps),
        español: attachTimestamps(español, timestamps),
        русский: attachTimestamps(русский, timestamps),
      },
    };
  } catch {
    return emptyLyrics;
  }
}
