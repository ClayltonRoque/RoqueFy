import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import HomeScreen from "../screens/Home";
import MusicDetailScreen from "../screens/MusicDetail";
import SearchScreen from "../screens/SearchScreen";

export type HomeStackParamList = {
  HomeScreen: undefined;
  MusicDetail: {
    title: string;
    link: string;
    thumbnail?: string;
    author?: string;
  };
  Search: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="MusicDetail" component={MusicDetailScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
    </Stack.Navigator>
  );
}
