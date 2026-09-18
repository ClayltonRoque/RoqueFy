import { DarkTheme } from "@/src/shared/themes/DarkTheme";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Defining the layout of the custom tab navigator
export default function Layout() {
    const insets = useSafeAreaInsets()

    return (
        <Tabs style={{ flex: 1 }}>
            <TabSlot />
            <TabList style={{
                paddingTop: 8, alignItems: 'center', justifyContent: 'space-around', backgroundColor: DarkTheme.colors.surfaceLight
            }}>
                <TabTrigger name="home" href="/" style={{ width: 48, height: 48 }}>
                    <View className="items-center justify-center flex-1">
                        <MaterialDesignIcons name="home" size={32} color="#fff" />
                        <Text className="text-white text-sm">
                            Home
                        </Text>
                    </View>
                </TabTrigger>
                <TabTrigger name="search" href="/search" style={{ width: 48, height: 48 }}>
                    <View className="items-center justify-center flex-1">
                        <MaterialDesignIcons name="magnify" size={32} color="#fff" />
                        <Text className="text-white text-sm">
                            Search
                        </Text>
                    </View>
                </TabTrigger>
                <TabTrigger name="article" href="/playlist" style={{ width: 48, height: 48 }}>
                    <View className="items-center justify-center flex-1">
                        <MaterialDesignIcons name="playlist-music" size={32} color="#fff" />
                        <Text className="text-white text-sm">Playlist</Text>
                    </View>
                </TabTrigger>
            </TabList >
        </Tabs >
    );
}
