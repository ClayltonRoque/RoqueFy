import React, { createContext, useContext, useState } from "react";
import type { Music } from "../../types/music";

interface PlayerContextProps {
  currentMusic: Music | null;
  isPlaying: boolean;
  setCurrentMusic: (music: Music) => void;
  setIsPlaying: (playing: boolean) => void;
}

const PlayerContext = createContext<PlayerContextProps | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentMusic, setCurrentMusic] = useState<Music | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <PlayerContext.Provider
      value={{ currentMusic, isPlaying, setCurrentMusic, setIsPlaying }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error("usePlayer must be used within PlayerProvider");
  return context;
}
