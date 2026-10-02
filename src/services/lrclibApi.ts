export type SyncedLyricLine = {
  startMs: number;
  endMs?: number;
  text: string;
};

export type LrcLibCandidate = {
  track_name?: string;
  artist_name?: string;
  album_name?: string;
  duration?: number;
  lyrics?: string;
  plain_lyrics?: string;
  synced_lyrics?: unknown;
};

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const findBestCandidate = (items: LrcLibCandidate[], title: string, artist: string) => {
  const normalizedTitle = normalize(title);
  const normalizedArtist = normalize(artist);

  if (!items.length) return null;

  return [...items].sort((left, right) => {
    const leftTitle = normalize(left.track_name ?? "");
    const rightTitle = normalize(right.track_name ?? "");
    const leftArtist = normalize(left.artist_name ?? "");
    const rightArtist = normalize(right.artist_name ?? "");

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
  })[0];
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
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, index) => ({
        startMs: index * 2000,
        text: line,
      }));
  }

  return [];
};

export const getLrcLibLyrics = async (title: string, artist: string) => {
  const url = new URL("https://lrclib.net/api/search");
  url.searchParams.set("track_name", title);
  url.searchParams.set("artist_name", artist);

  const response = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "lyrics-lib-app",
    },
  });

  if (!response.ok) {
    throw new Error(`LRCLIB search failed: ${response.status}`);
  }

  const payload = (await response.json()) as LrcLibCandidate[];
  const candidate = findBestCandidate(payload, title, artist);

  if (!candidate) {
    return null;
  }

  const nativeLyrics = candidate.lyrics ?? candidate.plain_lyrics ?? "";

  return {
    native: nativeLyrics,
    romanized: "",
    syncedLyrics: parseSyncedLyrics(candidate.synced_lyrics),
  };
};
