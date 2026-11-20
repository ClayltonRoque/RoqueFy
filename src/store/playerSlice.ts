import type { Music } from "@/src/types/main";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type PlayerState = {
  queue: Music[];
  currentIndex: number;
  isPlaying: boolean;
  playbackPositionMs: number;
  playbackDurationMs: number;
  playbackRate: number;
  shuffleEnabled: boolean;
  repeatEnabled: boolean;
  seekRequestId: number;
};

type PlayQueuePayload = {
  tracks: Music[];
  startIndex: number;
  isQueue?: boolean;
};

const initialState: PlayerState = {
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  playbackPositionMs: 0,
  playbackDurationMs: 0,
  playbackRate: 1,
  shuffleEnabled: false,
  repeatEnabled: false,
  seekRequestId: 0,
};

const playerSlice = createSlice({
  name: "player",
  initialState,
  reducers: {
    playQueue(state, action: PayloadAction<PlayQueuePayload>) {
      if (action.payload.isQueue) {
        const wasQueueEmpty = state.queue.length === 0;
        state.queue.push(...action.payload.tracks);

        if (wasQueueEmpty && state.queue.length > 0) {
          state.currentIndex = Math.max(
            0,
            Math.min(action.payload.startIndex, state.queue.length - 1)
          );
          state.isPlaying = true;
          state.playbackPositionMs = 0;
          state.playbackDurationMs = 0;
        }
        return;
      }

      state.queue = action.payload.tracks;
      state.currentIndex = state.queue.length
        ? Math.max(0, Math.min(action.payload.startIndex, state.queue.length - 1))
        : 0;
      state.isPlaying = state.queue.length > 0;
      state.playbackPositionMs = 0;
      state.playbackDurationMs = 0;
    },
    ensureCurrentMusic(state, action: PayloadAction<Music>) {
      const currentMusic = state.queue[state.currentIndex];
      if (currentMusic?.id === action.payload.id) return;

      state.queue = [action.payload];
      state.currentIndex = 0;
      state.isPlaying = true;
      state.playbackPositionMs = 0;
      state.playbackDurationMs = 0;
    },
    togglePlayback(state) {
      if (state.queue.length) state.isPlaying = !state.isPlaying;
    },
    setPlaying(state, action: PayloadAction<boolean>) {
      state.isPlaying = state.queue.length > 0 && action.payload;
    },
    setPlaybackPosition(state, action: PayloadAction<number>) {
      state.playbackPositionMs = Math.max(0, action.payload);
    },
    setPlaybackDuration(state, action: PayloadAction<number>) {
      state.playbackDurationMs = Math.max(0, action.payload);
    },
    setPlaybackRate(state, action: PayloadAction<number>) {
      state.playbackRate = action.payload;
    },
    toggleShuffle(state) {
      state.shuffleEnabled = !state.shuffleEnabled;
    },
    toggleRepeat(state) {
      state.repeatEnabled = !state.repeatEnabled;
    },
    requestSeek(state, action: PayloadAction<number>) {
      state.playbackPositionMs = Math.max(0, action.payload);
      state.seekRequestId += 1;
    },
    playNext(state) {
      if (state.currentIndex < state.queue.length - 1) {
        state.currentIndex += 1;
        state.isPlaying = true;
        state.playbackPositionMs = 0;
        state.playbackDurationMs = 0;
      } else if (state.repeatEnabled && state.queue.length > 0) {
        state.currentIndex = 0;
        state.isPlaying = true;
        state.playbackPositionMs = 0;
        state.playbackDurationMs = 0;
      } else {
        state.isPlaying = false;
      }
    },
    playPrevious(state) {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        state.isPlaying = true;
        state.playbackPositionMs = 0;
        state.playbackDurationMs = 0;
      }
    },
    selectQueueTrack(state, action: PayloadAction<number>) {
      if (action.payload < 0 || action.payload >= state.queue.length) return;
      state.currentIndex = action.payload;
      state.isPlaying = true;
      state.playbackPositionMs = 0;
      state.playbackDurationMs = 0;
    },
    stopPlayback(state) {
      state.queue = [];
      state.currentIndex = 0;
      state.isPlaying = false;
      state.playbackPositionMs = 0;
      state.playbackDurationMs = 0;
    },
  },
});

export const {
  ensureCurrentMusic,
  playNext,
  playPrevious,
  playQueue,
  requestSeek,
  setPlaybackDuration,
  selectQueueTrack,
  setPlaybackPosition,
  setPlaybackRate,
  setPlaying,
  stopPlayback,
  toggleRepeat,
  toggleShuffle,
  togglePlayback,
} = playerSlice.actions;

export default playerSlice.reducer;