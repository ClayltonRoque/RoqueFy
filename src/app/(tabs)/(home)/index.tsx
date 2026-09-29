import Header from "@/src/shared/components/Header";
import { increment } from "@/src/store/counterSlice";
import { useAppDispatch, useAppSelector } from "@/src/store/hooks";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import React from "react";
import { Pressable, Text, View } from "react-native";


export default function App() {
  const count = useAppSelector((state) => state.counter.value);
  const dispatch = useAppDispatch();

  return (
    <View className='flex-1 bg-[#2a2a40]'>
      <Header />
      <View className='flex-1 justify-center items-center'>
        <Text className='text-6xl text-white font-inter-bold'>My <Text className="text-primary">app</Text></Text>
        <MaterialDesignIcons name="music" size={60} color="#fff" />
        <Text className="mt-6 text-white">Contador Redux: {count}</Text>
        <Pressable
          className="mt-3 rounded-md bg-primary px-4 py-2"
          onPress={() => dispatch(increment())}
        >
          <Text className="text-white">Incrementar</Text>
        </Pressable>
      </View>
    </View>
  )
}