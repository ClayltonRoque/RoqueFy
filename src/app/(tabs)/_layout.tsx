import { DarkTheme } from "@/src/shared/themes/DarkTheme";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { TabList, Tabs, TabSlot, TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, Text, View } from 'react-native';


export type TabButtonProps = TabTriggerSlotProps & {
    iconName?: string;
    label: string,
}

export function TabButton({ iconName, label, isFocused, ...props }: TabButtonProps) {
    const focusColor = isFocused ? { color: DarkTheme.colors.primaryLight } : undefined

    return (
        <Pressable
            {...props}
            className="items-center justify-center "
        >
            <View>
                <MaterialDesignIcons
                    name={iconName as 'link'}
                    size={32}
                    color={DarkTheme.colors.textPrimary}
                    style={[focusColor]} />
                <Text
                    style={[focusColor]}
                    className="text-white text-sm">
                    {label}
                </Text>
            </View>
        </Pressable>
    )
}

export default function Layout() {
    return (
        <Tabs style={{ flex: 1 }}>
            <TabSlot />
            <TabList style={{
                paddingTop: 8, alignItems: 'center', justifyContent: 'space-around', backgroundColor: DarkTheme.colors.surfaceLight
            }}>
                <TabTrigger name="home" href="/" asChild>
                    <TabButton label="Home" iconName="home" />
                </TabTrigger>
                <TabTrigger name="search" href="/search" asChild>
                    <TabButton label="Search" iconName="magnify" />
                </TabTrigger>
                <TabTrigger name="article" href="/playlist" asChild>
                    <TabButton label="Playlist" iconName="playlist-music" />
                </TabTrigger>
            </TabList >
        </Tabs >
    );
}
