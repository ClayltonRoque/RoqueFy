import Constants from "expo-constants";
import type { LyricsSet, SyncedLyricLine } from "../types/main";

type RecordValue = Record<string, unknown>;

const DEFAULT_LYRICA_API_URL = "https://test-0k.onrender.com";
const LYRICA_REQUEST_TIMEOUT_MS = 30_000;

export const isLyricaSearchEnabled =
  __DEV__ && Constants.expoConfig?.extra?.ENABLE_LYRICA_SEARCH === true;

function isRecord(value: unknown): value is RecordValue {
  return typeof value === "object" && value !== null;
}

function parseTimedLyrics(value: unknown): SyncedLyricLine[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    const startValue = Array.isArray(entry)
      ? entry[0]
      : isRecord(entry)
        ? entry.start_time ?? entry.start_ms ?? entry.startMs ?? entry.time
        : undefined;
    const textValue = Array.isArray(entry)
      ? entry[1]
      : isRecord(entry)
        ? entry.text
        : undefined;
    const startMs = Number(startValue);

    if (!Number.isFinite(startMs) || typeof textValue !== "string" || !textValue.trim()) {
      return [];
    }

    const endValue = isRecord(entry)
      ? entry.end_time ?? entry.end_ms ?? entry.endMs
      : undefined;
    const endMs = Number(endValue);

    return [{
      startMs: Math.max(0, startMs),
      ...(Number.isFinite(endMs) && endMs >= startMs
        ? { endMs }
        : {}),
      text: textValue.trim(),
    }];
  });
}

function readDurationSeconds(data: RecordValue): number | undefined {
  const metadata = isRecord(data.metadata) ? data.metadata : {};
  const candidates = [
    data.dur,
    data.duration_ms,
    metadata.duration_ms,
    metadata.duration,
    data.duration,
  ];

  for (const candidate of candidates) {
    const duration = Number(candidate);
    if (Number.isFinite(duration) && duration > 0) {
      return duration > 10_000 ? duration / 1000 : duration;
    }
  }

  return undefined;
}

function parseLyricsResponse(
  payload: unknown,
  requestedDurationSeconds?: number,
): LyricsSet | null {
  if (!isRecord(payload)) return null;

  const data = isRecord(payload.data) ? payload.data : payload;
  const candidateLines = parseTimedLyrics(data.timed_lyrics ?? data.lines);
  const responseDurationSeconds = readDurationSeconds(data);
  const durationMatches =
    requestedDurationSeconds === undefined ||
    (responseDurationSeconds !== undefined &&
      Math.round(responseDurationSeconds) ===
        Math.round(requestedDurationSeconds));
  const syncedLyrics = durationMatches ? candidateLines : [];
  const native =
    typeof data.lyrics === "string"
      ? data.lyrics
      : candidateLines.map((line) => line.text).join("\n");

  if (!native.trim() && !syncedLyrics.length) return null;

  return {
    native,
    romanized:
      typeof data.romanized_lyrics === "string"
        ? data.romanized_lyrics
        : "",
    syncedLyrics,
  };
}

export async function searchLyricaLyrics(
  title: string,
  artist: string,
  durationSeconds?: number,
): Promise<LyricsSet | null> {
  const url = new URL("/lyrics/", DEFAULT_LYRICA_API_URL);
  url.searchParams.set("artist", artist);
  url.searchParams.set("song", title);
  url.searchParams.set("timestamps", "true");
  url.searchParams.set("metadata", "true");
  url.searchParams.set("fast", "true");
  if (durationSeconds && Number.isFinite(durationSeconds) && durationSeconds > 0) {
    url.searchParams.set("duration", String(Math.round(durationSeconds)));
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    LYRICA_REQUEST_TIMEOUT_MS,
  );

  try {
    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Lyrica respondeu com HTTP ${response.status}.`);
    }

    return parseLyricsResponse(await response.json(), durationSeconds);
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error("A busca no Lyrica excedeu o limite de 30 segundos.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
