import { parseSyncedLyrics } from "@/src/services/lrclibApi";
import type { LyricsSet, SyncedLyricLine } from "@/src/types/main";

export const MAX_LYRICS_FILE_SIZE_BYTES = 1_000_000;

const srtTimestampPattern =
  /^\s*(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{1,3})\s*-->\s*(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{1,3})/;

function parseSrtTimestamp(
  hours: string,
  minutes: string,
  seconds: string,
  milliseconds: string,
): number {
  return (
    Number(hours) * 3_600_000 +
    Number(minutes) * 60_000 +
    Number(seconds) * 1_000 +
    Number(milliseconds.padEnd(3, "0").slice(0, 3))
  );
}

function parseSrt(content: string): SyncedLyricLine[] {
  const blocks = content.split(/\n\s*\n/);
  const timedLines = blocks.flatMap((block) => {
    const lines = block.split("\n");
    const timestampIndex = lines.findIndex((line) =>
      srtTimestampPattern.test(line)
    );
    if (timestampIndex < 0) return [];

    const timestamp = lines[timestampIndex].match(srtTimestampPattern);
    if (!timestamp) return [];

    const startMs = parseSrtTimestamp(
      timestamp[1],
      timestamp[2],
      timestamp[3],
      timestamp[4],
    );
    const endMs = parseSrtTimestamp(
      timestamp[5],
      timestamp[6],
      timestamp[7],
      timestamp[8],
    );
    const text = lines
      .slice(timestampIndex + 1)
      .join("\n")
      .replace(/<\/?[^>]+>/g, "")
      .trim();

    if (!text || endMs < startMs) return [];

    return [{ startMs, endMs, text }];
  });

  return timedLines.sort((left, right) => left.startMs - right.startMs);
}

function createTimedLyricsSet(syncedLyrics: SyncedLyricLine[]): LyricsSet {
  return {
    native: syncedLyrics.map((line) => line.text).join("\n"),
    romanized: "",
    syncedLyrics,
  };
}

export function parseLyricsFileContent(
  fileName: string,
  rawContent: string,
): LyricsSet {
  if (rawContent.length > MAX_LYRICS_FILE_SIZE_BYTES) {
    throw new Error("O arquivo de letra excede o limite de 1 MB.");
  }

  const extension = fileName.split(".").pop()?.toLowerCase();
  if (!["lrc", "srt", "txt"].includes(extension ?? "")) {
    throw new Error("Formato não suportado. Selecione um arquivo .lrc, .srt ou .txt.");
  }

  const content = rawContent
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
  if (!content) {
    throw new Error("O arquivo de letra está vazio.");
  }

  if (extension === "txt") {
    return {
      native: content,
      romanized: "",
      syncedLyrics: [],
    };
  }

  const syncedLyrics = (
    extension === "lrc" ? parseSyncedLyrics(content) : parseSrt(content)
  ).sort((left, right) => left.startMs - right.startMs);
  if (!syncedLyrics.length) {
    throw new Error(`Não foi possível encontrar linhas sincronizadas no arquivo .${extension}.`);
  }

  return createTimedLyricsSet(syncedLyrics);
}
