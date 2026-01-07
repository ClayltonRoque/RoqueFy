import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { getFocusedRouteNameFromRoute } from "@react-navigation/native";
import SearchScreen from "../screens/SearchScreen";
import HomeStack from "./HomeStack";
import PlaylistStack from "./PlaylistStack";

const Tab = createBottomTabNavigator();

function getTabBarStyle(route: any) {
  const routeName = getFocusedRouteNameFromRoute(route) ?? "HomeScreen";

  if (routeName === "MusicDetail") {
    return { display: "none" };
  }

  return { backgroundColor: "#1c1c1eff" };
}

export default function TabNavigator() {
  return (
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
  );
}
