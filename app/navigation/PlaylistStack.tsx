import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import MusicsScreen from "../screens/MusicsScreen";
import PlaylistDetailScreen from "../screens/PlaylistDetailScreen";

export type PlaylistStackParamList = {
  MusicsScreen: undefined;
  PlaylistDetail: {
    playlistId: string;
    title: string;
    items: { id: string; title: string; thumbnail?: string }[];
  };
};

const Stack = createNativeStackNavigator<PlaylistStackParamList>();

export default function PlaylistStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MusicsScreen" component={MusicsScreen} />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
    </Stack.Navigator>
  );
}
