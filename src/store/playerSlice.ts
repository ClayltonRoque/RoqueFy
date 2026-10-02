import type { Music } from "@/src/types/main";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type PlayerState = {
  queue: Music[];
  currentIndex: number;
  isPlaying: boolean;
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
        }
        return;
      }

      state.queue = action.payload.tracks;
      state.currentIndex = state.queue.length
        ? Math.max(0, Math.min(action.payload.startIndex, state.queue.length - 1))
        : 0;
      state.isPlaying = state.queue.length > 0;
    },
    ensureCurrentMusic(state, action: PayloadAction<Music>) {
      const currentMusic = state.queue[state.currentIndex];
      if (currentMusic?.id === action.payload.id) return;

      state.queue = [action.payload];
      state.currentIndex = 0;
      state.isPlaying = true;
    },
    togglePlayback(state) {
      if (state.queue.length) state.isPlaying = !state.isPlaying;
    },
    setPlaying(state, action: PayloadAction<boolean>) {
      state.isPlaying = state.queue.length > 0 && action.payload;
    },
    playNext(state) {
      if (state.currentIndex < state.queue.length - 1) {
        state.currentIndex += 1;
        state.isPlaying = true;
      } else {
        state.isPlaying = false;
      }
    },
    playPrevious(state) {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        state.isPlaying = true;
      }
    },
    selectQueueTrack(state, action: PayloadAction<number>) {
      if (action.payload < 0 || action.payload >= state.queue.length) return;
      state.currentIndex = action.payload;
      state.isPlaying = true;
    },
    stopPlayback(state) {
      state.queue = [];
      state.currentIndex = 0;
      state.isPlaying = false;
    },
  },
});

export const {
  ensureCurrentMusic,
  playNext,
  playPrevious,
  playQueue,
  selectQueueTrack,
  setPlaying,
  stopPlayback,
  togglePlayback,
} = playerSlice.actions;

export default playerSlice.reducer;