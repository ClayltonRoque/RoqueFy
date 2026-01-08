import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  CompositeNavigationProp,
  getFocusedRouteNameFromRoute,
  useNavigation,
  useNavigationState,
} from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import MiniPlayer from "../components/MiniPlayer";
import { usePlayer } from "../components/PlayerContext";
import SearchScreen from "../screens/SearchScreen";
import { Music } from "../types/music";
import type { HomeStackParamList } from "./HomeStack";
import HomeStack from "./HomeStack";
import PlaylistStack from "./PlaylistStack";

type TabParamList = {
  app: {
    screen: string;
    params: {
      screen: string;
      params: Music;
    };
  };
};

const Tab = createBottomTabNavigator<TabParamList>();

function getTabBarStyle(route: any) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? "HomeScreen";

  if (routeName === "MusicDetail") {
    return { display: "none" as const };
  }

  return { backgroundColor: "#1c1c1eff" };
}

export default function TabNavigator() {
  const { currentMusic, isPlaying, setIsPlaying } = usePlayer();
  const navigation =
    useNavigation<
      CompositeNavigationProp<
        BottomTabNavigationProp<TabParamList>,
        NativeStackNavigationProp<HomeStackParamList>
      >
    >();

  const navState = useNavigationState((state) => state);

  const getRoutePath = (state: any): string[] => {
    if (!state) return [];

    if (state.routes && typeof state.index === "number") {
      const route = state.routes[state.index];

      if (route.state) {
        return [route.name, ...getRoutePath(route.state)];
      }

      return [route.name];
    }
    return [];
  };

  const routePath = getRoutePath(navState);

  const currentRouteName = routePath[routePath.length - 1] || null;

  const isMusicDetail = currentRouteName === "MusicDetail";

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: "#9969dbff",
          tabBarInactiveTintColor: "#8E8E93",
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={({ route }) => ({
            tabBarStyle: getTabBarStyle(route),
            tabBarIcon: ({ color, size }) => (
              <AntDesign name="home" size={size} color={color} />
            ),
          })}
        />

        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={({ route }) => ({
            tabBarStyle: getTabBarStyle(route),
            tabBarIcon: ({ color, size }) => (
              <Feather name="search" size={size} color={color} />
            ),
          })}
        />

        <Tab.Screen
          name="Playlists"
          component={PlaylistStack}
          options={({ route }) => ({
            tabBarStyle: getTabBarStyle(route),
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="playlist-music"
                size={size}
                color={color}
              />
            ),
          })}
        />
      </Tab.Navigator>
      {currentMusic && !isMusicDetail && (
        <View style={styles.miniPlayerWrapper} pointerEvents="box-none">
          <MiniPlayer
            title={currentMusic.title}
            author={currentMusic.author}
            thumbnail={currentMusic.thumbnail}
            isPlaying={isPlaying}
            onPlayPause={() => setIsPlaying(!isPlaying)}
            onPress={() => {
              navigation.navigate("app", {
                screen: "Home",
                params: {
                  screen: "MusicDetail",
                  params: {
                    id: currentMusic.id,
                    title: currentMusic.title,
                    link: currentMusic.link,
                    author: currentMusic.author,
                    lyrics: currentMusic.lyrics,
                    thumbnail: currentMusic.thumbnail,
                    likeCount: currentMusic.likeCount,
                    viewCount: currentMusic.viewCount,
                    commentCount: currentMusic.commentCount,
                  },
                },
              });
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  miniPlayerWrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 78,
    zIndex: 100,
  },
});
