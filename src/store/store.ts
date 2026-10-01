import counterReducer from "@/src/store/counterSlice";
import playerReducer from "@/src/store/playerSlice";
import playlistReducer from "@/src/store/playlistSlice";
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    playlists: playlistReducer,
    player: playerReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;