import * as React from "react";
import { PlayerProvider } from "./components/PlayerContext";
import TabNavigator from "./navigation/TabNavigator";

export default function App() {
  return (
    <PlayerProvider>
      <TabNavigator />
    </PlayerProvider>
  );
}
