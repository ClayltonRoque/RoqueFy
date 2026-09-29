import {
    addMusicToPlaylist,
    deleteMusic,
} from "@/src/services/musicService";
import {
    addPlaylist,
    deletePlaylist,
    getPlaylists,
    updatePlaylistTitle,
} from "@/src/services/playlistService";
import type { Music, Playlist } from "@/src/types/main";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface PlaylistState {
  items: Playlist[];
  loaded: boolean;
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: PlaylistState = {
  items: [],
  loaded: false,
  loading: false,
  mutating: false,
  error: null,
};

export const loadPlaylists = createAsyncThunk(
  "playlists/load",
  () => getPlaylists()
);

export const createPlaylist = createAsyncThunk(
  "playlists/create",
  (link: string) => addPlaylist(link)
);

export const renamePlaylist = createAsyncThunk(
  "playlists/rename",
  ({ playlistId, title }: { playlistId: string; title: string }) =>
    updatePlaylistTitle(playlistId, title)
);

export const removePlaylist = createAsyncThunk(
  "playlists/remove",
  (playlistId: string) => deletePlaylist(playlistId)
);

export const createPlaylistMusic = createAsyncThunk(
  "playlists/addMusic",
  async ({
    playlistId,
    playlistTitle,
    link,
  }: {
    playlistId: string;
    playlistTitle: string;
    link: string;
  }) => ({
    playlistId,
    music: await addMusicToPlaylist(playlistId, playlistTitle, link),
  })
);

export const removePlaylistMusic = createAsyncThunk(
  "playlists/removeMusic",
  async ({ musicId, playlistId }: { musicId: string; playlistId?: string }) => {
    await deleteMusic(musicId, playlistId);
    return { musicId, playlistId };
  }
);

function setMutationError(
  state: PlaylistState,
  action: { error: { message?: string } }
) {
  state.mutating = false;
  state.error = action.error.message ?? "Não foi possível atualizar as playlists.";
}

const playlistSlice = createSlice({
  name: "playlists",
  initialState,
  reducers: {
    clearPlaylistError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPlaylists.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadPlaylists.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loaded = true;
        state.loading = false;
      })
      .addCase(loadPlaylists.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Não foi possível carregar playlists.";
      })
      .addCase(createPlaylist.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(createPlaylist.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.mutating = false;
      })
      .addCase(createPlaylist.rejected, setMutationError)
      .addCase(renamePlaylist.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(renamePlaylist.fulfilled, (state, action) => {
        state.items = state.items.map((playlist) =>
          playlist.id === action.payload.id ? action.payload : playlist
        );
        state.mutating = false;
      })
      .addCase(renamePlaylist.rejected, setMutationError)
      .addCase(removePlaylist.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(removePlaylist.fulfilled, (state, action) => {
        state.items = action.payload;
        state.mutating = false;
      })
      .addCase(removePlaylist.rejected, setMutationError)
      .addCase(createPlaylistMusic.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(createPlaylistMusic.fulfilled, (state, action) => {
        const playlist = state.items.find(
          (item) => item.id === action.payload.playlistId
        );
        if (playlist) {
          playlist.items.push(action.payload.music);
          playlist.totalItems += 1;
        }
        state.mutating = false;
      })
      .addCase(createPlaylistMusic.rejected, setMutationError)
      .addCase(removePlaylistMusic.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(removePlaylistMusic.fulfilled, (state, action) => {
        state.items.forEach((playlist) => {
          if (action.payload.playlistId && playlist.id !== action.payload.playlistId) {
            return;
          }

          const oldLength = playlist.items.length;
          playlist.items = playlist.items.filter(
            (music: Music) => music.id !== action.payload.musicId
          );
          if (playlist.items.length !== oldLength) {
            playlist.totalItems = Math.max(
              playlist.items.length,
              playlist.totalItems - 1
            );
          }
        });
        state.mutating = false;
      })
      .addCase(removePlaylistMusic.rejected, setMutationError);
  },
});

export const { clearPlaylistError } = playlistSlice.actions;
export default playlistSlice.reducer;