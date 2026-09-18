import Header from "@/src/shared/components/Header";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import React from "react";
import { Text, View } from "react-native";


export default function App() {
    return (
        <View className='flex-1 bg-[#2a2a40]'>
            <Header />
            <View className='flex-1 justify-center items-center'>
                <Text className='text-6xl text-white font-inter-bold'>My <Text className="text-primary">Playlists</Text></Text>
                <MaterialDesignIcons name="music" size={60} color="#fff" />
            </View>
        </View>
    )
}