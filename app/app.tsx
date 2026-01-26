import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { PlayerProvider } from "./components/PlayerContext";
import TabNavigator from "./navigation/TabNavigator";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PlayerProvider>
        <TabNavigator />
      </PlayerProvider>
    </GestureHandlerRootView>
  );
}
