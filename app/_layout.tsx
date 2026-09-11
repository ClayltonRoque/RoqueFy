import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MiniPlayer from "./components/MiniPlayer";
import { PlayerProvider, usePlayer } from "./components/PlayerContext";
import { musicToRouteParams } from "./services/musicNavigation";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  React.useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PlayerProvider>
        <TabsLayout />
      </PlayerProvider>
    </GestureHandlerRootView>
  );
}

function TabsLayout() {
  const router = useRouter();
  const { currentMusic, isPlaying, setIsPlaying } = usePlayer();

  function openCurrentMusic() {
    if (!currentMusic) return;

    router.push({
      pathname: "/music/[id]",
      params: musicToRouteParams(currentMusic),
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="music/[id]" />
      </Stack>

      {currentMusic && (
        <MiniPlayer
          title={currentMusic.title}
          author={currentMusic.author}
          thumbnail={currentMusic.thumbnail}
          isPlaying={isPlaying}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          onPress={openCurrentMusic}
        />
      )}
    </View>
  );
}
