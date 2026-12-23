import { toRomaji } from "wanakana";
import type { LyricsSet, SyncedLyricLine } from "../types/main";

export type LrcLibCandidate = {
  track_name?: string;
  artist_name?: string;
  album_name?: string;
  trackName?: string;
  artistName?: string;
  albumName?: string;
  duration?: number;
  lyrics?: string;
  plain_lyrics?: string;
  plainLyrics?: string;
  synced_lyrics?: unknown;
  syncedLyrics?: unknown;
};

const waitFor = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const getCandidateTitle = (candidate: LrcLibCandidate) =>
  candidate.track_name ?? candidate.trackName ?? "";

const getCandidateArtist = (candidate: LrcLibCandidate) =>
  candidate.artist_name ?? candidate.artistName ?? "";

const getCandidateLyrics = (candidate: LrcLibCandidate) =>
  candidate.lyrics ?? candidate.plain_lyrics ?? candidate.plainLyrics ?? "";

const getCandidateSyncedLyrics = (candidate: LrcLibCandidate) =>
  candidate.synced_lyrics ?? candidate.syncedLyrics ?? [];

const romanizeJapaneseLyrics = (lyrics: string) => {
  if (!/[\u3040-\u30ff\u3400-\u9fff]/.test(lyrics)) {
    return "";
  }

  const romanized = toRomaji(lyrics);
  return romanized === lyrics ? "" : romanized;
};

const durationMatches = (
  candidate: LrcLibCandidate,
  durationSeconds: number
) =>
  typeof candidate.duration === "number" &&
  Number.isFinite(candidate.duration) &&
  Math.round(candidate.duration) === Math.round(durationSeconds);

const findBestCandidate = (
  items: LrcLibCandidate[],
  title: string,
  artist: string,
  durationSeconds?: number
) => {
  const normalizedTitle = normalize(title);
  const normalizedArtist = normalize(artist);

  if (!items.length) return null;

  const rankedItems = [...items].sort((left, right) => {
    const leftTitle = normalize(getCandidateTitle(left));
    const rightTitle = normalize(getCandidateTitle(right));
    const leftArtist = normalize(getCandidateArtist(left));
    const rightArtist = normalize(getCandidateArtist(right));

    const leftRank =
      Number(leftTitle === normalizedTitle) * 4 +
      Number(leftArtist === normalizedArtist) * 3 +
      Number(leftTitle.includes(normalizedTitle)) * 2 +
      Number(leftArtist.includes(normalizedArtist)) * 1;

    const rightRank =
      Number(rightTitle === normalizedTitle) * 4 +
      Number(rightArtist === normalizedArtist) * 3 +
      Number(rightTitle.includes(normalizedTitle)) * 2 +
      Number(rightArtist.includes(normalizedArtist)) * 1;

    return rightRank - leftRank;
  });

  if (durationSeconds === undefined) return rankedItems[0];
  return rankedItems.find((item) => durationMatches(item, durationSeconds)) ?? items[0];
};

export const parseSyncedLyrics = (raw: unknown): SyncedLyricLine[] => {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw
      .map((entry) => {
        if (!entry || typeof entry !== "object") return null;

        const candidate = entry as Record<string, unknown>;
        const start = Number(candidate.time ?? candidate.start ?? candidate.start_ms ?? 0);
        const text = String(candidate.text ?? candidate.words ?? candidate.line ?? "").trim();

        if (!Number.isFinite(start) || !text) {
          return null;
        }

        const end = Number(candidate.end ?? candidate.end_ms ?? candidate.duration ?? start + 2000);

        return {
          startMs: Math.max(0, start),
          endMs: Number.isFinite(end) ? Math.max(start, end) : undefined,
          text,
        };
      })
      .filter(Boolean) as SyncedLyricLine[];
  }

  if (typeof raw === "string") {
    return raw
      .split(/\n/)
      .flatMap((line) => {
        const timestamps = [...line.matchAll(/\[(\d+):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
        const text = line.replace(/\[\d+:[0-5]\d(?:[.:]\d{1,3})?\]/g, "").trim();

        if (!text || timestamps.length === 0) {
          return [];
        }

        return timestamps.map(([, minutes, seconds, fraction = ""]) => ({
          startMs:
            Number(minutes) * 60_000 +
            Number(seconds) * 1_000 +
            Number(fraction.padEnd(3, "0")),
          text,
        }));
      });
  }

  return [];
};

const hasLyricsData = (candidate: unknown): candidate is LrcLibCandidate => {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }

  const data = candidate as LrcLibCandidate;

  return Boolean(
    data.lyrics ||
      data.plain_lyrics ||
      data.plainLyrics ||
      data.synced_lyrics ||
      data.syncedLyrics,
  );
};

const buildLyricsSet = (candidate: LrcLibCandidate) => {
  const native = getCandidateLyrics(candidate);

  return {
    native,
    romanized: romanizeJapaneseLyrics(native),
    syncedLyrics: parseSyncedLyrics(getCandidateSyncedLyrics(candidate)),
  };
};

const requestLrcLibJson = async (url: URL) => {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url.toString(), {
        headers: {
          Accept: "application/json",
          "User-Agent": "lyrics-lib-app",
        },
      });

      if (!response.ok) {
        const retryAfter = Number(response.headers.get("retry-after") ?? "0");
        const waitMs = retryAfter > 0 ? retryAfter * 1000 : attempt * 800;

        if (response.status === 429 || response.status >= 500) {
          if (attempt < 3) {
            await waitFor(waitMs);
            continue;
          }

          return null;
        }

        return null;
      }

      return await response.json();
    } catch {
      if (attempt < 3) {
        await waitFor(attempt * 1000);
      }
    }
  }

  return null;
};

export const getLrcLibLyrics = async (
  title: string,
  artist: string,
  durationSeconds?: number
) => {
  const exactUrl = new URL("https://lrclib.net/api/get");
  exactUrl.searchParams.set("track_name", title);
  exactUrl.searchParams.set("artist_name", artist);

  const exactPayload = await requestLrcLibJson(exactUrl);
  const exactCandidate = hasLyricsData(exactPayload) ? exactPayload : null;

  if (
    exactCandidate &&
    (durationSeconds === undefined ||
      durationMatches(exactCandidate, durationSeconds))
  ) {
    return buildLyricsSet(exactCandidate);
  }

  const searchUrl = new URL("https://lrclib.net/api/search");
  searchUrl.searchParams.set("track_name", title);
  searchUrl.searchParams.set("artist_name", artist);

  const payload = await requestLrcLibJson(searchUrl);

  if (!payload || !Array.isArray(payload)) {
    return exactCandidate ? buildLyricsSet(exactCandidate) : null;
  }

  const candidates = payload.filter(hasLyricsData);
  const candidate = findBestCandidate(
    candidates,
    title,
    artist,
    durationSeconds
  );

  if (!candidate) {
    return exactCandidate ? buildLyricsSet(exactCandidate) : null;
  }

  return buildLyricsSet(candidate);
};

export const searchLyrics = async (
  title: string,
  author: string,
  durationSeconds?: number
): Promise<LyricsSet> => {
  try {
    const result = await getLrcLibLyrics(title, author, durationSeconds);

    if (!result) {
      return {
        native: "",
        romanized: "",
        syncedLyrics: [],
      };
    }

    return {
      native: result.native ?? "",
      romanized: result.romanized ?? "",
      syncedLyrics: result.syncedLyrics ?? [],
    };
  } catch {
    return {
      native: "",
      romanized: "",
      syncedLyrics: [],
    };
  }
};
