import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import MusicDetailScreen from "../screens/MusicDetailScreen";
import MusicsScreen from "../screens/MusicsScreen";
import PlaylistDetailScreen from "../screens/PlaylistDetailScreen";

export type PlaylistStackParamList = {
  MusicsScreen: undefined;
  PlaylistDetail: {
    playlistId: string;
    title: string;
    items: { id: string; title: string; thumbnail?: string }[];
  };
  MusicDetail: {
    title: string;
    link: string;
    thumbnail?: string;
    author?: string;
  };
};

const Stack = createNativeStackNavigator<PlaylistStackParamList>();

export default function PlaylistStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MusicsScreen" component={MusicsScreen} />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
      <Stack.Screen name="MusicDetail" component={MusicDetailScreen} />
    </Stack.Navigator>
  );
}
