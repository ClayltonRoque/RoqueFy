import GlobalMusicPlayer from "@/src/components/Music/GlobalMusicPlayer";
import { DarkTheme } from "@/src/shared/themes/DarkTheme";
import { useFonts } from 'expo-font';
import { Stack } from "expo-router";
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from "react";
import { View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from "react-redux";
import '../../global.css';
import { store } from "../store/store";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'Inter-Bold': require('../shared/assets/fonts/Inter-Bold.ttf'),
    'Inter-Medium': require('../shared/assets/fonts/Inter-Medium.ttf'),
    'Inter-Light': require('../shared/assets/fonts/Inter-Light.ttf'),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error])

  if (!loaded && !error) {
    return null;
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider style={{ backgroundColor: DarkTheme.colors.surfaceLight }} >
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />
            <GlobalMusicPlayer />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Provider>
  );
}

